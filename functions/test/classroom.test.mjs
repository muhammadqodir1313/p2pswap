import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ageInYear,
  birthYear,
  classroomPolicy,
  consumeWindow,
  countDelta,
  generateCode,
  joinState,
  limitsFor,
  memberTransition,
  normalizeCode,
  optionalText,
  text,
} from "../lib/classroom/policy.js";
import { assertClassroomEnvironment } from "../lib/classroom/callables.js";

const reason = (expected) => (error) => error?.details?.reason === expected;

test("limits follow founder decision D2", () => {
  assert.deepEqual(limitsFor("free"), { maxGroups: 2, maxStudents: 40 });
  assert.deepEqual(limitsFor("pro"), { maxGroups: 20, maxStudents: 150 });
  for (const plan of ["premium", undefined, "PRO"])
    assert.deepEqual(limitsFor(plan), limitsFor("free"));
  assert.equal(classroomPolicy.minStudentAge, 16);
  assert.equal(classroomPolicy.minTeacherAge, 18);
});

test("codes are 8 unambiguous characters and typing is forgiving", () => {
  for (let i = 0; i < 200; i++) assert.match(generateCode(), /^[A-HJKMNP-Z2-9]{8}$/);
  assert.equal(normalizeCode(" abcd-efgh "), "ABCDEFGH");
  for (const bad of ["ABCDEFG", "ABCDEFGHJ", "ABCDEF0H", "ABCDEFIH", "ABCDEFLH", 12345678, null])
    assert.equal(normalizeCode(bad), null);
});

test("text inputs are trimmed, bounded and single-line", () => {
  assert.equal(text("  Python   1-guruh ", "title", 3, 80), "Python 1-guruh");
  assert.throws(() => text("ab", "title", 3, 80), reason("title"));
  assert.throws(() => text("x".repeat(81), "title", 3, 80), reason("title"));
  assert.throws(() => text(5, "title", 3, 80), reason("title"));
  assert.equal(optionalText(undefined, "d", 10), "");
  assert.equal(optionalText("ikki\nqator", "d", 20), "ikki\nqator");
  assert.throws(() => optionalText("a\u0000", "d", 20), reason("d"));
});

test("birth years are sane and ages use the Tashkent year", () => {
  const now = Date.UTC(2026, 11, 31, 19, 30); // already 2027 in Tashkent
  assert.equal(ageInYear(2011, now), 16);
  assert.equal(birthYear(2011, now), 2011);
  for (const bad of [1900, 2028, 2000.5, "2000", null]) assert.throws(() => birthYear(bad, now));
});

test("roster transitions: owners manage, co-teachers only decide on pending students", () => {
  const student = (state) => ({ role: "student", state });
  assert.equal(memberTransition("approve", "owner", student("pending")), "active");
  assert.equal(memberTransition("reject", "coteacher", student("pending")), "removed");
  assert.equal(memberTransition("remove", "owner", student("active")), "removed");
  assert.equal(memberTransition("restore", "owner", student("removed")), "active");
  assert.equal(memberTransition("rename", "owner", student("active")), "active");
  assert.throws(() => memberTransition("remove", "coteacher", student("active")), reason("role"));
  assert.throws(() => memberTransition("approve", "student", student("pending")), reason("role"));
  assert.throws(
    () => memberTransition("remove", "owner", { role: "owner", state: "active" }),
    reason("target_role"),
  );
  assert.throws(
    () => memberTransition("approve", "owner", student("active")),
    reason("member_state"),
  );
  assert.throws(() => memberTransition("rename", "owner", student("left")), reason("member_state"));
});

test("joining respects policy and earlier removal", () => {
  assert.equal(joinState("open", null), "active");
  assert.equal(joinState("approval", null), "pending");
  assert.equal(joinState("open", "left"), "active");
  assert.equal(joinState("open", "active"), "already");
  assert.equal(joinState("closed", "pending"), "already");
  assert.throws(() => joinState("closed", null), reason("join_closed"));
  assert.throws(() => joinState("open", "removed"), reason("removed"));
});

