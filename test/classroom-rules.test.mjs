import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";

// Classroom phase 1 (docs/classroom/): the service against the Firestore emulator, and Rules
// that keep every Classroom document closed to clients. Never run against a real project.
if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080") {
  throw new Error("These tests require the loopback Firestore emulator at 127.0.0.1:8080.");
}
process.env.GCLOUD_PROJECT = "demo-peerswap";
process.env.FIRESTORE_DATABASE_ID = "(default)";
const backend = await import("../functions/lib/index.js");
const { createClassroomService } = await import("../functions/lib/classroom/service.js");
const { createClassroomWorkService } = await import("../functions/lib/classroom/work.js");
const { createClassroomExtrasService } = await import("../functions/lib/classroom/extras.js");
const { createClassroomFileService } = await import("../functions/lib/classroom/files.js");
const { createClassroomSafetyService } = await import("../functions/lib/classroom/safety.js");
const { registry } = await import("../functions/lib/learning/publication.js");
const classOnly = await import("../functions/lib/classroom/class-only.js");
const attendance = await import("../functions/lib/classroom/attendance.js");
const { checkSimilarity } = await import("../functions/lib/classroom/similarity.js");
const { backfillClassOnly } = await import("../functions/lib/classroom/backfill.js");
const claims = await import("../functions/lib/learning/claims.js");
const { publishReleases, archivedOnPublish } =
  await import("../functions/lib/learning/releases.js");
const { createChatService } = await import("../functions/lib/chat.js");
const { FieldValue, Timestamp } = createRequire(
  new URL("../functions/package.json", import.meta.url),
)("firebase-admin/firestore");
const adminDb = backend.getDb();

let env;
let now = Date.UTC(2026, 11, 7, 6);
let seq = 0;
const ids = () => (++seq).toString(16).padStart(32, "0");
// Deterministic codes: each call walks the alphabet so codes are unique and predictable.
let pickSeq = 0;
const service = createClassroomService(adminDb, {
  clock: () => now,
  newId: ids,
  pick: (max) => pickSeq++ % max,
});

const work = createClassroomWorkService(adminDb, { clock: () => now, newId: ids });
const extras = createClassroomExtrasService(adminDb, { clock: () => now, newId: ids });
const files = createClassroomFileService(adminDb, { clock: () => now, newId: ids });
const safety = createClassroomSafetyService(adminDb, { clock: () => now, newId: ids });
const people = ["tina", "tom", "sam", "sue", "kid", "eve"];
const reason = (expected) => (error) => error?.details?.reason === expected;
const admin = { uid: "root", isAdmin: true };

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-peerswap",
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8"),
    },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  now = Date.UTC(2026, 11, 7, 6);
  for (const uid of people)
    await adminDb.doc(`profiles/${uid}`).set({
      id: uid,
      first_name: uid[0].toUpperCase() + uid.slice(1),
      is_active: true,
      onboarding_status: "completed",
      plan: "free",
      peercoins: 10,
    });
});
after(async () => {
  await env?.cleanup();
  await adminDb.terminate();
});

async function groupWith(policy = "approval") {
  await service.setTeacher(admin, { uid: "tina", status: "eligible" });
  return service.create("tina", {
    requestId: "req-" + ids().slice(-8),
    title: "Python amaliyot 1-guruh",
    level: "university",
    joinPolicy: policy,
    birthYear: 1990,
  });
}

describe("classroom service on the Firestore emulator", () => {
  it("D1: only an admin approves teachers, and only approved adults create groups", async () => {
    await assert.rejects(
      service.setTeacher({ uid: "tina", isAdmin: false }, { uid: "tina", status: "eligible" }),
      reason("admin"),
    );
    const input = { requestId: "req-00000001", title: "Guruh A", birthYear: 1990 };
    await assert.rejects(service.create("tina", input), reason("teacher"));
    await service.setTeacher(admin, { uid: "tom", status: "eligible" });
    await assert.rejects(
      service.create("tom", { ...input, birthYear: 2010 }),
      reason("teacher_age"),
    );
    await service.setTeacher(admin, { uid: "tina", status: "eligible" });
    const made = await service.create("tina", input);
    assert.match(made.code, /^[A-HJKMNP-Z2-9]{8}$/);
    const again = await service.create("tina", input);
    assert.deepEqual(again, { classId: made.classId, replayed: true }, "requestId is idempotent");
  });

  it("joins by code with teacher approval, and keeps students apart from teacher data", async () => {
    const { classId, code } = await groupWith("approval");
    const preview = await service.previewJoin("sam", { code: code.toLowerCase() });
    assert.equal(preview.title, "Python amaliyot 1-guruh");
    assert.equal(preview.teacherName, "Tina");
    assert.equal(preview.needsBirthYear, true);
    await assert.rejects(service.join("sam", { code, birthYear: 2004 }), reason("consent"));
    const joined = await service.join("sam", { code, birthYear: 2004, consent: true });
    assert.equal(joined.state, "pending");
    assert.equal((await service.get("sam", { classId })).membership, "pending");

    await service.memberAction("tina", { classId, uid: "sam", action: "approve" });
    const teacherView = await service.get("tina", { classId });
    assert.equal(teacherView.group.code, code);
    assert.deepEqual(teacherView.group.counts, { students: 1, pending: 0, coTeachers: 0 });
    assert.deepEqual(
      teacherView.members.map((m) => [m.uid, m.role, m.state]),
      [
        ["tina", "owner", "active"],
        ["sam", "student", "active"],
      ],
    );
    const studentView = await service.get("sam", { classId });
    assert.equal(studentView.group.code, undefined, "students never see the code");
    assert.equal(studentView.roster, undefined, "the roster is hidden by default");
    await assert.rejects(service.get("eve", { classId }), reason("classroom"));
    await assert.rejects(
      service.memberAction("sam", { classId, uid: "tina", action: "remove" }),
      reason("role"),
    );
    const mine = await service.listMine("sam");
    assert.deepEqual(
      mine.groups.map((g) => [g.classId, g.role, g.membership]),
      [[classId, "student", "active"]],
    );
  });

  it("D4: students must be 16+, and the declared year cannot be retried", async () => {
    const { code } = await groupWith("open");
    await assert.rejects(
      service.join("kid", { code, birthYear: 2012, consent: true }),
      reason("age"),
    );
    await assert.rejects(
      service.join("kid", { code, birthYear: 2000, consent: true }),
      reason("age"),
    );
    const stored = await adminDb.doc("profiles/kid/classroom_private/age").get();
    assert.equal(stored.get("birthYear"), 2012);
  });

  it("rotating the code retires the old one, and wrong codes are rate-limited", async () => {
    const { classId, code } = await groupWith("open");
    const { code: fresh } = await service.rotateCode("tina", { classId });
    assert.notEqual(fresh, code);
    await assert.rejects(service.previewJoin("sam", { code }), reason("code_replaced"));
    assert.equal(
      (await service.join("sam", { code: fresh, birthYear: 2000, consent: true })).state,
      "active",
    );
    for (let i = 0; i < 9; i++)
      await assert.rejects(service.previewJoin("eve", { code: "ZZZZZZZZ" }), reason("not_found"));
    await assert.rejects(service.previewJoin("eve", { code: "bad" }), reason("not_found"));
    await assert.rejects(service.previewJoin("eve", { code: fresh }), reason("rate_limit"));
    now += 3_600_000;
    assert.equal((await service.previewJoin("eve", { code: fresh })).classId, classId);
  });

  it("removal ends access, blocks rejoining, and a restore brings the student back", async () => {
    const { classId, code } = await groupWith("open");
    await service.join("sam", { code, birthYear: 2000, consent: true });
    await service.memberAction("tina", { classId, uid: "sam", action: "remove" });
    await assert.rejects(service.get("sam", { classId }), reason("classroom"));
    await assert.rejects(service.join("sam", { code, consent: true }), reason("removed"));
    assert.equal((await service.listMine("sam")).groups.length, 0);
    await service.memberAction("tina", { classId, uid: "sam", action: "restore" });
    assert.equal((await service.get("sam", { classId })).membership, "active");
    await service.leave("sam", { classId });
    const room = await adminDb.doc(`classrooms/${classId}`).get();
    assert.deepEqual(room.get("counts"), { students: 0, pending: 0, coTeachers: 0 });
    const audit = (await adminDb.collection(`classrooms/${classId}/audit`).get()).docs
      .map((d) => d.get("type"))
      .sort();
    assert.deepEqual(audit, ["created", "joined", "left", "member_remove", "member_restore"]);
  });

  it("D2: free teachers own two active groups, and full groups refuse joins", async () => {
    const first = await groupWith("open");
    await service.create("tina", { requestId: "req-second", title: "Guruh B" });
    await assert.rejects(
      service.create("tina", { requestId: "req-third", title: "Guruh C" }),
      reason("group_limit"),
    );
    await service.archive("tina", { classId: first.classId });
    await service.create("tina", { requestId: "req-third", title: "Guruh C" });
    await assert.rejects(
      service.restore("tina", { classId: first.classId }),
      reason("group_limit"),
    );
    await assert.rejects(service.previewJoin("sam", { code: first.code }), reason("not_joinable"));

    const open = await service
      .create("tom", { requestId: "req-tom-1", title: "Guruh X" })
      .catch((e) => e);
    assert.equal(open.details.reason, "teacher");
    const third = (await service.listMine("tina")).groups.find((g) => g.title === "Guruh C");
    await adminDb.doc(`classrooms/${third.classId}`).update({ "limits.maxStudents": 1 });
    const { group } = await service.get("tina", { classId: third.classId });
    await service.update("tina", { classId: third.classId, joinPolicy: "open" });
    await service.join("sam", { code: group.code, birthYear: 2000, consent: true });
    await assert.rejects(
      service.join("sue", { code: group.code, birthYear: 2000, consent: true }),
      reason("class_full"),
    );
  });

  it("writes nothing to PeerPoints, XP, gems or public profile fields", async () => {
    const { code } = await groupWith("open");
    await service.join("sam", { code, birthYear: 2000, consent: true });
    for (const uid of ["tina", "sam"]) {
      const profile = await adminDb.doc(`profiles/${uid}`).get();
      assert.equal(profile.get("peercoins"), 10);
      assert.deepEqual(Object.keys(profile.data()).sort(), [
        "first_name",
        "id",
        "is_active",
        "onboarding_status",
        "peercoins",
        "plan",
      ]);
      const sub = (await adminDb.doc(`profiles/${uid}`).listCollections()).map((c) => c.id);
      assert.ok(
        sub.every((name) => name.startsWith("classroom_")),
        sub.join(","),
      );
    }
  });
});

