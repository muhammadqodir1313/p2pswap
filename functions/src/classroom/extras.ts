import { randomBytes } from "node:crypto";
import { type DocumentData, type Firestore, Timestamp } from "firebase-admin/firestore";
import { bindFiles, deleteFileData, type FileSummary, readOwnFiles } from "./files";
import { lessonRefOf, readLessonProgress } from "./lessons";
import {
  type AssignmentState,
  type Audience,
  classId as parseClassId,
  classroomError,
  consumeWindow,
  effectiveState,
  extrasPolicy,
  inAudience,
  invalid,
  parseFileIds,
  parsePost,
} from "./policy";

// Classroom phase 4 (docs/classroom/PHASE4_REPORT.md): group posts (announcements and materials),
// a Classroom-only notification inbox with a derived "due in 24 hours" reminder, and a teacher's
// personal task templates. Everything stays backend-owned; nothing touches chat, XP or PeerPoints.

type Data = Record<string, unknown>;
type Options = { clock?: () => number; newId?: () => string };

const minute = 60_000;
const postIdPattern = /^[a-f0-9]{32}$/;
const denied = (reason = "role") => classroomError("permission-denied", reason);
const missing = (reason = "classroom") => classroomError("not-found", reason);
const millis = (value: unknown) => (value instanceof Timestamp ? value.toMillis() : null);

function body(raw: unknown): Data {
  if (raw === undefined || raw === null) return {};
  if (typeof raw !== "object" || Array.isArray(raw)) throw invalid();
  return raw as Data;
}

export type NotificationKind =
  "announcement" | "assigned" | "returned" | "accepted" | "graded" | "coteacher_joined";

/** Fan-out writes for in-app Classroom notifications (best effort, after the main transaction). */
export async function notify(
  db: Firestore,
  uids: readonly string[],
  entry: {
    classId: string;
    classTitle: string;
    kind: NotificationKind;
    title: string;
    assignmentId?: string | null;
  },
  options: { clock: () => number; newId: () => string },
) {
  const unique = [...new Set(uids)];
  const at = Timestamp.fromMillis(options.clock());
  for (let i = 0; i < unique.length; i += 400) {
    const batch = db.batch();
    for (const uid of unique.slice(i, i + 400))
      batch.create(
        db
          .collection("profiles")
          .doc(uid)
          .collection("classroom_notifications")
          .doc(options.newId()),
        {
          schemaVersion: 1,
          classId: entry.classId,
          classTitle: entry.classTitle,
          kind: entry.kind,
          title: entry.title,
          assignmentId: entry.assignmentId ?? null,
          createdAt: at,
          readAt: null,
        },
      );
    await batch.commit();
  }
}

