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
