"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createClassroomService = createClassroomService;
const node_crypto_1 = require("node:crypto");
const firestore_1 = require("firebase-admin/firestore");
const service_1 = require("../learning/service");
const policy_1 = require("./policy");
const hour = 3_600_000;
const day = 24 * hour;
const denied = (reason = "role") => (0, policy_1.classroomError)("permission-denied", reason);
const missing = () => (0, policy_1.classroomError)("not-found", "classroom");
function body(raw) {
    if (raw === undefined || raw === null)
        return {};
    if (typeof raw !== "object" || Array.isArray(raw))
        throw (0, policy_1.invalid)();
    return raw;
}
const millis = (value) => (value instanceof firestore_1.Timestamp ? value.toMillis() : null);
function firstName(profile, fallback) {
    const raw = typeof profile?.first_name === "string" ? profile.first_name : "";
    const clean = raw.trim().replace(/\s+/g, " ").slice(0, 40);
    return (0, policy_1.hasControl)(clean) || clean.length === 0 ? fallback : clean;
}
function createClassroomService(db, options = {}) {
    const clock = options.clock ?? Date.now;
    const newId = options.newId ?? (() => (0, node_crypto_1.randomBytes)(16).toString("hex"));
    const pick = options.pick;
    const profile = (uid) => db.collection("profiles").doc(uid);
    const refs = (uid) => ({
        profile: profile(uid),
        age: profile(uid).collection("classroom_private").doc("age"),
        limit: (bucket) => profile(uid).collection("classroom_limits").doc(bucket),
        operation: (id) => profile(uid).collection("classroom_operations").doc(id),
        index: (classId) => profile(uid).collection("classroom_index").doc(classId),
        teacher: db.collection("classroom_teachers").doc(uid),
    });
    const classRef = (classId) => db.collection("classrooms").doc(classId);
    const memberRef = (classId, uid) => classRef(classId).collection("members").doc(uid);
    const codeRef = (code) => db.collection("classroom_codes").doc(code);
    function audit(tx, classId, entry) {
        tx.create(classRef(classId).collection("audit").doc(newId()), {
            schemaVersion: 1,
            at: firestore_1.Timestamp.fromMillis(clock()),
            ...entry,
        });
    }
    async function requireProfile(tx, uid) {
        const snap = await tx.get(profile(uid));
        if (!(0, service_1.eligibleProfile)(snap.data(), uid))
            throw denied("eligibility");
        return snap.data();
    }
    /** A free code, checked inside the transaction (reads happen before any write). */
    async function freshCode(tx) {
        for (let attempt = 0; attempt < 5; attempt++) {
            const code = (0, policy_1.generateCode)(pick);
            if (!(await tx.get(codeRef(code))).exists)
                return code;
        }
        throw (0, policy_1.classroomError)("unavailable", "code_space");
    }
    /** Resolves the declared birth year: the stored one wins, else the input is validated. */
    function resolveAge(stored, raw) {
        if (Number.isSafeInteger(stored?.birthYear))
            return { birthYear: stored.birthYear, fresh: false };
        if (raw === undefined)
            throw (0, policy_1.invalid)("birthYear");
        return { birthYear: (0, policy_1.birthYear)(raw, clock()), fresh: true };
    }
    async function memberOf(tx, classId, uid) {
        const [room, member] = await tx.getAll(classRef(classId), memberRef(classId, uid));
        if (!room.exists || !member.exists)
            throw missing();
        return { room: room.data(), member: member.data() };
    }
    function requireActiveClass(room) {
        if (room.state !== "active")
            throw (0, policy_1.classroomError)("failed-precondition", "class_state");
    }
    function requireTeacher(member, ownerOnly = false) {
        if (member.state !== "active")
            throw denied();
        if (member.role === "owner")
            return member.role;
        if (!ownerOnly && member.role === "coteacher")
            return member.role;
        throw denied();
    }
    // ---- Teachers -----------------------------------------------------------------------------
    /** D1: in the pilot, an admin (custom claim) approves teachers. */
    async function setTeacher(admin, raw) {
        if (!admin.isAdmin)
            throw denied("admin");
        const data = body(raw);
        const target = (0, policy_1.uid)(data.uid);
        const status = (0, policy_1.oneOf)(data.status, ["eligible", "suspended", "rejected"], "status");
        const ref = refs(target).teacher;
        await db.runTransaction(async (tx) => {
            const current = await tx.get(ref);
            tx.set(ref, {
                // Keep the request (about, name, date) for the record; the decision replaces the status.
                ...current.data(),
                schemaVersion: 1,
                status,
                source: "admin",
                grantedBy: admin.uid,
                grantedAt: firestore_1.Timestamp.fromMillis(clock()),
                ownedGroups: Number.isSafeInteger(current.get("ownedGroups"))
                    ? current.get("ownedGroups")
                    : 0,
            });
        });
        return { uid: target, status };
    }
    /** Anyone with a complete profile may ask to teach; an admin decides (D1). */
    async function requestTeacher(uid, raw) {
        const about = (0, policy_1.text)(body(raw).about, "about", 20, 500);
        const ref = refs(uid).teacher;
        return db.runTransaction(async (tx) => {
            const owner = await requireProfile(tx, uid);
            const current = await tx.get(ref);
            const status = current.get("status");
            if (status === "eligible")
                throw (0, policy_1.classroomError)("failed-precondition", "already_teacher");
            if (status === "suspended")
                throw denied("teacher_suspended");
            const decided = millis(current.get("grantedAt"));
            if (status === "rejected" && decided !== null && clock() - decided < 30 * 86_400_000)
                throw (0, policy_1.classroomError)("failed-precondition", "request_wait");
            const at = firestore_1.Timestamp.fromMillis(clock());
            tx.set(ref, {
                schemaVersion: 1,
                status: "requested",
                source: "request",
                about,
                displayName: firstName(owner, "Ustoz"),
                requestedAt: at,
                ownedGroups: Number.isSafeInteger(current.get("ownedGroups"))
                    ? current.get("ownedGroups")
                    : 0,
            });
            return { status: "requested" };
        });
    }
    /** Admin only: teacher requests (default) or approved, suspended and rejected teachers. */
    async function teacherRequests(admin, raw) {
        if (!admin.isAdmin)
            throw denied("admin");
        const status = (0, policy_1.oneOf)(body(raw).status ?? "requested", ["requested", "eligible", "suspended", "rejected"], "status");
        const snap = await db
            .collection("classroom_teachers")
            .where("status", "==", status)
            .limit(policy_1.classroomPolicy.listPage)
            .get();
        return {
            items: snap.docs
                .map((doc) => ({
                uid: doc.id,
                status,
                displayName: doc.get("displayName") ?? "",
                about: doc.get("about") ?? "",
                requestedAt: millis(doc.get("requestedAt")),
            }))
                .sort((a, b) => (a.requestedAt ?? 0) - (b.requestedAt ?? 0)),
        };
    }
    // ---- Groups -------------------------------------------------------------------------------
    async function create(uid, raw) {
        const data = body(raw);
        const opId = (0, policy_1.requestId)(data.requestId);
        const title = (0, policy_1.text)(data.title, "title", 3, 80);
        const subject = (0, policy_1.optionalText)(data.subject, "subject", 60);
        const level = (0, policy_1.oneOf)(data.level ?? "beginner", policy_1.levels, "level");
        const description = (0, policy_1.optionalText)(data.description, "description", 500);
        const joinPolicy = (0, policy_1.oneOf)(data.joinPolicy ?? "approval", policy_1.joinPolicies, "joinPolicy");
        const mine = refs(uid);
        return db.runTransaction(async (tx) => {
            const op = await tx.get(mine.operation(opId));
            if (op.exists) {
                if (op.get("kind") !== "create")
                    throw (0, policy_1.invalid)("requestId");
                return { classId: op.get("classId"), replayed: true };
            }
            const owner = await requireProfile(tx, uid);
            const [teacher, ageDoc, window] = await tx.getAll(mine.teacher, mine.age, mine.limit("create"));
            if (teacher.get("status") !== "eligible")
                throw denied("teacher");
            const age = resolveAge(ageDoc.data(), data.birthYear);
            if ((0, policy_1.ageInYear)(age.birthYear, clock()) < policy_1.classroomPolicy.minTeacherAge)
                throw denied("teacher_age");
            const limits = (0, policy_1.limitsFor)(owner.plan);
            const owned = Number.isSafeInteger(teacher.get("ownedGroups"))
                ? teacher.get("ownedGroups")
                : 0;
            if (owned >= limits.maxGroups)
                throw (0, policy_1.classroomError)("resource-exhausted", "group_limit");
            const nextWindow = (0, policy_1.consumeWindow)(window.data(), clock(), day, policy_1.classroomPolicy.createsPerDay);
            const code = await freshCode(tx);
            const classId = newId();
            const now = firestore_1.Timestamp.fromMillis(clock());
            tx.create(classRef(classId), {
                schemaVersion: 1,
                ownerUid: uid,
                teacherName: firstName(owner, "Ustoz"),
                title,
                subject,
                level,
                description,
                state: "active",
                joinPolicy,
                code,
                codeVersion: 1,
                settings: { rosterVisibleToStudents: false },
                limits: { maxStudents: limits.maxStudents },
                counts: { students: 0, pending: 0, coTeachers: 0 },
                createdAt: now,
                updatedAt: now,
            });
            tx.create(memberRef(classId, uid), {
                schemaVersion: 1,
                role: "owner",
                state: "active",
                displayName: firstName(owner, "Ustoz"),
                joinedAt: now,
            });
            tx.create(codeRef(code), { schemaVersion: 1, classId, codeVersion: 1, active: true });
            tx.set(mine.index(classId), {
                schemaVersion: 1,
                role: "owner",
                state: "active",
                title,
                updatedAt: now,
            });
            tx.update(mine.teacher, { ownedGroups: owned + 1 });
            if (age.fresh)
                tx.set(mine.age, { schemaVersion: 1, birthYear: age.birthYear, declaredAt: now });
            tx.set(mine.limit("create"), nextWindow);
            tx.create(mine.operation(opId), { kind: "create", classId, at: now });
            audit(tx, classId, { type: "created", actorUid: uid });
            return { classId, code, replayed: false };
        });
    }
    async function update(uid, raw) {
        const data = body(raw);
        const classId = (0, policy_1.classId)(data.classId);
        const patch = {};
        if (data.title !== undefined)
            patch.title = (0, policy_1.text)(data.title, "title", 3, 80);
        if (data.subject !== undefined)
            patch.subject = (0, policy_1.optionalText)(data.subject, "subject", 60);
        if (data.level !== undefined)
            patch.level = (0, policy_1.oneOf)(data.level, policy_1.levels, "level");
        if (data.description !== undefined)
            patch.description = (0, policy_1.optionalText)(data.description, "description", 500);
        if (data.joinPolicy !== undefined)
            patch.joinPolicy = (0, policy_1.oneOf)(data.joinPolicy, policy_1.joinPolicies, "joinPolicy");
        if (data.codeExpiresAt !== undefined) {
            const at = (0, policy_1.futureAt)(data.codeExpiresAt, clock(), policy_1.extrasPolicy.codeExpiryMaxDays, "codeExpiresAt");
            patch.codeExpiresAt = at === null ? null : firestore_1.Timestamp.fromMillis(at);
        }
        if (data.rosterVisibleToStudents !== undefined) {
            if (typeof data.rosterVisibleToStudents !== "boolean")
                throw (0, policy_1.invalid)("settings");
            patch["settings.rosterVisibleToStudents"] = data.rosterVisibleToStudents;
        }
        if (Object.keys(patch).length === 0)
            throw (0, policy_1.invalid)("empty");
        return db.runTransaction(async (tx) => {
            const { room, member } = await memberOf(tx, classId, uid);
            requireTeacher(member, true);
            requireActiveClass(room);
            const now = firestore_1.Timestamp.fromMillis(clock());
            tx.update(classRef(classId), { ...patch, updatedAt: now });
            if (typeof patch.title === "string")
                tx.update(refs(uid).index(classId), { title: patch.title, updatedAt: now });
            audit(tx, classId, { type: "updated", actorUid: uid, fields: Object.keys(patch) });
            return { classId };
        });
    }
    async function rotateCode(uid, raw) {
        const classId = (0, policy_1.classId)(body(raw).classId);
        return db.runTransaction(async (tx) => {
            const { room, member } = await memberOf(tx, classId, uid);
            requireTeacher(member, true);
            requireActiveClass(room);
            const code = await freshCode(tx);
            const codeVersion = room.codeVersion + 1;
            const now = firestore_1.Timestamp.fromMillis(clock());
            tx.update(codeRef(room.code), { active: false, replacedAt: now });
            tx.create(codeRef(code), { schemaVersion: 1, classId, codeVersion, active: true });
            tx.update(classRef(classId), { code, codeVersion, codeExpiresAt: null, updatedAt: now });
            audit(tx, classId, { type: "code_rotated", actorUid: uid, codeVersion });
            return { classId, code };
        });
    }
    /** Owner only: a fresh one-week co-teacher invite code; the previous invite stops working. */
    async function inviteCoteacher(uid, raw) {
        const classId = (0, policy_1.classId)(body(raw).classId);
        return db.runTransaction(async (tx) => {
            const { room, member } = await memberOf(tx, classId, uid);
            requireTeacher(member, true);
            requireActiveClass(room);
            const counts = room.counts;
            if (counts.coTeachers >= policy_1.extrasPolicy.maxCoTeachers)
                throw (0, policy_1.classroomError)("resource-exhausted", "coteacher_limit");
            const code = await freshCode(tx);
            const now = firestore_1.Timestamp.fromMillis(clock());
            const expiresAt = firestore_1.Timestamp.fromMillis(clock() + policy_1.extrasPolicy.coteacherInviteDays * day);
            if (typeof room.coteacherCode === "string")
                tx.update(codeRef(room.coteacherCode), { active: false, replacedAt: now });
            tx.create(codeRef(code), {
                schemaVersion: 1,
                classId,
                kind: "coteacher",
                codeVersion: 0,
                active: true,
                expiresAt,
            });
            tx.update(classRef(classId), {
                coteacherCode: code,
                coteacherCodeExpiresAt: expiresAt,
                updatedAt: now,
            });
            audit(tx, classId, { type: "coteacher_invited", actorUid: uid });
            return { classId, code, expiresAt: expiresAt.toMillis() };
        });
    }
    async function setArchived(uid, raw, archived) {
        const classId = (0, policy_1.classId)(body(raw).classId);
        return db.runTransaction(async (tx) => {
            const { room, member } = await memberOf(tx, classId, uid);
            requireTeacher(member, true);
            const teacherRef = refs(uid).teacher;
            const [teacher, owner] = await tx.getAll(teacherRef, profile(uid));
            const owned = Number.isSafeInteger(teacher.get("ownedGroups"))
                ? teacher.get("ownedGroups")
                : 0;
            if (room.state !== (archived ? "active" : "archived"))
                throw (0, policy_1.classroomError)("failed-precondition", "class_state");
            if (!archived && owned >= (0, policy_1.limitsFor)(owner.get("plan")).maxGroups)
                throw (0, policy_1.classroomError)("resource-exhausted", "group_limit");
            const now = firestore_1.Timestamp.fromMillis(clock());
            tx.update(classRef(classId), {
                state: archived ? "archived" : "active",
                archivedAt: archived ? now : null,
                updatedAt: now,
            });
            tx.set(teacherRef, { ownedGroups: Math.max(0, owned + (archived ? -1 : 1)) }, { merge: true });
            audit(tx, classId, { type: archived ? "archived" : "restored", actorUid: uid });
            return { classId, state: archived ? "archived" : "active" };
        });
    }
    /** Looks a code up; a miss is counted against the caller's hourly failure budget. */
    async function lookup(tx, uid, rawCode) {
        const limitRef = refs(uid).limit("join_failures");
        const window = await tx.get(limitRef);
        // Refuse early once the failure budget is spent, even for a correct code.
        const peek = (0, policy_1.consumeWindow)(window.data(), clock(), hour, policy_1.classroomPolicy.previewFailuresPerHour);
        const code = (0, policy_1.normalizeCode)(rawCode);
        let result = { ok: false, reason: "not_found" };
        if (code) {
            const entry = await tx.get(codeRef(code));
            if (entry.exists && entry.get("active") === true) {
                const id = entry.get("classId");
                const kind = entry.get("kind") === "coteacher" ? "coteacher" : "student";
                const room = await tx.get(classRef(id));
                const expires = kind === "coteacher" ? millis(entry.get("expiresAt")) : millis(room.get("codeExpiresAt"));
                if (room.exists && expires !== null && clock() > expires)
                    result = { ok: false, reason: "code_expired" };
                else if (room.exists)
                    result = {
                        ok: true,
                        classId: id,
                        room: room.data(),
                        codeVersion: entry.get("codeVersion"),
                        kind,
                    };
            }
            else if (entry.exists)
                result = { ok: false, reason: "code_replaced" };
        }
        return { result, recordFailure: () => tx.set(limitRef, peek) };
    }
    async function previewJoin(uid, raw) {
        const data = body(raw);
        const outcome = await db.runTransaction(async (tx) => {
            await requireProfile(tx, uid);
            const { result, recordFailure } = await lookup(tx, uid, data.code);
            if (!result.ok) {
                recordFailure();
                return result;
            }
            const [member, age] = await tx.getAll(memberRef(result.classId, uid), refs(uid).age);
            if (result.room.state !== "active")
                return { ok: false, reason: "not_joinable" };
            return {
                ok: true,
                preview: {
                    classId: result.classId,
                    title: result.room.title,
                    teacherName: result.room.teacherName,
                    joinPolicy: result.room.joinPolicy,
                    membership: member.exists ? member.get("state") : null,
                    needsBirthYear: !Number.isSafeInteger(age.get("birthYear")),
                    joinAs: result.kind,
                },
            };
        });
        if (!outcome.ok)
            throw (0, policy_1.classroomError)("not-found", outcome.reason);
        return outcome.preview;
    }
    async function join(uid, raw) {
        const data = body(raw);
        if (data.consent !== true)
            throw (0, policy_1.invalid)("consent");
        const chosenName = data.displayName === undefined ? undefined : (0, policy_1.text)(data.displayName, "displayName", 1, 40);
        const outcome = await db.runTransaction(async (tx) => {
            const student = await requireProfile(tx, uid);
            const mine = refs(uid);
            const { result, recordFailure } = await lookup(tx, uid, data.code);
            if (!result.ok) {
                recordFailure();
                return result;
            }
            const { classId, room } = result;
            const [member, ageDoc, teacherDoc] = await tx.getAll(memberRef(classId, uid), mine.age, mine.teacher);
            if (room.state !== "active")
                return { ok: false, reason: "not_joinable" };
            if (result.kind === "coteacher") {
                // Co-teachers: approved teachers (D1), adults, at most four, never a removed member.
                if (member.exists && ["owner", "coteacher"].includes(member.get("role"))) {
                    if (member.get("state") === "active")
                        return { ok: true, classId, state: "active", replayed: true };
                    if (member.get("state") === "removed")
                        return { ok: false, reason: "removed" };
                }
                if (member.exists && member.get("role") === "student" && member.get("state") === "active")
                    return { ok: false, reason: "already_student" };
                if (teacherDoc.get("status") !== "eligible")
                    return { ok: false, reason: "teacher" };
                const age = resolveAge(ageDoc.data(), data.birthYear);
                const now = firestore_1.Timestamp.fromMillis(clock());
                if (age.fresh)
                    tx.set(mine.age, { schemaVersion: 1, birthYear: age.birthYear, declaredAt: now });
                if ((0, policy_1.ageInYear)(age.birthYear, clock()) < policy_1.classroomPolicy.minTeacherAge)
                    return { ok: false, reason: "teacher_age" };
                const counts = room.counts;
                if (counts.coTeachers >= policy_1.extrasPolicy.maxCoTeachers)
                    return { ok: false, reason: "coteacher_limit" };
                tx.set(memberRef(classId, uid), {
                    schemaVersion: 1,
                    role: "coteacher",
                    state: "active",
                    displayName: chosenName ?? firstName(student, "Ustoz"),
                    joinedAt: now,
                    approvedAt: now,
                });
                tx.update(classRef(classId), {
                    "counts.coTeachers": counts.coTeachers + 1,
                    updatedAt: now,
                });
                tx.set(mine.index(classId), {
                    schemaVersion: 1,
                    role: "coteacher",
                    state: "active",
                    title: room.title,
                    updatedAt: now,
                });
                audit(tx, classId, { type: "coteacher_joined", actorUid: uid });
                return { ok: true, classId, state: "active", replayed: false };
            }
            const existing = member.exists ? member.get("state") : null;
            if (member.exists && member.get("role") !== "student")
                return { ok: true, classId, state: existing, replayed: true };
            const next = (0, policy_1.joinState)(room.joinPolicy, existing);
            if (next === "already")
                return { ok: true, classId, state: existing, replayed: true };
            const age = resolveAge(ageDoc.data(), data.birthYear);
            const now = firestore_1.Timestamp.fromMillis(clock());
            // The declared year is kept even when it is too young, so it cannot be retried.
            if (age.fresh)
                tx.set(mine.age, { schemaVersion: 1, birthYear: age.birthYear, declaredAt: now });
            if ((0, policy_1.ageInYear)(age.birthYear, clock()) < policy_1.classroomPolicy.minStudentAge)
                return { ok: false, reason: "age" };
            const counts = room.counts;
            const limit = room.limits.maxStudents;
            if (counts.students + counts.pending >= limit)
                return { ok: false, reason: "class_full" };
            const delta = (0, policy_1.countDelta)(existing, next);
            tx.set(memberRef(classId, uid), {
                schemaVersion: 1,
                role: "student",
                state: next,
                displayName: chosenName ?? firstName(student, "O‘quvchi"),
                joinedAt: now,
                joinCodeVersion: result.codeVersion,
                ...(next === "active" ? { approvedAt: now } : {}),
            });
            tx.update(classRef(classId), {
                "counts.students": counts.students + delta.students,
                "counts.pending": counts.pending + delta.pending,
                updatedAt: now,
            });
            tx.set(mine.index(classId), {
                schemaVersion: 1,
                role: "student",
                state: next,
                title: room.title,
                updatedAt: now,
            });
            audit(tx, classId, { type: "joined", actorUid: uid, state: next });
            return { ok: true, classId, state: next, replayed: false };
        });
        if (!outcome.ok)
            throw (0, policy_1.classroomError)(["age", "teacher", "teacher_age", "removed", "already_student"].includes(outcome.reason)
                ? "permission-denied"
                : outcome.reason === "class_full" || outcome.reason === "coteacher_limit"
                    ? "resource-exhausted"
                    : "not-found", outcome.reason);
        return { classId: outcome.classId, state: outcome.state, replayed: outcome.replayed };
    }
    async function leave(uid, raw) {
        const classId = (0, policy_1.classId)(body(raw).classId);
        return db.runTransaction(async (tx) => {
            const { room, member } = await memberOf(tx, classId, uid);
            if (member.role === "owner")
                throw denied();
            const from = member.state;
            if (from !== "active" && from !== "pending")
                throw (0, policy_1.classroomError)("failed-precondition", "member_state");
            if (member.role === "coteacher") {
                const now = firestore_1.Timestamp.fromMillis(clock());
                const counts = room.counts;
                tx.update(memberRef(classId, uid), { state: "left", endedAt: now, endedBy: uid });
                tx.update(classRef(classId), {
                    "counts.coTeachers": Math.max(0, counts.coTeachers - 1),
                    updatedAt: now,
                });
                tx.set(refs(uid).index(classId), { state: "left", updatedAt: now }, { merge: true });
                audit(tx, classId, { type: "coteacher_left", actorUid: uid });
                return { classId, state: "left" };
            }
            const delta = (0, policy_1.countDelta)(from, "left");
            const now = firestore_1.Timestamp.fromMillis(clock());
            const counts = room.counts;
            tx.update(memberRef(classId, uid), { state: "left", endedAt: now, endedBy: uid });
            tx.update(classRef(classId), {
                "counts.students": counts.students + delta.students,
                "counts.pending": counts.pending + delta.pending,
                updatedAt: now,
            });
            tx.set(refs(uid).index(classId), { state: "left", updatedAt: now }, { merge: true });
            audit(tx, classId, { type: "left", actorUid: uid });
            return { classId, state: "left" };
        });
    }
    async function memberAction(uid, raw) {
        const data = body(raw);
        const classId = (0, policy_1.classId)(data.classId);
        const target = (0, policy_1.uid)(data.uid);
        const action = (0, policy_1.oneOf)(data.action, policy_1.memberActions, "action");
        const displayName = action === "rename" ? (0, policy_1.text)(data.displayName, "displayName", 1, 40) : undefined;
        if (target === uid)
            throw denied("self");
        return db.runTransaction(async (tx) => {
            const { room, member } = await memberOf(tx, classId, uid);
            const role = requireTeacher(member);
            requireActiveClass(room);
            const targetSnap = await tx.get(memberRef(classId, target));
            if (!targetSnap.exists)
                throw missing();
            const from = targetSnap.get("state");
            if (targetSnap.get("role") === "coteacher" && action === "remove") {
                if (role !== "owner")
                    throw denied();
                if (from !== "active")
                    throw (0, policy_1.classroomError)("failed-precondition", "member_state");
                const now = firestore_1.Timestamp.fromMillis(clock());
                const coTeachers = room.counts.coTeachers;
                tx.update(memberRef(classId, target), { state: "removed", endedAt: now, endedBy: uid });
                tx.update(classRef(classId), {
                    "counts.coTeachers": Math.max(0, coTeachers - 1),
                    updatedAt: now,
                });
                tx.set(refs(target).index(classId), { state: "removed", updatedAt: now }, { merge: true });
                audit(tx, classId, { type: "coteacher_removed", actorUid: uid, targetUid: target });
                return { classId, uid: target, state: "removed" };
            }
            const to = (0, policy_1.memberTransition)(action, role, {
                role: targetSnap.get("role"),
                state: from,
            });
            const counts = room.counts;
            const delta = (0, policy_1.countDelta)(from, to);
            const limit = room.limits.maxStudents;
            if (action === "restore" && counts.students + counts.pending >= limit)
                throw (0, policy_1.classroomError)("resource-exhausted", "class_full");
            const now = firestore_1.Timestamp.fromMillis(clock());
            const patch = { state: to };
            if (displayName !== undefined)
                patch.displayName = displayName;
            if (to === "active" && from !== "active")
                patch.approvedAt = now;
            if (to === "removed")
                Object.assign(patch, { endedAt: now, endedBy: uid });
            tx.update(memberRef(classId, target), patch);
            if (from !== to) {
                tx.update(classRef(classId), {
                    "counts.students": counts.students + delta.students,
                    "counts.pending": counts.pending + delta.pending,
                    updatedAt: now,
                });
                tx.set(refs(target).index(classId), { state: to, updatedAt: now }, { merge: true });
            }
            audit(tx, classId, { type: "member_" + action, actorUid: uid, targetUid: target });
            return { classId, uid: target, state: to };
        });
    }
    // ---- Reading ------------------------------------------------------------------------------
    async function listMine(uid) {
        const entries = await profile(uid)
            .collection("classroom_index")
            .orderBy("updatedAt", "desc")
            .limit(policy_1.classroomPolicy.listPage)
            .get();
        const visible = entries.docs.filter((doc) => ["active", "pending"].includes(doc.get("state")));
        const teacherDoc = await refs(uid).teacher.get();
        const rooms = visible.length ? await db.getAll(...visible.map((doc) => classRef(doc.id))) : [];
        return {
            canTeach: teacherDoc.get("status") === "eligible",
            teacherStatus: teacherDoc.get("status") ?? null,
            groups: visible.flatMap((doc, i) => {
                const room = rooms[i];
                if (!room?.exists)
                    return [];
                // A group in its deletion window is visible to its owner only (to restore it).
                if (room.get("state") === "deleting" && doc.get("role") !== "owner")
                    return [];
                const teacher = doc.get("role") !== "student";
                return [
                    {
                        classId: doc.id,
                        role: doc.get("role"),
                        membership: doc.get("state"),
                        title: room.get("title"),
                        subject: room.get("subject"),
                        teacherName: room.get("teacherName"),
                        state: room.get("state"),
                        ...(teacher ? { counts: room.get("counts") } : {}),
                    },
                ];
            }),
        };
    }
    async function get(uid, raw) {
        const classId = (0, policy_1.classId)(body(raw).classId);
        const [room, member] = await db.getAll(classRef(classId), memberRef(classId, uid));
        if (!room.exists || !member.exists)
            throw missing();
        const state = member.get("state");
        const role = member.get("role");
        if (room.get("state") === "deleting" && role !== "owner")
            throw missing();
        const base = {
            classId,
            title: room.get("title"),
            subject: room.get("subject"),
            level: room.get("level"),
            description: room.get("description"),
            teacherName: room.get("teacherName"),
            state: room.get("state"),
        };
        if (state === "pending")
            return { role, membership: state, group: { ...base, description: "" } };
        if (state !== "active")
            throw missing();
        const roster = async (teacherView) => {
            const snap = await classRef(classId)
                .collection("members")
                .orderBy("joinedAt")
                .limit(policy_1.classroomPolicy.hardStudentCeiling + 10)
                .get();
            const rank = (doc) => ["owner", "coteacher", "student"].indexOf(doc.get("role"));
            // Teachers first, then students by join time (Array.prototype.sort is stable).
            return [...snap.docs]
                .sort((a, b) => rank(a) - rank(b))
                .filter((doc) => teacherView || doc.get("state") === "active")
                .map((doc) => teacherView
                ? {
                    uid: doc.id,
                    role: doc.get("role"),
                    state: doc.get("state"),
                    displayName: doc.get("displayName"),
                    joinedAt: millis(doc.get("joinedAt")),
                }
                : { displayName: doc.get("displayName"), role: doc.get("role") });
        };
        if (role === "owner" || role === "coteacher") {
            return {
                role,
                membership: state,
                group: {
                    ...base,
                    joinPolicy: room.get("joinPolicy"),
                    code: room.get("code"),
                    codeExpiresAt: millis(room.get("codeExpiresAt")),
                    purgeAfter: millis(room.get("purgeAfter")),
                    usageBytes: room.get("usage.bytes") ?? 0,
                    ...(role === "owner"
                        ? {
                            coteacherCode: room.get("coteacherCode") ?? null,
                            coteacherCodeExpiresAt: millis(room.get("coteacherCodeExpiresAt")),
                        }
                        : {}),
                    settings: room.get("settings"),
                    limits: room.get("limits"),
                    counts: room.get("counts"),
                    createdAt: millis(room.get("createdAt")),
                },
                members: await roster(true),
            };
        }
        const showRoster = room.get("settings.rosterVisibleToStudents") === true;
        return {
            role,
            membership: state,
            displayName: member.get("displayName"),
            group: base,
            classOnlyMode: room.get("settings.classOnlyMode") === true,
            ...(showRoster ? { roster: await roster(false) } : {}),
        };
    }
    return {
        setTeacher,
        requestTeacher,
        teacherRequests,
        create,
        update,
        rotateCode,
        archive: (uid, raw) => setArchived(uid, raw, true),
        restore: (uid, raw) => setArchived(uid, raw, false),
        previewJoin,
        join,
        leave,
        memberAction,
        inviteCoteacher,
        listMine,
        get,
    };
}
//# sourceMappingURL=service.js.map