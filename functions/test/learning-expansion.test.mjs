import assert from "node:assert/strict";
import { test } from "node:test";
import { registry, grade, canonicalAnswer, advanceProgress } from "../lib/learning/publication.js";

test("four historical release digests stay pinned and thirteen expanded releases have distinct verified coverage", () => {
  const previous = {
    "cpp-fundamentals-v1": "9aadf059c0351c0f0bdb86c67767335463f882be612543e48d9055cd9ca96ab8",
    "interface-fundamentals-v1": "a3cdae26dbfeaf92d5d3292f9ce728f2d32de47b7a6026336e69fd8fb7617190",
    "cpp-expenses-v2": "a753388b7d8c7716005ac9ff02e5f9d3b72804543ded8ecfbed662ad816f60b0",
    "calculator-design-v2": "b0af6fccc111c0ffc5d0d783038938871c94511bc1e75bf8f157ce22b0f38cee",
  };
  for (const [id, digest] of Object.entries(previous))
    assert.equal(registry.get(id)?.digest, digest);
  const expanded = [...registry.values()].filter((entry) => !Object.hasOwn(previous, entry.id));
  assert.deepEqual(
    expanded.map((release) => release.required.length).sort(),
    [15, 15, 15, 15, 15, 15, 15, 15, 15, 20, 20, 20, 20],
  );
  assert.equal(
    new Set([...registry.values()].map((release) => release.digest)).size,
    registry.size,
  );
  for (const release of expanded) {
    const completed = [];
    for (const item of release.activities) {
      const [expected] = item.rubric.expected;
      const incorrect = item.rubric.options.find((choice) => choice !== expected);
      assert.equal(grade(item, canonicalAnswer(item, incorrect)).outcome, "retry");
      assert.equal(grade(item, canonicalAnswer(item, expected)).outcome, "passed");
      assert.throws(() => canonicalAnswer(item, ["a", "b"]));
      assert.throws(() => canonicalAnswer(item, "<script>"));
      completed.push(item.id);
    }
    const last = completed.pop();
    assert.equal(advanceProgress(release.required, completed, last, false).complete, false);
    assert.equal(advanceProgress(release.required, completed, last, true).complete, true);
  }
});
