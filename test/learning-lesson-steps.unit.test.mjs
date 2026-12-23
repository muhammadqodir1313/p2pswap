import assert from "node:assert/strict";
import { test } from "node:test";
import { lessonSteps } from "../src/features/learning/content/python-course/steps.ts";
import { networksSteps } from "../src/features/learning/content/expanded/networks-steps.ts";
import { pythonCourse } from "../src/features/learning/content/python-course/course.ts";
import { networksModules } from "../src/features/learning/content/expanded/networks.ts";
import { cyberSteps } from "../src/features/learning/content/expanded/cyber-steps.ts";
import { cyberModules } from "../src/features/learning/content/expanded/cyber.ts";
import { physicsSteps } from "../src/features/learning/content/expanded/physics-steps.ts";
import { physicsModules } from "../src/features/learning/content/expanded/physics.ts";
import { chemistrySteps } from "../src/features/learning/content/expanded/chemistry-steps.ts";
import { chemistryModules } from "../src/features/learning/content/expanded/chemistry.ts";

const pythonLessons = pythonCourse.modules
  .flatMap((module) => module.lessons)
  .filter((lesson) => !lesson.project)
  .map((lesson) => lesson.id);
const networksAll = networksModules.flatMap((module) => module.lessons.map((lesson) => lesson.id));

test("every Python lesson except projects has short step lessons with one right answer", () => {
  assert.deepEqual(Object.keys(lessonSteps).sort(), [...pythonLessons].sort());
  checkSteps(lessonSteps, pythonLessons);
});

test("every cybersecurity lesson has a short step lesson", () => {
  const ids = cyberModules.flatMap((module) => module.lessons.map((lesson) => lesson.id));
  assert.deepEqual(Object.keys(cyberSteps).sort(), [...ids].sort());
  checkSteps(cyberSteps, ids);
});

test("every physics and chemistry lesson has a short step lesson", () => {
  for (const [steps, modules] of [
    [physicsSteps, physicsModules],
    [chemistrySteps, chemistryModules],
  ]) {
    const ids = modules.flatMap((module) => module.lessons.map((lesson) => lesson.id));
    assert.deepEqual(Object.keys(steps).sort(), [...ids].sort());
    checkSteps(steps, ids);
  }
});

test("every networks lesson has a short step lesson", () => {
  assert.deepEqual(Object.keys(networksSteps).sort(), [...networksAll].sort());
  checkSteps(networksSteps, networksAll);
});

function checkSteps(byLesson, ids) {
  for (const id of ids) {
    const steps = byLesson[id];
    assert.ok(steps.length >= 4 && steps.length <= 8, id + ": 4-8 steps");
    assert.ok(
      steps.some((step) => step.kind === "quiz"),
      id + ": at least one question",
    );
    assert.equal(steps[0].kind, "read", id + ": starts with an explanation");
    for (const step of steps) {
      const text = step.kind === "read" ? step.text : step.prompt;
      assert.ok(text[0].trim() && text[1].trim(), id + ": Uzbek and English text");
      assert.ok(text[0].length <= 220, id + ": one short idea per step");
      if (step.kind !== "quiz") continue;
      assert.ok(Number.isInteger(step.answer), id + ": answer is an index");
      assert.ok(step.answer >= 0 && step.answer < step.choices.length, id + ": answer in range");
      const labels = step.choices.map((choice) =>
        typeof choice === "string" ? choice : choice[0],
      );
      assert.equal(new Set(labels).size, labels.length, id + ": choices are distinct");
      assert.ok(step.why[0].trim(), id + ": every question explains the answer");
    }
  }
}