describe("classroom work: practical tasks, turn-in and human review", () => {
  async function classWithStudents() {
    const room = await groupWith("open");
    for (const uid of ["sam", "sue"])
      await service.join(uid, { code: room.code, birthYear: 2000, consent: true });
    return room.classId;
  }
  const task = (classId, extra = {}) =>
    work.save("tina", {
      classId,
      title: "Ro‘yxatlar bilan ishlash",
      instructions: "1. Ro‘yxat yarating.\n2. Yig‘indisini chiqaring.",
      language: "python",
      starterCode: "sonlar = []\n",
      dueAt: now + 86_400_000,
      ...extra,
    });

  it("runs draft → turn in → return with comment → resubmit → accept", async () => {
    const classId = await classWithStudents();
    const { assignmentId } = await task(classId);
    const ref = { classId, assignmentId };
    // Students never see drafts of assignments.
    await assert.rejects(work.get("sam", ref), reason("assignment"));
    assert.equal((await work.list("sam", { classId })).assignments.length, 0);
    await assert.rejects(work.save("sam", { classId, title: "Mening" }), reason("role"));
    await work.setState("tina", { ...ref, state: "published" });

    const listed = (await work.list("sam", { classId })).assignments;
    assert.deepEqual(
      listed.map((a) => [a.title, a.submission, a.instructions]),
      [["Ro‘yxatlar bilan ishlash", null, ""]],
    );
    await work.saveDraft("sam", { ...ref, content: { code: "sonlar = [1]" } });
    const opened = await work.get("sam", ref);
    assert.equal(opened.draft.code, "sonlar = [1]");
    assert.equal(opened.assignment.starterCode, "sonlar = []\n");
    await assert.rejects(work.turnIn("sam", { ...ref, content: { code: "  " } }), reason("empty"));
    const first = await work.turnIn("sam", { ...ref, content: { code: "print(sum([1, 2]))" } });
    assert.deepEqual(first, { state: "turned_in", version: 1, late: false });
    assert.equal((await work.get("sam", ref)).draft, null);
    await assert.rejects(
      work.saveDraft("sam", { ...ref, content: { code: "x" } }),
      reason("submission_state"),
    );

    // Unsubmit before review puts the work back into the draft.
    await work.unsubmit("sam", ref);
    assert.equal((await work.get("sam", ref)).draft.code, "print(sum([1, 2]))");
    await work.turnIn("sam", { ...ref, content: { code: "print(sum([1, 2]))" } });

    const queue = await work.queue("tina", { classId });
    assert.deepEqual(
      queue.items.map((i) => [i.studentUid, i.version]),
      [["sam", 1]],
    );
    await assert.rejects(work.queue("sam", { classId }), reason("role"));
    await work.review("tina", { ...ref, studentUid: "sam", action: "start" });
    await assert.rejects(work.unsubmit("sam", ref), reason("review_started"));
    await assert.rejects(
      work.review("tina", { ...ref, studentUid: "sam", action: "return" }),
      reason("comment"),
    );
    await work.review("tina", {
      ...ref,
      studentUid: "sam",
      action: "return",
      comment: "Bo‘sh ro‘yxatni ham tekshiring.",
    });
    await work.comment("sam", { ...ref, body: "Tushundim, tuzataman." });
    now += 3_600_000;
    await work.turnIn("sam", { ...ref, content: { code: "print(sum([]))" } });
    await work.review("tina", { ...ref, studentUid: "sam", action: "accept" });

    const thread = await work.submission("tina", { ...ref, studentUid: "sam" });
    assert.equal(thread.submission.state, "accepted");
    assert.equal(thread.submission.resubmissions, 1);
    assert.deepEqual(
      thread.versions.map((v) => [v.number, v.code]),
      [
        [2, "print(sum([]))"],
        [1, "print(sum([1, 2]))"],
      ],
    );
    assert.deepEqual(
      thread.comments.map((c) => [c.authorRole, c.authorName]),
      [
        ["teacher", "Tina"],
        ["student", "Sam"],
      ],
    );
    const teacher = await work.get("tina", ref);
    assert.deepEqual(teacher.assignment.counts, { turnedIn: 0, returned: 0, accepted: 1 });
    assert.deepEqual(
      teacher.students.map((s) => [s.uid, s.submission?.state ?? null]),
      [
        ["sam", "accepted"],
        ["sue", null],
      ],
    );
    // Students cannot read each other's work.
    await assert.rejects(work.submission("sue", { ...ref, studentUid: "sam" }), reason("role"));
    const sueView = await work.get("sue", ref);
    assert.equal(sueView.submission, null);
    assert.deepEqual(sueView.comments, []);
  });

  it("marks late and missing work, blocks late turn-in when not allowed, and closes", async () => {
    const classId = await classWithStudents();
    const lenient = await task(classId);
    const strict = await task(classId, { title: "Qat’iy muddat", allowLate: false });
    for (const { assignmentId } of [lenient, strict])
      await work.setState("tina", { classId, assignmentId, state: "published" });
    now += 2 * 86_400_000;
    const late = await work.turnIn("sam", {
      classId,
      assignmentId: lenient.assignmentId,
      content: { text: "Kechikdim" },
    });
    assert.equal(late.late, true);
    await assert.rejects(
      work.turnIn("sam", { classId, assignmentId: strict.assignmentId, content: { text: "x" } }),
      reason("past_due"),
    );
    const view = await work.get("tina", { classId, assignmentId: lenient.assignmentId });
    assert.deepEqual(
      view.students.map((s) => [s.uid, s.missing]),
      [
        ["sam", false],
        ["sue", true],
      ],
    );
    await work.setState("tina", { classId, assignmentId: lenient.assignmentId, state: "closed" });
    await assert.rejects(
      work.turnIn("sue", { classId, assignmentId: lenient.assignmentId, content: { text: "x" } }),
      reason("assignment_state"),
    );
    await assert.rejects(work.save("tina", { classId, title: "x" }), reason("title"));
    await assert.rejects(task(classId, { dueAt: now - 3_600_000 }), reason("dueAt"));
  });

  it("removed students lose access to their work and the resubmission limit holds", async () => {
    const classId = await classWithStudents();
    const { assignmentId } = await task(classId, { maxResubmissions: 0 });
    const ref = { classId, assignmentId };
    await work.setState("tina", { ...ref, state: "published" });
    await work.turnIn("sue", { ...ref, content: { text: "Javob" } });
    await work.review("tina", { ...ref, studentUid: "sue", action: "return", comment: "Qayta" });
    await assert.rejects(
      work.turnIn("sue", { ...ref, content: { text: "Javob 2" } }),
      reason("resubmit_limit"),
    );
    await service.memberAction("tina", { classId, uid: "sue", action: "remove" });
    await assert.rejects(work.get("sue", ref), reason("classroom"));
    await assert.rejects(work.comment("sue", { ...ref, body: "Salom" }), reason("classroom"));
    // The teacher keeps the record of the removed student's work.
    assert.equal((await work.submission("tina", { ...ref, studentUid: "sue" })).versions.length, 1);
  });
});