export function createClassroomExtrasService(db: Firestore, options: Options = {}) {
  const clock = options.clock ?? Date.now;
  const newId = options.newId ?? (() => randomBytes(16).toString("hex"));
  const classRef = (id: string) => db.collection("classrooms").doc(id);
  const memberRef = (id: string, uid: string) => classRef(id).collection("members").doc(uid);
  const profile = (uid: string) => db.collection("profiles").doc(uid);
  const inbox = (uid: string) => profile(uid).collection("classroom_notifications");
  const templates = (uid: string) => profile(uid).collection("classroom_templates");

  async function access(id: string, uid: string) {
    const [room, member] = await db.getAll(classRef(id), memberRef(id, uid));
    if (
      !room.exists ||
      !member.exists ||
      member.get("state") !== "active" ||
      room.get("state") === "deleting"
    )
      throw missing();
    const role = member.get("role") as string;
    return {
      room: room.data()!,
      member: member.data()!,
      teacher: role === "owner" || role === "coteacher",
    };
  }

  async function activeStudentIds(id: string) {
    const snap = await classRef(id)
      .collection("members")
      .where("state", "==", "active")
      .limit(260)
      .get();
    return snap.docs.filter((doc) => doc.get("role") === "student").map((doc) => doc.id);
  }

  // ---- Posts: announcements and materials ---------------------------------------------------

  async function savePost(uid: string, raw: unknown) {
    const data = body(raw);
    const id = parseClassId(data.classId);
    const fileIds = parseFileIds(data.files);
    const post = parsePost(data, fileIds.length > 0);
    const result = await db.runTransaction(async (tx) => {
      const [room, member, window] = await tx.getAll(
        classRef(id),
        memberRef(id, uid),
        profile(uid).collection("classroom_limits").doc("post"),
      );
      const attached = await readOwnFiles(tx, db, id, uid, fileIds, "post");
      if (!room.exists || !member.exists || member.get("state") !== "active") throw missing();
      if (!["owner", "coteacher"].includes(member.get("role") as string)) throw denied();
      if (room.get("state") !== "active")
        throw classroomError("failed-precondition", "class_state");
      const next = consumeWindow(window.data(), clock(), 10 * minute, extrasPolicy.postsPer10Min);
      const postId = newId();
      const now = Timestamp.fromMillis(clock());
      const files = bindFiles(tx, attached, "post", postId, now);
      tx.create(classRef(id).collection("posts").doc(postId), {
        schemaVersion: 1,
        ...post,
        files,
        authorUid: uid,
        authorName: member.get("displayName") as string,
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
      return { postId, classTitle: room.get("title") as string };
    });
    if (post.kind === "announcement")
      await notify(
        db,
        await activeStudentIds(id),
        {
          classId: id,
          classTitle: result.classTitle,
          kind: "announcement",
          title: post.title || post.body.slice(0, 80),
        },
        { clock, newId },
      );
    return { postId: result.postId };
  }

  async function deletePost(uid: string, raw: unknown) {
    const data = body(raw);
    const id = parseClassId(data.classId);
    if (typeof data.postId !== "string" || !postIdPattern.test(data.postId))
      throw invalid("postId");
    const postId = data.postId;
    const result = await db.runTransaction(async (tx) => {
      const [member, post] = await tx.getAll(
        memberRef(id, uid),
        classRef(id).collection("posts").doc(postId),
      );
      if (!member.exists || member.get("state") !== "active") throw missing();
      if (!["owner", "coteacher"].includes(member.get("role") as string)) throw denied();
      if (!post.exists || post.get("deletedAt")) throw missing("post");
      // Co-teachers remove their own posts; the owner removes any.
      if (member.get("role") !== "owner" && post.get("authorUid") !== uid) throw denied();
      const now = Timestamp.fromMillis(clock());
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
        files: (Array.isArray(post.get("files")) ? post.get("files") : []) as FileSummary[],
      };
    });
    // A deleted post's files are removed for good, and the group's storage is freed.
    let freed = 0;
    for (const item of result.files) freed += await deleteFileData(db, id, item.fileId);
    if (freed > 0)
      await db.runTransaction(async (tx) => {
        const room = await tx.get(classRef(id));
        const used = (room.get("usage.bytes") as number | undefined) ?? 0;
        tx.update(classRef(id), { "usage.bytes": Math.max(0, used - freed) });
      });
    return { postId };
  }

  async function listPosts(uid: string, raw: unknown) {
    const id = parseClassId(body(raw).classId);
    const { teacher } = await access(id, uid);
    const snap = await classRef(id)
      .collection("posts")
      .orderBy("createdAt", "desc")
      .limit(extrasPolicy.postsPage)
      .get();
    return {
      canPost: teacher,
      posts: snap.docs
        .filter((doc) => !doc.get("deletedAt"))
        .map((doc) => ({
          postId: doc.id,
          kind: doc.get("kind") as "announcement" | "material",
          title: doc.get("title") as string,
          body: doc.get("body") as string,
          link: doc.get("link") as string,
          files: (Array.isArray(doc.get("files")) ? doc.get("files") : []) as FileSummary[],
          authorName: doc.get("authorName") as string,
          mine: doc.get("authorUid") === uid,
          createdAt: millis(doc.get("createdAt")),
        })),
    };
  }

  // ---- Notifications -------------------------------------------------------------------------

  /** Derived reminders: published work due within 24 hours that this student has not finished. */
  async function dueSoon(uid: string) {
    const now = clock();
    const index = await profile(uid)
      .collection("classroom_index")
      .where("role", "==", "student")
      .where("state", "==", "active")
      .limit(20)
      .get();
    const items: Data[] = [];
    for (const entry of index.docs) {
      const classId = entry.id;
      const due = await classRef(classId)
        .collection("assignments")
        .where("dueAt", ">", Timestamp.fromMillis(now))
        .where("dueAt", "<=", Timestamp.fromMillis(now + extrasPolicy.dueSoonMs))
        .limit(20)
        .get();
      const open = due.docs.filter((doc) => {
        const state = effectiveState(
          doc.get("state") as AssignmentState,
          millis(doc.get("publishAt")),
          now,
        );
        return state === "published" && inAudience(doc.get("audience") as Audience, uid);
      });
      if (!open.length) continue;
      const subs = await db.getAll(
        ...open.map((doc) => classRef(classId).collection("submissions").doc(`${doc.id}__${uid}`)),
      );
      for (const [i, doc] of open.entries()) {
        const ref = lessonRefOf(doc.data());
        const done = ref
          ? (await readLessonProgress(db, ref, [uid])).get(uid)?.state === "completed"
          : ["turned_in", "accepted"].includes(subs[i]?.get("state") as string);
        if (!done)
          items.push({
            notificationId: "due_" + doc.id,
            classId,
            classTitle: entry.get("title") as string,
            kind: "due_soon",
            title: doc.get("title") as string,
            assignmentId: doc.id,
            createdAt: millis(doc.get("dueAt")),
            readAt: null,
          });
      }
    }
    return items;
  }

  async function notifications(uid: string) {
    const snap = await inbox(uid)
      .orderBy("createdAt", "desc")
      .limit(extrasPolicy.notificationsPage)
      .get();
    const stored = snap.docs.map((doc) => ({
      notificationId: doc.id,
      classId: doc.get("classId") as string,
      classTitle: doc.get("classTitle") as string,
      kind: doc.get("kind") as string,
      title: doc.get("title") as string,
      assignmentId: (doc.get("assignmentId") as string | null) ?? null,
      createdAt: millis(doc.get("createdAt")),
      readAt: millis(doc.get("readAt")),
    }));
    const reminders = await dueSoon(uid);
    return {
      unread: stored.filter((item) => item.readAt === null).length + reminders.length,
      items: [...reminders, ...stored],
    };
  }

  async function markRead(uid: string, raw: unknown) {
    const data = body(raw);
    const ids =
      data.all === true
        ? null
        : Array.isArray(data.ids) && data.ids.length <= extrasPolicy.notificationsPage
          ? (data.ids as unknown[])
          : null;
    if (ids === null && data.all !== true) throw invalid("ids");
    if (ids && !ids.every((id) => typeof id === "string" && postIdPattern.test(id)))
      throw invalid("ids");
    const at = Timestamp.fromMillis(clock());
    const refs = ids
      ? (ids as string[]).map((id) => inbox(uid).doc(id))
      : (await inbox(uid).where("readAt", "==", null).limit(200).get()).docs.map((d) => d.ref);
    const snaps = refs.length ? await db.getAll(...refs) : [];
    const batch = db.batch();
    let count = 0;
    for (const snap of snaps)
      if (snap.exists && snap.get("readAt") === null) {
        batch.update(snap.ref, { readAt: at });
        count++;
      }
    if (count) await batch.commit();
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
  ] as const;

  /** Saves one of the teacher's assignments as a personal template (no dates, no audience). */
  async function saveTemplate(uid: string, raw: unknown) {
    const data = body(raw);
    const id = parseClassId(data.classId);
    if (typeof data.assignmentId !== "string" || !postIdPattern.test(data.assignmentId))
      throw invalid("assignmentId");
    const { teacher } = await access(id, uid);
    if (!teacher) throw denied();
    const source = await classRef(id).collection("assignments").doc(data.assignmentId).get();
    if (!source.exists || source.get("state") === "deleted") throw missing("assignment");
    const count = (await templates(uid).count().get()).data().count;
    if (count >= extrasPolicy.templatesMax)
      throw classroomError("resource-exhausted", "template_limit");
    const templateId = newId();
    const copy: DocumentData = { schemaVersion: 1, createdAt: Timestamp.fromMillis(clock()) };
    for (const field of templateFields) copy[field] = source.get(field) ?? null;
    await templates(uid).doc(templateId).create(copy);
    return { templateId };
  }

  async function listTemplates(uid: string) {
    const snap = await templates(uid)
      .orderBy("createdAt", "desc")
      .limit(extrasPolicy.templatesMax)
      .get();
    return {
      templates: snap.docs.map((doc) => {
        const item: Data = { templateId: doc.id, createdAt: millis(doc.get("createdAt")) };
        for (const field of templateFields) item[field] = doc.get(field) ?? null;
        const learning = doc.get("learning") as Data | null;
        item.learning = learning
          ? { releaseId: learning.releaseId, lessonId: learning.lessonId }
          : null;
        return item;
      }),
    };
  }

  async function deleteTemplate(uid: string, raw: unknown) {
    const data = body(raw);
    if (typeof data.templateId !== "string" || !postIdPattern.test(data.templateId))
      throw invalid("templateId");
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

export type ClassroomExtrasService = ReturnType<typeof createClassroomExtrasService>;