test("counter deltas keep students and pending exact", () => {
  assert.deepEqual(countDelta(null, "pending"), { students: 0, pending: 1 });
  assert.deepEqual(countDelta("pending", "active"), { students: 1, pending: -1 });
  assert.deepEqual(countDelta("active", "removed"), { students: -1, pending: 0 });
  assert.deepEqual(countDelta("pending", "left"), { students: 0, pending: -1 });
  assert.deepEqual(countDelta("active", "active"), { students: 0, pending: 0 });
});

test("rate windows reset after their length and refuse when spent", () => {
  let window = undefined;
  for (let i = 1; i <= 3; i++) window = consumeWindow(window, 1000, 60_000, 3);
  assert.deepEqual(window, { windowStart: 1000, count: 3 });
  assert.throws(() => consumeWindow(window, 2000, 60_000, 3), reason("rate_limit"));
  assert.deepEqual(consumeWindow(window, 61_000, 60_000, 3), { windowStart: 61_000, count: 1 });
});

test("callables stay closed without the emulator binding and the server flag", () => {
  assert.throws(() => assertClassroomEnvironment({}), reason("binding"));
  assert.throws(
    () => assertClassroomEnvironment({ PEERSWAP_CLASSROOM: "true" }),
    reason("binding"),
  );
});

test("phase 2: content is bounded, links are https text only", async () => {
  const { parseContent, emptyContent } = await import("../lib/classroom/policy.js");
  const ok = parseContent({
    text: "Javob",
    code: "print(1)\n\tx = 2",
    link: "https://example.test/a",
  });
  assert.equal(ok.code, "print(1)\n\tx = 2");
  assert.equal(emptyContent(parseContent({ text: "  ", code: "\n" })), true);
  for (const bad of [
    { link: "http://example.test" },
    { link: "javascript:alert(1)" },
    { link: "https://a b" },
    { code: "x".repeat(65_537) },
    { text: "a\u0000" },
  ])
    assert.throws(() => parseContent(bad));
  assert.throws(() => parseContent(null), reason("content"));
});

test("phase 2: turn-in rules for deadlines, states and resubmission limits", async () => {
  const { assertCanTurnIn, isLate } = await import("../lib/classroom/policy.js");
  const open = { state: "published", dueAt: 1000, allowLate: true, maxResubmissions: 1 };
  assert.doesNotThrow(() => assertCanTurnIn(open, null, 2000));
  assert.equal(isLate(2000, 1000), true);
  assert.equal(isLate(1000, 1000), false);
  assert.equal(isLate(5, null), false);
  assert.throws(
    () => assertCanTurnIn({ ...open, allowLate: false }, null, 2000),
    reason("past_due"),
  );
  assert.throws(
    () => assertCanTurnIn({ ...open, state: "closed" }, null, 0),
    reason("assignment_state"),
  );
  assert.throws(
    () => assertCanTurnIn(open, { state: "turned_in", resubmissions: 0 }, 0),
    reason("submission_state"),
  );
  assert.doesNotThrow(() => assertCanTurnIn(open, { state: "returned", resubmissions: 0 }, 0));
  assert.throws(
    () => assertCanTurnIn(open, { state: "returned", resubmissions: 1 }, 0),
    reason("resubmit_limit"),
  );
});