describe("classroom phase 3: Learning lessons and the teacher summary", () => {
  const release = registry.get("python-fundamentals-v1");
  const generation = "a".repeat(32);
  const lesson = { releaseId: release.id, lessonId: "py-print", lessonRevision: "py-print-v1" };
  async function learner(uid, verifiedActivityIds, extra = {}) {
    await adminDb.doc(`learning_lifecycle/${uid}`).set({
      schemaVersion: 1,
      generation,
      state: "active",
    });
    await adminDb.doc(`profiles/${uid}/learning_enrollments/${release.id}`).set({
      schemaVersion: 1,
      generation,
      courseId: release.courseId,
      courseReleaseId: release.id,
      manifestDigest: release.digest,
      enrolledAt: Timestamp.fromMillis(now),
      completedAt: null,
      verifiedActivityIds,
      ...extra,
    });
  }

  it("pins a registry lesson and reports progress only for active students", async () => {
    const room = await groupWith("open");
    const classId = room.classId;
    for (const uid of ["sam", "sue", "eve"])
      await service.join(uid, { code: room.code, birthYear: 2000, consent: true });
    await assert.rejects(
      work.save("tina", {
        classId,
        kind: "learning_lesson",
        title: "Print darsi",
        learning: { ...lesson, lessonRevision: "not-a-lesson-v1" },
      }),
      reason("learning"),
    );
    await assert.rejects(
      work.save("tina", {
        classId,
        kind: "learning_lesson",
        title: "Print darsi",
        learning: { ...lesson, releaseId: "made-up-v1" },
      }),
      reason("learning"),
    );
    const { assignmentId } = await work.save("tina", {
      classId,
      kind: "learning_lesson",
      title: "Print darsi",
      instructions: "Darsni oxirigacha bajaring.",
      learning: lesson,
      dueAt: now + 86_400_000,
    });
    const ref = { classId, assignmentId };
    await work.setState("tina", { ...ref, state: "published" });

    await learner("sam", ["py-print-check", "py-basics-check"]); // completed this lesson
    await learner("sue", ["py-basics-check"]); // enrolled, this lesson not yet verified
    await learner("eve", ["py-print-check"], { generation: "b".repeat(32) }); // stale generation
    const teacherView = await work.get("tina", ref);
    assert.equal(teacherView.assignment.kind, "learning_lesson");
    assert.equal(teacherView.assignment.learning.formative, true);
    const byName = Object.fromEntries(teacherView.students.map((s) => [s.uid, s.progress.state]));
    assert.deepEqual(byName, { sam: "completed", sue: "in_progress", eve: "not_started" });
    // The view carries only the lesson's state, never the student's other activities or XP.
    assert.deepEqual(teacherView.students.find((s) => s.uid === "sam").progress, {
      state: "completed",
      verified: 1,
      total: 1,
    });

    const summary = (await work.list("tina", { classId })).assignments[0].summary;
    assert.deepEqual(summary, {
      students: 3,
      completed: 1,
      inProgress: 1,
      notStarted: 1,
      needsReview: 0,
      overdue: 0,
    });
    now += 2 * 86_400_000;
    assert.equal((await work.list("tina", { classId })).assignments[0].summary.overdue, 2);
    const mine = (await work.list("sam", { classId })).assignments[0];
    assert.equal(mine.progress.state, "completed");
    assert.equal(mine.missing, false);
    assert.equal((await work.list("sue", { classId })).assignments[0].missing, true);

    // Lessons have no editor or turn-in.
    await assert.rejects(work.turnIn("sue", { ...ref, content: { text: "x" } }), reason("kind"));
    await assert.rejects(work.saveDraft("sue", { ...ref, content: { text: "x" } }), reason("kind"));
    // Removed students drop out of the teacher's progress view.
    await service.memberAction("tina", { classId, uid: "sue", action: "remove" });
    assert.deepEqual((await work.get("tina", ref)).students.map((s) => s.uid).sort(), [
      "eve",
      "sam",
    ]);
    // An erased or closed Learning account reads as not started.
    await adminDb
      .doc("learning_lifecycle/sam")
      .set({ schemaVersion: 1, generation, state: "erasing" });
    assert.equal(
      (await work.get("tina", ref)).students.find((s) => s.uid === "sam").progress.state,
      "not_started",
    );
    // The bridge wrote nothing to the students' Learning or reward data.
    const enrollment = await adminDb.doc(`profiles/sue/learning_enrollments/${release.id}`).get();
    assert.deepEqual(enrollment.get("verifiedActivityIds"), ["py-basics-check"]);
    for (const uid of ["sam", "sue", "eve"]) {
      const profile = await adminDb.doc(`profiles/${uid}`).get();
      assert.equal(profile.get("peercoins"), 10);
      for (const sub of ["learning_xp_v2_events", "learning_gem_events", "learning_attempts"])
        assert.equal((await adminDb.collection(`profiles/${uid}/${sub}`).get()).size, 0, sub);
    }
  });

  it("summarizes practical tasks: needs review, accepted and overdue", async () => {
    const room = await groupWith("open");
    const classId = room.classId;
    for (const uid of ["sam", "sue"])
      await service.join(uid, { code: room.code, birthYear: 2000, consent: true });
    const { assignmentId } = await work.save("tina", {
      classId,
      title: "Amaliy ish",
      language: "text",
      dueAt: now + 3_600_000,
    });
    const ref = { classId, assignmentId };
    await work.setState("tina", { ...ref, state: "published" });
    await work.turnIn("sam", { ...ref, content: { text: "Javob" } });
    now += 2 * 3_600_000;
    const summary = (await work.list("tina", { classId })).assignments[0].summary;
    assert.deepEqual(summary, {
      students: 2,
      completed: 0,
      inProgress: 0,
      notStarted: 1,
      needsReview: 1,
      overdue: 1,
    });
    // A practical task cannot be turned into a lesson after creation.
    await assert.rejects(
      work.save("tina", { ...ref, kind: "learning_lesson", title: "Amaliy ish", learning: lesson }),
      reason("kind"),
    );
  });
});

