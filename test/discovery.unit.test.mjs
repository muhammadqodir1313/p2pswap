import { test } from "node:test";
import assert from "node:assert/strict";
import { filterDirectory, parseDirectoryProfile, directoryError } from "../src/lib/discovery.ts";
import { productMode, mvpNavigation } from "../src/lib/product-mode.ts";
const profile = (id, extra = {}) =>
  parseDirectoryProfile(id, {
    first_name: "Ali",
    teach: ["React", "SQL"],
    learn: [],
    spokenLanguages: ["English"],
    offeredLevels: { React: "advanced", SQL: "beginner" },
    ...extra,
  });
const filters = { skill: "", language: "", level: "" };
test("directory combines offered skill and proficiency on the same skill", () => {
  const rows = [profile("peer")];
  assert.equal(
    filterDirectory(rows, "me", new Set(), { ...filters, skill: "react", level: "advanced" })
      .length,
    1,
  );
  assert.equal(
    filterDirectory(rows, "me", new Set(), { ...filters, skill: "react", level: "beginner" })
      .length,
    0,
  );
});
test("directory language and skill filters combine and can be cleared", () => {
  const rows = [profile("peer")];
  assert.equal(
    filterDirectory(rows, "me", new Set(), {
      skill: "react",
      language: "English",
      level: "advanced",
    }).length,
    1,
  );
  assert.equal(
    filterDirectory(rows, "me", new Set(), { ...filters, language: "Deutsch" }).length,
    0,
  );
  assert.equal(filterDirectory(rows, "me", new Set(), filters).length, 1);
});
test("legacy and malformed proficiency stays unspecified", () => {
  const p = profile("peer", { offeredLevels: { React: "expert", Secret: "advanced" } });
  assert.deepEqual(p.offeredLevels, {});
  assert.equal(filterDirectory([p], "me", new Set(), { ...filters, level: "unknown" }).length, 1);
  assert.equal(filterDirectory([p], "me", new Set(), { ...filters, level: "beginner" }).length, 0);
  assert.deepEqual(parseDirectoryProfile("old", {}).spokenLanguages, []);
});
test("directory excludes self, own blocks, inactive and synthetic profiles", () => {
  const rows = [
    profile("me"),
    profile("blocked"),
    profile("inactive", { is_active: false }),
    profile("demo", { is_demo: true }),
    profile("ok"),
  ];
  assert.deepEqual(
    filterDirectory(rows, "me", new Set(["blocked"]), filters).map((p) => p.id),
    ["ok"],
  );
});
test("empty/error directory states never invent data", () => {
  assert.deepEqual(filterDirectory([], "me", new Set(), filters), []);
  assert.equal(directoryError("permission-denied"), "permission");
  assert.equal(directoryError("unavailable"), "network");
});
test("MVP navigation exposes chat-first surfaces without financial navigation", () => {
  assert.equal(productMode.financialUI, false);
  assert.equal(productMode.sessions, false);
  assert.deepEqual(
    mvpNavigation.map((n) => n.label),
    ["discover", "chats", "notifications", "profile"],
  );
});