test("phase 2: review transitions and counters", async () => {
  const { reviewTransition, workDelta } = await import("../lib/classroom/policy.js");
  assert.equal(reviewTransition("return", "turned_in"), "returned");
  assert.equal(reviewTransition("accept", "turned_in"), "accepted");
  assert.equal(reviewTransition("accept", "returned"), "accepted");
  assert.equal(reviewTransition("reopen", "accepted"), "returned");
  assert.throws(() => reviewTransition("return", "draft"), reason("submission_state"));
  assert.throws(() => reviewTransition("reopen", "turned_in"), reason("submission_state"));
  assert.deepEqual(workDelta(null, "turned_in"), { turnedIn: 1, returned: 0, accepted: 0 });
  assert.deepEqual(workDelta("turned_in", "returned"), { turnedIn: -1, returned: 1, accepted: 0 });
  assert.deepEqual(workDelta("returned", "turned_in"), { turnedIn: 1, returned: -1, accepted: 0 });
  assert.deepEqual(workDelta("turned_in", "draft"), { turnedIn: -1, returned: 0, accepted: 0 });
});

test("phase 3: lesson refs resolve only against the server registry", async () => {
  const { resolveLessonRef, formativeCourse } = await import("../lib/classroom/lessons.js");
  const ref = resolveLessonRef({
    releaseId: "python-fundamentals-v1",
    lessonId: "py-print",
    lessonRevision: "py-print-v1",
  });
  assert.deepEqual(ref, {
    releaseId: "python-fundamentals-v1",
    courseId: "python-fundamentals",
    lessonId: "py-print",
    lessonRevision: "py-print-v1",
    activityIds: ["py-print-check"],
  });
  assert.equal(formativeCourse(ref.courseId), true);
  assert.equal(formativeCourse("sql-fundamentals"), false);
  for (const bad of [
    null,
    "python-fundamentals-v1",
    { releaseId: "nope-v1", lessonId: "py-print", lessonRevision: "py-print-v1" },
    { releaseId: "python-fundamentals-v1", lessonId: "py-print", lessonRevision: "py-print-v9" },
    { releaseId: "python-fundamentals-v1", lessonId: "../x", lessonRevision: "py-print-v1" },
  ])
    assert.throws(() => resolveLessonRef(bad), reason("learning"));
});

