import { createHash, randomBytes } from "node:crypto";
import {
  type DocumentData,
  type DocumentReference,
  type DocumentSnapshot,
  type Firestore,
  type Transaction,
  Timestamp,
} from "firebase-admin/firestore";
import {
  classId as parseClassId,
  classroomError,
  consumeWindow,
  decodeFile,
  detectFile,
  type AssignmentState,
  effectiveState,
  fileIdPattern,
  filePolicy,
  inAudience,
  type Audience,
  invalid,
  oneOf,
  planOf,
  safeFileName,
} from "./policy";

// Classroom phase 5: file attachments. Files are stored in backend-only Firestore documents
// (`classrooms/{id}/files/{fileId}` plus `file_blobs/{fileId}_{n}` chunks, both under the closed
// `classrooms` Rules), never in a client-readable bucket. Every read goes through a callable that
// checks membership and what the file is attached to, and the client only ever downloads it.
//
// Lifecycle: an upload is "staged" (owner only). Saving it into a draft, a turned-in version, a
// task or a material binds it. A file dropped from a draft, task or post goes back to "staged",
// and the purge removes staged files after 24 hours.

type Data = Record<string, unknown>;
type Options = { clock?: () => number; newId?: () => string };
export type FilePurpose = "submission" | "assignment" | "post";
export type FileBinding = "staged" | "draft" | "version" | "assignment" | "post" | "deleted";
export type FileSummary = { fileId: string; name: string; label: string; size: number };

const minute = 60_000;
const missing = (what = "file") => classroomError("not-found", what);
const denied = () => classroomError("permission-denied", "role");

function body(raw: unknown): Data {
  if (raw === undefined || raw === null) return {};
  if (typeof raw !== "object" || Array.isArray(raw)) throw invalid();
  return raw as Data;
}

export const fileSummary = (id: string, data: DocumentData): FileSummary => ({
  fileId: id,
  name: data.name as string,
  label: data.label as string,
  size: data.size as number,
});

export function fileRefs(db: Firestore) {
  const classRef = (id: string) => db.collection("classrooms").doc(id);
  return {
    file: (classId: string, fileId: string) => classRef(classId).collection("files").doc(fileId),
    blob: (classId: string, fileId: string, n: number) =>
      classRef(classId).collection("file_blobs").doc(`${fileId}_${n}`),
  };
}

/**
 * Reads the caller's files for an attach inside a transaction (reads only). Each must belong to
 * the caller, to this group and purpose, and not be deleted. Returns the snapshots in order.
 */
export async function readOwnFiles(
  tx: Transaction,
  db: Firestore,
  classId: string,
  uid: string,
  ids: readonly string[],
  purpose: FilePurpose,
  assignmentId?: string,
) {
  if (ids.length === 0) return [];
  const { file } = fileRefs(db);
  const snaps = await tx.getAll(...ids.map((id) => file(classId, id)));
  for (const snap of snaps) {
    if (
      !snap.exists ||
      snap.get("ownerUid") !== uid ||
      snap.get("purpose") !== purpose ||
      snap.get("binding") === "deleted" ||
      (assignmentId !== undefined && snap.get("assignmentId") !== assignmentId)
    )
      throw invalid("files");
  }
  return snaps;
}

/** Writes the new binding for attached files and returns their summaries (writes only). */
export function bindFiles(
  tx: Transaction,
  snaps: readonly DocumentSnapshot[],
  binding: FileBinding,
  target: string,
  at: Timestamp,
) {
  return snaps.map((snap) => {
    // A file already in a turned-in version stays readable by teachers ("version" never drops).
    const keep = snap.get("binding") === "version" && binding === "draft";
    tx.update(snap.ref, {
      binding: keep ? "version" : binding,
      target,
      stagedAt: null,
      updatedAt: at,
    });
    return fileSummary(snap.id, snap.data()!);
  });
}

