import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { initializeTestEnvironment, assertFails } from "@firebase/rules-unit-testing";
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { createRequire } from "node:module";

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
const { registry } = await import("../functions/lib/learning/publication.js");
const { Timestamp } = createRequire(new URL("../functions/package.json", import.meta.url))(
  "firebase-admin/firestore",
);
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
        `classroom_codes/${code}`,
        `classroom_teachers/${uid}`,
        `profiles/${uid}/classroom_index/${classId}`,
        `profiles/${uid}/classroom_limits/join_failures`,
        `profiles/${uid}/classroom_operations/x`,
        `profiles/${uid}/classroom_private/age`,
      ]) {
        await assertFails(getDoc(doc(db, path)));
        await assertFails(setDoc(doc(db, path), { state: "active" }));
      }
      await assertFails(getDocs(collection(db, `classrooms/${classId}/members`)));
      await assertFails(getDocs(collection(db, "classrooms")));
    }
  });
});