test("phase 4: grading, rubric grades, audience, schedule and CSV cells", async () => {
  const {
    csvCell,
    effectiveState,
    futureAt,
    inAudience,
    parseAudience,
    parseGrade,
    parseGrading,
    parsePost,
    reviewTransition,
  } = await import("../lib/classroom/policy.js");

  assert.deepEqual(parseGrading(undefined), { mode: "none" });
  assert.deepEqual(parseGrading({ mode: "done" }), { mode: "done" });
  assert.deepEqual(parseGrading({ mode: "points", maxPoints: 20 }), {
    mode: "points",
    maxPoints: 20,
    rubric: [],
  });
  const rubric = parseGrading({
    mode: "points",
    rubric: [
      { label: "Natija", maxPoints: 6 },
      { label: "Uslub", maxPoints: 4 },
    ],
  });
  assert.equal(rubric.maxPoints, 10);
  assert.deepEqual(
    rubric.rubric.map((item) => item.id),
    ["c1", "c2"],
  );
  assert.throws(() => parseGrading({ mode: "points", maxPoints: 0 }), reason("maxPoints"));
  assert.throws(() => parseGrading({ mode: "points", maxPoints: 1001 }), reason("maxPoints"));
  assert.throws(() => parseGrading({ mode: "letters" }), reason("grading"));
  assert.throws(
    () => parseGrading({ mode: "points", rubric: [{ label: "", maxPoints: 2 }] }),
    reason("rubric"),
  );
  assert.throws(
    () =>
      parseGrading({
        mode: "points",
        rubric: Array.from({ length: 13 }, () => ({ label: "x", maxPoints: 1 })),
      }),
    reason("rubric"),
  );

  // Grades must fit the grading; a rubric total is computed on the server.
  assert.deepEqual(parseGrade(rubric, { rubricScores: { c1: 5, c2: 4 } }), {
    points: 9,
    rubricScores: { c1: 5, c2: 4 },
  });
  assert.throws(() => parseGrade(rubric, { rubricScores: { c1: 7, c2: 0 } }), reason("grade"));
  assert.throws(() => parseGrade(rubric, { rubricScores: { c1: 1 } }), reason("grade"));
  assert.throws(() => parseGrade(rubric, { points: 9 }), reason("grade"));
  const plain = parseGrading({ mode: "points", maxPoints: 20 });
  assert.equal(parseGrade(plain, { points: 20 }).points, 20);
  assert.throws(() => parseGrade(plain, { points: 21 }), reason("grade"));
  assert.throws(() => parseGrade(plain, { points: 2.5 }), reason("grade"));
  assert.equal(parseGrade({ mode: "done" }, undefined), null);
  assert.throws(() => parseGrade({ mode: "none" }, { points: 1 }), reason("grade"));
  assert.equal(reviewTransition("grade", "accepted"), "accepted");
  assert.throws(() => reviewTransition("grade", "turned_in"), reason("submission_state"));

  // Audience.
  assert.deepEqual(parseAudience(undefined), { mode: "all" });
  assert.deepEqual(parseAudience({ mode: "selected", uids: ["a1", "a1", "b2"] }), {
    mode: "selected",
    uids: ["a1", "b2"],
  });
  assert.throws(() => parseAudience({ mode: "selected", uids: [] }), reason("audience"));
  assert.throws(() => parseAudience({ mode: "selected", uids: ["../x"] }), reason("uid"));
  assert.equal(inAudience({ mode: "all" }, "z"), true);
  assert.equal(inAudience({ mode: "selected", uids: ["a1"] }, "a1"), true);
  assert.equal(inAudience({ mode: "selected", uids: ["a1"] }, "b2"), false);

  // Scheduled publish is derived on read; schedule times must be in the future and bounded.
  const now = Date.UTC(2026, 11, 7, 10);
  assert.equal(effectiveState("scheduled", now + 1, now), "scheduled");
  assert.equal(effectiveState("scheduled", now, now), "published");
  assert.equal(effectiveState("draft", now - 1, now), "draft");
  assert.equal(futureAt(null, now, 90, "publishAt"), null);
  assert.equal(futureAt(now + 1000, now, 90, "publishAt"), now + 1000);
  assert.throws(() => futureAt(now, now, 90, "publishAt"), reason("publishAt"));
  assert.throws(() => futureAt(now + 91 * 86_400_000, now, 90, "publishAt"), reason("publishAt"));

  // Posts: https links only; an announcement needs text.
  assert.equal(parsePost({ kind: "announcement", body: " Salom " }).body, "Salom");
  assert.throws(() => parsePost({ kind: "announcement", body: "  " }), reason("body"));
  assert.throws(
    () => parsePost({ kind: "material", title: "Qo‘llanma", link: "javascript:alert(1)" }),
    reason("link"),
  );
  assert.equal(
    parsePost({ kind: "material", title: "Qo‘llanma", link: "https://docs.python.org/3/" }).link,
    "https://docs.python.org/3/",
  );

  // CSV cells are quoted and formula-like values are neutralized.
  assert.equal(csvCell('=HYPERLINK("x")'), '"\'=HYPERLINK(""x"")"');
  assert.equal(csvCell("+1"), '"\'+1"');
  assert.equal(csvCell("@cmd"), '"\'@cmd"');
  assert.equal(csvCell("Aziza"), '"Aziza"');
  assert.equal(csvCell(9), '"9"');
  assert.equal(csvCell(null), '""');
});