describe("classroom phase 4: co-teachers, posts, notifications, grading and more", () => {
  async function room(extra = {}) {
    const created = await groupWith("open");
    for (const uid of ["sam", "sue"])
      await service.join(uid, { code: created.code, birthYear: 2000, consent: true });
    return { ...created, ...extra };
  }
  const inbox = async (uid) => (await extras.notifications(uid)).items;

  it("co-teachers: owner invite, approved adult teachers only, teach and review, removal", async () => {
    const { classId, code } = await room();
    await assert.rejects(service.inviteCoteacher("sam", { classId }), reason("role"));
    const invite = await service.inviteCoteacher("tina", { classId });
    assert.match(invite.code, /^[A-Z2-9]{8}$/);
    // A student code joins as a student; the invite code needs an approved teacher.
    assert.equal((await service.previewJoin("tom", { code: invite.code })).joinAs, "coteacher");
    await assert.rejects(
      service.join("tom", { code: invite.code, birthYear: 1985, consent: true }),
      reason("teacher"),
    );
    await service.setTeacher(admin, { uid: "tom", status: "eligible" });
    await service.join("tom", { code: invite.code, birthYear: 1985, consent: true });
    const view = await service.get("tom", { classId });
    assert.equal(view.role, "coteacher");
    assert.equal(view.group.counts.coTeachers, 1);
    assert.equal(view.group.coteacherCode, undefined); // owner-only
    // A co-teacher teaches: creates, publishes and reviews, but cannot manage codes.
    const { assignmentId } = await work.save("tom", { classId, title: "Yordamchi topshiriq" });
    await work.setState("tom", { classId, assignmentId, state: "published" });
    await work.turnIn("sam", { classId, assignmentId, content: { text: "Javob" } });
    await work.review("tom", { classId, assignmentId, studentUid: "sam", action: "accept" });
    await assert.rejects(service.rotateCode("tom", { classId }), reason("role"));
    await assert.rejects(service.inviteCoteacher("tom", { classId }), reason("role"));
    // A new invite retires the old one; the owner removes the co-teacher.
    await service.inviteCoteacher("tina", { classId });
    await assert.rejects(
      service.previewJoin("eve", { code: invite.code }),
      reason("code_replaced"),
    );
    await service.memberAction("tina", { classId, uid: "tom", action: "remove" });
    await assert.rejects(work.list("tom", { classId }), reason("classroom"));
    assert.equal((await service.get("tina", { classId })).group.counts.coTeachers, 0);
    // The student code still joins students.
    assert.equal((await service.previewJoin("eve", { code })).joinAs, "student");
  });

  it("code expiry: an expired student code refuses joins until rotated", async () => {
    const { classId, code } = await room();
    await service.update("tina", { classId, codeExpiresAt: now + 3_600_000 });
    now += 2 * 3_600_000;
    await assert.rejects(service.previewJoin("eve", { code }), reason("code_expired"));
    const rotated = await service.rotateCode("tina", { classId });
    await service.join("eve", { code: rotated.code, birthYear: 2000, consent: true });
    assert.equal((await service.get("tina", { classId })).group.codeExpiresAt, null);
  });

  it("announcements and materials notify students; only teachers post", async () => {
    const { classId } = await room();
    await assert.rejects(
      extras.savePost("sam", { classId, kind: "announcement", body: "Salom" }),
      reason("role"),
    );
    await extras.savePost("tina", { classId, kind: "announcement", body: "Ertaga dars 18:00 da." });
    await extras.savePost("tina", {
      classId,
      kind: "material",
      title: "Python hujjatlari",
      link: "https://docs.python.org/3/",
    });
    await assert.rejects(
      extras.savePost("tina", { classId, kind: "material", title: "X", link: "http://a.b" }),
      reason("link"),
    );
    const posts = await extras.listPosts("sam", { classId });
    assert.equal(posts.canPost, false);
    assert.deepEqual(posts.posts.map((p) => p.kind).sort(), ["announcement", "material"]);
    const items = await inbox("sam");
    assert.equal(items.length, 1);
    assert.equal(items[0].kind, "announcement");
    assert.equal((await extras.notifications("sam")).unread, 1);
    await extras.markRead("sam", { all: true });
    assert.equal((await extras.notifications("sam")).unread, 0);
    const [first] = posts.posts;
    await extras.deletePost("tina", { classId, postId: first.postId });
    assert.equal((await extras.listPosts("sue", { classId })).posts.length, 1);
  });

  it("grading with a rubric, review notifications, and the 24 h reminder", async () => {
    const { classId } = await room();
    await assert.rejects(
      work.save("tina", {
        classId,
        title: "Baholanadigan ish",
        grading: { mode: "points", rubric: [{ label: "To‘g‘rilik", maxPoints: 0 }] },
      }),
      reason("rubric"),
    );
    const { assignmentId } = await work.save("tina", {
      classId,
      title: "Baholanadigan ish",
      dueAt: now + 12 * 3_600_000,
      grading: {
        mode: "points",
        rubric: [
          { label: "To‘g‘rilik", maxPoints: 6 },
          { label: "Kod sifati", maxPoints: 4 },
        ],
      },
    });
    const ref = { classId, assignmentId };
    await work.setState("tina", { ...ref, state: "published" });
    assert.deepEqual((await inbox("sam")).map((n) => n.kind).sort(), ["assigned", "due_soon"]);
    await work.turnIn("sam", { ...ref, content: { text: "Javob" } });
    assert.deepEqual(
      (await inbox("sam")).map((n) => n.kind),
      ["assigned"],
    ); // done: no reminder
    await assert.rejects(
      work.review("tina", {
        ...ref,
        studentUid: "sam",
        action: "accept",
        grade: { rubricScores: { c1: 7, c2: 4 } },
      }),
      reason("grade"),
    );
    await work.review("tina", {
      ...ref,
      studentUid: "sam",
      action: "accept",
      grade: { rubricScores: { c1: 5, c2: 3 } },
    });
    let mine = await work.get("sam", ref);
    assert.deepEqual(mine.submission.grade, { points: 8, rubricScores: { c1: 5, c2: 3 } });
    await work.review("tina", {
      ...ref,
      studentUid: "sam",
      action: "grade",
      grade: { rubricScores: { c1: 6, c2: 4 } },
    });
    mine = await work.get("sam", ref);
    assert.equal(mine.submission.grade.points, 10);
    assert.deepEqual((await inbox("sam")).map((n) => n.kind).sort(), [
      "accepted",
      "assigned",
      "graded",
    ]);
    // sue has not turned in: she still gets the derived reminder.
    assert.ok((await inbox("sue")).some((n) => n.kind === "due_soon"));
  });

  it("scheduled publish and audiences control who sees a task and when", async () => {
    const { classId } = await room();
    const { assignmentId } = await work.save("tina", {
      classId,
      title: "Faqat Sam uchun",
      audience: { mode: "selected", uids: ["sam"] },
    });
    await assert.rejects(
      work.save("tina", {
        classId,
        title: "Begona",
        audience: { mode: "selected", uids: ["eve"] },
      }),
      reason("audience"),
    );
    const ref = { classId, assignmentId };
    await work.setState("tina", { ...ref, state: "scheduled", publishAt: now + 3_600_000 });
    assert.equal((await work.list("sam", { classId })).assignments.length, 0);
    await assert.rejects(
      work.turnIn("sam", { ...ref, content: { text: "Erta" } }),
      reason("assignment_state"),
    );
    now += 2 * 3_600_000;
    assert.equal((await work.list("sam", { classId })).assignments.length, 1);
    assert.equal((await work.list("sue", { classId })).assignments.length, 0);
    await assert.rejects(work.get("sue", ref), reason("assignment"));
    await assert.rejects(
      work.turnIn("sue", { ...ref, content: { text: "Men ham" } }),
      reason("assignment"),
    );
    await work.turnIn("sam", { ...ref, content: { text: "Javob" } });
    const teacherView = await work.get("tina", ref);
    assert.equal(teacherView.assignment.state, "published");
    assert.deepEqual(
      teacherView.students.map((s) => s.uid),
      ["sam"],
    );
  });

  it("gradebook, CSV export for Pro only with formula cells neutralized, copy and templates", async () => {
    const { classId } = await room();
    await service.memberAction("tina", {
      classId,
      uid: "sue",
      action: "rename",
      displayName: "=HYPERLINK(1)",
    });
    const { assignmentId } = await work.save("tina", {
      classId,
      title: "Ballik ish",
      grading: { mode: "points", maxPoints: 20 },
    });
    await work.setState("tina", { classId, assignmentId, state: "published" });
    await work.turnIn("sam", { classId, assignmentId, content: { text: "Javob" } });
    await work.review("tina", {
      classId,
      assignmentId,
      studentUid: "sam",
      action: "accept",
      grade: { points: 17 },
    });
    const book = await work.gradebook("tina", { classId });
    assert.equal(book.assignments[0].maxPoints, 20);
    const sam = book.students.find((s) => s.displayName === "Sam");
    assert.deepEqual(book.cells[assignmentId][sam.uid], {
      status: "accepted",
      late: false,
      points: 17,
    });
    await assert.rejects(work.gradebook("sam", { classId }), reason("role"));
    await assert.rejects(work.exportCsv("tina", { classId }), reason("pro_only"));
    await adminDb.doc("profiles/tina").update({ plan: "pro" });
    const { csv } = await work.exportCsv("tina", { classId });
    assert.match(csv, /"Sam","Qabul qilindi","17"/);
    assert.match(csv, /"'=HYPERLINK\(1\)"/);
    assert.ok(!/@|example\.test/.test(csv));

    // Copy into another group the teacher owns, as a draft without dates.
    const other = await service.create("tina", {
      requestId: "req-other-1",
      title: "Python 2-guruh",
      joinPolicy: "open",
    });
    const copied = await work.copy("tina", {
      classId,
      assignmentId,
      targetClassId: other.classId,
    });
    const copy = await work.get("tina", {
      classId: other.classId,
      assignmentId: copied.assignmentId,
    });
    assert.equal(copy.assignment.state, "draft");
    assert.equal(copy.assignment.grading.maxPoints, 20);
    await assert.rejects(
      work.copy("sam", { classId, assignmentId, targetClassId: other.classId }),
      reason("role"),
    );
    // Templates live with the teacher, not the group.
    const { templateId } = await extras.saveTemplate("tina", { classId, assignmentId });
    const listed = (await extras.listTemplates("tina")).templates;
    assert.equal(listed[0].title, "Ballik ish");
    assert.equal((await extras.listTemplates("sam")).templates.length, 0);
    await extras.deleteTemplate("tina", { templateId });
    assert.equal((await extras.listTemplates("tina")).templates.length, 0);
    // Nothing reached PeerPoints or XP.
    for (const uid of ["sam", "sue"]) {
      const profile = await adminDb.doc(`profiles/${uid}`).get();
      assert.equal(profile.get("peercoins"), 10);
      assert.equal(
        (await adminDb.collection(`profiles/${uid}/learning_xp_v2_events`).get()).size,
        0,
      );
    }
  });
});

