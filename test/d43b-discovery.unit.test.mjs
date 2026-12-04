import { test } from "node:test";
import assert from "node:assert/strict";
import { filterContract } from "../e2e/d43b-filter-fixture.ts";
test("D43B independent filter controls distinguish exact language and level-only arguments", () => {
  assert.deepEqual(filterContract(), {
    kind: "in-memory",
    skill: 1,
    missingSkill: 0,
    exactLanguage: 1,
    differentLanguage: 0,
    level: 1,
    combined: 1,
    wrongCombined: 0,
  });
});
