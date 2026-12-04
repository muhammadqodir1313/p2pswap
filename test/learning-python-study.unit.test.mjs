import assert from "node:assert/strict";
import { test } from "node:test";
import { pythonModules } from "../src/features/learning/content/expanded/python.ts";
import { pythonPractice } from "../src/features/learning/v2/python-practice.ts";
import {
  advanceRecovery,
  readRecovery,
  recoveryQuestions,
} from "../src/features/learning/v2/python-recovery.ts";

test("formative recovery defers misses, rotates repeated misses and completes only after recovery", () => {
  const ids = recoveryQuestions("py-basics").map(({ id }) => id);
  assert.deepEqual(ids, ["practice-v1", "transfer-v1"]);
  let state = readRecovery("", ids);
  state = advanceRecovery(state, ids, false);
  assert.deepEqual(state, { next: 1, missed: [ids[0]] });
  state = advanceRecovery(state, ids, false);
  assert.deepEqual(readRecovery(JSON.stringify(state), ids), { next: 2, missed: ids });
  state = advanceRecovery(state, ids, false);
  assert.deepEqual(state.missed, [ids[1], ids[0]]);
  state = advanceRecovery(advanceRecovery(state, ids, true), ids, true);
  assert.deepEqual(state, { next: 2, missed: [] });
  assert.equal(advanceRecovery(state, ids, true), state);
});

test("invalid, duplicate and out-of-sequence recovery records reopen at the first question", () => {
  const ids = recoveryQuestions("py-basics").map(({ id }) => id);
  for (const text of [
    "malformed",
    '{"next":1,"missed":["transfer-v1"]}',
    '{"next":2,"missed":["practice-v1","practice-v1"]}',
    '{"next":3,"missed":[]}',
  ]) {
    assert.deepEqual(readRecovery(text, ids), { next: 0, missed: [] });
  }
});

test("Python formative checks cover each published lesson with bilingual scaffold", () => {
  const lessons = pythonModules.flatMap((module) => module.lessons);
  assert.equal(pythonModules.length, 5);
  assert.equal(lessons.length, 20);
  assert.equal(new Set(lessons.map(({ id }) => id)).size, 20);
  assert.deepEqual(Object.keys(pythonPractice).sort(), lessons.map(({ id }) => id).sort());
  for (const { id } of lessons) {
    const practice = pythonPractice[id];
    assert.ok(practice.source.length <= 500, id);
    assert.ok(
      practice.answers.length > 0 && practice.answers.every((answer) => answer === answer.trim()),
      id,
    );
    assert.equal(practice.hints.length, 2, id);
    if (practice.kind === "choose") {
      assert.equal(new Set(practice.choices).size, 3, id);
      assert.ok(
        practice.choices.some((choice) => practice.answers.includes(choice)),
        id,
      );
    }
    for (const copy of [practice.prompt, practice.feedback, ...practice.hints]) {
      assert.equal(copy.length, 2, id);
      assert.ok(
        copy.every((phrase) => phrase.trim().length > 0),
        id,
      );
    }
  }
  assert.deepEqual([...new Set(Object.values(pythonPractice).map(({ kind }) => kind))].sort(), [
    "choose",
    "complete",
    "predict",
    "repair",
  ]);
});