describe("classroom phase 5: files, delete and purge, reports, freeze and erasure", () => {
  const b64 = (text) => Buffer.from(text, "utf8").toString("base64");
  const fresh = () => Math.floor(now / 1000);
  async function room() {
    const created = await groupWith("open");
    for (const uid of ["sam", "sue"])
      await service.join(uid, { code: created.code, birthYear: 2000, consent: true });
    const { assignmentId } = await work.save("tina", {
      classId: created.classId,
      title: "Fayl bilan ish",
    });
    await work.setState("tina", { classId: created.classId, assignmentId, state: "published" });
    return { ...created, assignmentId };
  }

  it("files: checked by type and content, private until turned in, then readable by teachers", async () => {
    const { classId, assignmentId } = await room();
    const up = (uid, extra) =>
      files.upload(uid, { classId, purpose: "submission", assignmentId, ...extra });
    await assert.rejects(up("sam", { name: "virus.exe", data: b64("MZ") }), reason("file_type"));
    await assert.rejects(up("sam", { name: "fake.pdf", data: b64("hello") }), reason("file_type"));
    await assert.rejects(
      up("sam", {
        name: "big.txt",
        data: Buffer.alloc(3 * 1024 * 1024 + 1, 97).toString("base64"),
      }),
      reason("file_size"),
    );
    await assert.rejects(up("tina", { name: "a.py", data: b64("x") }), reason("role"));
    const pdf = await up("sam", { name: "C:\\fakepath\\hisobot.pdf", data: b64("%PDF-1.7 demo") });
    assert.equal(pdf.name, "hisobot.pdf");
    assert.equal(pdf.label, "PDF");
    const code = await up("sam", { name: "yechim.py", data: b64("print('salom')\n") });
    // Staged and draft files are private to their owner.
    for (const other of ["tina", "sue"])
      await assert.rejects(files.read(other, { classId, fileId: code.fileId }), reason("file"));
    await work.saveDraft("sam", {
      classId,
      assignmentId,
      content: { files: [code.fileId, pdf.fileId] },
    });
    await assert.rejects(files.read("tina", { classId, fileId: code.fileId }), reason("file"));
    // Someone else's file cannot be attached.
    await assert.rejects(
      work.saveDraft("sue", { classId, assignmentId, content: { files: [code.fileId] } }),
      reason("files"),
    );
    // Dropping the PDF from the work stages it again; turning in binds the code file.
    await work.turnIn("sam", { classId, assignmentId, content: { files: [code.fileId] } });
    const read = await files.read("tina", { classId, fileId: code.fileId });
    assert.equal(Buffer.from(read.data, "base64").toString("utf8"), "print('salom')\n");
    await assert.rejects(files.read("sue", { classId, fileId: code.fileId }), reason("file"));
    await assert.rejects(files.read("eve", { classId, fileId: code.fileId }), reason("classroom"));
    const thread = await work.submission("tina", { classId, assignmentId, studentUid: "sam" });
    assert.deepEqual(
      thread.versions[0].files.map((f) => f.name),
      ["yechim.py"],
    );

    // Task files are visible to the audience; a material can be just a file.
    const sheet = await files.upload("tina", {
      classId,
      purpose: "assignment",
      name: "shart.md",
      data: b64("# Shart"),
    });
    const { assignmentId: second } = await work.save("tina", {
      classId,
      title: "Shartli ish",
      files: [sheet.fileId],
    });
    await assert.rejects(files.read("sam", { classId, fileId: sheet.fileId }), reason("file"));
    await work.setState("tina", { classId, assignmentId: second, state: "published" });
    assert.equal((await files.read("sam", { classId, fileId: sheet.fileId })).name, "shart.md");
    const guide = await files.upload("tina", {
      classId,
      purpose: "post",
      name: "qollanma.txt",
      data: b64("Qadamlar"),
    });
    const { postId } = await extras.savePost("tina", {
      classId,
      kind: "material",
      title: "Qo‘llanma",
      files: [guide.fileId],
    });
    assert.equal((await files.read("sue", { classId, fileId: guide.fileId })).size, 8);
    const before = (await service.get("tina", { classId })).group.usageBytes;
    await extras.deletePost("tina", { classId, postId });
    await assert.rejects(files.read("sue", { classId, fileId: guide.fileId }), reason("file"));
    assert.equal((await service.get("tina", { classId })).group.usageBytes, before - 8);

    // The purge clears uploads left unattached for a day (the dropped PDF), not attached ones.
    now += 25 * 3_600_000;
    const purged = await safety.purgeDue();
    assert.equal(purged.files, 1);
    await assert.rejects(files.read("sam", { classId, fileId: pdf.fileId }), reason("file"));
    assert.ok(await files.read("tina", { classId, fileId: code.fileId }));
  });

  it("delete: fresh sign-in and the typed title, 30 days to restore, then the purge removes it all", async () => {
    const { classId, code } = await room();
    const confirm = { classId, confirmTitle: "Python amaliyot 1-guruh" };
    await assert.rejects(safety.deleteGroup("tina", confirm, fresh() - 600), reason("fresh_auth"));
    await assert.rejects(
      safety.deleteGroup("tina", { classId, confirmTitle: "boshqa" }, fresh()),
      reason("confirm"),
    );
    await assert.rejects(safety.deleteGroup("sam", confirm, fresh()), reason("role"));
    const deleted = await safety.deleteGroup("tina", confirm, fresh());
    assert.equal(deleted.purgeAfter, now + 30 * 24 * 3_600_000);
    await assert.rejects(service.get("sam", { classId }), reason("classroom"));
    assert.equal((await service.listMine("sam")).groups.length, 0);
    await assert.rejects(work.list("tina", { classId }), reason("classroom"));
    await assert.rejects(service.previewJoin("eve", { code }), reason("not_joinable"));
    assert.equal((await service.get("tina", { classId })).group.state, "deleting");
    // The owner restores it as archived, then deletes again.
    await safety.cancelDelete("tina", { classId });
    assert.equal((await service.get("sam", { classId })).group.state, "archived");
    await safety.deleteGroup("tina", confirm, fresh());
    now += 29 * 24 * 3_600_000;
    assert.equal((await safety.purgeDue()).groups, 0);
    now += 2 * 24 * 3_600_000;
    assert.equal((await safety.purgeDue()).groups, 1);
    assert.equal((await adminDb.doc(`classrooms/${classId}`).get()).exists, false);
    assert.equal((await adminDb.collection(`classrooms/${classId}/members`).get()).size, 0);
    assert.equal((await adminDb.collection(`classrooms/${classId}/assignments`).get()).size, 0);
    assert.equal(
      (await adminDb.doc(`profiles/sam/classroom_index/${classId}`).get()).exists,
      false,
    );
    assert.equal((await adminDb.doc(`classroom_codes/${code}`).get()).exists, false);
  });

  it("reports go to admins only; a freeze makes the group read-only and stops the purge", async () => {
    const { classId, code, assignmentId } = await room();
    await assert.rejects(
      safety.report("eve", { classId, reason: "harassment" }),
      reason("classroom"),
    );
    await assert.rejects(safety.report("sam", { classId, reason: "other" }), reason("details"));
    const { reportId } = await safety.report("sam", {
      classId,
      reason: "inappropriate_content",
      details: "Topshiriqda nomaqbul matn (DEMO).",
    });
    for (let i = 0; i < 4; i++) await safety.report("sam", { classId, reason: "spam_or_scam" });
    await assert.rejects(
      safety.report("sam", { classId, reason: "spam_or_scam" }),
      reason("rate_limit"),
    );
    await assert.rejects(safety.adminReports(false, {}), reason("admin"));
    const open = await safety.adminReports(true, {});
    assert.equal(open.reports.length, 5);
    assert.equal(open.reports.at(-1).reporterRole, "student");
    assert.equal(open.reports.at(-1).classTitle, "Python amaliyot 1-guruh");
    // Teachers are not told who reported.
    const audit = await adminDb.collection(`classrooms/${classId}/audit`).get();
    assert.ok(audit.docs.every((d) => d.get("actorUid") !== "sam" || d.get("type") !== "reported"));

    await assert.rejects(
      safety.adminFreeze({ uid: "tina", isAdmin: false }, { classId, frozen: true }),
      reason("admin"),
    );
    await safety.adminFreeze(admin, { classId, frozen: true });
    await assert.rejects(
      work.saveDraft("sam", { classId, assignmentId, content: { text: "x" } }),
      reason("class_state"),
    );
    await assert.rejects(service.previewJoin("eve", { code }), reason("not_joinable"));
    await assert.rejects(
      safety.deleteGroup("tina", { classId, confirmTitle: "Python amaliyot 1-guruh" }, fresh()),
      reason("class_state"),
    );
    const log = await safety.adminAudit(true, { reportId });
    assert.equal(log.entries[0].type, "admin_frozen");
    await safety.adminFreeze(admin, { classId, frozen: false });
    assert.equal((await service.get("sam", { classId })).group.state, "active");
    await safety.adminResolve(admin, { reportId, resolution: "resolved", note: "Ko‘rib chiqildi" });
    assert.equal((await safety.adminReports(true, {})).reports.length, 4);
    assert.equal((await safety.adminReports(true, { status: "all" })).reports.length, 5);
    // A group frozen during its deletion window is kept until an admin unfreezes it.
    await safety.deleteGroup("tina", { classId, confirmTitle: "Python amaliyot 1-guruh" }, fresh());
    await safety.adminFreeze(admin, { classId, frozen: true });
    now += 40 * 24 * 3_600_000;
    assert.equal((await safety.purgeDue()).groups, 0);
    await safety.adminFreeze(admin, { classId, frozen: false });
    assert.equal((await safety.purgeDue()).groups, 1);
  });

  it("erasure: a student's work, files and inbox go, counters stay truthful, owners delete first", async () => {
    const { classId, code, assignmentId } = await room();
    const file = await files.upload("sam", {
      classId,
      purpose: "submission",
      assignmentId,
      name: "a.py",
      data: b64("x = 1"),
    });
    await work.turnIn("sam", {
      classId,
      assignmentId,
      content: { text: "Javob", files: [file.fileId] },
    });
    await work.review("tina", { classId, assignmentId, studentUid: "sam", action: "accept" });
    await work.turnIn("sue", { classId, assignmentId, content: { text: "Javob" } });
    await service.setTeacher(admin, { uid: "tom", status: "eligible" });
    const invite = await service.inviteCoteacher("tina", { classId });
    await service.join("tom", { code: invite.code, birthYear: 1985, consent: true });
    await work.review("tom", {
      classId,
      assignmentId,
      studentUid: "sue",
      action: "return",
      comment: "Qayta ko‘ring",
    });
    assert.ok((await extras.notifications("sam")).items.length > 0);

    await assert.rejects(safety.eraseMine("sam", {}, fresh()), reason("confirm"));
    await assert.rejects(
      safety.eraseMine("sam", { confirm: true }, fresh() - 600),
      reason("fresh_auth"),
    );
    await assert.rejects(
      safety.eraseMine("tina", { confirm: true }, fresh()),
      reason("owner_groups"),
    );
    assert.deepEqual(await safety.eraseMine("sam", { confirm: true }, fresh()), { groups: 1 });

    assert.equal(
      (await adminDb.doc(`classrooms/${classId}/submissions/${assignmentId}__sam`).get()).exists,
      false,
    );
    assert.equal(
      (
        await adminDb
          .collection(`classrooms/${classId}/submissions/${assignmentId}__sam/versions`)
          .get()
      ).size,
      0,
    );
    await assert.rejects(files.read("tina", { classId, fileId: file.fileId }), reason("file"));
    const member = await adminDb.doc(`classrooms/${classId}/members/sam`).get();
    assert.equal(member.get("displayName"), "O‘chirilgan o‘quvchi");
    assert.equal(member.get("state"), "left");
    const teacherView = await service.get("tina", { classId });
    assert.equal(teacherView.group.counts.students, 1);
    const task = await work.get("tina", { classId, assignmentId });
    assert.deepEqual(task.assignment.counts, { turnedIn: 0, returned: 1, accepted: 0 });
    for (const path of [
      "classroom_index",
      "classroom_notifications",
      "classroom_limits",
      "classroom_private",
    ])
      assert.equal((await adminDb.collection(`profiles/sam/${path}`).get()).size, 0, path);
    assert.equal((await adminDb.doc("profiles/sam").get()).get("peercoins"), 10);

    // A co-teacher's feedback stays for the student, under a neutral name.
    await safety.eraseMine("tom", { confirm: true }, fresh());
    const thread = await work.submission("tina", { classId, assignmentId, studentUid: "sue" });
    assert.equal(thread.comments[0].authorName, "Sobiq ustoz");
    assert.equal((await service.get("tina", { classId })).group.counts.coTeachers, 0);
    assert.equal((await adminDb.doc("classroom_teachers/tom").get()).exists, false);
  });
});

