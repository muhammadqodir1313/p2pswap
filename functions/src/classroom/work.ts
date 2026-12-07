import { randomBytes } from "node:crypto";
import {
  type DocumentData,
  type Firestore,
  type Transaction,
  Timestamp,
} from "firebase-admin/firestore";
import {
  type AssignmentState,
  assertCanTurnIn,
  classId as parseClassId,
  classroomError,
  consumeWindow,
  type Content,
  dueAt as parseDue,
  emptyContent,
  invalid,
  isLate,
  type Language,
  languages,
  multiline,
  oneOf,
  parseContent,
  reviewActions,
  reviewTransition,
  type SubmissionState,
  text,
  uid as parseUid,
  workDelta,
  workPolicy,
} from "./policy";
import { formativeCourse, lessonRefOf, readLessonProgress, resolveLessonRef } from "./lessons";

// Classroom phases 2–3 (docs/classroom/IMPLEMENTATION_PLAN.md): practical tasks, student work,
// human review, and Learning lesson assignments with read-only progress. Nothing here grades code,
// runs it, or touches XP, gems, mastery or PeerPoints.

type Data = Record<string, unknown>;
type Options = { clock?: () => number; newId?: () => string };

const minute = 60_000;
const assignmentIdPattern = /^[a-f0-9]{32}$/;
const denied = (reason = "role") => classroomError("permission-denied", reason);
const missing = (reason = "classroom") => classroomError("not-found", reason);

function body(raw: unknown): Data {
  if (raw === undefined || raw === null) return {};
  if (typeof raw !== "object" || Array.isArray(raw)) throw invalid();
  return raw as Data;
}
const assignmentId = (raw: unknown) => {
  if (typeof raw !== "string" || !assignmentIdPattern.test(raw)) throw invalid("assignmentId");
  return raw;
};
const millis = (value: unknown) => (value instanceof Timestamp ? value.toMillis() : null);
const contentOf = (data: DocumentData | undefined): Content => ({
  text: typeof data?.text === "string" ? data.text : "",
  code: typeof data?.code === "string" ? data.code : "",
  link: typeof data?.link === "string" ? data.link : "",
});

type Member = { role: "owner" | "coteacher" | "student"; state: string; displayName: string };
const kinds = ["practical_task", "learning_lesson"] as const;
type Kind = (typeof kinds)[number];
const kindOf = (data: DocumentData | undefined): Kind =>
  data?.kind === "learning_lesson" ? "learning_lesson" : "practical_task";

