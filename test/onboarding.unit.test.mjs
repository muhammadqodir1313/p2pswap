import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeSkill, normalizeSkills } from "../src/lib/skills.ts";
import { withDeadline } from "../src/lib/async-deadline.ts";
test("skills normalize whitespace and known capitalization without duplicate selections", () => {
  assert.deepEqual(
    normalizeSkills(["  react ", "React", "  Yangi   ko‘nikma  ", "yangi ko‘nikma"]),
    ["React", "Yangi ko‘nikma"],
  );
  assert.equal(normalizeSkill("  SQL  "), "SQL");
  assert.throws(() => normalizeSkill(" "));
  assert.throws(() => normalizeSkill("x".repeat(81)));
  assert.throws(() => normalizeSkills(Array.from({ length: 31 }, (_, i) => "skill " + i)));
});
test("bounded requests resolve or expose an actionable timeout", async () => {
  assert.equal(await withDeadline(Promise.resolve(42), 20), 42);
  await assert.rejects(withDeadline(new Promise(() => {}), 5), /Qayta/);
});