describe("classroom phase 6: class-only mode (Discover and chat)", () => {
  const chat = createChatService(adminDb, { enabled: true, now: () => now });
  const say = (op, actor, payload) =>
    chat(op, {
      auth: { uid: actor, token: {} },
      data: { ...payload, clientRequestId: randomUUID() },
    });
  const refused = (error) => error?.code === "failed-precondition";
  const client = (uid) => env.authenticatedContext(uid).firestore();
  const visible = async (uid) =>
    (
      await getDocs(query(collection(client(uid), "profiles"), where("class_only", "==", false)))
    ).docs.map((d) => d.id);

  it("hides the group's students from lists and strangers and limits chat to its teachers", async () => {
    for (const uid of people) await adminDb.doc(`profiles/${uid}`).update({ class_only: false });
    const { classId, code } = await groupWith("open");
    for (const uid of ["sam", "sue"])
      await service.join(uid, { code, birthYear: 2000, consent: true });
    await assert.rejects(
      classOnly.setClassOnly(adminDb, "sam", { classId, enabled: true }, now),
      reason("role"),
    );
    const on = await classOnly.setClassOnly(adminDb, "tina", { classId, enabled: true }, now);
    assert.deepEqual([on.classOnlyMode, on.students], [true, 2]);
    assert.equal((await adminDb.doc("profiles/sam").get()).get("class_only"), true);
    assert.deepEqual((await adminDb.doc("classroom_guard/sam").get()).get("allowed"), ["tina"]);
    assert.equal((await service.get("sam", { classId })).classOnlyMode, true);

    // Discover: the filtered list leaves them out; an unfiltered list is refused outright.
    const list = await visible("eve");
    assert.ok(list.includes("eve") && list.includes("tom"));
    assert.ok(!list.includes("sam") && !list.includes("sue"));
    await assertFails(getDocs(collection(client("eve"), "profiles")));
    await assertFails(getDoc(doc(client("eve"), "profiles/sam")));
    await assertSucceeds(getDoc(doc(client("tina"), "profiles/sam")));
    await assertSucceeds(getDoc(doc(client("sam"), "profiles/sam")));
    await assertSucceeds(getDoc(doc(client("eve"), "profiles/nobody")));
    // The flag is server-owned: the student cannot clear it, nobody can create it as true.
    await assertFails(updateDoc(doc(client("sam"), "profiles/sam"), { class_only: false }));
    await assertFails(
      setDoc(doc(client("newbie"), "profiles/newbie"), {
        id: "newbie",
        first_name: "Yangi",
        plan: "free",
        peercoins: 10,
        class_only: true,
      }),
    );
    // A profile from before this mode may add `class_only: false` once, and only that.
    await adminDb.doc("profiles/kid").set({ id: "kid", first_name: "Kid", is_active: true });
    await assertSucceeds(updateDoc(doc(client("kid"), "profiles/kid"), { class_only: false }));
    await assertFails(updateDoc(doc(client("kid"), "profiles/kid"), { class_only: true }));

    // Chat: strangers cannot reach the student, nor the student them; the teacher can, once accepted.
    await assert.rejects(
      say("create", "eve", { recipientUid: "sam", introduction: "salom" }),
      refused,
    );
    await assert.rejects(
      say("create", "sam", { recipientUid: "eve", introduction: "salom" }),
      refused,
    );
    const ask = await say("create", "tina", {
      recipientUid: "sam",
      introduction: "Salom, dars haqida",
    });
    await say("accept", "sam", { requestId: ask.requestId });

    // A co-teacher joins the allowed list; leaving the group lifts the protection.
    const invite = await service.inviteCoteacher("tina", { classId });
    await service.setTeacher(admin, { uid: "tom", status: "eligible" });
    await service.join("tom", { code: invite.code, birthYear: 1985, consent: true });
    await classOnly.syncIfShielded(adminDb, { classId }, now);
    assert.deepEqual((await adminDb.doc("classroom_guard/sue").get()).get("allowed"), [
      "tina",
      "tom",
    ]);
    await assertSucceeds(getDoc(doc(client("tom"), "profiles/sue")));
    await service.leave("sam", { classId });
    await classOnly.syncIfShielded(adminDb, { classId }, now);
    assert.equal((await adminDb.doc("profiles/sam").get()).get("class_only"), false);
    assert.equal((await adminDb.doc("classroom_guard/sam").get()).exists, false);
    assert.ok((await visible("eve")).includes("sam"));
    await say("create", "eve", { recipientUid: "sam", introduction: "salom" });

    // Switching it off releases everyone; the guard collection stays closed to clients.
    await classOnly.setClassOnly(adminDb, "tina", { classId, enabled: false }, now);
    assert.equal((await adminDb.doc("profiles/sue").get()).get("class_only"), false);
    await assertFails(getDoc(doc(client("sue"), "classroom_guard/sue")));
  });

  it("a deleted group stops shielding, a restored one shields again, erasure clears it", async () => {
    const { classId, code } = await groupWith("open");
    await service.join("sam", { code, birthYear: 2000, consent: true });
    await classOnly.setClassOnly(adminDb, "tina", { classId, enabled: true }, now);
    assert.equal((await adminDb.doc("profiles/sam").get()).get("class_only"), true);
    await safety.deleteGroup(
      "tina",
      { classId, confirmTitle: "Python amaliyot 1-guruh" },
      Math.floor(now / 1000),
    );
    await classOnly.syncIfShielded(adminDb, { classId }, now);
    assert.equal((await adminDb.doc("profiles/sam").get()).get("class_only"), false);
    await safety.cancelDelete("tina", { classId });
    await classOnly.syncIfShielded(adminDb, { classId }, now);
    assert.equal((await adminDb.doc("profiles/sam").get()).get("class_only"), true);
    await safety.eraseUser("sam");
    assert.equal((await adminDb.doc("profiles/sam").get()).get("class_only"), false);
  });
});

