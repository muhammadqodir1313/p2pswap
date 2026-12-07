"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileSummary = void 0;
exports.fileRefs = fileRefs;
exports.readOwnFiles = readOwnFiles;
exports.bindFiles = bindFiles;
exports.unbindFiles = unbindFiles;
exports.deleteFileData = deleteFileData;
exports.createClassroomFileService = createClassroomFileService;
const node_crypto_1 = require("node:crypto");
const firestore_1 = require("firebase-admin/firestore");
const policy_1 = require("./policy");
const minute = 60_000;
const missing = (what = "file") => (0, policy_1.classroomError)("not-found", what);
const denied = () => (0, policy_1.classroomError)("permission-denied", "role");
function body(raw) {
    if (raw === undefined || raw === null)
        return {};
    if (typeof raw !== "object" || Array.isArray(raw))
        throw (0, policy_1.invalid)();
    return raw;
}
const fileSummary = (id, data) => ({
    fileId: id,
    name: data.name,
    label: data.label,
    size: data.size,
});
exports.fileSummary = fileSummary;
function fileRefs(db) {
    const classRef = (id) => db.collection("classrooms").doc(id);
    return {
        file: (classId, fileId) => classRef(classId).collection("files").doc(fileId),
        blob: (classId, fileId, n) => classRef(classId).collection("file_blobs").doc(`${fileId}_${n}`),
    };
}
/**
 * Reads the caller's files for an attach inside a transaction (reads only). Each must belong to
 * the caller, to this group and purpose, and not be deleted. Returns the snapshots in order.
 */
