"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createClassroomWorkService = createClassroomWorkService;
const node_crypto_1 = require("node:crypto");
const firestore_1 = require("firebase-admin/firestore");
const policy_1 = require("./policy");
const lessons_1 = require("./lessons");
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
const contentOf = (data) => ({
    text: typeof data?.text === "string" ? data.text : "",
    code: typeof data?.code === "string" ? data.code : "",
    link: typeof data?.link === "string" ? data.link : "",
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
        if (!room.exists || !member.exists || member.get("state") !== "active")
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
            state: data.state,
            publishedAt: millis(data.publishedAt),
            createdAt: millis(data.createdAt),
        };
    }
    const assignmentRules = (data) => ({
        state: data.state,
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
        const due = (0, policy_1.dueAt)(data.dueAt, clock());
        fields.dueAt = due === null ? null : firestore_1.Timestamp.fromMillis(due);
        if (learning) {
            // A lesson has no editor or turn-in: progress comes from the Learning enrollment.
            Object.assign(fields, { language: "text", starterCode: "", maxResubmissions: 0, learning });
        }
        return db.runTransaction(async (tx) => {
            const { room, teacher } = await access(tx, id, uid);
            if (!teacher)
                throw denied();
            writable(room);
            const now = firestore_1.Timestamp.fromMillis(clock());
            if (existing) {
                const current = await tx.get(assignmentRef(id, existing));
                if (!current.exists || current.get("state") === "deleted")
                    throw missing("assignment");
                if (kindOf(current.data()) !== kind)
                    throw (0, policy_1.invalid)("kind");
                // After publishing, the language, starter code and pinned lesson are fixed for fairness.
                const patch = current.get("state") === "draft"
                    ? fields
                    : {
                        ...fields,
                        language: current.get("language"),
                        starterCode: current.get("starterCode"),
                        ...(learning ? { learning: current.get("learning") } : {}),
                    };
                tx.update(assignmentRef(id, existing), { ...patch, updatedAt: now });
                audit(tx, id, { type: "assignment_updated", actorUid: uid, assignmentId: existing });
                return { assignmentId: existing };
            }
            const created = newId();
            tx.create(assignmentRef(id, created), {
                schemaVersion: 1,
                kind,
                ...fields,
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
        const to = (0, policy_1.oneOf)(data.state, ["published", "closed", "deleted"], "state");
        return db.runTransaction(async (tx) => {
            const { room, teacher } = await access(tx, id, uid);
            if (!teacher)
                throw denied();
            writable(room);
            const current = await tx.get(assignmentRef(id, aid));
            if (!current.exists || current.get("state") === "deleted")
                throw missing("assignment");
            const from = current.get("state");
            const allowed = {
                published: ["draft", "closed"],
                closed: ["published"],
                deleted: ["draft", "published", "closed"],
            };
            if (!allowed[to].includes(from))
                throw (0, policy_1.classroomError)("failed-precondition", "assignment_state");
            const now = firestore_1.Timestamp.fromMillis(clock());
            tx.update(assignmentRef(id, aid), {
                state: to,
                updatedAt: now,
                ...(to === "published" && !current.get("publishedAt") ? { publishedAt: now } : {}),
            });
            audit(tx, id, { type: "assignment_" + to, actorUid: uid, assignmentId: aid });
            return { assignmentId: aid, state: to };
        });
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
        const visible = snap.docs.filter((doc) => teacher ? doc.get("state") !== "deleted" : ["published", "closed"].includes(doc.get("state")));
        if (teacher) {
            const students = await activeStudents(id);
            const uids = students.map((doc) => doc.id);
            const now = clock();
            const assignments = await Promise.all(visible.map(async (doc) => {
                const view = assignmentView(doc.id, doc.data());
                const counts = doc.get("counts");
                const ref = (0, lessons_1.lessonRefOf)(doc.data());
                if (ref && view.state !== "draft") {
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
        };
    }
    async function get(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        const aid = assignmentId(data.assignmentId);
        const { teacher } = await access(null, id, uid);
        const snap = await assignmentRef(id, aid).get();
        const state = snap.get("state");
        if (!snap.exists || state === "deleted" || (!teacher && state === "draft"))
            throw missing("assignment");
        const assignment = assignmentView(aid, snap.data());
        const now = clock();
        const ref = (0, lessons_1.lessonRefOf)(snap.data());
        if (teacher) {
            const students = await activeStudents(id);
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
            assignment,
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
            const [assignment, sub, window] = await tx.getAll(assignmentRef(id, aid), submissionRef(id, aid, uid), limitRef(uid, "draft"));
            if (!assignment.exists || assignment.get("state") !== "published")
                throw (0, policy_1.classroomError)("failed-precondition", "assignment_state");
            if (kindOf(assignment.data()) !== "practical_task")
                throw (0, policy_1.classroomError)("failed-precondition", "kind");
            const state = sub.exists ? sub.get("state") : null;
            if (state === "turned_in" || state === "accepted")
                throw (0, policy_1.classroomError)("failed-precondition", "submission_state");
            const next = (0, policy_1.consumeWindow)(window.data(), clock(), minute, policy_1.workPolicy.draftsPerMinute);
            const now = firestore_1.Timestamp.fromMillis(clock());
            tx.set(draftRef(id, aid, uid), { schemaVersion: 1, ...content, updatedAt: now });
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
            const [assignment, sub] = await tx.getAll(assignmentRef(id, aid), submissionRef(id, aid, uid));
            if (!assignment.exists)
                throw missing("assignment");
            if (kindOf(assignment.data()) !== "practical_task")
                throw (0, policy_1.classroomError)("failed-precondition", "kind");
            const rules = assignmentRules(assignment.data());
            const from = sub.exists ? sub.get("state") : null;
            const resubmissions = sub.exists ? sub.get("resubmissions") : 0;
            const now = clock();
            (0, policy_1.assertCanTurnIn)(rules, from ? { state: from, resubmissions } : null, now);
            const version = (sub.exists ? sub.get("version") : 0) + 1;
            const late = (0, policy_1.isLate)(now, rules.dueAt);
            const at = firestore_1.Timestamp.fromMillis(now);
            tx.create(submissionRef(id, aid, uid).collection("versions").doc(String(version)), {
                schemaVersion: 1,
                number: version,
                ...content,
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
        return db.runTransaction(async (tx) => {
            const { room, teacher } = await access(tx, id, uid);
            if (!teacher)
                throw denied();
            writable(room);
            const [assignment, sub, me] = await tx.getAll(assignmentRef(id, aid), submissionRef(id, aid, student), memberRef(id, uid));
            if (!assignment.exists || !sub.exists)
                throw missing("submission");
            const from = sub.get("state");
            const to = (0, policy_1.reviewTransition)(action, from);
            const at = firestore_1.Timestamp.fromMillis(clock());
            const patch = { state: to, updatedAt: at, reviewedBy: uid };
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
                });
            return { state: to };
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
        comment,
    };
}
//# sourceMappingURL=work.js.map