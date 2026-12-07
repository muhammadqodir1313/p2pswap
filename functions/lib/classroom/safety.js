"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createClassroomSafetyService = createClassroomSafetyService;
const node_crypto_1 = require("node:crypto");
const firestore_1 = require("firebase-admin/firestore");
const files_1 = require("./files");
const class_only_1 = require("./class-only");
const policy_1 = require("./policy");
const day = 24 * 3_600_000;
const missing = (what = "classroom") => (0, policy_1.classroomError)("not-found", what);
const denied = (reason = "role") => (0, policy_1.classroomError)("permission-denied", reason);
const millis = (value) => (value instanceof firestore_1.Timestamp ? value.toMillis() : null);
function body(raw) {
    if (raw === undefined || raw === null)
        return {};
    if (typeof raw !== "object" || Array.isArray(raw))
        throw (0, policy_1.invalid)();
    return raw;
}
const reportIdPattern = /^[a-f0-9]{32}$/;
/** Deletes every document a query returns, in pages (used by erasure and the purge). */
async function deleteAll(db, query, page = 200) {
    let removed = 0;
    for (;;) {
        const snap = await query.limit(page).get();
        if (snap.empty)
            return removed;
        const batch = db.batch();
        for (const doc of snap.docs)
            batch.delete(doc.ref);
        await batch.commit();
        removed += snap.size;
        if (snap.size < page)
            return removed;
    }
}
function createClassroomSafetyService(db, options = {}) {
    const clock = options.clock ?? Date.now;
    const newId = options.newId ?? (() => (0, node_crypto_1.randomBytes)(16).toString("hex"));
    const classRef = (id) => db.collection("classrooms").doc(id);
    const memberRef = (id, uid) => classRef(id).collection("members").doc(uid);
    const profile = (uid) => db.collection("profiles").doc(uid);
    const reportRef = (id) => db.collection("classroom_reports").doc(id);
    const teacherRef = (uid) => db.collection("classroom_teachers").doc(uid);
    const auditRef = (id) => classRef(id).collection("audit").doc(newId());
    // ---- Owner: delete (30-day soft delete) and cancel ---------------------------------------
    async function deleteGroup(uid, raw, authSeconds) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        (0, policy_1.assertFreshAuth)(authSeconds, clock());
        return db.runTransaction(async (tx) => {
            const [room, member, teacher] = await tx.getAll(classRef(id), memberRef(id, uid), teacherRef(uid));
            if (!room.exists || !member.exists)
                throw missing();
            if (member.get("role") !== "owner" || member.get("state") !== "active")
                throw denied();
            const from = room.get("state");
            // A frozen group stays as evidence until an admin unfreezes it.
            if (from !== "active" && from !== "archived")
                throw (0, policy_1.classroomError)("failed-precondition", "class_state");
            if (typeof data.confirmTitle !== "string" || data.confirmTitle.trim() !== room.get("title"))
                throw (0, policy_1.invalid)("confirm");
            const now = clock();
            const at = firestore_1.Timestamp.fromMillis(now);
            const purgeAfter = firestore_1.Timestamp.fromMillis(now + policy_1.safetyPolicy.deleteGraceDays * day);
            tx.update(room.ref, {
                state: "deleting",
                deletingFrom: from,
                deletedAt: at,
                purgeAfter,
                updatedAt: at,
            });
            if (from === "active") {
                const owned = Number.isSafeInteger(teacher.get("ownedGroups"))
                    ? teacher.get("ownedGroups")
                    : 0;
                tx.set(teacherRef(uid), { ownedGroups: Math.max(0, owned - 1) }, { merge: true });
            }
            tx.create(auditRef(id), { schemaVersion: 1, at, type: "delete_requested", actorUid: uid });
            return { classId: id, state: "deleting", purgeAfter: purgeAfter.toMillis() };
        });
    }
    /** Within the 30 days the owner can bring the group back; it returns archived (read-only). */
    async function cancelDelete(uid, raw) {
        const id = (0, policy_1.classId)(body(raw).classId);
        return db.runTransaction(async (tx) => {
            const [room, member] = await tx.getAll(classRef(id), memberRef(id, uid));
            if (!room.exists || !member.exists)
                throw missing();
            if (member.get("role") !== "owner" || member.get("state") !== "active")
                throw denied();
            if (room.get("state") !== "deleting")
                throw (0, policy_1.classroomError)("failed-precondition", "class_state");
            const at = firestore_1.Timestamp.fromMillis(clock());
            tx.update(room.ref, {
                state: "archived",
                archivedAt: at,
                deletingFrom: null,
                deletedAt: null,
                purgeAfter: null,
                updatedAt: at,
            });
            tx.create(auditRef(id), { schemaVersion: 1, at, type: "delete_cancelled", actorUid: uid });
            return { classId: id, state: "archived" };
        });
    }
    // ---- Members: report a group or teacher ----------------------------------------------------
    async function report(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        const reason = (0, policy_1.oneOf)(data.reason, policy_1.reportReasons, "reason");
        const details = (0, policy_1.multiline)(data.details, "details", policy_1.safetyPolicy.reportDetails).trim();
        if (reason === "other" && !details)
            throw (0, policy_1.invalid)("details");
        return db.runTransaction(async (tx) => {
            const [room, member, window] = await tx.getAll(classRef(id), memberRef(id, uid), profile(uid).collection("classroom_limits").doc("report"));
            // Any current or former member may report; strangers cannot (they never saw the group).
            if (!room.exists || !member.exists)
                throw missing();
            const next = (0, policy_1.consumeWindow)(window.data(), clock(), day, policy_1.safetyPolicy.reportsPerDay);
            const reportId = newId();
            const at = firestore_1.Timestamp.fromMillis(clock());
            tx.create(reportRef(reportId), {
                schemaVersion: 1,
                classId: id,
                classTitle: room.get("title"),
                ownerUid: room.get("ownerUid"),
                reporterUid: uid,
                reporterRole: member.get("role"),
                reason,
                details,
                status: "open",
                createdAt: at,
                updatedAt: at,
            });
            tx.set(profile(uid).collection("classroom_limits").doc("report"), next);
            // The group's teachers are not told who reported; nothing is written to the group audit.
            return { reportId };
        });
    }
    // ---- Admin: reports, freeze, audit -------------------------------------------------------
    function requireAdmin(isAdmin) {
        if (!isAdmin)
            throw denied("admin");
    }
    async function adminReports(isAdmin, raw) {
        requireAdmin(isAdmin);
        const status = (0, policy_1.oneOf)(body(raw).status ?? "open", ["open", "all"], "status");
        const base = db.collection("classroom_reports");
        const snap = await (status === "open" ? base.where("status", "==", "open") : base)
            .orderBy("createdAt", "desc")
            .limit(policy_1.safetyPolicy.reportsPage)
            .get();
        const rooms = snap.empty
            ? []
            : await db.getAll(...snap.docs.map((doc) => classRef(doc.get("classId"))));
        return {
            reports: snap.docs.map((doc, i) => ({
                reportId: doc.id,
                classId: doc.get("classId"),
                classTitle: doc.get("classTitle"),
                classState: rooms[i]?.get("state") ?? null,
                reporterRole: doc.get("reporterRole"),
                reason: doc.get("reason"),
                details: doc.get("details"),
                status: doc.get("status"),
                resolution: doc.get("resolution") ?? null,
                createdAt: millis(doc.get("createdAt")),
            })),
        };
    }
    /** Freeze makes a group read-only for everyone and blocks joins; unfreeze restores the state. */
    async function adminFreeze(admin, raw) {
        requireAdmin(admin.isAdmin);
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        if (typeof data.frozen !== "boolean")
            throw (0, policy_1.invalid)("frozen");
        const frozen = data.frozen;
        return db.runTransaction(async (tx) => {
            const room = await tx.get(classRef(id));
            if (!room.exists)
                throw missing();
            const state = room.get("state");
            const at = firestore_1.Timestamp.fromMillis(clock());
            if (frozen) {
                if (state === "frozen")
                    return { classId: id, state };
                tx.update(room.ref, { state: "frozen", frozenFrom: state, frozenAt: at, updatedAt: at });
            }
            else {
                if (state !== "frozen")
                    throw (0, policy_1.classroomError)("failed-precondition", "class_state");
                const back = room.get("frozenFrom") ?? "archived";
                tx.update(room.ref, { state: back, frozenFrom: null, frozenAt: null, updatedAt: at });
            }
            tx.create(auditRef(id), {
                schemaVersion: 1,
                at,
                type: frozen ? "admin_frozen" : "admin_unfrozen",
                actorUid: admin.uid,
            });
            return { classId: id, state: frozen ? "frozen" : room.get("frozenFrom") };
        });
    }
    async function adminResolve(admin, raw) {
        requireAdmin(admin.isAdmin);
        const data = body(raw);
        if (typeof data.reportId !== "string" || !reportIdPattern.test(data.reportId))
            throw (0, policy_1.invalid)("reportId");
        const resolution = (0, policy_1.oneOf)(data.resolution, ["resolved", "dismissed"], "resolution");
        const note = (0, policy_1.multiline)(data.note, "note", policy_1.safetyPolicy.reportDetails).trim();
        const ref = reportRef(data.reportId);
        return db.runTransaction(async (tx) => {
            const snap = await tx.get(ref);
            if (!snap.exists)
                throw missing("report");
            const at = firestore_1.Timestamp.fromMillis(clock());
            tx.update(ref, {
                status: "closed",
                resolution,
                note,
                resolvedBy: admin.uid,
                resolvedAt: at,
                updatedAt: at,
            });
            return { reportId: snap.id, status: "closed", resolution };
        });
    }
    /** The audit log is read only while handling a report about that group. */
    async function adminAudit(isAdmin, raw) {
        requireAdmin(isAdmin);
        const data = body(raw);
        if (typeof data.reportId !== "string" || !reportIdPattern.test(data.reportId))
            throw (0, policy_1.invalid)("reportId");
        const reportSnap = await reportRef(data.reportId).get();
        if (!reportSnap.exists)
            throw missing("report");
        const id = reportSnap.get("classId");
        const snap = await classRef(id)
            .collection("audit")
            .orderBy("at", "desc")
            .limit(policy_1.safetyPolicy.auditPage)
            .get();
        return {
            classId: id,
            entries: snap.docs.map((doc) => ({
                type: doc.get("type"),
                at: millis(doc.get("at")),
                actorUid: doc.get("actorUid") ?? null,
                targetUid: doc.get("targetUid") ?? null,
                assignmentId: doc.get("assignmentId") ?? null,
            })),
        };
    }
    // ---- Server: purge -------------------------------------------------------------------------
    /** Hard-deletes one group: index entries, inbox items, codes, then the group and everything in it. */
    async function purgeGroup(id) {
        const members = await classRef(id).collection("members").get();
        for (const member of members.docs) {
            await profile(member.id).collection("classroom_index").doc(id).delete();
            await deleteAll(db, profile(member.id).collection("classroom_notifications").where("classId", "==", id));
        }
        await deleteAll(db, db.collection("classroom_codes").where("classId", "==", id));
        await db.recursiveDelete(classRef(id));
        // Class-only mode: students lose this group's protection only once the group is gone.
        await (0, class_only_1.syncUids)(db, members.docs.filter((doc) => doc.get("role") === "student").map((doc) => doc.id), clock());
    }
    /**
     * The scheduled purge: groups whose 30 days have passed, and uploads left unattached for more
     * than 24 hours. A frozen group is never purged (its state is "frozen", not "deleting").
     */
    async function purgeDue() {
        const now = firestore_1.Timestamp.fromMillis(clock());
        const due = await db
            .collection("classrooms")
            .where("state", "==", "deleting")
            .where("purgeAfter", "<=", now)
            .limit(policy_1.safetyPolicy.purgeGroupsPerRun)
            .get();
        for (const room of due.docs)
            await purgeGroup(room.id);
        const stale = await db
            .collectionGroup("files")
            .where("binding", "==", "staged")
            .where("stagedAt", "<=", firestore_1.Timestamp.fromMillis(clock() - policy_1.filePolicy.stagedTtlMs))
            .limit(100)
            .get();
        let files = 0;
        for (const doc of stale.docs) {
            const classId = doc.ref.parent.parent?.id;
            if (!classId || doc.ref.parent.parent?.parent.id !== "classrooms")
                continue;
            const freed = await (0, files_1.deleteFileData)(db, classId, doc.id);
            await db.runTransaction(async (tx) => {
                const room = await tx.get(classRef(classId));
                if (!room.exists)
                    return;
                const used = room.get("usage.bytes") ?? 0;
                tx.update(room.ref, { "usage.bytes": Math.max(0, used - freed) });
            });
            files++;
        }
        return { groups: due.size, files };
    }
    // ---- Erasure ------------------------------------------------------------------------------
    async function eraseStudentIn(id, uid) {
        const subs = await classRef(id).collection("submissions").where("studentUid", "==", uid).get();
        for (const sub of subs.docs) {
            await deleteAll(db, sub.ref.collection("versions"));
            await deleteAll(db, sub.ref.collection("comments"));
            await db.runTransaction(async (tx) => {
                const [current, assignment] = await tx.getAll(sub.ref, classRef(id)
                    .collection("assignments")
                    .doc(sub.get("assignmentId")));
                if (!current.exists)
                    return;
                const state = current.get("state");
                if (assignment.exists && state !== "draft") {
                    // Reverse this record's contribution so group counters stay truthful.
                    const counts = assignment.get("counts");
                    const delta = (0, policy_1.workDelta)(state, "draft");
                    tx.update(assignment.ref, {
                        "counts.turnedIn": Math.max(0, counts.turnedIn + delta.turnedIn),
                        "counts.returned": Math.max(0, counts.returned + delta.returned),
                        "counts.accepted": Math.max(0, counts.accepted + delta.accepted),
                    });
                }
                tx.delete(current.ref);
            });
        }
        const assignments = await classRef(id).collection("assignments").select().get();
        for (const assignment of assignments.docs)
            await classRef(id).collection("drafts").doc(`${assignment.id}__${uid}`).delete();
        // Phase 7: the student's attendance marks go too; the days stay for the rest of the group.
        const days = await classRef(id).collection("attendance").get();
        const batch = db.batch();
        for (const day of days.docs)
            if (day.get(`marks.${uid}`) !== undefined)
                batch.update(day.ref, { [`marks.${uid}`]: firestore_1.FieldValue.delete() });
        await batch.commit();
    }
    async function eraseFilesIn(id, uid) {
        const files = await classRef(id).collection("files").where("ownerUid", "==", uid).get();
        let freed = 0;
        for (const doc of files.docs)
            freed += await (0, files_1.deleteFileData)(db, id, doc.id);
        return freed;
    }
    /**
     * Removes one person's Classroom data (PRIVACY_AND_SAFETY.md): a student's drafts, versions,
     * comments, files and submission records go; a co-teacher's name is replaced on what they
     * wrote; their membership becomes "left" under a neutral name; their own profile-side
     * Classroom documents are deleted. The audit log keeps opaque ids for safety handling.
     * An owner must delete their groups first. Exported for a future account-deletion hook.
     */
    async function eraseUser(uid) {
        const index = await profile(uid).collection("classroom_index").get();
        const rooms = index.empty ? [] : await db.getAll(...index.docs.map((doc) => classRef(doc.id)));
        for (const [i, entry] of index.docs.entries()) {
            const room = rooms[i];
            if (entry.get("role") === "owner" &&
                room?.exists &&
                room.get("state") !== "deleting" &&
                room.get("ownerUid") === uid)
                throw (0, policy_1.classroomError)("failed-precondition", "owner_groups");
        }
        let groups = 0;
        for (const [i, entry] of index.docs.entries()) {
            const id = entry.id;
            const room = rooms[i];
            if (room?.exists) {
                const member = await memberRef(id, uid).get();
                const role = member.get("role");
                if (role === "student")
                    await eraseStudentIn(id, uid);
                if (role === "coteacher") {
                    const comments = await db.collectionGroup("comments").where("authorUid", "==", uid).get();
                    const batch = db.batch();
                    for (const doc of comments.docs)
                        if (doc.ref.path.startsWith(`classrooms/${id}/`))
                            batch.update(doc.ref, { authorName: policy_1.safetyPolicy.erasedTeacherName });
                    const posts = await classRef(id).collection("posts").where("authorUid", "==", uid).get();
                    for (const doc of posts.docs)
                        batch.update(doc.ref, { authorName: policy_1.safetyPolicy.erasedTeacherName });
                    await batch.commit();
                }
                const freed = await eraseFilesIn(id, uid);
                if (member.exists)
                    await db.runTransaction(async (tx) => {
                        const [current, fresh] = await tx.getAll(memberRef(id, uid), classRef(id));
                        if (!current.exists || !fresh.exists)
                            return;
                        const state = current.get("state");
                        const counts = { ...fresh.get("counts") };
                        if (role === "student" && state === "active")
                            counts.students = Math.max(0, counts.students - 1);
                        if (role === "student" && state === "pending")
                            counts.pending = Math.max(0, counts.pending - 1);
                        if (role === "coteacher" && state === "active")
                            counts.coTeachers = Math.max(0, counts.coTeachers - 1);
                        if (role === "student")
                            counts.erased = (counts.erased ?? 0) + 1;
                        const at = firestore_1.Timestamp.fromMillis(clock());
                        tx.update(current.ref, {
                            state: state === "removed" ? "removed" : "left",
                            displayName: role === "student"
                                ? policy_1.safetyPolicy.erasedStudentName
                                : policy_1.safetyPolicy.erasedTeacherName,
                            erasedAt: at,
                            endedAt: current.get("endedAt") ?? at,
                        });
                        const used = fresh.get("usage.bytes") ?? 0;
                        tx.update(fresh.ref, {
                            counts,
                            "usage.bytes": Math.max(0, used - freed),
                            updatedAt: at,
                        });
                        tx.create(auditRef(id), { schemaVersion: 1, at, type: "member_erased", actorUid: uid });
                    });
                groups++;
            }
            await entry.ref.delete();
        }
        for (const name of [
            "classroom_notifications",
            "classroom_templates",
            "classroom_limits",
            "classroom_operations",
            "classroom_private",
        ])
            await deleteAll(db, profile(uid).collection(name));
        const teacher = await teacherRef(uid).get();
        if (teacher.exists && !(teacher.get("ownedGroups") ?? 0))
            await teacher.ref.delete();
        await (0, class_only_1.syncStudent)(db, uid, clock());
        return { groups };
    }
    /** The person's own request: fresh sign-in (5 minutes) and an explicit confirmation. */
    async function eraseMine(uid, raw, authSeconds) {
        if (body(raw).confirm !== true)
            throw (0, policy_1.invalid)("confirm");
        (0, policy_1.assertFreshAuth)(authSeconds, clock());
        return eraseUser(uid);
    }
    return {
        deleteGroup,
        cancelDelete,
        report,
        adminReports,
        adminFreeze,
        adminResolve,
        adminAudit,
        purgeDue,
        purgeGroup,
        eraseUser,
        eraseMine,
    };
}
//# sourceMappingURL=safety.js.map