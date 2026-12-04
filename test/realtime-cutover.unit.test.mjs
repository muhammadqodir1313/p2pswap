import assert from "node:assert/strict";
import { test } from "node:test";
import { rehearseCutover } from "./fixtures/realtime-cutover.mjs";

test("simulated cutover denies stale traffic, evicts subscriptions and rolls forward closed", () => {
  const run = rehearseCutover();
  assert.equal(run.phase, "live");
  assert.equal(run.legacySubscriptions, 0);
  assert.equal(run.replacementSessions, 0);
  assert.ok(run.steps.includes("both directions denied after block"));
  assert.deepEqual(rehearseCutover(), run);
});