test("phase 5: file names, kinds, sizes, ids and fresh sign-in", async () => {
  const { assertFreshAuth, decodeFile, detectFile, filePolicy, parseFileIds, safeFileName } =
    await import("../lib/classroom/policy.js");

  assert.equal(safeFileName(String.raw`C:\Users\x\hisobot.pdf`), "hisobot.pdf");
  assert.equal(safeFileName("../../etc/  vazifa   1.py"), "vazifa 1.py");
  assert.throws(() => safeFileName(".."), reason("file_name"));
  assert.throws(() => safeFileName("a\u0000b.txt"), reason("file_name"));
  assert.throws(() => safeFileName(42), reason("file_name"));
  const long = safeFileName(`${"a".repeat(300)}.docx`);
  assert.equal(long.length, filePolicy.name);
  assert.ok(long.endsWith(".docx"));

  const pdf = new TextEncoder().encode("%PDF-1.7\n");
  assert.equal(detectFile("a.pdf", pdf).type, "application/pdf");
  assert.throws(() => detectFile("a.png", pdf), reason("file_type"));
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(detectFile("rasm.PNG", png).type, "image/png");
  assert.equal(detectFile("kod.py", new TextEncoder().encode("print('salom')\n")).label, "Python");
  assert.throws(() => detectFile("kod.py", new Uint8Array([0x61, 0, 0x62])), reason("file_type"));
  assert.throws(() => detectFile("x.txt", new Uint8Array([0xff, 0xfe, 0xfd])), reason("file_type"));
  assert.throws(() => detectFile("virus.exe", pdf), reason("file_type"));
  assert.throws(
    () => detectFile("sahifa.svg", new TextEncoder().encode("<svg/>")),
    reason("file_type"),
  );
  assert.throws(() => detectFile("noext", pdf), reason("file_type"));

  assert.deepEqual([...decodeFile("aGk=")], [104, 105]);
  assert.throws(() => decodeFile("aGk"), reason("file"));
  assert.throws(() => decodeFile("a$k="), reason("file"));
  assert.throws(() => decodeFile(""), reason("file_size"));
  assert.throws(() => decodeFile("A".repeat(5_000_000)), reason("file_size"));

  const id = "a".repeat(32);
  assert.deepEqual(parseFileIds(undefined), []);
  assert.deepEqual(parseFileIds([id, id]), [id]);
  assert.throws(() => parseFileIds(["../x"]), reason("files"));
  assert.throws(() => parseFileIds([id, id, id, id]), reason("files"));

  const now = 1_800_000_000_000;
  assert.doesNotThrow(() => assertFreshAuth(now / 1000 - 60, now));
  assert.throws(() => assertFreshAuth(now / 1000 - 600, now), reason("fresh_auth"));
  assert.throws(() => assertFreshAuth(undefined, now), reason("fresh_auth"));
  assert.throws(() => assertFreshAuth(now / 1000 + 60, now), reason("fresh_auth"));
});

test("phase 7: attendance dates and marks, similarity scores", async () => {
  const { attendanceDate, parseMarks } = await import("../lib/classroom/attendance.js");
  const { jaccard, shingles, similarPairs } = await import("../lib/classroom/similarity.js");
  const now = Date.UTC(2026, 11, 6, 20); // 7 December, 01:00 in Tashkent
  assert.equal(attendanceDate("2026-12-07", now), "2026-12-07");
  for (const bad of ["2026-12-08", "2026-02-30", "2025-12-01", "7.12.2026", 20261207])
    assert.throws(() => attendanceDate(bad, now), reason("date"));
  assert.deepEqual(parseMarks({ a: "present", b: "excused" }), { a: "present", b: "excused" });
  assert.throws(() => parseMarks({ a: "maybe" }), reason("marks"));
  assert.throws(() => parseMarks({ "a/b": "present" }), reason("uid"));
  assert.throws(() => parseMarks([]), reason("marks"));

  assert.equal(jaccard(shingles("a b c d e f"), shingles("A  b c d e f")), 1);
  const long = "for i in range(10): print(i * i) # kvadratlar";
  const { compared, pairs } = similarPairs([
    { uid: "x", text: long },
    { uid: "y", text: long.toUpperCase() },
    { uid: "z", text: "print('salom dunyo') va boshqa butunlay farqli matn bu yerda" },
    { uid: "short", text: "ok" },
  ]);
  assert.equal(compared, 3);
  assert.deepEqual(pairs, [{ a: "x", b: "y", score: 1 }]);
});