export function createClassroomWorkService(db: Firestore, options: Options = {}) {
  const clock = options.clock ?? Date.now;
  const newId = options.newId ?? (() => randomBytes(16).toString("hex"));

  const classRef = (id: string) => db.collection("classrooms").doc(id);
  const memberRef = (id: string, uid: string) => classRef(id).collection("members").doc(uid);
  const assignmentRef = (id: string, aid: string) =>
    classRef(id).collection("assignments").doc(aid);
  const submissionRef = (id: string, aid: string, uid: string) =>
    classRef(id).collection("submissions").doc(`${aid}__${uid}`);
  const draftRef = (id: string, aid: string, uid: string) =>
    classRef(id).collection("drafts").doc(`${aid}__${uid}`);
  const limitRef = (uid: string, bucket: string) =>
    db.collection("profiles").doc(uid).collection("classroom_limits").doc(bucket);

  function audit(tx: Transaction, id: string, entry: Data) {
    tx.create(classRef(id).collection("audit").doc(newId()), {
      schemaVersion: 1,
      at: Timestamp.fromMillis(clock()),
      ...entry,
    });
  }

  /** Class and the caller's membership; only active members get anything. */
  async function access(tx: Transaction | null, id: string, uid: string) {
    const refs = [classRef(id), memberRef(id, uid)] as const;
    const [room, member] = tx ? await tx.getAll(...refs) : await db.getAll(...refs);
    if (!room.exists || !member.exists || member.get("state") !== "active") throw missing();
    const role = member.get("role") as Member["role"];
    return { room: room.data()!, role, teacher: role === "owner" || role === "coteacher" };
  }

  function writable(room: DocumentData) {
    if (room.state !== "active") throw classroomError("failed-precondition", "class_state");
  }

  async function activeStudents(id: string) {
    const members = await classRef(id)
      .collection("members")
      .where("state", "==", "active")
      .limit(260)
      .get();
    return members.docs.filter((doc) => doc.get("role") === "student");
  }

  function assignmentView(id: string, data: DocumentData) {
    const ref = lessonRefOf(data);
    return {
      assignmentId: id,
      kind: kindOf(data),
      learning: ref
        ? {
            releaseId: ref.releaseId,
            courseId: ref.courseId,
            lessonId: ref.lessonId,
            lessonRevision: ref.lessonRevision,
            formative: formativeCourse(ref.courseId),
          }
        : null,
      title: data.title as string,
      instructions: data.instructions as string,
      language: data.language as Language,
      starterCode: data.starterCode as string,
      dueAt: millis(data.dueAt),
      allowLate: data.allowLate as boolean,
      maxResubmissions: data.maxResubmissions as number,
      state: data.state as AssignmentState,
      publishedAt: millis(data.publishedAt),
      createdAt: millis(data.createdAt),
    };
  }

  const assignmentRules = (data: DocumentData) => ({
    state: data.state as AssignmentState,
    dueAt: millis(data.dueAt),
    allowLate: data.allowLate === true,
    maxResubmissions: data.maxResubmissions as number,
  });

  // ---- Teacher: assignments -----------------------------------------------------------------

  async function save(uid: string, raw: unknown) {
    const data = body(raw);
    const id = parseClassId(data.classId);
    const existing = data.assignmentId === undefined ? null : assignmentId(data.assignmentId);
    const kind = oneOf(data.kind ?? "practical_task", kinds, "kind");
    const learning = kind === "learning_lesson" ? resolveLessonRef(data.learning) : null;
    const fields: Data = {
      title: text(data.title, "title", 3, 120),
      instructions: multiline(data.instructions, "instructions", workPolicy.instructions).trim(),
      language: oneOf(data.language ?? "text", languages, "language"),
      starterCode: multiline(data.starterCode, "starterCode", workPolicy.starterCode),
      allowLate: data.allowLate === undefined ? true : data.allowLate === true,
    };
    if (data.allowLate !== undefined && typeof data.allowLate !== "boolean")
      throw invalid("allowLate");
    const resubmits = data.maxResubmissions ?? workPolicy.maxResubmissionsDefault;
    if (
      !Number.isSafeInteger(resubmits) ||
      (resubmits as number) < 0 ||
      (resubmits as number) > workPolicy.maxResubmissionsCeiling
    )
      throw invalid("maxResubmissions");
    fields.maxResubmissions = resubmits;
    const due = parseDue(data.dueAt, clock());
    fields.dueAt = due === null ? null : Timestamp.fromMillis(due);
    if (learning) {
      // A lesson has no editor or turn-in: progress comes from the Learning enrollment.
      Object.assign(fields, { language: "text", starterCode: "", maxResubmissions: 0, learning });
    }

    return db.runTransaction(async (tx) => {
      const { room, teacher } = await access(tx, id, uid);
      if (!teacher) throw denied();
      writable(room);
      const now = Timestamp.fromMillis(clock());
      if (existing) {
        const current = await tx.get(assignmentRef(id, existing));
        if (!current.exists || current.get("state") === "deleted") throw missing("assignment");
        if (kindOf(current.data()) !== kind) throw invalid("kind");
        // After publishing, the language, starter code and pinned lesson are fixed for fairness.
        const patch =
          current.get("state") === "draft"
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

  async function setState(uid: string, raw: unknown) {
    const data = body(raw);
    const id = parseClassId(data.classId);
    const aid = assignmentId(data.assignmentId);
    const to = oneOf(data.state, ["published", "closed", "deleted"] as const, "state");
    return db.runTransaction(async (tx) => {
      const { room, teacher } = await access(tx, id, uid);
      if (!teacher) throw denied();
      writable(room);
      const current = await tx.get(assignmentRef(id, aid));
      if (!current.exists || current.get("state") === "deleted") throw missing("assignment");
      const from = current.get("state") as AssignmentState;
      const allowed: Record<typeof to, AssignmentState[]> = {
        published: ["draft", "closed"],
        closed: ["published"],
        deleted: ["draft", "published", "closed"],
      };
      if (!allowed[to].includes(from))
        throw classroomError("failed-precondition", "assignment_state");
      const now = Timestamp.fromMillis(clock());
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

  async function list(uid: string, raw: unknown) {
    const id = parseClassId(body(raw).classId);
    const { teacher } = await access(null, id, uid);
    const snap = await classRef(id)
      .collection("assignments")
      .orderBy("createdAt", "desc")
      .limit(workPolicy.listPage)
      .get();
    const visible = snap.docs.filter((doc) =>
      teacher ? doc.get("state") !== "deleted" : ["published", "closed"].includes(doc.get("state")),
    );
    if (teacher) {
      const students = await activeStudents(id);
      const uids = students.map((doc) => doc.id);
      const now = clock();
      const assignments = await Promise.all(
        visible.map(async (doc) => {
          const view = assignmentView(doc.id, doc.data());
          const counts = doc.get("counts") as {
            turnedIn: number;
            returned: number;
            accepted: number;
          };
          const ref = lessonRefOf(doc.data());
          if (ref && view.state !== "draft") {
            const progress = [...(await readLessonProgress(db, ref, uids)).values()];
            const tally = (state: string) => progress.filter((p) => p.state === state).length;
            return {
              ...view,
              counts,
              summary: {
                students: uids.length,
                completed: tally("completed"),
                inProgress: tally("in_progress"),
                notStarted: tally("not_started"),
                needsReview: 0,
                overdue:
                  view.dueAt !== null && now > view.dueAt ? uids.length - tally("completed") : 0,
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
        }),
      );
      return { role: "teacher" as const, assignments };
    }
    const subs = visible.length
      ? await db.getAll(...visible.map((doc) => submissionRef(id, doc.id, uid)))
      : [];
    const progress = await Promise.all(
      visible.map(async (doc) => {
        const ref = lessonRefOf(doc.data());
        return ref ? ((await readLessonProgress(db, ref, [uid])).get(uid) ?? null) : null;
      }),
    );
    const now = clock();
    return {
      role: "student" as const,
      assignments: visible.map((doc, i) => {
        const view = assignmentView(doc.id, doc.data());
        const sub = subs[i];
        const state = sub?.exists ? (sub.get("state") as SubmissionState) : null;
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

  async function threadOf(id: string, aid: string, student: string) {
    const ref = submissionRef(id, aid, student);
    const [versions, comments] = await Promise.all([
      ref.collection("versions").orderBy("number", "desc").limit(10).get(),
      ref.collection("comments").orderBy("createdAt").limit(100).get(),
    ]);
    return {
      versions: versions.docs.map((doc) => ({
        number: doc.get("number") as number,
        ...contentOf(doc.data()),
        createdAt: millis(doc.get("createdAt")),
        late: doc.get("late") === true,
      })),
      comments: comments.docs.map((doc) => ({
        commentId: doc.id,
        authorRole: doc.get("authorRole") as "teacher" | "student",
        authorName: doc.get("authorName") as string,
        body: doc.get("body") as string,
        createdAt: millis(doc.get("createdAt")),
      })),
    };
  }

  function submissionView(data: DocumentData | undefined) {
    if (!data) return null;
    return {
      state: data.state as SubmissionState,
      version: data.version as number,
      late: data.late === true,
      turnedInAt: millis(data.turnedInAt),
      resubmissions: data.resubmissions as number,
      reviewStarted: data.reviewStartedAt instanceof Timestamp,
      returnedAt: millis(data.returnedAt),
      acceptedAt: millis(data.acceptedAt),
    };
  }

  async function get(uid: string, raw: unknown) {
    const data = body(raw);
    const id = parseClassId(data.classId);
    const aid = assignmentId(data.assignmentId);
    const { teacher } = await access(null, id, uid);
    const snap = await assignmentRef(id, aid).get();
    const state = snap.get("state") as AssignmentState | undefined;
    if (!snap.exists || state === "deleted" || (!teacher && state === "draft"))
      throw missing("assignment");
    const assignment = assignmentView(aid, snap.data()!);
    const now = clock();

    const ref = lessonRefOf(snap.data());
    if (teacher) {
      const students = await activeStudents(id);
      const subs = students.length
        ? await db.getAll(...students.map((doc) => submissionRef(id, aid, doc.id)))
        : [];
      // Progress is read only for active students and only for this assignment's lesson.
      const progress = ref
        ? await readLessonProgress(
            db,
            ref,
            students.map((doc) => doc.id),
          )
        : null;
      return {
        role: "teacher" as const,
        assignment: { ...assignment, counts: snap.get("counts") },
        students: students
          .map((doc, i) => {
            const sub = submissionView(subs[i]?.data());
            const lesson = progress?.get(doc.id) ?? null;
            const done = lesson ? lesson.state === "completed" : !!sub && sub.state !== "draft";
            return {
              uid: doc.id,
              displayName: doc.get("displayName") as string,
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
    const lesson = ref ? ((await readLessonProgress(db, ref, [uid])).get(uid) ?? null) : null;
    return {
      role: "student" as const,
      assignment,
      submission: view,
      progress: lesson,
      draft: draft?.exists
        ? { ...contentOf(draft.data()), savedAt: millis(draft.get("updatedAt")) }
        : null,
      missing:
        !(lesson ? lesson.state === "completed" : !!view && view.state !== "draft") &&
        assignment.dueAt !== null &&
        now > assignment.dueAt,
      ...(await threadOf(id, aid, uid)),
    };
  }

  // ---- Student: drafts and turning in --------------------------------------------------------

  async function saveDraft(uid: string, raw: unknown) {
    const data = body(raw);
    const id = parseClassId(data.classId);
    const aid = assignmentId(data.assignmentId);
    const content = parseContent(data.content);
    return db.runTransaction(async (tx) => {
      const { room, teacher } = await access(tx, id, uid);
      if (teacher) throw denied();
      writable(room);
      const [assignment, sub, window] = await tx.getAll(
        assignmentRef(id, aid),
        submissionRef(id, aid, uid),
        limitRef(uid, "draft"),
      );
      if (!assignment.exists || assignment.get("state") !== "published")
        throw classroomError("failed-precondition", "assignment_state");
      if (kindOf(assignment.data()) !== "practical_task")
        throw classroomError("failed-precondition", "kind");
      const state = sub.exists ? (sub.get("state") as SubmissionState) : null;
      if (state === "turned_in" || state === "accepted")
        throw classroomError("failed-precondition", "submission_state");
      const next = consumeWindow(window.data(), clock(), minute, workPolicy.draftsPerMinute);
      const now = Timestamp.fromMillis(clock());
      tx.set(draftRef(id, aid, uid), { schemaVersion: 1, ...content, updatedAt: now });
      tx.set(limitRef(uid, "draft"), next);
      return { savedAt: now.toMillis() };
    });
  }

  async function turnIn(uid: string, raw: unknown) {
    const data = body(raw);
    const id = parseClassId(data.classId);
    const aid = assignmentId(data.assignmentId);
    const content = parseContent(data.content);
    if (emptyContent(content)) throw invalid("empty");
    return db.runTransaction(async (tx) => {
      const { room, teacher } = await access(tx, id, uid);
      if (teacher) throw denied();
      writable(room);
      const [assignment, sub] = await tx.getAll(
        assignmentRef(id, aid),
        submissionRef(id, aid, uid),
      );
      if (!assignment.exists) throw missing("assignment");
      if (kindOf(assignment.data()) !== "practical_task")
        throw classroomError("failed-precondition", "kind");
      const rules = assignmentRules(assignment.data()!);
      const from = sub.exists ? (sub.get("state") as SubmissionState) : null;
      const resubmissions = sub.exists ? (sub.get("resubmissions") as number) : 0;
      const now = clock();
      assertCanTurnIn(rules, from ? { state: from, resubmissions } : null, now);
      const version = (sub.exists ? (sub.get("version") as number) : 0) + 1;
      const late = isLate(now, rules.dueAt);
      const at = Timestamp.fromMillis(now);
      tx.create(submissionRef(id, aid, uid).collection("versions").doc(String(version)), {
        schemaVersion: 1,
        number: version,
        ...content,
        late,
        createdAt: at,
      });
      tx.set(
        submissionRef(id, aid, uid),
        {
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
        },
        { merge: true },
      );
      tx.delete(draftRef(id, aid, uid));
      const delta = workDelta(from, "turned_in");
      const counts = assignment.get("counts") as Record<string, number>;
      tx.update(assignmentRef(id, aid), {
        "counts.turnedIn": counts.turnedIn + delta.turnedIn,
        "counts.returned": counts.returned + delta.returned,
        "counts.accepted": counts.accepted + delta.accepted,
      });
      audit(tx, id, { type: "turned_in", actorUid: uid, assignmentId: aid, version, late });
      return { state: "turned_in" as const, version, late };
    });
  }

  async function unsubmit(uid: string, raw: unknown) {
    const data = body(raw);
    const id = parseClassId(data.classId);
    const aid = assignmentId(data.assignmentId);
    return db.runTransaction(async (tx) => {
      const { room, teacher } = await access(tx, id, uid);
      if (teacher) throw denied();
      writable(room);
      const [assignment, sub] = await tx.getAll(
        assignmentRef(id, aid),
        submissionRef(id, aid, uid),
      );
      if (!assignment.exists || !sub.exists) throw missing("assignment");
      if (sub.get("state") !== "turned_in" || sub.get("reviewStartedAt") instanceof Timestamp)
        throw classroomError("failed-precondition", "review_started");
      const version = sub.get("version") as number;
      const versionRef = submissionRef(id, aid, uid).collection("versions").doc(String(version));
      const last = await tx.get(versionRef);
      const at = Timestamp.fromMillis(clock());
      // The unreviewed version goes back to the student's draft; it was never seen by a teacher.
      tx.set(draftRef(id, aid, uid), {
        schemaVersion: 1,
        ...contentOf(last.data()),
        updatedAt: at,
      });
      tx.delete(versionRef);
      const wasReturned = (sub.get("resubmissions") as number) > 0;
      tx.update(submissionRef(id, aid, uid), {
        state: wasReturned ? "returned" : "draft",
        version: version - 1,
        resubmissions: wasReturned ? (sub.get("resubmissions") as number) - 1 : 0,
        turnedInAt: null,
        late: false,
        updatedAt: at,
      });
      const delta = workDelta("turned_in", wasReturned ? "returned" : "draft");
      const counts = assignment.get("counts") as Record<string, number>;
      tx.update(assignmentRef(id, aid), {
        "counts.turnedIn": counts.turnedIn + delta.turnedIn,
        "counts.returned": counts.returned + delta.returned,
      });
      audit(tx, id, { type: "unsubmitted", actorUid: uid, assignmentId: aid });
      return { state: wasReturned ? "returned" : "draft" };
    });
  }

  // ---- Teacher: review ----------------------------------------------------------------------

  async function submission(uid: string, raw: unknown) {
    const data = body(raw);
    const id = parseClassId(data.classId);
    const aid = assignmentId(data.assignmentId);
    const student = parseUid(data.studentUid);
    const { teacher } = await access(null, id, uid);
    if (!teacher) throw denied();
    const [assignment, member, sub] = await db.getAll(
      assignmentRef(id, aid),
      memberRef(id, student),
      submissionRef(id, aid, student),
    );
    if (!assignment.exists || !member.exists || member.get("role") !== "student")
      throw missing("submission");
    return {
      assignment: assignmentView(aid, assignment.data()!),
      student: {
        uid: student,
        displayName: member.get("displayName") as string,
        state: member.get("state") as string,
      },
      submission: submissionView(sub?.data()),
      ...(await threadOf(id, aid, student)),
    };
  }

  async function queue(uid: string, raw: unknown) {
    const id = parseClassId(body(raw).classId);
    const { teacher } = await access(null, id, uid);
    if (!teacher) throw denied();
    const snap = await classRef(id)
      .collection("submissions")
      .where("state", "==", "turned_in")
      .limit(workPolicy.listPage)
      .get();
    const docs = [...snap.docs].sort(
      (a, b) => (millis(a.get("turnedInAt")) ?? 0) - (millis(b.get("turnedInAt")) ?? 0),
    );
    const refs = docs.flatMap((doc) => [
      assignmentRef(id, doc.get("assignmentId") as string),
      memberRef(id, doc.get("studentUid") as string),
    ]);
    const joined = refs.length ? await db.getAll(...refs) : [];
    return {
      items: docs.flatMap((doc, i) => {
        const assignment = joined[i * 2];
        const member = joined[i * 2 + 1];
        if (!assignment?.exists || assignment.get("state") === "deleted") return [];
        return [
          {
            assignmentId: doc.get("assignmentId") as string,
            assignmentTitle: assignment.get("title") as string,
            studentUid: doc.get("studentUid") as string,
            displayName: (member?.get("displayName") as string) ?? "",
            version: doc.get("version") as number,
            late: doc.get("late") === true,
            turnedInAt: millis(doc.get("turnedInAt")),
          },
        ];
      }),
    };
  }

  async function review(uid: string, raw: unknown) {
    const data = body(raw);
    const id = parseClassId(data.classId);
    const aid = assignmentId(data.assignmentId);
    const student = parseUid(data.studentUid);
    const action = oneOf(data.action, reviewActions, "action");
    const comment =
      data.comment === undefined
        ? ""
        : multiline(data.comment, "comment", workPolicy.comment).trim();
    if (action === "return" && !comment) throw invalid("comment");
    return db.runTransaction(async (tx) => {
      const { room, teacher } = await access(tx, id, uid);
      if (!teacher) throw denied();
      writable(room);
      const [assignment, sub, me] = await tx.getAll(
        assignmentRef(id, aid),
        submissionRef(id, aid, student),
        memberRef(id, uid),
      );
      if (!assignment.exists || !sub.exists) throw missing("submission");
      const from = sub.get("state") as SubmissionState;
      const to = reviewTransition(action, from);
      const at = Timestamp.fromMillis(clock());
      const patch: Data = { state: to, updatedAt: at, reviewedBy: uid };
      if (!(sub.get("reviewStartedAt") instanceof Timestamp)) patch.reviewStartedAt = at;
      if (to === "returned") patch.returnedAt = at;
      if (to === "accepted") patch.acceptedAt = at;
      if (action === "reopen") patch.acceptedAt = null;
      tx.update(submissionRef(id, aid, student), patch);
      const delta = workDelta(from, to);
      if (delta.turnedIn || delta.returned || delta.accepted) {
        const counts = assignment.get("counts") as Record<string, number>;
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
          authorName: me.get("displayName") as string,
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

  async function comment(uid: string, raw: unknown) {
    const data = body(raw);
    const id = parseClassId(data.classId);
    const aid = assignmentId(data.assignmentId);
    const bodyText = multiline(data.body, "body", workPolicy.comment).trim();
    if (!bodyText) throw invalid("body");
    return db.runTransaction(async (tx) => {
      const { room, teacher } = await access(tx, id, uid);
      writable(room);
      const student = teacher ? parseUid(data.studentUid) : uid;
      const [sub, me, window] = await tx.getAll(
        submissionRef(id, aid, student),
        memberRef(id, uid),
        limitRef(uid, "comment"),
      );
      // A thread exists once the student has turned work in at least once.
      if (!sub.exists || (sub.get("version") as number) < 1) throw missing("submission");
      const next = consumeWindow(window.data(), clock(), 10 * minute, workPolicy.commentsPer10Min);
      const at = Timestamp.fromMillis(clock());
      const commentId = newId();
      tx.create(submissionRef(id, aid, student).collection("comments").doc(commentId), {
        schemaVersion: 1,
        authorUid: uid,
        authorRole: teacher ? "teacher" : "student",
        authorName: me.get("displayName") as string,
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

export type ClassroomWorkService = ReturnType<typeof createClassroomWorkService>;
