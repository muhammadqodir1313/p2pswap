"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createClassroomWorkService = createClassroomWorkService;
const node_crypto_1 = require("node:crypto");
const firestore_1 = require("firebase-admin/firestore");
const policy_1 = require("./policy");
const lessons_1 = require("./lessons");
const extras_1 = require("./extras");
const files_1 = require("./files");
const minute = 60_000;
const assignmentIdPattern = /^[a-f0-9]{32}$/;
const denied = (reason = "role") => (0, policy_1.classroomError)("permission-denied", reason);
const missing = (reason = "classroom") => (0, policy_1.classroomError)("not-found", reason);
function body(raw) {
    if (raw === undefined || raw === null)
        return {};
    if (typeof raw !== "object" || Array.isArray(raw))
        throw (0, policy_1.invalid)();
    return raw;
}
const assignmentId = (raw) => {
    if (typeof raw !== "string" || !assignmentIdPattern.test(raw))
        throw (0, policy_1.invalid)("assignmentId");
    return raw;
};
const millis = (value) => (value instanceof firestore_1.Timestamp ? value.toMillis() : null);
const filesOf = (data) => Array.isArray(data?.files) ? data.files : [];
/** Stored content as the client sees it: attached files are summaries, never their bytes. */
const contentOf = (data) => ({
    text: typeof data?.text === "string" ? data.text : "",
    code: typeof data?.code === "string" ? data.code : "",
    link: typeof data?.link === "string" ? data.link : "",
    files: filesOf(data),
});
const contentText = (content) => ({
    text: content.text,
    code: content.code,
    link: content.link,
});
const kinds = ["practical_task", "learning_lesson"];
const kindOf = (data) => data?.kind === "learning_lesson" ? "learning_lesson" : "practical_task";
function createClassroomWorkService(db, options = {}) {
    const clock = options.clock ?? Date.now;
    const newId = options.newId ?? (() => (0, node_crypto_1.randomBytes)(16).toString("hex"));
    const classRef = (id) => db.collection("classrooms").doc(id);
    const memberRef = (id, uid) => classRef(id).collection("members").doc(uid);
    const assignmentRef = (id, aid) => classRef(id).collection("assignments").doc(aid);
    const submissionRef = (id, aid, uid) => classRef(id).collection("submissions").doc(`${aid}__${uid}`);
    const draftRef = (id, aid, uid) => classRef(id).collection("drafts").doc(`${aid}__${uid}`);
    const limitRef = (uid, bucket) => db.collection("profiles").doc(uid).collection("classroom_limits").doc(bucket);
    function audit(tx, id, entry) {
        tx.create(classRef(id).collection("audit").doc(newId()), {
            schemaVersion: 1,
            at: firestore_1.Timestamp.fromMillis(clock()),
            ...entry,
        });
    }
    /** Class and the caller's membership; only active members get anything. */
    async function access(tx, id, uid) {
        const refs = [classRef(id), memberRef(id, uid)];
        const [room, member] = tx ? await tx.getAll(...refs) : await db.getAll(...refs);
        // A group in its 30-day deletion window is closed to everyone (the owner can only restore it).
        if (!room.exists ||
            !member.exists ||
            member.get("state") !== "active" ||
            room.get("state") === "deleting")
            throw missing();
        const role = member.get("role");
        return { room: room.data(), role, teacher: role === "owner" || role === "coteacher" };
    }
    function writable(room) {
        if (room.state !== "active")
            throw (0, policy_1.classroomError)("failed-precondition", "class_state");
    }
    async function activeStudents(id) {
        const members = await classRef(id)
            .collection("members")
            .where("state", "==", "active")
            .limit(260)
            .get();
        return members.docs.filter((doc) => doc.get("role") === "student");
    }
    /** The state everyone sees: a scheduled task is published once its time has come. */
    const stateOf = (data) => (0, policy_1.effectiveState)(data?.state, millis(data?.publishAt), clock());
    const audienceOf = (data) => data?.audience ?? { mode: "all" };
    const gradingOf = (data) => data?.grading ?? { mode: "none" };
    /** Students see published or closed tasks addressed to them. */
    const visibleTo = (data, student) => ["published", "closed"].includes(stateOf(data)) && (0, policy_1.inAudience)(audienceOf(data), student);
    function assignmentView(id, data) {
        const ref = (0, lessons_1.lessonRefOf)(data);
        return {
            assignmentId: id,
            kind: kindOf(data),
            learning: ref
                ? {
                    releaseId: ref.releaseId,
                    courseId: ref.courseId,
                    lessonId: ref.lessonId,
                    lessonRevision: ref.lessonRevision,
                    formative: (0, lessons_1.formativeCourse)(ref.courseId),
                }
                : null,
            title: data.title,
            instructions: data.instructions,
            language: data.language,
            starterCode: data.starterCode,
            dueAt: millis(data.dueAt),
            allowLate: data.allowLate,
            maxResubmissions: data.maxResubmissions,
            state: stateOf(data),
            publishAt: millis(data.publishAt),
            publishedAt: millis(data.publishedAt) ?? (stateOf(data) === "published" ? millis(data.publishAt) : null),
            grading: gradingOf(data),
            audience: audienceOf(data),
            files: filesOf(data),
            createdAt: millis(data.createdAt),
        };
    }
    const assignmentRules = (data) => ({
        state: stateOf(data),
        dueAt: millis(data.dueAt),
        allowLate: data.allowLate === true,
        maxResubmissions: data.maxResubmissions,
    });
    // ---- Teacher: assignments -----------------------------------------------------------------
    async function save(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        const existing = data.assignmentId === undefined ? null : assignmentId(data.assignmentId);
        const kind = (0, policy_1.oneOf)(data.kind ?? "practical_task", kinds, "kind");
        const learning = kind === "learning_lesson" ? (0, lessons_1.resolveLessonRef)(data.learning) : null;
        const fields = {
            title: (0, policy_1.text)(data.title, "title", 3, 120),
            instructions: (0, policy_1.multiline)(data.instructions, "instructions", policy_1.workPolicy.instructions).trim(),
            language: (0, policy_1.oneOf)(data.language ?? "text", policy_1.languages, "language"),
            starterCode: (0, policy_1.multiline)(data.starterCode, "starterCode", policy_1.workPolicy.starterCode),
            allowLate: data.allowLate === undefined ? true : data.allowLate === true,
        };
        if (data.allowLate !== undefined && typeof data.allowLate !== "boolean")
            throw (0, policy_1.invalid)("allowLate");
        const resubmits = data.maxResubmissions ?? policy_1.workPolicy.maxResubmissionsDefault;
        if (!Number.isSafeInteger(resubmits) ||
            resubmits < 0 ||
            resubmits > policy_1.workPolicy.maxResubmissionsCeiling)
            throw (0, policy_1.invalid)("maxResubmissions");
        fields.maxResubmissions = resubmits;
        const fileIds = (0, policy_1.parseFileIds)(data.files);
        const due = (0, policy_1.dueAt)(data.dueAt, clock());
        fields.dueAt = due === null ? null : firestore_1.Timestamp.fromMillis(due);
        fields.grading = learning ? { mode: "none" } : (0, policy_1.parseGrading)(data.grading);
        const audience = (0, policy_1.parseAudience)(data.audience);
        fields.audience = audience;
        if (learning) {
            // A lesson has no editor or turn-in: progress comes from the Learning enrollment.
            Object.assign(fields, { language: "text", starterCode: "", maxResubmissions: 0, learning });
        }
        return db.runTransaction(async (tx) => {
            const { room, teacher } = await access(tx, id, uid);
            if (!teacher)
                throw denied();
            writable(room);
            if (audience.mode === "selected") {
                // Only current active students can be chosen.
                const chosen = await tx.getAll(...audience.uids.map((student) => memberRef(id, student)));
                if (!chosen.every((m) => m.exists && m.get("role") === "student" && m.get("state") === "active"))
                    throw (0, policy_1.invalid)("audience");
            }
            const now = firestore_1.Timestamp.fromMillis(clock());
            if (existing) {
                const current = await tx.get(assignmentRef(id, existing));
                if (!current.exists || current.get("state") === "deleted")
                    throw missing("assignment");
                if (kindOf(current.data()) !== kind)
                    throw (0, policy_1.invalid)("kind");
                // Files already on the task stay (another teacher may have added them); new ones must be
                // the caller's own uploads for a task.
                const kept = filesOf(current.data()).filter((item) => fileIds.includes(item.fileId));
                const added = await (0, files_1.readOwnFiles)(tx, db, id, uid, fileIds.filter((fileId) => !kept.some((item) => item.fileId === fileId)), "assignment");
                // After publishing, the language, starter code, pinned lesson and grading are fixed.
                const patch = stateOf(current.data()) === "draft" || stateOf(current.data()) === "scheduled"
                    ? fields
                    : {
                        ...fields,
                        language: current.get("language"),
                        starterCode: current.get("starterCode"),
                        grading: current.get("grading") ?? { mode: "none" },
                        ...(learning ? { learning: current.get("learning") } : {}),
                    };
                (0, files_1.unbindFiles)(tx, db, id, filesOf(current.data()), fileIds, now);
                const files = [...kept, ...(0, files_1.bindFiles)(tx, added, "assignment", existing, now)];
                tx.update(assignmentRef(id, existing), { ...patch, files, updatedAt: now });
                audit(tx, id, { type: "assignment_updated", actorUid: uid, assignmentId: existing });
                return { assignmentId: existing };
            }
            const added = await (0, files_1.readOwnFiles)(tx, db, id, uid, fileIds, "assignment");
            const created = newId();
            const files = (0, files_1.bindFiles)(tx, added, "assignment", created, now);
            tx.create(assignmentRef(id, created), {
                schemaVersion: 1,
                kind,
                ...fields,
                files,
                state: "draft",
                counts: { turnedIn: 0, returned: 0, accepted: 0 },
                createdBy: uid,
                createdAt: now,
                updatedAt: now,
            });
            audit(tx, id, { type: "assignment_created", actorUid: uid, assignmentId: created });
            return { assignmentId: created };
        });
    }
    async function setState(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        const aid = assignmentId(data.assignmentId);
        const to = (0, policy_1.oneOf)(data.state, ["draft", "scheduled", "published", "closed", "deleted"], "state");
        const publishAt = to === "scheduled"
            ? (0, policy_1.futureAt)(data.publishAt, clock(), policy_1.extrasPolicy.scheduleMaxDays, "publishAt")
            : null;
        if (to === "scheduled" && publishAt === null)
            throw (0, policy_1.invalid)("publishAt");
        const result = await db.runTransaction(async (tx) => {
            const { room, teacher } = await access(tx, id, uid);
            if (!teacher)
                throw denied();
            writable(room);
            const current = await tx.get(assignmentRef(id, aid));
            if (!current.exists || current.get("state") === "deleted")
                throw missing("assignment");
            const from = stateOf(current.data());
            const allowed = {
                draft: ["scheduled"],
                scheduled: ["draft", "scheduled"],
                published: ["draft", "scheduled", "closed"],
                closed: ["published"],
                deleted: ["draft", "scheduled", "published", "closed"],
            };
            if (!allowed[to].includes(from))
                throw (0, policy_1.classroomError)("failed-precondition", "assignment_state");
            const now = firestore_1.Timestamp.fromMillis(clock());
            const firstPublish = to === "published" && !current.get("publishedAt") && current.get("state") !== "scheduled";
            tx.update(assignmentRef(id, aid), {
                state: to,
                updatedAt: now,
                publishAt: publishAt === null
                    ? to === "published"
                        ? (current.get("publishAt") ?? null)
                        : null
                    : firestore_1.Timestamp.fromMillis(publishAt),
                ...(to === "published" && !current.get("publishedAt") ? { publishedAt: now } : {}),
            });
            audit(tx, id, { type: "assignment_" + to, actorUid: uid, assignmentId: aid });
            return {
                state: to,
                notifyAssigned: firstPublish ||
                    (to === "published" &&
                        current.get("state") === "scheduled" &&
                        !current.get("publishedAt")),
                title: current.get("title"),
                audience: audienceOf(current.data()),
                classTitle: room.title,
            };
        });
        if (result.notifyAssigned) {
            const students = (await activeStudents(id))
                .map((doc) => doc.id)
                .filter((student) => (0, policy_1.inAudience)(result.audience, student));
            await (0, extras_1.notify)(db, students, {
                classId: id,
                classTitle: result.classTitle,
                kind: "assigned",
                title: result.title,
                assignmentId: aid,
            }, { clock, newId });
        }
        return { assignmentId: aid, state: result.state };
    }
    // ---- Reading assignments ------------------------------------------------------------------
    async function list(uid, raw) {
        const id = (0, policy_1.classId)(body(raw).classId);
        const { teacher } = await access(null, id, uid);
        const snap = await classRef(id)
            .collection("assignments")
            .orderBy("createdAt", "desc")
            .limit(policy_1.workPolicy.listPage)
            .get();
        const visible = snap.docs.filter((doc) => teacher ? doc.get("state") !== "deleted" : visibleTo(doc.data(), uid));
        if (teacher) {
            const students = await activeStudents(id);
            const everyone = students.map((doc) => doc.id);
            const now = clock();
            const assignments = await Promise.all(visible.map(async (doc) => {
                const view = assignmentView(doc.id, doc.data());
                const uids = everyone.filter((student) => (0, policy_1.inAudience)(view.audience, student));
                const counts = doc.get("counts");
                const ref = (0, lessons_1.lessonRefOf)(doc.data());
                if (ref && view.state !== "draft" && view.state !== "scheduled") {
                    const progress = [...(await (0, lessons_1.readLessonProgress)(db, ref, uids)).values()];
                    const tally = (state) => progress.filter((p) => p.state === state).length;
                    return {
                        ...view,
                        counts,
                        summary: {
                            students: uids.length,
                            completed: tally("completed"),
                            inProgress: tally("in_progress"),
                            notStarted: tally("not_started"),
                            needsReview: 0,
                            overdue: view.dueAt !== null && now > view.dueAt ? uids.length - tally("completed") : 0,
                        },
                    };
                }
                const handedIn = counts.turnedIn + counts.returned + counts.accepted;
                const notTurnedIn = Math.max(0, uids.length - handedIn);
                return {
                    ...view,
                    counts,
                    summary: {
                        students: uids.length,
                        completed: counts.accepted,
                        inProgress: counts.returned,
                        notStarted: notTurnedIn,
                        needsReview: counts.turnedIn,
                        overdue: view.dueAt !== null && now > view.dueAt ? notTurnedIn : 0,
                    },
                };
            }));
            return { role: "teacher", assignments };
        }
        const subs = visible.length
            ? await db.getAll(...visible.map((doc) => submissionRef(id, doc.id, uid)))
            : [];
        const progress = await Promise.all(visible.map(async (doc) => {
            const ref = (0, lessons_1.lessonRefOf)(doc.data());
            return ref ? ((await (0, lessons_1.readLessonProgress)(db, ref, [uid])).get(uid) ?? null) : null;
        }));
        const now = clock();
        return {
            role: "student",
            assignments: visible.map((doc, i) => {
                const view = assignmentView(doc.id, doc.data());
                const sub = subs[i];
                const state = sub?.exists ? sub.get("state") : null;
                const lesson = progress[i] ?? null;
                const done = lesson ? lesson.state === "completed" : state !== null && state !== "draft";
                return {
                    ...view,
                    audience: { mode: "all" },
                    instructions: "",
                    starterCode: "",
                    submission: state,
                    progress: lesson,
                    late: sub?.exists ? sub.get("late") === true : false,
                    missing: !done && view.dueAt !== null && now > view.dueAt,
                };
            }),
        };
    }
    async function threadOf(id, aid, student) {
        const ref = submissionRef(id, aid, student);
        const [versions, comments] = await Promise.all([
            ref.collection("versions").orderBy("number", "desc").limit(10).get(),
            ref.collection("comments").orderBy("createdAt").limit(100).get(),
        ]);
        return {
            versions: versions.docs.map((doc) => ({
                number: doc.get("number"),
                ...contentOf(doc.data()),
                createdAt: millis(doc.get("createdAt")),
                late: doc.get("late") === true,
            })),
            comments: comments.docs.map((doc) => ({
                commentId: doc.id,
                authorRole: doc.get("authorRole"),
                authorName: doc.get("authorName"),
                body: doc.get("body"),
                createdAt: millis(doc.get("createdAt")),
            })),
        };
    }
    function submissionView(data) {
        if (!data)
            return null;
        return {
            state: data.state,
            version: data.version,
            late: data.late === true,
            turnedInAt: millis(data.turnedInAt),
            resubmissions: data.resubmissions,
            reviewStarted: data.reviewStartedAt instanceof firestore_1.Timestamp,
            returnedAt: millis(data.returnedAt),
            acceptedAt: millis(data.acceptedAt),
            grade: data.grade && typeof data.grade === "object"
                ? {
                    points: data.grade.points,
                    rubricScores: data.grade.rubricScores ?? null,
                }
                : null,
        };
    }
    async function get(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        const aid = assignmentId(data.assignmentId);
        const { teacher } = await access(null, id, uid);
        const snap = await assignmentRef(id, aid).get();
        if (!snap.exists ||
            snap.get("state") === "deleted" ||
            (!teacher && !visibleTo(snap.data(), uid)))
            throw missing("assignment");
        const assignment = assignmentView(aid, snap.data());
        const now = clock();
        const ref = (0, lessons_1.lessonRefOf)(snap.data());
        if (teacher) {
            const students = (await activeStudents(id)).filter((doc) => (0, policy_1.inAudience)(assignment.audience, doc.id));
            const subs = students.length
                ? await db.getAll(...students.map((doc) => submissionRef(id, aid, doc.id)))
                : [];
            // Progress is read only for active students and only for this assignment's lesson.
            const progress = ref
                ? await (0, lessons_1.readLessonProgress)(db, ref, students.map((doc) => doc.id))
                : null;
            return {
                role: "teacher",
                assignment: { ...assignment, counts: snap.get("counts") },
                students: students
                    .map((doc, i) => {
                    const sub = submissionView(subs[i]?.data());
                    const lesson = progress?.get(doc.id) ?? null;
                    const done = lesson ? lesson.state === "completed" : !!sub && sub.state !== "draft";
                    return {
                        uid: doc.id,
                        displayName: doc.get("displayName"),
                        submission: sub,
                        progress: lesson,
                        missing: !done && assignment.dueAt !== null && now > assignment.dueAt,
                    };
                })
                    .sort((a, b) => a.displayName.localeCompare(b.displayName, "uz")),
            };
        }
        const [sub, draft] = await db.getAll(submissionRef(id, aid, uid), draftRef(id, aid, uid));
        const view = submissionView(sub?.data());
        const lesson = ref ? ((await (0, lessons_1.readLessonProgress)(db, ref, [uid])).get(uid) ?? null) : null;
        return {
            role: "student",
            assignment: { ...assignment, audience: { mode: "all" } },
            submission: view,
            progress: lesson,
            draft: draft?.exists
                ? { ...contentOf(draft.data()), savedAt: millis(draft.get("updatedAt")) }
                : null,
            missing: !(lesson ? lesson.state === "completed" : !!view && view.state !== "draft") &&
                assignment.dueAt !== null &&
                now > assignment.dueAt,
            ...(await threadOf(id, aid, uid)),
        };
    }
    // ---- Student: drafts and turning in --------------------------------------------------------
    /** Reads files dropped from a draft (reads only), so versioned ones are not re-staged. */
    async function readDropped(tx, id, dropped) {
        if (dropped.length === 0)
            return [];
        return tx.getAll(...dropped.map((item) => classRef(id).collection("files").doc(item.fileId)));
    }
    const versioned = (snaps) => new Set(snaps.filter((snap) => snap.get("binding") === "version").map((snap) => snap.id));
    async function saveDraft(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        const aid = assignmentId(data.assignmentId);
        const content = (0, policy_1.parseContent)(data.content);
        return db.runTransaction(async (tx) => {
            const { room, teacher } = await access(tx, id, uid);
            if (teacher)
                throw denied();
            writable(room);
            const [assignment, sub, window, previous] = await tx.getAll(assignmentRef(id, aid), submissionRef(id, aid, uid), limitRef(uid, "draft"), draftRef(id, aid, uid));
            const attached = await (0, files_1.readOwnFiles)(tx, db, id, uid, content.files, "submission", aid);
            const dropped = filesOf(previous?.data()).filter((item) => !content.files.includes(item.fileId));
            const droppedSnaps = await readDropped(tx, id, dropped);
            if (!assignment.exists || !(0, policy_1.inAudience)(audienceOf(assignment.data()), uid))
                throw missing("assignment");
            if (stateOf(assignment.data()) !== "published")
                throw (0, policy_1.classroomError)("failed-precondition", "assignment_state");
            if (kindOf(assignment.data()) !== "practical_task")
                throw (0, policy_1.classroomError)("failed-precondition", "kind");
            const state = sub.exists ? sub.get("state") : null;
            if (state === "turned_in" || state === "accepted")
                throw (0, policy_1.classroomError)("failed-precondition", "submission_state");
            const next = (0, policy_1.consumeWindow)(window.data(), clock(), minute, policy_1.workPolicy.draftsPerMinute);
            const now = firestore_1.Timestamp.fromMillis(clock());
            (0, files_1.unbindFiles)(tx, db, id, dropped, [], now, versioned(droppedSnaps));
            const files = (0, files_1.bindFiles)(tx, attached, "draft", `${aid}__${uid}`, now);
            tx.set(draftRef(id, aid, uid), {
                schemaVersion: 1,
                ...contentText(content),
                files,
                updatedAt: now,
            });
            tx.set(limitRef(uid, "draft"), next);
            return { savedAt: now.toMillis() };
        });
    }
    async function turnIn(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        const aid = assignmentId(data.assignmentId);
        const content = (0, policy_1.parseContent)(data.content);
        if ((0, policy_1.emptyContent)(content))
            throw (0, policy_1.invalid)("empty");
        return db.runTransaction(async (tx) => {
            const { room, teacher } = await access(tx, id, uid);
            if (teacher)
                throw denied();
            writable(room);
            const [assignment, sub, previous] = await tx.getAll(assignmentRef(id, aid), submissionRef(id, aid, uid), draftRef(id, aid, uid));
            if (!assignment.exists || !(0, policy_1.inAudience)(audienceOf(assignment.data()), uid))
                throw missing("assignment");
            if (kindOf(assignment.data()) !== "practical_task")
                throw (0, policy_1.classroomError)("failed-precondition", "kind");
            const attached = await (0, files_1.readOwnFiles)(tx, db, id, uid, content.files, "submission", aid);
            const dropped = filesOf(previous?.data()).filter((item) => !content.files.includes(item.fileId));
            const droppedSnaps = await readDropped(tx, id, dropped);
            const rules = assignmentRules(assignment.data());
            const from = sub.exists ? sub.get("state") : null;
            const resubmissions = sub.exists ? sub.get("resubmissions") : 0;
            const now = clock();
            (0, policy_1.assertCanTurnIn)(rules, from ? { state: from, resubmissions } : null, now);
            const version = (sub.exists ? sub.get("version") : 0) + 1;
            const late = (0, policy_1.isLate)(now, rules.dueAt);
            const at = firestore_1.Timestamp.fromMillis(now);
            (0, files_1.unbindFiles)(tx, db, id, dropped, [], at, versioned(droppedSnaps));
            const files = (0, files_1.bindFiles)(tx, attached, "version", `${aid}__${uid}`, at);
            tx.create(submissionRef(id, aid, uid).collection("versions").doc(String(version)), {
                schemaVersion: 1,
                number: version,
                ...contentText(content),
                files,
                late,
                createdAt: at,
            });
            tx.set(submissionRef(id, aid, uid), {
                schemaVersion: 1,
                assignmentId: aid,
                studentUid: uid,
                state: "turned_in",
                version,
                late,
                turnedInAt: at,
                resubmissions: from === "returned" ? resubmissions + 1 : resubmissions,
                reviewStartedAt: null,
                updatedAt: at,
                ...(sub.exists ? {} : { createdAt: at }),
            }, { merge: true });
            tx.delete(draftRef(id, aid, uid));
            const delta = (0, policy_1.workDelta)(from, "turned_in");
            const counts = assignment.get("counts");
            tx.update(assignmentRef(id, aid), {
                "counts.turnedIn": counts.turnedIn + delta.turnedIn,
                "counts.returned": counts.returned + delta.returned,
                "counts.accepted": counts.accepted + delta.accepted,
            });
            audit(tx, id, { type: "turned_in", actorUid: uid, assignmentId: aid, version, late });
            return { state: "turned_in", version, late };
        });
    }
    async function unsubmit(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        const aid = assignmentId(data.assignmentId);
        return db.runTransaction(async (tx) => {
            const { room, teacher } = await access(tx, id, uid);
            if (teacher)
                throw denied();
            writable(room);
            const [assignment, sub] = await tx.getAll(assignmentRef(id, aid), submissionRef(id, aid, uid));
            if (!assignment.exists || !sub.exists)
                throw missing("assignment");
            if (sub.get("state") !== "turned_in" || sub.get("reviewStartedAt") instanceof firestore_1.Timestamp)
                throw (0, policy_1.classroomError)("failed-precondition", "review_started");
            const version = sub.get("version");
            const versionRef = submissionRef(id, aid, uid).collection("versions").doc(String(version));
            const last = await tx.get(versionRef);
            const at = firestore_1.Timestamp.fromMillis(clock());
            // The unreviewed version goes back to the student's draft; it was never seen by a teacher.
            tx.set(draftRef(id, aid, uid), {
                schemaVersion: 1,
                ...contentOf(last.data()),
                updatedAt: at,
            });
            tx.delete(versionRef);
            const wasReturned = sub.get("resubmissions") > 0;
            tx.update(submissionRef(id, aid, uid), {
                state: wasReturned ? "returned" : "draft",
                version: version - 1,
                resubmissions: wasReturned ? sub.get("resubmissions") - 1 : 0,
                turnedInAt: null,
                late: false,
                updatedAt: at,
            });
            const delta = (0, policy_1.workDelta)("turned_in", wasReturned ? "returned" : "draft");
            const counts = assignment.get("counts");
            tx.update(assignmentRef(id, aid), {
                "counts.turnedIn": counts.turnedIn + delta.turnedIn,
                "counts.returned": counts.returned + delta.returned,
            });
            audit(tx, id, { type: "unsubmitted", actorUid: uid, assignmentId: aid });
            return { state: wasReturned ? "returned" : "draft" };
        });
    }
    // ---- Teacher: review ----------------------------------------------------------------------
    async function submission(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        const aid = assignmentId(data.assignmentId);
        const student = (0, policy_1.uid)(data.studentUid);
        const { teacher } = await access(null, id, uid);
        if (!teacher)
            throw denied();
        const [assignment, member, sub] = await db.getAll(assignmentRef(id, aid), memberRef(id, student), submissionRef(id, aid, student));
        if (!assignment.exists || !member.exists || member.get("role") !== "student")
            throw missing("submission");
        return {
            assignment: assignmentView(aid, assignment.data()),
            student: {
                uid: student,
                displayName: member.get("displayName"),
                state: member.get("state"),
            },
            submission: submissionView(sub?.data()),
            ...(await threadOf(id, aid, student)),
        };
    }
    async function queue(uid, raw) {
        const id = (0, policy_1.classId)(body(raw).classId);
        const { teacher } = await access(null, id, uid);
        if (!teacher)
            throw denied();
        const snap = await classRef(id)
            .collection("submissions")
            .where("state", "==", "turned_in")
            .limit(policy_1.workPolicy.listPage)
            .get();
        const docs = [...snap.docs].sort((a, b) => (millis(a.get("turnedInAt")) ?? 0) - (millis(b.get("turnedInAt")) ?? 0));
        const refs = docs.flatMap((doc) => [
            assignmentRef(id, doc.get("assignmentId")),
            memberRef(id, doc.get("studentUid")),
        ]);
        const joined = refs.length ? await db.getAll(...refs) : [];
        return {
            items: docs.flatMap((doc, i) => {
                const assignment = joined[i * 2];
                const member = joined[i * 2 + 1];
                if (!assignment?.exists || assignment.get("state") === "deleted")
                    return [];
                return [
                    {
                        assignmentId: doc.get("assignmentId"),
                        assignmentTitle: assignment.get("title"),
                        studentUid: doc.get("studentUid"),
                        displayName: member?.get("displayName") ?? "",
                        version: doc.get("version"),
                        late: doc.get("late") === true,
                        turnedInAt: millis(doc.get("turnedInAt")),
                    },
                ];
            }),
        };
    }
    async function review(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        const aid = assignmentId(data.assignmentId);
        const student = (0, policy_1.uid)(data.studentUid);
        const action = (0, policy_1.oneOf)(data.action, policy_1.reviewActions, "action");
        const comment = data.comment === undefined
            ? ""
            : (0, policy_1.multiline)(data.comment, "comment", policy_1.workPolicy.comment).trim();
        if (action === "return" && !comment)
            throw (0, policy_1.invalid)("comment");
        const result = await db.runTransaction(async (tx) => {
            const { room, teacher } = await access(tx, id, uid);
            if (!teacher)
                throw denied();
            writable(room);
            const [assignment, sub, me] = await tx.getAll(assignmentRef(id, aid), submissionRef(id, aid, student), memberRef(id, uid));
            if (!assignment.exists || !sub.exists)
                throw missing("submission");
            const from = sub.get("state");
            const to = (0, policy_1.reviewTransition)(action, from);
            // A grade is given on accept, or changed later with "grade"; it must fit the task's grading.
            const grading = gradingOf(assignment.data());
            const grade = action === "accept" || action === "grade" ? (0, policy_1.parseGrade)(grading, data.grade) : null;
            if (action === "grade" && grading.mode !== "points")
                throw (0, policy_1.invalid)("grade");
            const at = firestore_1.Timestamp.fromMillis(clock());
            const patch = { state: to, updatedAt: at, reviewedBy: uid };
            if (grade)
                patch.grade = { ...grade, gradedAt: at, gradedBy: uid };
            if (action === "reopen")
                patch.grade = null;
            if (!(sub.get("reviewStartedAt") instanceof firestore_1.Timestamp))
                patch.reviewStartedAt = at;
            if (to === "returned")
                patch.returnedAt = at;
            if (to === "accepted")
                patch.acceptedAt = at;
            if (action === "reopen")
                patch.acceptedAt = null;
            tx.update(submissionRef(id, aid, student), patch);
            const delta = (0, policy_1.workDelta)(from, to);
            if (delta.turnedIn || delta.returned || delta.accepted) {
                const counts = assignment.get("counts");
                tx.update(assignmentRef(id, aid), {
                    "counts.turnedIn": counts.turnedIn + delta.turnedIn,
                    "counts.returned": counts.returned + delta.returned,
                    "counts.accepted": counts.accepted + delta.accepted,
                });
            }
            if (comment)
                tx.create(submissionRef(id, aid, student).collection("comments").doc(newId()), {
                    schemaVersion: 1,
                    authorUid: uid,
                    authorRole: "teacher",
                    authorName: me.get("displayName"),
                    body: comment,
                    createdAt: at,
                });
            if (action !== "start")
                audit(tx, id, {
                    type: "review_" + action,
                    actorUid: uid,
                    targetUid: student,
                    assignmentId: aid,
                    ...(grade ? { points: grade.points } : {}),
                });
            return {
                state: to,
                title: assignment.get("title"),
                classTitle: room.title,
            };
        });
        const kind = action === "return"
            ? "returned"
            : action === "accept"
                ? "accepted"
                : action === "grade"
                    ? "graded"
                    : null;
        if (kind)
            await (0, extras_1.notify)(db, [student], {
                classId: id,
                classTitle: result.classTitle,
                kind,
                title: result.title,
                assignmentId: aid,
            }, { clock, newId });
        return { state: result.state };
    }
    async function buildGradebook(id) {
        const now = clock();
        const snap = await classRef(id)
            .collection("assignments")
            .orderBy("createdAt", "asc")
            .limit(policy_1.workPolicy.listPage)
            .get();
        const tasks = snap.docs
            .filter((doc) => ["published", "closed"].includes(stateOf(doc.data())))
            .slice(-policy_1.extrasPolicy.gradebookAssignments);
        const students = (await activeStudents(id)).sort((a, b) => a.get("displayName").localeCompare(b.get("displayName"), "uz"));
        const uids = students.map((doc) => doc.id);
        const cells = {};
        for (const task of tasks) {
            const data = task.data();
            const view = assignmentView(task.id, data);
            const audience = uids.filter((student) => (0, policy_1.inAudience)(view.audience, student));
            const ref = (0, lessons_1.lessonRefOf)(data);
            const progress = ref ? await (0, lessons_1.readLessonProgress)(db, ref, audience) : null;
            const subs = !ref && audience.length
                ? await db.getAll(...audience.map((student) => submissionRef(id, task.id, student)))
                : [];
            const column = {};
            for (const student of uids)
                column[student] = null;
            audience.forEach((student, i) => {
                const overdue = view.dueAt !== null && now > view.dueAt;
                if (ref) {
                    const state = progress?.get(student)?.state ?? "not_started";
                    column[student] = {
                        status: state === "completed" ? "completed" : overdue ? "missing" : state,
                        late: false,
                        points: null,
                    };
                    return;
                }
                const sub = subs[i]?.exists ? subs[i].data() : null;
                const state = sub?.state ?? null;
                column[student] = {
                    status: state && state !== "draft" ? state : overdue ? "missing" : "not_started",
                    late: sub?.late === true,
                    points: sub?.grade && typeof sub.grade.points === "number"
                        ? sub.grade.points
                        : null,
                };
            });
            cells[task.id] = column;
        }
        return {
            assignments: tasks.map((task) => {
                const view = assignmentView(task.id, task.data());
                return {
                    assignmentId: task.id,
                    title: view.title,
                    kind: view.kind,
                    dueAt: view.dueAt,
                    maxPoints: view.grading.mode === "points" ? view.grading.maxPoints : null,
                };
            }),
            students: students.map((doc) => ({
                uid: doc.id,
                displayName: doc.get("displayName"),
            })),
            cells,
        };
    }
    async function gradebook(uid, raw) {
        const id = (0, policy_1.classId)(body(raw).classId);
        const { teacher } = await access(null, id, uid);
        if (!teacher)
            throw denied();
        return buildGradebook(id);
    }
    const statusLabel = {
        not_started: "Topshirilmagan",
        in_progress: "Jarayonda",
        turned_in: "Topshirildi",
        returned: "Qayta ishlash kerak",
        accepted: "Qabul qilindi",
        completed: "Tugatildi",
        missing: "Muddati o'tgan",
    };
    /** Pro only: the gradebook as CSV with group display names only (no emails or profile data). */
    async function exportCsv(uid, raw) {
        const id = (0, policy_1.classId)(body(raw).classId);
        const { room, teacher } = await access(null, id, uid);
        if (!teacher)
            throw denied();
        const profile = await db.collection("profiles").doc(uid).get();
        if ((0, policy_1.planOf)(profile.get("plan")) !== "pro")
            throw (0, policy_1.classroomError)("permission-denied", "pro_only");
        const book = await buildGradebook(id);
        const header = ["O'quvchi"];
        for (const task of book.assignments) {
            header.push(task.title + " (holat)");
            if (task.maxPoints !== null)
                header.push(task.title + ` (ball / ${task.maxPoints})`);
        }
        const rows = book.students.map((student) => {
            const row = [student.displayName];
            for (const task of book.assignments) {
                const cell = book.cells[task.assignmentId]?.[student.uid] ?? null;
                row.push(cell ? statusLabel[cell.status] + (cell.late ? " (kechikkan)" : "") : "Berilmagan");
                if (task.maxPoints !== null)
                    row.push(cell?.points ?? null);
            }
            return row;
        });
        const csv = [header, ...rows].map((row) => row.map(policy_1.csvCell).join(",")).join("\r\n");
        await db.runTransaction(async (tx) => {
            audit(tx, id, { type: "exported_csv", actorUid: uid });
        });
        return { filename: `${String(room.title).replace(/[^\p{L}\p{N}]+/gu, "-")}.csv`, csv };
    }
    /** Copies one of this group's tasks into another group the caller teaches, as a draft. */
    async function copy(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        const aid = assignmentId(data.assignmentId);
        const target = (0, policy_1.classId)(data.targetClassId);
        const source = await (async () => {
            const { teacher } = await access(null, id, uid);
            if (!teacher)
                throw denied();
            const snap = await assignmentRef(id, aid).get();
            if (!snap.exists || snap.get("state") === "deleted")
                throw missing("assignment");
            return snap.data();
        })();
        return db.runTransaction(async (tx) => {
            const { room, teacher } = await access(tx, target, uid);
            if (!teacher)
                throw denied();
            writable(room);
            const created = newId();
            const now = firestore_1.Timestamp.fromMillis(clock());
            tx.create(assignmentRef(target, created), {
                schemaVersion: 1,
                kind: kindOf(source),
                title: source.title,
                instructions: source.instructions,
                language: source.language,
                starterCode: source.starterCode,
                allowLate: source.allowLate,
                maxResubmissions: source.maxResubmissions,
                dueAt: null,
                grading: gradingOf(source),
                audience: { mode: "all" },
                ...((0, lessons_1.lessonRefOf)(source) ? { learning: source.learning } : {}),
                state: "draft",
                counts: { turnedIn: 0, returned: 0, accepted: 0 },
                createdBy: uid,
                createdAt: now,
                updatedAt: now,
            });
            audit(tx, target, {
                type: "assignment_copied",
                actorUid: uid,
                assignmentId: created,
                fromClassId: id,
            });
            return { classId: target, assignmentId: created };
        });
    }
    async function comment(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        const aid = assignmentId(data.assignmentId);
        const bodyText = (0, policy_1.multiline)(data.body, "body", policy_1.workPolicy.comment).trim();
        if (!bodyText)
            throw (0, policy_1.invalid)("body");
        return db.runTransaction(async (tx) => {
            const { room, teacher } = await access(tx, id, uid);
            writable(room);
            const student = teacher ? (0, policy_1.uid)(data.studentUid) : uid;
            const [sub, me, window] = await tx.getAll(submissionRef(id, aid, student), memberRef(id, uid), limitRef(uid, "comment"));
            // A thread exists once the student has turned work in at least once.
            if (!sub.exists || sub.get("version") < 1)
                throw missing("submission");
            const next = (0, policy_1.consumeWindow)(window.data(), clock(), 10 * minute, policy_1.workPolicy.commentsPer10Min);
            const at = firestore_1.Timestamp.fromMillis(clock());
            const commentId = newId();
            tx.create(submissionRef(id, aid, student).collection("comments").doc(commentId), {
                schemaVersion: 1,
                authorUid: uid,
                authorRole: teacher ? "teacher" : "student",
                authorName: me.get("displayName"),
                body: bodyText,
                createdAt: at,
            });
            tx.set(limitRef(uid, "comment"), next);
            return { commentId };
        });
    }
    return {
        save,
        setState,
        list,
        get,
        saveDraft,
        turnIn,
        unsubmit,
        submission,
        queue,
        review,
        gradebook,
        exportCsv,
        copy,
        comment,
    };
}
//# sourceMappingURL=work.js.map