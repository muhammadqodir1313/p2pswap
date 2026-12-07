"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notify = notify;
exports.createClassroomExtrasService = createClassroomExtrasService;
const node_crypto_1 = require("node:crypto");
const firestore_1 = require("firebase-admin/firestore");
const files_1 = require("./files");
const lessons_1 = require("./lessons");
const policy_1 = require("./policy");
const minute = 60_000;
const postIdPattern = /^[a-f0-9]{32}$/;
const denied = (reason = "role") => (0, policy_1.classroomError)("permission-denied", reason);
const missing = (reason = "classroom") => (0, policy_1.classroomError)("not-found", reason);
const millis = (value) => (value instanceof firestore_1.Timestamp ? value.toMillis() : null);
function body(raw) {
    if (raw === undefined || raw === null)
        return {};
    if (typeof raw !== "object" || Array.isArray(raw))
        throw (0, policy_1.invalid)();
    return raw;
}
/** Fan-out writes for in-app Classroom notifications (best effort, after the main transaction). */
async function notify(db, uids, entry, options) {
    const unique = [...new Set(uids)];
    const at = firestore_1.Timestamp.fromMillis(options.clock());
    for (let i = 0; i < unique.length; i += 400) {
        const batch = db.batch();
        for (const uid of unique.slice(i, i + 400))
            batch.create(db
                .collection("profiles")
                .doc(uid)
                .collection("classroom_notifications")
                .doc(options.newId()), {
                schemaVersion: 1,
                classId: entry.classId,
                classTitle: entry.classTitle,
                kind: entry.kind,
                title: entry.title,
                assignmentId: entry.assignmentId ?? null,
                createdAt: at,
                readAt: null,
            });
        await batch.commit();
    }
}
function createClassroomExtrasService(db, options = {}) {
    const clock = options.clock ?? Date.now;
    const newId = options.newId ?? (() => (0, node_crypto_1.randomBytes)(16).toString("hex"));
    const classRef = (id) => db.collection("classrooms").doc(id);
    const memberRef = (id, uid) => classRef(id).collection("members").doc(uid);
    const profile = (uid) => db.collection("profiles").doc(uid);
    const inbox = (uid) => profile(uid).collection("classroom_notifications");
    const templates = (uid) => profile(uid).collection("classroom_templates");
    async function access(id, uid) {
        const [room, member] = await db.getAll(classRef(id), memberRef(id, uid));
        if (!room.exists ||
            !member.exists ||
            member.get("state") !== "active" ||
            room.get("state") === "deleting")
            throw missing();
        const role = member.get("role");
        return {
            room: room.data(),
            member: member.data(),
            teacher: role === "owner" || role === "coteacher",
        };
    }
    async function activeStudentIds(id) {
        const snap = await classRef(id)
            .collection("members")
            .where("state", "==", "active")
            .limit(260)
            .get();
        return snap.docs.filter((doc) => doc.get("role") === "student").map((doc) => doc.id);
    }
    // ---- Posts: announcements and materials ---------------------------------------------------
    async function savePost(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        const fileIds = (0, policy_1.parseFileIds)(data.files);
        const post = (0, policy_1.parsePost)(data, fileIds.length > 0);
        const result = await db.runTransaction(async (tx) => {
            const [room, member, window] = await tx.getAll(classRef(id), memberRef(id, uid), profile(uid).collection("classroom_limits").doc("post"));
            const attached = await (0, files_1.readOwnFiles)(tx, db, id, uid, fileIds, "post");
            if (!room.exists || !member.exists || member.get("state") !== "active")
                throw missing();
            if (!["owner", "coteacher"].includes(member.get("role")))
                throw denied();
            if (room.get("state") !== "active")
                throw (0, policy_1.classroomError)("failed-precondition", "class_state");
            const next = (0, policy_1.consumeWindow)(window.data(), clock(), 10 * minute, policy_1.extrasPolicy.postsPer10Min);
            const postId = newId();
            const now = firestore_1.Timestamp.fromMillis(clock());
            const files = (0, files_1.bindFiles)(tx, attached, "post", postId, now);
            tx.create(classRef(id).collection("posts").doc(postId), {
                schemaVersion: 1,
                ...post,
                files,
                authorUid: uid,
                authorName: member.get("displayName"),
                createdAt: now,
                deletedAt: null,
            });
            tx.set(profile(uid).collection("classroom_limits").doc("post"), next);
            tx.create(classRef(id).collection("audit").doc(newId()), {
                schemaVersion: 1,
                at: now,
                type: "post_" + post.kind,
                actorUid: uid,
                postId,
            });
            return { postId, classTitle: room.get("title") };
        });
        if (post.kind === "announcement")
            await notify(db, await activeStudentIds(id), {
                classId: id,
                classTitle: result.classTitle,
                kind: "announcement",
                title: post.title || post.body.slice(0, 80),
            }, { clock, newId });
        return { postId: result.postId };
    }
    async function deletePost(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        if (typeof data.postId !== "string" || !postIdPattern.test(data.postId))
            throw (0, policy_1.invalid)("postId");
        const postId = data.postId;
        const result = await db.runTransaction(async (tx) => {
            const [member, post] = await tx.getAll(memberRef(id, uid), classRef(id).collection("posts").doc(postId));
            if (!member.exists || member.get("state") !== "active")
                throw missing();
            if (!["owner", "coteacher"].includes(member.get("role")))
                throw denied();
            if (!post.exists || post.get("deletedAt"))
                throw missing("post");
            // Co-teachers remove their own posts; the owner removes any.
            if (member.get("role") !== "owner" && post.get("authorUid") !== uid)
                throw denied();
            const now = firestore_1.Timestamp.fromMillis(clock());
            tx.update(post.ref, { deletedAt: now, body: "", link: "", title: "", files: [] });
            tx.create(classRef(id).collection("audit").doc(newId()), {
                schemaVersion: 1,
                at: now,
                type: "post_deleted",
                actorUid: uid,
                postId,
            });
            return {
                postId,
                files: (Array.isArray(post.get("files")) ? post.get("files") : []),
            };
        });
        // A deleted post's files are removed for good, and the group's storage is freed.
        let freed = 0;
        for (const item of result.files)
            freed += await (0, files_1.deleteFileData)(db, id, item.fileId);
        if (freed > 0)
            await db.runTransaction(async (tx) => {
                const room = await tx.get(classRef(id));
                const used = room.get("usage.bytes") ?? 0;
                tx.update(classRef(id), { "usage.bytes": Math.max(0, used - freed) });
            });
        return { postId };
    }
    async function listPosts(uid, raw) {
        const id = (0, policy_1.classId)(body(raw).classId);
        const { teacher } = await access(id, uid);
        const snap = await classRef(id)
            .collection("posts")
            .orderBy("createdAt", "desc")
            .limit(policy_1.extrasPolicy.postsPage)
            .get();
        return {
            canPost: teacher,
            posts: snap.docs
                .filter((doc) => !doc.get("deletedAt"))
                .map((doc) => ({
                postId: doc.id,
                kind: doc.get("kind"),
                title: doc.get("title"),
                body: doc.get("body"),
                link: doc.get("link"),
                files: (Array.isArray(doc.get("files")) ? doc.get("files") : []),
                authorName: doc.get("authorName"),
                mine: doc.get("authorUid") === uid,
                createdAt: millis(doc.get("createdAt")),
            })),
        };
    }
    // ---- Notifications -------------------------------------------------------------------------
    /** Derived reminders: published work due within 24 hours that this student has not finished. */
    async function dueSoon(uid) {
        const now = clock();
        const index = await profile(uid)
            .collection("classroom_index")
            .where("role", "==", "student")
            .where("state", "==", "active")
            .limit(20)
            .get();
        const items = [];
        for (const entry of index.docs) {
            const classId = entry.id;
            const due = await classRef(classId)
                .collection("assignments")
                .where("dueAt", ">", firestore_1.Timestamp.fromMillis(now))
                .where("dueAt", "<=", firestore_1.Timestamp.fromMillis(now + policy_1.extrasPolicy.dueSoonMs))
                .limit(20)
                .get();
            const open = due.docs.filter((doc) => {
                const state = (0, policy_1.effectiveState)(doc.get("state"), millis(doc.get("publishAt")), now);
                return state === "published" && (0, policy_1.inAudience)(doc.get("audience"), uid);
            });
            if (!open.length)
                continue;
            const subs = await db.getAll(...open.map((doc) => classRef(classId).collection("submissions").doc(`${doc.id}__${uid}`)));
            for (const [i, doc] of open.entries()) {
                const ref = (0, lessons_1.lessonRefOf)(doc.data());
                const done = ref
                    ? (await (0, lessons_1.readLessonProgress)(db, ref, [uid])).get(uid)?.state === "completed"
                    : ["turned_in", "accepted"].includes(subs[i]?.get("state"));
                if (!done)
                    items.push({
                        notificationId: "due_" + doc.id,
                        classId,
                        classTitle: entry.get("title"),
                        kind: "due_soon",
                        title: doc.get("title"),
                        assignmentId: doc.id,
                        createdAt: millis(doc.get("dueAt")),
                        readAt: null,
                    });
            }
        }
        return items;
    }
    async function notifications(uid) {
        const snap = await inbox(uid)
            .orderBy("createdAt", "desc")
            .limit(policy_1.extrasPolicy.notificationsPage)
            .get();
        const stored = snap.docs.map((doc) => ({
            notificationId: doc.id,
            classId: doc.get("classId"),
            classTitle: doc.get("classTitle"),
            kind: doc.get("kind"),
            title: doc.get("title"),
            assignmentId: doc.get("assignmentId") ?? null,
            createdAt: millis(doc.get("createdAt")),
            readAt: millis(doc.get("readAt")),
        }));
        const reminders = await dueSoon(uid);
        return {
            unread: stored.filter((item) => item.readAt === null).length + reminders.length,
            items: [...reminders, ...stored],
        };
    }
    async function markRead(uid, raw) {
        const data = body(raw);
        const ids = data.all === true
            ? null
            : Array.isArray(data.ids) && data.ids.length <= policy_1.extrasPolicy.notificationsPage
                ? data.ids
                : null;
        if (ids === null && data.all !== true)
            throw (0, policy_1.invalid)("ids");
        if (ids && !ids.every((id) => typeof id === "string" && postIdPattern.test(id)))
            throw (0, policy_1.invalid)("ids");
        const at = firestore_1.Timestamp.fromMillis(clock());
        const refs = ids
            ? ids.map((id) => inbox(uid).doc(id))
            : (await inbox(uid).where("readAt", "==", null).limit(200).get()).docs.map((d) => d.ref);
        const snaps = refs.length ? await db.getAll(...refs) : [];
        const batch = db.batch();
        let count = 0;
        for (const snap of snaps)
            if (snap.exists && snap.get("readAt") === null) {
                batch.update(snap.ref, { readAt: at });
                count++;
            }
        if (count)
            await batch.commit();
        return { marked: count };
    }
    // ---- Templates -----------------------------------------------------------------------------
    const templateFields = [
        "kind",
        "title",
        "instructions",
        "language",
        "starterCode",
        "allowLate",
        "maxResubmissions",
        "learning",
        "grading",
    ];
    /** Saves one of the teacher's assignments as a personal template (no dates, no audience). */
    async function saveTemplate(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        if (typeof data.assignmentId !== "string" || !postIdPattern.test(data.assignmentId))
            throw (0, policy_1.invalid)("assignmentId");
        const { teacher } = await access(id, uid);
        if (!teacher)
            throw denied();
        const source = await classRef(id).collection("assignments").doc(data.assignmentId).get();
        if (!source.exists || source.get("state") === "deleted")
            throw missing("assignment");
        const count = (await templates(uid).count().get()).data().count;
        if (count >= policy_1.extrasPolicy.templatesMax)
            throw (0, policy_1.classroomError)("resource-exhausted", "template_limit");
        const templateId = newId();
        const copy = { schemaVersion: 1, createdAt: firestore_1.Timestamp.fromMillis(clock()) };
        for (const field of templateFields)
            copy[field] = source.get(field) ?? null;
        await templates(uid).doc(templateId).create(copy);
        return { templateId };
    }
    async function listTemplates(uid) {
        const snap = await templates(uid)
            .orderBy("createdAt", "desc")
            .limit(policy_1.extrasPolicy.templatesMax)
            .get();
        return {
            templates: snap.docs.map((doc) => {
                const item = { templateId: doc.id, createdAt: millis(doc.get("createdAt")) };
                for (const field of templateFields)
                    item[field] = doc.get(field) ?? null;
                const learning = doc.get("learning");
                item.learning = learning
                    ? { releaseId: learning.releaseId, lessonId: learning.lessonId }
                    : null;
                return item;
            }),
        };
    }
    async function deleteTemplate(uid, raw) {
        const data = body(raw);
        if (typeof data.templateId !== "string" || !postIdPattern.test(data.templateId))
            throw (0, policy_1.invalid)("templateId");
        await templates(uid).doc(data.templateId).delete();
        return { templateId: data.templateId };
    }
    return {
        savePost,
        deletePost,
        listPosts,
        notifications,
        markRead,
        saveTemplate,
        listTemplates,
        deleteTemplate,
    };
}
//# sourceMappingURL=extras.js.map