import { test } from "node:test";
import assert from "node:assert/strict";
import {
  skillSuggestions,
  skillCategories,
  selectExistingSkill,
} from "../src/components/landing/skill-exploration.ts";
import { SKILL_OPTIONS } from "../src/lib/skills.ts";
import { readFileSync } from "node:fs";

test("empty exploration is bounded, deterministic and uses existing options", () => {
  assert.deepEqual(skillSuggestions(""), SKILL_OPTIONS.slice(0, 6));
  assert.deepEqual(skillSuggestions("   "), skillSuggestions(""));
});
test("search handles case, whitespace, punctuation aliases and Uzbek apostrophes", () => {
  for (const [query, expected] of [
    ["  rEaCt  ", "React"],
    ["nodejs", "Node.js"],
    ["golang", "Go (Golang)"],
    ["sun'iy", "Sun’iy intellekt"],
    ["INGLIZ TILI", "Ingliz tili"],
    ["sql   join", "SQL JOIN"],
  ]) {
    assert.ok(skillSuggestions(query).includes(expected), query);
  }
});
test("unknown input has no fabricated options; equivalent suggestions deduplicate", () => {
  assert.deepEqual(skillSuggestions("unknown skill xyz"), []);
  assert.deepEqual(skillSuggestions("react", ["React", "REACT", "React"]), ["React"]);
  assert.equal(selectExistingSkill("invented"), null);
  assert.equal(selectExistingSkill("  nodejs "), "Node.js");
});
test("editorial categories cover every existing skill exactly once", () => {
  const skills = skillCategories.flatMap((category) => category.skills);
  assert.equal(new Set(skills).size, skills.length);
  assert.deepEqual([...skills].sort(), [...SKILL_OPTIONS].sort());
  assert.ok(skillCategories.every((category) => category.skills.length));
});

test("exploration components keep a local dependency boundary with no persistence or transport", () => {
  const allowed = new Set([
    "react",
    "lucide-react",
    "@/components/ui/input",
    "./skill-exploration",
    "./SkillEmblem",
    "../../lib/skills.ts",
  ]);
  for (const file of [
    "HeroSkillSearch.tsx",
    "ExploreSkills.tsx",
    "SkillEmblem.tsx",
    "skill-exploration.ts",
  ]) {
    const source = readFileSync(
      new URL(`../src/components/landing/${file}`, import.meta.url),
      "utf8",
    );
    for (const match of source.matchAll(/from\s+["']([^"']+)["']/g))
      assert.ok(allowed.has(match[1]), match[1]);
    assert.doesNotMatch(
      source,
      /\b(fetch|XMLHttpRequest|WebSocket|localStorage|sessionStorage|indexedDB|sendBeacon|httpsCallable)\b/,
    );
  }
});