describe("classroom phase 7: backfill, attendance and similarity hints", () => {
  it("backfills class_only once: false for most, true for a guarded student", async () => {
    const { classId, code } = await groupWith("open");
    await service.join("sam", { code, birthYear: 2000, consent: true });
    await classOnly.setClassOnly(adminDb, "tina", { classId, enabled: true }, now);
    // Older profiles without the field, one of them guarded (as if written before phase 6).
    await adminDb.doc("profiles/old1").set({ id: "old1", first_name: "Old" });
    await adminDb.doc("profiles/sam").update({ class_only: FieldValue.delete() });
    const dry = await backfillClassOnly(adminDb, { pageSize: 2, dryRun: true });
    assert.ok(dry.written >= 2 && dry.dryRun);
    assert.equal((await adminDb.doc("profiles/old1").get()).get("class_only"), undefined);
    const run = await backfillClassOnly(adminDb, { pageSize: 2 });
    assert.equal(run.shielded, 1);
    assert.equal((await adminDb.doc("profiles/old1").get()).get("class_only"), false);
    assert.equal((await adminDb.doc("profiles/sam").get()).get("class_only"), true);
    assert.equal((await backfillClassOnly(adminDb)).written, 0);
  });

  it("attendance: teachers mark active students, students see only their own, erasure drops marks", async () => {
    const { classId, code } = await groupWith("open");
    for (const uid of ["sam", "sue"])
      await service.join(uid, { code, birthYear: 2000, consent: true });
    const save = (uid, extra) =>
      attendance.saveAttendance(adminDb, uid, { classId, date: "2026-12-07", ...extra }, now);
    await assert.rejects(save("sam", { marks: { sam: "present" } }), reason("role"));
    await assert.rejects(save("tina", { marks: { eve: "present" } }), reason("student"));
    await assert.rejects(save("tina", { marks: { sam: "maybe" } }), reason("marks"));
    await assert.rejects(save("tina", { date: "2026-12-08", marks: {} }), reason("date"));
    await assert.rejects(save("tina", { date: "2026-02-30", marks: {} }), reason("date"));
    await save("tina", { note: "1-dars", marks: { sam: "present", sue: "late" } });
    await attendance.saveAttendance(
      adminDb,
      "tina",
      { classId, date: "2026-12-05", marks: { sam: "absent" } },
      now,
    );
    const teacher = await attendance.listAttendance(adminDb, "tina", { classId });
    assert.deepEqual(
      teacher.days.map((d) => [d.date, d.marks]),
      [
        ["2026-12-07", { sam: "present", sue: "late" }],
        ["2026-12-05", { sam: "absent" }],
      ],
    );
    assert.deepEqual(teacher.roster.map((r) => r.uid).sort(), ["sam", "sue"]);
    const sue = await attendance.listAttendance(adminDb, "sue", { classId });
    assert.deepEqual(
      sue.days.map((d) => [d.date, d.status, d.marks]),
      [
        ["2026-12-07", "late", undefined],
        ["2026-12-05", null, undefined],
      ],
    );
    await assert.rejects(
      attendance.listAttendance(adminDb, "eve", { classId }),
      reason("classroom"),
    );
    // Saving no marks clears the day; an archived group is read-only.
    await attendance.saveAttendance(
      adminDb,
      "tina",
      { classId, date: "2026-12-05", marks: {} },
      now,
    );
    assert.equal((await attendance.listAttendance(adminDb, "tina", { classId })).days.length, 1);
    await safety.eraseUser("sue");
    const day = await adminDb.doc(`classrooms/${classId}/attendance/2026-12-07`).get();
    assert.deepEqual(day.get("marks"), { sam: "present" });
    await service.archive("tina", { classId });
    await assert.rejects(save("tina", { marks: {} }), reason("class_state"));
  });

  it("similarity: near-identical turned-in work is a teacher-only hint", async () => {
    const { classId, code } = await groupWith("open");
    for (const uid of ["sam", "sue", "eve"])
      await service.join(uid, { code, birthYear: 2000, consent: true });
    const { assignmentId } = await work.save("tina", {
      classId,
      title: "Yig‘indi",
      instructions: "Ro‘yxat yig‘indisini toping.",
      language: "python",
      dueAt: now + 86_400_000,
    });
    const ref = { classId, assignmentId };
    await work.setState("tina", { ...ref, state: "published" });
    const shared =
      "sonlar = [3, 5, 8, 13]\njami = 0\nfor son in sonlar:\n    jami = jami + son\nprint(jami)";
    await work.turnIn("sam", { ...ref, content: { code: shared } });
    await work.turnIn("sue", {
      ...ref,
      content: { code: shared.replace("jami = 0", "jami  =  0") },
    });
    await work.turnIn("eve", {
      ...ref,
      content: {
        code: "def kvadrat(x):\n    return x * x\n\nnatija = [kvadrat(n) for n in range(10)]\nprint(natija)",
      },
    });
    await assert.rejects(checkSimilarity(adminDb, "sam", ref), reason("role"));
    const hints = await checkSimilarity(adminDb, "tina", ref);
    assert.deepEqual([hints.turnedIn, hints.compared, hints.pairs.length], [3, 3, 1]);
    const [pair] = hints.pairs;
    assert.deepEqual([pair.a.uid, pair.b.uid].sort(), ["sam", "sue"]);
    assert.equal(pair.score, 1);
  });
});

