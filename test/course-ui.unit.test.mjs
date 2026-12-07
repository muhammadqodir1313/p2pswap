import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isSolved,
  move,
  placedCount,
  scramble,
} from "../src/features/learning/course-ui/ordering.ts";
import { lessonKind, nodeState } from "../src/features/learning/course-ui/lesson-kind.ts";
import { courseLessons } from "../src/features/learning/content/python-course/course.ts";

test("scramble is deterministic, a permutation, and never already solved", () => {
  for (const lesson of courseLessons) {
    if (!lesson.ordering) continue;
    const { lines } = lesson.ordering;
    const order = scramble(lines, lesson.id);
    assert.deepEqual(order, scramble(lines, lesson.id), `${lesson.id}: same seed, same order`);
    assert.deepEqual(
      [...order].sort((a, b) => a - b),
      lines.map((_, index) => index),
    );
    assert.equal(isSolved(lines, order), false, `${lesson.id}: starts unsolved`);
  }
});

test("identical lines are interchangeable; move and placedCount", () => {
  const lines = ["a", "b", "a"];
  assert.equal(isSolved(lines, [2, 1, 0]), true);
  assert.equal(placedCount(lines, [1, 0, 2]), 1);
  assert.deepEqual(move([0, 1, 2], 2, 0), [2, 0, 1]);
  assert.deepEqual(move([0, 1, 2], 0, 5), [0, 1, 2], "out of range is a no-op");
});

test("node states and kinds come from authored content only", () => {
  const lesson = courseLessons.find(({ requires }) => requires?.length);
  assert.ok(lesson);
  const none = () => false;
  assert.equal(nodeState(lesson, new Set([lesson.id]), "", none), "practiced");
  assert.equal(
    nodeState(lesson, new Set(), lesson.id, () => true),
    "locked",
  );
  assert.equal(nodeState(lesson, new Set(), lesson.id, none), "current");
  assert.equal(nodeState(lesson, new Set(lesson.requires), "", none), "recommended");
  assert.equal(nodeState(lesson, new Set(), "", none), "available");
  const kinds = new Set(courseLessons.map(lessonKind));
  for (const kind of ["project", "debug", "order", "code"]) assert.ok(kinds.has(kind), kind);
});
