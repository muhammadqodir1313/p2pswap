import assert from "node:assert/strict";
import { test } from "node:test";
import { createJourneyAssets } from "../src/features/learning/journey-assets.ts";
import { journeySymbol } from "../src/features/learning/journey-symbols.ts";

test("procedural tokens and crests reuse their scene geometries and theme materials", () => {
  const assets = createJourneyAssets();
  try {
    assets.theme(false);
    const a = assets.slot();
    const b = assets.slot();
    a.appearance("available", "code");
    b.appearance("available", "code");
    for (const [index, mesh] of a.model.children.entries()) {
      assert.equal(mesh.geometry, b.model.children[index].geometry);
      assert.equal(mesh.material, b.model.children[index].material);
    }
    const light = a.model.children[1].material.color.getHex();
    assets.theme(true);
    assert.notEqual(a.model.children[1].material.color.getHex(), light);
    assert.equal(a.model.children[1].material, b.model.children[1].material);
    a.appearance("complete", "check");
    b.appearance("milestone", "crest");
    assert.equal(a.model.children[3].geometry, b.model.children[3].geometry);
    assert.notEqual(a.model.children[5].geometry, b.model.children[5].geometry);
    assert.equal(a.model.children[3].visible, true);
    assert.equal(a.model.children[2].visible, false);
  } finally {
    assets.dispose();
  }
});

test("registry disposal releases the shared resources once for all slots", () => {
  const assets = createJourneyAssets();
  const a = assets.slot();
  const b = assets.slot();
  a.appearance("verified", "check");
  b.appearance("verified", "check");
  const resources = new Set(a.model.children.flatMap((mesh) => [mesh.geometry, mesh.material]));
  const disposals = new Map();
  resources.forEach((item) =>
    item.addEventListener("dispose", () => disposals.set(item, (disposals.get(item) ?? 0) + 1)),
  );
  assets.dispose();
  assert.equal(disposals.size, resources.size);
  assert.ok([...disposals.values()].every((count) => count === 1));
});

test("illustrated exercise selection uses actual activity kinds and disciplined fallbacks", () => {
  const programming = { skillIds: ["cpp"], categoryIds: ["programming"] };
  const sql = { skillIds: ["sql"], categoryIds: ["data"] };
  assert.equal(journeySymbol(programming, "cpp-output"), "output");
  assert.equal(journeySymbol(programming, "cpp-programming"), "code");
  assert.equal(journeySymbol(sql, "unknown-sql-lesson"), "database");
  assert.equal(journeySymbol({ skillIds: [], categoryIds: [] }, "unknown"), "concept");
});
