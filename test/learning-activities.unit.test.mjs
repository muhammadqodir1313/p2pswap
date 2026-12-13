import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createAttemptRunner,
  localPracticeAdapter,
} from "../src/features/learning/activities/attempt.ts";
import {
  assessmentModes,
  nextHint,
  normalizeAnswer,
  parsePracticePublication,
} from "../src/features/learning/activities/schema.ts";
import { catalog, loadLesson, publishedCourse } from "../src/features/learning/content/catalog.ts";
import { courseLessons } from "../src/features/learning/content/schema.ts";
import * as cpp from "../src/features/learning/content/lessons/calculate-expense-v2.ts";
import * as design from "../src/features/learning/content/lessons/primary-action-v2.ts";

const cppOutput = cpp.activities[0];
const cppInteger = cpp.activities[1];
const cppEnum = cpp.activities[2];
const single = design.activities[0];
const multiple = design.activities[1];
const reflection = design.activities[2];
const evaluate = (activity, raw, rule) =>
  createAttemptRunner().start(localPracticeAdapter(rule), activity, raw);

test("published lesson revisions expose all six activities and historical v1 still loads", async () => {
  assert.ok(catalog.success);
  const all = [];
  for (const id of ["cpp-expenses", "calculator-design"]) {
    const course = publishedCourse(catalog.data, id);
    assert.equal(course.version, 2);
    const lesson = await loadLesson(courseLessons(course)[0].revisionId);
    assert.equal(lesson.activities.size, 3);
    all.push(...lesson.activities.keys());
  }
  assert.equal(new Set(all).size, 6);
  const original = await loadLesson("calculate-expense-v1");
  assert.equal(original.activities.size, 0);
  assert.deepEqual(assessmentModes, ["practice", "verified", "selfReported", "peerReviewed"]);
});

test("invalid activities, private fields and mismatched publication references fail closed", () => {
  const definitions = design.activities;
  const rules = design.publicPracticeRules;
  const refs = definitions.map((item) => item.versionId);
  assert.equal(parsePracticePublication(refs, definitions, rules).activities.size, 3);

  for (const change of [
    (items) => {
      items[0].kind = "essay";
    },
    (items) => {
      items[0].version = 0;
    },
    (items) => {
      items[0].versionId = "calculator-button-v2";
    },
    (items) => {
      items[0].answer.options[1].id = items[0].answer.options[0].id;
    },
    (items) => {
      items[0].prompt = { en: "English only" };
    },
    (items) => {
      items[0].mode = "verified";
    },
    (items) => {
      items[2].mode = "peerReviewed";
    },
    (items) => {
      items[0].answer.format = "unbounded";
    },
    (items) => {
      items[0].hiddenTests = ["PHASE3_PRIVATE_EVALUATOR_SENTINEL"];
    },
  ]) {
    const input = structuredClone(definitions);
    change(input);
    assert.throws(() => parsePracticePublication(refs, input, rules));
  }

  for (const change of [
    (rules) => {
      rules[0].feedback.correct.uz = " ";
    },
    (rules) => {
      rules[0].feedback.incorrect = { en: "English only" };
    },
    (rules) => {
      rules[0].match = "unknown-option";
    },
    (rules) => {
      rules[0].answerKey = "PHASE3_PRIVATE_EVALUATOR_SENTINEL";
    },
    (rules) => {
      rules[0].activityVersionId = reflection.versionId;
    },
    (rules) => {
      rules.pop();
    },
    (rules) => {
      rules.push(rules[0]);
    },
  ]) {
    const input = structuredClone(rules);
    change(input);
    assert.throws(() => parsePracticePublication(refs, definitions, input));
  }
  assert.throws(() => parsePracticePublication(["missing-v1"], definitions, rules));
});

test("choice scoring checks exact membership and ignores order for multi-select", async () => {
  const singleRule = design.publicPracticeRules[0];
  const multiRule = design.publicPracticeRules[1];
  assert.equal((await evaluate(single, "calculate", singleRule)).value.result, "correct");
  assert.equal((await evaluate(single, "next", singleRule)).value.result, "incorrect");
  assert.equal(
    (await evaluate(multiple, ["predictable-position", "action-label"], multiRule)).value.result,
    "correct",
  );
  assert.equal((await evaluate(multiple, ["action-label"], multiRule)).value.result, "incorrect");
  assert.equal(
    (await evaluate(multiple, ["action-label", "predictable-position", "color-alone"], multiRule))
      .value.result,
    "incorrect",
  );
  for (const answer of [
    [],
    ["action-label", "action-label"],
    ["unknown"],
    "action-label",
    [null],
    ["action-label", "color-alone", "predictable-position", "same-weight"],
  ]) {
    assert.deepEqual(await evaluate(multiple, answer, multiRule), { status: "invalid" });
  }
});

