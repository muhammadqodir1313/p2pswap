import assert from "node:assert/strict";
import { test } from "node:test";
import { spread } from "../src/features/learning/course-ui/jump.ts";
import { pythonCourse } from "../src/features/learning/content/python-course/course.ts";
import { pythonJumpQuestions, pythonLocked } from "../src/features/learning/v2/python-gate.ts";

const lessons = pythonCourse.modules.flatMap((module) => module.lessons);
const [first, second, third] = lessons;
const unit2 = pythonCourse.modules[1];

test("lessons open one after another", () => {
  const none = new Set();
  assert.equal(pythonLocked(first.id, none, null), false);
  assert.equal(pythonLocked(second.id, none, null), true);
  assert.equal(pythonLocked(second.id, new Set([first.id]), null), false);
  assert.equal(pythonLocked(third.id, new Set([first.id]), null), true);
});

test("a passed jump opens every lesson up to the unit's first lesson", () => {
  const start = lessons.indexOf(unit2.lessons[0]);
  const none = new Set();
  assert.equal(pythonLocked(lessons[start].id, none, unit2.id), false);
  assert.equal(pythonLocked(lessons[start - 1].id, none, unit2.id), false);
  assert.equal(pythonLocked(lessons[start + 1].id, none, unit2.id), true);
});

test("jump quiz asks at most five checked questions from earlier units", async () => {
  const questions = pythonJumpQuestions(pythonCourse.modules[3].id, new Set(), "uz");
  assert.ok(questions.length > 0 && questions.length <= 5);
  const earlier = new Set(
    pythonCourse.modules.slice(0, 3).flatMap((m) => m.lessons.map((l) => l.id)),
  );
  for (const question of questions) {
    assert.ok(earlier.has(question.id));
    const results = await Promise.all(question.choices.map((_, i) => question.check(i)));
    assert.equal(results.filter(Boolean).length, 1);
  }
  assert.deepEqual(pythonJumpQuestions(pythonCourse.modules[0].id, new Set(), "uz"), []);
});

test("spread keeps order and caps the count", () => {
  assert.deepEqual(spread([1, 2, 3], 5), [1, 2, 3]);
  assert.deepEqual(spread([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 5), [0, 2, 4, 6, 8]);
});
