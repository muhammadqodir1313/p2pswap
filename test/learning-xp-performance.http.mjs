import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { learningFixture, invokeLearning } from "./learning-emulator-fixture.mjs";
import { begin, call, seedVerifiedHistory } from "./learning-xp-fixture.mjs";

test("measure five signed submissions in consistent synthetic emulator fixtures", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const enabled = process.env.VITE_LEARNING_XP === "true";
  const cases = [];
  for (let index = 0; index < 5; index++) {
    const learner = await fixture.learner();
    const { generation } = await call("getLearningSession", {}, learner);
    await call("enrollLearningCourse", { generation, courseReleaseId: "cpp-expenses-v2" }, learner);
    const opened = performance.now();
    const { attemptToken } = await begin(generation, "cpp-expenses-v2", "basket-total", learner);
    const start = performance.now();
    const result = await call(
      "submitVerifiedLearningAttempt",
      { attemptToken, answer: "product" },
      learner,
    );
    const times = {
      beginMs: Math.round(start - opened),
      submitMs: Math.round(performance.now() - start),
    };
    assert.equal(result.outcome, "passed");
    assert.equal(Boolean(result.xp), enabled);
    if (enabled) {
      const lookup = performance.now();
      const xp = await call("getLearningXpSummary", { generation }, learner);
      times.summaryMs = Math.round(performance.now() - lookup);
      assert.equal(xp.lifetimeXp, 15);
      await seedVerifiedHistory(fixture, learner, generation, "calculator-design-v2", {
        "invoice-action": {},
      });
      const started = performance.now();
      await call("reconcileLearningXp", { generation }, learner);
      times.reconcileMs = Math.round(performance.now() - started);
    } else {
      const result = await invokeLearning("reconcileLearningXp", { generation }, learner);
      assert.equal(result.error.details.reason, "xp_disabled");
      assert.equal(
        (await fixture.db.collection(`profiles/${learner.uid}/learning_xp_events`).get()).size,
        0,
      );
    }
    cases.push(times);
  }
  await writeFile(
    join(process.env.QA_RESULTS, "xp-timings.json"),
    JSON.stringify({ enabled, cases }, null, 2),
  );
});