describe("classroom pilot readiness: teacher requests", () => {
  it("a user asks to teach, an admin approves or rejects, a rejection waits 30 days", async () => {
    const start = now;
    const about = "Toshkentdagi o‘quv markazida Python dan dars beraman.";
    await assert.rejects(service.requestTeacher("tom", { about: "qisqa" }), reason("about"));
    assert.deepEqual(await service.requestTeacher("tom", { about }), { status: "requested" });
    const mine = await service.listMine("tom");
    assert.deepEqual([mine.canTeach, mine.teacherStatus], [false, "requested"]);
    await assert.rejects(service.teacherRequests({ isAdmin: false }, {}), reason("admin"));
    const { items } = await service.teacherRequests({ isAdmin: true }, {});
    assert.deepEqual(
      items.map((i) => [i.uid, i.about, i.status]),
      [["tom", about, "requested"]],
    );
    await service.setTeacher(admin, { uid: "tom", status: "rejected" });
    await assert.rejects(service.requestTeacher("tom", { about }), reason("request_wait"));
    now += 31 * 86_400_000;
    await service.requestTeacher("tom", { about });
    await service.setTeacher(admin, { uid: "tom", status: "eligible" });
    const teacher = await adminDb.doc("classroom_teachers/tom").get();
    assert.deepEqual([teacher.get("status"), teacher.get("about")], ["eligible", about]);
    assert.equal((await service.listMine("tom")).canTeach, true);
    await assert.rejects(service.requestTeacher("tom", { about }), reason("already_teacher"));
    assert.equal((await service.teacherRequests({ isAdmin: true }, {})).items.length, 0);
    await service.setTeacher(admin, { uid: "tom", status: "suspended" });
    await assert.rejects(service.requestTeacher("tom", { about }), reason("teacher_suspended"));
    now = start;
  });
});

describe("who gets in: learningPilot and admin claims (CLAIMS_PLAN.md option 3)", () => {
  // A fake Auth: the emulator suite runs Firestore only.
  function fakeAuth(users) {
    const calls = { set: [], revoked: [] };
    return {
      calls,
      async getUser(uid) {
        if (!users[uid]) throw new Error("auth/user-not-found");
        return { uid, ...users[uid] };
      },
      async getUserByEmail(email) {
        const hit = Object.entries(users).find(([, u]) => u.email === email);
        if (!hit) throw new Error("auth/user-not-found");
        return { uid: hit[0] };
      },
      async setCustomUserClaims(uid, value) {
        calls.set.push([uid, value]);
        users[uid].customClaims = value ?? undefined;
      },
      async revokeRefreshTokens(uid) {
        calls.revoked.push(uid);
      },
    };
  }

  it("grants merge existing claims, revokes end sessions, and both are audited", async () => {
    const uid = `claim-${randomUUID().slice(0, 8)}`;
    await adminDb.doc(`profiles/${uid}`).set({ id: uid, first_name: "Lola" });
    const auth = fakeAuth({ [uid]: { email: "lola@example.test", customClaims: { admin: true } } });
    const moderator = { uid: "mod", isAdmin: true };

    await assert.rejects(
      claims.learningAccess(auth, adminDb, { uid: "x", isAdmin: false }, { action: "list" }),
      { code: "permission-denied" },
    );
    await assert.rejects(
      claims.learningAccess(auth, adminDb, moderator, { action: "grant", user: "nobody@x.test" }),
      { code: "not-found" },
    );
    await assert.rejects(
      claims.learningAccess(auth, adminDb, moderator, { action: "grant", user: "a b" }),
      { code: "invalid-argument" },
    );

    const granted = await claims.learningAccess(auth, adminDb, moderator, {
      action: "grant",
      user: "Lola@example.test",
    });
    assert.deepEqual(granted, { uid, claim: "learningPilot", value: true, changed: true });
    assert.deepEqual(auth.calls.set.at(-1), [uid, { admin: true, learningPilot: true }]);
    const list = await claims.learningAccess(auth, adminDb, moderator, { action: "list" });
    assert.ok(list.items.some((item) => item.uid === uid && item.displayName === "Lola"));

    // A repeat grant changes nothing but is still audited.
    assert.equal(
      (await claims.learningAccess(auth, adminDb, moderator, { action: "grant", user: uid }))
        .changed,
      false,
    );
    await claims.learningAccess(auth, adminDb, moderator, { action: "revoke", user: uid });
    assert.deepEqual(auth.calls.set.at(-1), [uid, { admin: true }], "admin survives");
    assert.deepEqual(auth.calls.revoked, [uid]);
    assert.equal((await adminDb.doc(`learning_access/${uid}`).get()).exists, false);

    await claims.eraseClaims(auth, adminDb, uid);
    assert.deepEqual(auth.calls.set.at(-1), [uid, null]);
    const audit = await adminDb.collection("claims_audit").where("uid", "==", uid).get();
    assert.equal(audit.size, 5);
    assert.ok(audit.docs.every((d) => d.get("at") && typeof d.get("actor") === "string"));
  });
});

describe("learning release controls (docs/learning-release-publishing/)", () => {
  async function clear() {
    for (const name of ["learning_releases", "learning_v2_releases"])
      for (const snapshot of (await adminDb.collection(name).get()).docs)
        await snapshot.ref.delete();
  }
  before(clear);
  after(clear);

  it("creates only what is missing, keeps statuses, and refuses another digest", async () => {
    const dry = await publishReleases(adminDb, { dryRun: true });
    assert.equal(dry.created.length, registry.size + 1);
    assert.equal((await adminDb.collection("learning_releases").get()).size, 0, "dry run");

    const first = await publishReleases(adminDb);
    assert.equal(first.created.length, registry.size + 1);
    const [id] = registry.keys();
    const control = await adminDb.doc(`learning_releases/${id}`).get();
    assert.equal(control.get("manifestDigest"), registry.get(id).digest);
    for (const archived of archivedOnPublish)
      assert.equal(
        (await adminDb.doc(`learning_releases/${archived}`).get()).get("status"),
        "archived",
      );

    // A deliberate status change survives a second run, which writes nothing.
    await adminDb.doc(`learning_releases/${id}`).update({ status: "withdrawn" });
    const second = await publishReleases(adminDb);
    assert.deepEqual(second.created, []);
    assert.equal((await adminDb.doc(`learning_releases/${id}`).get()).get("status"), "withdrawn");

    // Another digest aborts the whole run: the deleted control is not recreated.
    await adminDb.doc(`learning_releases/${id}`).update({ manifestDigest: "f".repeat(64) });
    const [, other] = registry.keys();
    await adminDb.doc(`learning_releases/${other}`).delete();
    await assert.rejects(publishReleases(adminDb), /another digest/);
    assert.equal((await adminDb.doc(`learning_releases/${other}`).get()).exists, false);
  });
});

describe("classroom rules evaluated by the Firestore emulator", () => {
  it("denies every client read and write, even to the owner and members", async () => {
    const { classId, code } = await groupWith("open");
    await service.join("sam", { code, birthYear: 2000, consent: true });
    for (const uid of ["tina", "sam", "eve"]) {
      const db = env.authenticatedContext(uid, { admin: true }).firestore();
      for (const path of [
        `classrooms/${classId}`,
        `classrooms/${classId}/members/${uid}`,
        `classrooms/${classId}/audit/x`,
        `classrooms/${classId}/assignments/a`,
        `classrooms/${classId}/submissions/a__${uid}`,
        `classrooms/${classId}/submissions/a__${uid}/versions/1`,
        `classrooms/${classId}/drafts/a__${uid}`,
        `classrooms/${classId}/posts/p`,
        `classroom_codes/${code}`,
        `classroom_teachers/${uid}`,
        `profiles/${uid}/classroom_index/${classId}`,
        `profiles/${uid}/classroom_limits/join_failures`,
        `profiles/${uid}/classroom_operations/x`,
        `profiles/${uid}/classroom_private/age`,
        `profiles/${uid}/classroom_notifications/n`,
        `profiles/${uid}/classroom_templates/t`,
        `classrooms/${classId}/files/f`,
        `classrooms/${classId}/file_blobs/f_0`,
        `classroom_reports/r`,
        `classrooms/${classId}/attendance/2026-12-07`,
        `claims_audit/x`,
        `learning_access/${uid}`,
        `account_deletions/${uid}`,
        `account_deletions_done/x`,
      ]) {
        await assertFails(getDoc(doc(db, path)));
        await assertFails(setDoc(doc(db, path), { state: "active" }));
      }
      await assertFails(getDocs(collection(db, `classrooms/${classId}/members`)));
      await assertFails(getDocs(collection(db, "classrooms")));
    }
  });
});