async function readOwnFiles(tx, db, classId, uid, ids, purpose, assignmentId) {
    if (ids.length === 0)
        return [];
    const { file } = fileRefs(db);
    const snaps = await tx.getAll(...ids.map((id) => file(classId, id)));
    for (const snap of snaps) {
        if (!snap.exists ||
            snap.get("ownerUid") !== uid ||
            snap.get("purpose") !== purpose ||
            snap.get("binding") === "deleted" ||
            (assignmentId !== undefined && snap.get("assignmentId") !== assignmentId))
            throw (0, policy_1.invalid)("files");
    }
    return snaps;
}
/** Writes the new binding for attached files and returns their summaries (writes only). */
function bindFiles(tx, snaps, binding, target, at) {
    return snaps.map((snap) => {
        // A file already in a turned-in version stays readable by teachers ("version" never drops).
        const keep = snap.get("binding") === "version" && binding === "draft";
        tx.update(snap.ref, {
            binding: keep ? "version" : binding,
            target,
            stagedAt: null,
            updatedAt: at,
        });
        return (0, exports.fileSummary)(snap.id, snap.data());
    });
}
/** Files dropped from a draft, task or post go back to "staged" so the purge can clear them. */
function unbindFiles(tx, db, classId, previous, next, at, keepVersioned = new Set()) {
    const { file } = fileRefs(db);
    for (const item of previous ?? []) {
        if (next.includes(item.fileId) || keepVersioned.has(item.fileId))
            continue;
        tx.update(file(classId, item.fileId), { binding: "staged", stagedAt: at, updatedAt: at });
    }
}
/** Deletes a file's chunks and metadata, and returns the bytes freed (used by purge and posts). */
async function deleteFileData(db, classId, fileId) {
    const { file, blob } = fileRefs(db);
    const snap = await file(classId, fileId).get();
    if (!snap.exists)
        return 0;
    const chunks = snap.get("chunks") ?? 0;
    const batch = db.batch();
    for (let n = 0; n < chunks; n++)
        batch.delete(blob(classId, fileId, n));
    batch.delete(snap.ref);
    await batch.commit();
    return snap.get("size") ?? 0;
}
function createClassroomFileService(db, options = {}) {
    const clock = options.clock ?? Date.now;
    const newId = options.newId ?? (() => (0, node_crypto_1.randomBytes)(16).toString("hex"));
    const classRef = (id) => db.collection("classrooms").doc(id);
    const memberRef = (id, uid) => classRef(id).collection("members").doc(uid);
    const limitRef = (uid) => db.collection("profiles").doc(uid).collection("classroom_limits").doc("upload");
    const { file, blob } = fileRefs(db);
    async function access(tx, id, uid) {
        const refs = [classRef(id), memberRef(id, uid)];
        const [room, member] = tx ? await tx.getAll(...refs) : await db.getAll(...refs);
        if (!room.exists ||
            !member.exists ||
            member.get("state") !== "active" ||
            room.get("state") === "deleting")
            throw (0, policy_1.classroomError)("not-found", "classroom");
        const role = member.get("role");
        return { room: room.data(), teacher: role === "owner" || role === "coteacher" };
    }
    const visibleTo = (assignment, uid) => !!assignment &&
        ["published", "closed"].includes((0, policy_1.effectiveState)(assignment.state, assignment.publishAt instanceof firestore_1.Timestamp ? assignment.publishAt.toMillis() : null, clock())) &&
        (0, policy_1.inAudience)(assignment.audience, uid);
    async function upload(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        const purpose = (0, policy_1.oneOf)(data.purpose, ["submission", "assignment", "post"], "purpose");
        const assignmentId = purpose === "submission"
            ? typeof data.assignmentId === "string" && /^[a-f0-9]{32}$/.test(data.assignmentId)
                ? data.assignmentId
                : (() => {
                    throw (0, policy_1.invalid)("assignmentId");
                })()
            : null;
        const name = (0, policy_1.safeFileName)(data.name);
        const bytes = (0, policy_1.decodeFile)(data.data);
        const kind = (0, policy_1.detectFile)(name, bytes);
        const sha256 = (0, node_crypto_1.createHash)("sha256").update(bytes).digest("hex");
        const staged = await db
            .collection("classrooms")
            .doc(id)
            .collection("files")
            .where("ownerUid", "==", uid)
            .where("binding", "==", "staged")
            .limit(policy_1.filePolicy.stagedPerUser)
            .get();
        if (staged.size >= policy_1.filePolicy.stagedPerUser)
            throw (0, policy_1.classroomError)("resource-exhausted", "file_staged");
        return db.runTransaction(async (tx) => {
            const { room, teacher } = await access(tx, id, uid);
            if (room.state !== "active")
                throw (0, policy_1.classroomError)("failed-precondition", "class_state");
            if (purpose === "submission") {
                if (teacher)
                    throw denied();
                const assignment = await tx.get(classRef(id).collection("assignments").doc(assignmentId));
                if (!assignment.exists ||
                    !visibleTo(assignment.data(), uid) ||
                    assignment.get("kind") === "learning_lesson")
                    throw missing("assignment");
            }
            else if (!teacher)
                throw denied();
            const [owner, window] = await tx.getAll(db.collection("profiles").doc(room.ownerUid), limitRef(uid));
            const used = room.usage?.bytes ?? 0;
            if (used + bytes.length > policy_1.filePolicy.quota[(0, policy_1.planOf)(owner.get("plan"))])
                throw (0, policy_1.classroomError)("resource-exhausted", "file_quota");
            const next = (0, policy_1.consumeWindow)(window.data(), clock(), 10 * minute, policy_1.filePolicy.uploadsPer10Min);
            const fileId = newId();
            if (!policy_1.fileIdPattern.test(fileId))
                throw (0, policy_1.classroomError)("internal", "file");
            const chunks = Math.ceil(bytes.length / policy_1.filePolicy.chunkBytes);
            const at = firestore_1.Timestamp.fromMillis(clock());
            for (let n = 0; n < chunks; n++)
                tx.create(blob(id, fileId, n), {
                    schemaVersion: 1,
                    data: Buffer.from(bytes.subarray(n * policy_1.filePolicy.chunkBytes, (n + 1) * policy_1.filePolicy.chunkBytes)),
                });
            tx.create(file(id, fileId), {
                schemaVersion: 1,
                ownerUid: uid,
                purpose,
                assignmentId,
                name,
                type: kind.type,
                label: kind.label,
                size: bytes.length,
                sha256,
                chunks,
                binding: "staged",
                target: null,
                stagedAt: at,
                createdAt: at,
                updatedAt: at,
            });
            tx.update(classRef(id), { "usage.bytes": used + bytes.length });
            tx.set(limitRef(uid), next);
            return { fileId, name, label: kind.label, size: bytes.length };
        });
    }
    /** Who may read a file depends on what it is attached to; staged and draft files are private. */
    async function read(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        if (typeof data.fileId !== "string" || !policy_1.fileIdPattern.test(data.fileId))
            throw (0, policy_1.invalid)("files");
        const fileId = data.fileId;
        const { teacher } = await access(null, id, uid);
        const snap = await file(id, fileId).get();
        if (!snap.exists || snap.get("binding") === "deleted")
            throw missing();
        const meta = snap.data();
        const owner = meta.ownerUid === uid;
        const binding = meta.binding;
        let allowed = owner;
        if (!allowed && binding === "version")
            allowed = teacher;
        if (!allowed && binding === "assignment") {
            if (teacher)
                allowed = true;
            else {
                const assignment = await classRef(id)
                    .collection("assignments")
                    .doc(String(meta.target))
                    .get();
                allowed =
                    assignment.exists &&
                        assignment.get("state") !== "deleted" &&
                        visibleTo(assignment.data(), uid) &&
                        Array.isArray(assignment.get("files")) &&
                        assignment.get("files").some((item) => item.fileId === fileId);
            }
        }
        if (!allowed && binding === "post") {
            const post = await classRef(id).collection("posts").doc(String(meta.target)).get();
            allowed = post.exists && !post.get("deletedAt");
        }
        if (!allowed)
            throw missing();
        const chunks = meta.chunks ?? 0;
        const parts = chunks
            ? await db.getAll(...Array.from({ length: chunks }, (_, n) => blob(id, fileId, n)))
            : [];
        const buffer = Buffer.concat(parts.map((part) => {
            const value = part.get("data");
            if (!value)
                throw missing();
            return Buffer.isBuffer(value) ? value : Buffer.from(value.toUint8Array());
        }));
        if ((0, node_crypto_1.createHash)("sha256").update(buffer).digest("hex") !== meta.sha256)
            throw (0, policy_1.classroomError)("data-loss", "file");
        return {
            fileId,
            name: meta.name,
            type: meta.type,
            size: meta.size,
            data: buffer.toString("base64"),
        };
    }
    /** The owner removes a staged upload they no longer want (before it is attached anywhere). */
    async function discard(uid, raw) {
        const data = body(raw);
        const id = (0, policy_1.classId)(data.classId);
        if (typeof data.fileId !== "string" || !policy_1.fileIdPattern.test(data.fileId))
            throw (0, policy_1.invalid)("files");
        // Claim the file first, so a save running at the same time cannot attach it mid-delete.
        await db.runTransaction(async (tx) => {
            const snap = await tx.get(file(id, data.fileId));
            if (!snap.exists || snap.get("ownerUid") !== uid)
                throw missing();
            if (snap.get("binding") !== "staged")
                throw (0, policy_1.classroomError)("failed-precondition", "file_bound");
            tx.update(snap.ref, { binding: "deleted", updatedAt: firestore_1.Timestamp.fromMillis(clock()) });
        });
        const freed = await deleteFileData(db, id, data.fileId);
        await db.runTransaction(async (tx) => {
            const room = await tx.get(classRef(id));
            if (!room.exists)
                return;
            const used = room.get("usage")?.bytes ?? 0;
            tx.update(classRef(id), { "usage.bytes": Math.max(0, used - freed) });
        });
        return { fileId: data.fileId };
    }
    return { upload, read, discard };
}
//# sourceMappingURL=files.js.map