test("structured formats accept canonical text, trim edges and reject ambiguous answers", async () => {
  assert.equal(
    (await evaluate(cppOutput, " 6500 26000 ", cpp.publicPracticeRules[0])).value.result,
    "correct",
  );
  assert.equal(
    (await evaluate(cppOutput, "6500 4", cpp.publicPracticeRules[0])).value.result,
    "incorrect",
  );
  for (const value of [
    "6,500 26000",
    "6500  26000",
    "6500\n26000",
    "+6500 26000",
    6500,
    ["6500", "26000"],
  ]) {
    assert.equal(normalizeAnswer(cppOutput.answer, value), undefined);
  }
  assert.equal(
    (await evaluate(cppInteger, " 18000 ", cpp.publicPracticeRules[1])).value.result,
    "correct",
  );
  assert.equal(normalizeAnswer(cppInteger.answer, "-2"), "-2");
  for (const value of ["18 000", "18e3", "18.000", "018000", "1e10", "18000 so‘m", {}, 18000]) {
    assert.equal(normalizeAnswer(cppInteger.answer, value), undefined);
  }
  assert.equal(
    (await evaluate(cppEnum, "ask-correction", cpp.publicPracticeRules[2])).value.result,
    "correct",
  );
  assert.equal(normalizeAnswer(cppEnum.answer, "ASK-CORRECTION"), undefined);
});

test("code prediction also accepts a public choice contract", async () => {
  const activity = { ...cppOutput, answer: single.answer };
  const rule = { ...cpp.publicPracticeRules[0], match: "calculate" };
  parsePracticePublication([activity.versionId], [activity], [rule]);
  assert.equal((await evaluate(activity, "calculate", rule)).value.result, "correct");
  assert.equal((await evaluate(activity, "next", rule)).value.result, "incorrect");
});

test("bounded reflection reports a learner action without an evaluated grade", async () => {
  const marked = await evaluate(reflection, "");
  assert.equal(marked.value.mode, "selfReported");
  assert.equal(marked.value.result, "reported");
  assert.equal((await evaluate(reflection, "  Joyini o‘zgartirdim.  ")).value.result, "reported");
  assert.deepEqual(await evaluate(reflection, "x".repeat(301)), { status: "invalid" });
});

test("duplicate attempts are ignored while pending and a later retry can evaluate", async () => {
  const runner = createAttemptRunner();
  let resolve;
  let calls = 0;
  const pending = runner.start(
    () => {
      calls++;
      return new Promise((done) => {
        resolve = done;
      });
    },
    single,
    "next",
  );
  assert.equal(
    runner.start(
      () => {
        calls++;
      },
      single,
      "calculate",
    ),
    undefined,
  );
  assert.equal(calls, 1);
  resolve({ mode: "practice", result: "incorrect", explanation: "Yana urinib ko‘ring." });
  assert.equal((await pending).value.result, "incorrect");
  const retry = await runner.start(
    localPracticeAdapter(design.publicPracticeRules[0]),
    single,
    "calculate",
  );
  assert.equal(retry.value.result, "correct");
});

test("malformed feedback and failed adapters produce unavailable, and cancellation drops late results", async () => {
  const runner = createAttemptRunner();
  for (const adapter of [
    async () => {
      throw new Error("synthetic failure");
    },
    async () => ({ mode: "practice", result: "incorrect", explanation: "  " }),
    async () => ({
      mode: "verified",
      result: "correct",
      explanation: "Untrusted verified result.",
    }),
    async () => ({ mode: "selfReported", result: "reported", explanation: "Wrong mode." }),
  ]) {
    assert.deepEqual(await runner.start(adapter, single, "next"), { status: "unavailable" });
  }
  let resolve;
  let signal;
  const pending = runner.start(
    (_activity, _answer, currentSignal) => {
      signal = currentSignal;
      return new Promise((done) => {
        resolve = done;
      });
    },
    single,
    "calculate",
  );
  runner.cancel();
  assert.equal(signal.aborted, true);
  const replacement = runner.start(
    localPracticeAdapter(design.publicPracticeRules[0]),
    single,
    "calculate",
  );
  resolve({ mode: "practice", result: "correct", explanation: "Late result" });
  assert.equal(await pending, undefined);
  assert.equal((await replacement).value.result, "correct");
});

test("progressive hints stop at the authored count", () => {
  const total = multiple.hintSteps.length;
  assert.equal(nextHint(0, total), 1);
  assert.equal(nextHint(1, total), 2);
  assert.equal(nextHint(2, total), 2);
  assert.equal(nextHint(0, 0), 0);
});