/** Files dropped from a draft, task or post go back to "staged" so the purge can clear them. */
export function unbindFiles(
  tx: Transaction,
  db: Firestore,
  classId: string,
  previous: readonly { fileId: string }[] | undefined,
  next: readonly string[],
  at: Timestamp,
  keepVersioned: ReadonlySet<string> = new Set(),
) {
  const { file } = fileRefs(db);
  for (const item of previous ?? []) {
    if (next.includes(item.fileId) || keepVersioned.has(item.fileId)) continue;
    tx.update(file(classId, item.fileId), { binding: "staged", stagedAt: at, updatedAt: at });
  }
}

/** Deletes a file's chunks and metadata, and returns the bytes freed (used by purge and posts). */
export async function deleteFileData(db: Firestore, classId: string, fileId: string) {
  const { file, blob } = fileRefs(db);
  const snap = await file(classId, fileId).get();
  if (!snap.exists) return 0;
  const chunks = (snap.get("chunks") as number | undefined) ?? 0;
  const batch = db.batch();
  for (let n = 0; n < chunks; n++) batch.delete(blob(classId, fileId, n));
  batch.delete(snap.ref);
  await batch.commit();
  return (snap.get("size") as number | undefined) ?? 0;
}

export function createClassroomFileService(db: Firestore, options: Options = {}) {
  const clock = options.clock ?? Date.now;
  const newId = options.newId ?? (() => randomBytes(16).toString("hex"));
  const classRef = (id: string) => db.collection("classrooms").doc(id);
  const memberRef = (id: string, uid: string) => classRef(id).collection("members").doc(uid);
  const limitRef = (uid: string) =>
    db.collection("profiles").doc(uid).collection("classroom_limits").doc("upload");
  const { file, blob } = fileRefs(db);

  async function access(tx: Transaction | null, id: string, uid: string) {
    const refs = [classRef(id), memberRef(id, uid)] as const;
    const [room, member] = tx ? await tx.getAll(...refs) : await db.getAll(...refs);
    if (
      !room.exists ||
      !member.exists ||
      member.get("state") !== "active" ||
      room.get("state") === "deleting"
    )
      throw classroomError("not-found", "classroom");
    const role = member.get("role") as string;
    return { room: room.data()!, teacher: role === "owner" || role === "coteacher" };
  }

  const visibleTo = (assignment: DocumentData | undefined, uid: string) =>
    !!assignment &&
    ["published", "closed"].includes(
      effectiveState(
        assignment.state as AssignmentState,
        assignment.publishAt instanceof Timestamp ? assignment.publishAt.toMillis() : null,
        clock(),
      ),
    ) &&
    inAudience(assignment.audience as Audience | undefined, uid);

  async function upload(uid: string, raw: unknown) {
    const data = body(raw);
    const id = parseClassId(data.classId);
    const purpose = oneOf(data.purpose, ["submission", "assignment", "post"] as const, "purpose");
    const assignmentId =
      purpose === "submission"
        ? typeof data.assignmentId === "string" && /^[a-f0-9]{32}$/.test(data.assignmentId)
          ? data.assignmentId
          : (() => {
              throw invalid("assignmentId");
            })()
        : null;
    const name = safeFileName(data.name);
    const bytes = decodeFile(data.data);
    const kind = detectFile(name, bytes);
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    const staged = await db
      .collection("classrooms")
      .doc(id)
      .collection("files")
      .where("ownerUid", "==", uid)
      .where("binding", "==", "staged")
      .limit(filePolicy.stagedPerUser)
      .get();
    if (staged.size >= filePolicy.stagedPerUser)
      throw classroomError("resource-exhausted", "file_staged");

    return db.runTransaction(async (tx) => {
      const { room, teacher } = await access(tx, id, uid);
      if (room.state !== "active") throw classroomError("failed-precondition", "class_state");
      if (purpose === "submission") {
        if (teacher) throw denied();
        const assignment = await tx.get(classRef(id).collection("assignments").doc(assignmentId!));
        if (
          !assignment.exists ||
          !visibleTo(assignment.data(), uid) ||
          assignment.get("kind") === "learning_lesson"
        )
          throw missing("assignment");
      } else if (!teacher) throw denied();
      const [owner, window] = await tx.getAll(
        db.collection("profiles").doc(room.ownerUid as string),
        limitRef(uid),
      );
      const used = ((room.usage as Data | undefined)?.bytes as number | undefined) ?? 0;
      if (used + bytes.length > filePolicy.quota[planOf(owner.get("plan"))])
        throw classroomError("resource-exhausted", "file_quota");
      const next = consumeWindow(window.data(), clock(), 10 * minute, filePolicy.uploadsPer10Min);
      const fileId = newId();
      if (!fileIdPattern.test(fileId)) throw classroomError("internal", "file");
      const chunks = Math.ceil(bytes.length / filePolicy.chunkBytes);
      const at = Timestamp.fromMillis(clock());
      for (let n = 0; n < chunks; n++)
        tx.create(blob(id, fileId, n), {
          schemaVersion: 1,
          data: Buffer.from(
            bytes.subarray(n * filePolicy.chunkBytes, (n + 1) * filePolicy.chunkBytes),
          ),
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
  async function read(uid: string, raw: unknown) {
    const data = body(raw);
    const id = parseClassId(data.classId);
    if (typeof data.fileId !== "string" || !fileIdPattern.test(data.fileId)) throw invalid("files");
    const fileId = data.fileId;
    const { teacher } = await access(null, id, uid);
    const snap = await file(id, fileId).get();
    if (!snap.exists || snap.get("binding") === "deleted") throw missing();
    const meta = snap.data()!;
    const owner = meta.ownerUid === uid;
    const binding = meta.binding as FileBinding;
    let allowed = owner;
    if (!allowed && binding === "version") allowed = teacher;
    if (!allowed && binding === "assignment") {
      if (teacher) allowed = true;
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
          (assignment.get("files") as FileSummary[]).some((item) => item.fileId === fileId);
      }
    }
    if (!allowed && binding === "post") {
      const post = await classRef(id).collection("posts").doc(String(meta.target)).get();
      allowed = post.exists && !post.get("deletedAt");
    }
    if (!allowed) throw missing();
    const chunks = (meta.chunks as number) ?? 0;
    const parts = chunks
      ? await db.getAll(
          ...Array.from({ length: chunks }, (_, n): DocumentReference => blob(id, fileId, n)),
        )
      : [];
    const buffer = Buffer.concat(
      parts.map((part) => {
        const value = part.get("data") as Buffer | { toUint8Array?: () => Uint8Array } | undefined;
        if (!value) throw missing();
        return Buffer.isBuffer(value) ? value : Buffer.from(value.toUint8Array!());
      }),
    );
    if (createHash("sha256").update(buffer).digest("hex") !== meta.sha256)
      throw classroomError("data-loss", "file");
    return {
      fileId,
      name: meta.name as string,
      type: meta.type as string,
      size: meta.size as number,
      data: buffer.toString("base64"),
    };
  }

  /** The owner removes a staged upload they no longer want (before it is attached anywhere). */
  async function discard(uid: string, raw: unknown) {
    const data = body(raw);
    const id = parseClassId(data.classId);
    if (typeof data.fileId !== "string" || !fileIdPattern.test(data.fileId)) throw invalid("files");
    // Claim the file first, so a save running at the same time cannot attach it mid-delete.
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(file(id, data.fileId as string));
      if (!snap.exists || snap.get("ownerUid") !== uid) throw missing();
      if (snap.get("binding") !== "staged")
        throw classroomError("failed-precondition", "file_bound");
      tx.update(snap.ref, { binding: "deleted", updatedAt: Timestamp.fromMillis(clock()) });
    });
    const freed = await deleteFileData(db, id, data.fileId);
    await db.runTransaction(async (tx) => {
      const room = await tx.get(classRef(id));
      if (!room.exists) return;
      const used = ((room.get("usage") as Data | undefined)?.bytes as number | undefined) ?? 0;
      tx.update(classRef(id), { "usage.bytes": Math.max(0, used - freed) });
    });
    return { fileId: data.fileId };
  }

  return { upload, read, discard };
}

export type ClassroomFileService = ReturnType<typeof createClassroomFileService>;
