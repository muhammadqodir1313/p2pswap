import assert from "node:assert/strict";
import { test } from "node:test";
import {
  defaultCascadeSettings,
  defaultFlexSettings,
  isVisualizationId,
  packFlexRows,
  resolveCascade,
  VISUALIZATIONS,
} from "../src/features/learning/v2/visualization-model.ts";

test("a cascade tie uses source order and an ID outranks a class", () => {
  assert.equal(resolveCascade(defaultCascadeSettings).winner.id, "later");
  assert.equal(resolveCascade(defaultCascadeSettings).reason, "order");
  const reversed = { ...defaultCascadeSettings, reversed: true };
  assert.equal(resolveCascade(reversed).winner.id, "action");
  const register = resolveCascade({ ...reversed, target: "register" });
  assert.equal(register.winner.id, "featured");
  assert.equal(register.reason, "specificity");
  assert.deepEqual(
    register.rules.map(({ order }) => order),
    [1, 2, 3, 4],
  );
});

test("the cascade ignores disabled rules and nonmatching ID selectors", () => {
  const enabled = ["featured", "base"];
  const matched = resolveCascade({ ...defaultCascadeSettings, enabled });
  assert.equal(matched.winner.id, "base");
  assert.equal(matched.reason, "only");
  assert.equal(
    resolveCascade({ ...defaultCascadeSettings, enabled: ["featured"] }).winner,
    undefined,
  );
  assert.equal(resolveCascade({ ...defaultCascadeSettings, enabled: [] }).reason, "none");
});

test("flex rows count gaps, keep exact fits and expose no-wrap overflow", () => {
  const rows = (width, gap, wrap = true) =>
    packFlexRows({ ...defaultFlexSettings, width, gap, wrap });
  assert.deepEqual(
    rows(224, 12).map(({ used }) => used),
    [224, 76],
  );
  assert.deepEqual(
    rows(223, 12).map(({ used }) => used),
    [104, 196],
  );
  assert.deepEqual(
    rows(300, 0).map(({ available }) => available),
    [12],
  );
  assert.deepEqual(
    rows(200, 20, false).map(({ available }) => available),
    [-128],
  );
});

test("visual order can change without mutating the default document order", () => {
  const ids = (settings) =>
    packFlexRows(settings).flatMap(({ items }) => items.map(({ id }) => id));
  assert.deepEqual(ids({ ...defaultFlexSettings, reordered: true }), [
    "help",
    "register",
    "schedule",
  ]);
  assert.deepEqual(ids(defaultFlexSettings), ["register", "schedule", "help"]);
});

test("only declared bilingual visualization IDs are supported", () => {
  assert.equal(isVisualizationId("constructor"), false);
  assert.equal(isVisualizationId("https://example.test/demo"), false);
  assert.equal(isVisualizationId("cascade-selector-lab"), true);
  for (const demo of Object.values(VISUALIZATIONS))
    for (const property of ["title", "instructions", "description"])
      assert.ok(demo[property].en.trim() && demo[property].uz.trim());
});
