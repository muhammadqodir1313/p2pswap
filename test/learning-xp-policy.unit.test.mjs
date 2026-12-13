import assert from "node:assert/strict";
import { test } from "node:test";
import { learningManifest } from "../src/features/learning/content/manifest.ts";
import { rewardAmount, rewardId, xpPolicy, xpWeek } from "../functions/src/learning/xp-policy.ts";
import { xpCurriculum } from "../functions/lib/learning/xp-curriculum.js";
import { learningXpActivation } from "../functions/lib/learning/environment.js";

test("XP activation is opt-in and requires the exact credential-free emulator binding", () => {
  const epoch = Date.now() - 1;
  const env = {
    PEERSWAP_LEARNING_XP: "true",
    PEERSWAP_LEARNING_XP_ACTIVATED_AT: String(epoch),
    PEERSWAP_LEARNING_EMULATOR: "true",
    FUNCTIONS_EMULATOR: "true",
    GCLOUD_PROJECT: "demo-peerswap-chat-ui",
    FIRESTORE_DATABASE_ID: "(default)",
    FIRESTORE_EMULATOR_HOST: "127.0.0.1:8187",
    FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9197",
    PEERSWAP_LEARNING_FUNCTIONS_HOST: "127.0.0.1:5187",
    PEERSWAP_LEARNING_REGION: "us-central1",
  };
  assert.equal(learningXpActivation(env), epoch);
  assert.equal(learningXpActivation({ ...env, PEERSWAP_LEARNING_XP: "false" }), undefined);
  assert.equal(
    learningXpActivation({ ...env, PEERSWAP_LEARNING_XP_ACTIVATED_AT: "untrusted" }),
    undefined,
  );
  for (const patch of [
    { FUNCTIONS_EMULATOR: "false" },
    { FIRESTORE_DATABASE_ID: "other" },
    { GCLOUD_PROJECT: "wrong-project" },
    { GOOGLE_APPLICATION_CREDENTIALS: "unexpected.json" },
  ])
    assert.throws(() => learningXpActivation({ ...env, ...patch }), {
      details: { reason: "binding" },
    });
});

test("versioned assessment and completion components pay the approved perfect and difficulty amounts", () => {
  const reward = (kind, perfect, difficulty) =>
    rewardAmount(1, kind, "course", "subject", perfect, difficulty);
  assert.equal(reward("assessment", false).total, 10);
  assert.equal(reward("assessment", true).total, 15);
  assert.deepEqual(
    ["beginner", "intermediate", "advanced", "unrated"].map(
      (difficulty) => reward("lesson", true, difficulty).total,
    ),
    [20, 30, 40, 20],
  );
  assert.equal(reward("module", true, "advanced").total, 50);
  assert.equal(reward("course", true, "advanced").total, 100);
  assert.throws(() => rewardAmount(2, "lesson", "course", "lesson", false, "beginner"), /Unknown/);
  assert.equal(xpPolicy.perfect, 5);
});

test("reward hashes distinguish kind and tuple field boundaries and reject malformed identifiers", () => {
  const first = rewardId("lesson", "alpha-b", "c");
  assert.equal(first, rewardId("lesson", "alpha-b", "c"));
  assert.notEqual(first, rewardId("lesson", "alpha", "b-c"));
  assert.notEqual(first, rewardId("course", "alpha-b", "c"));
  assert.throws(() => rewardId("lesson", "alpha/b", "c"));
});

test("Monday UTC weekly keys cover inclusive boundaries, leap day, and ISO week year", () => {
  const week = (value) => xpWeek(Date.parse(value));
  assert.equal(week("2021-01-03T23:59:59.999Z").id, "2020-W53");
  const next = week("2021-01-04T00:00:00Z");
  assert.equal(next.id, "2021-W01");
  assert.equal(next.start, Date.parse("2021-01-04T00:00:00Z"));
  assert.equal(next.end, Date.parse("2021-01-11T00:00:00Z"));
  assert.equal(week("2024-02-29T00:00:00Z").id, "2024-W09");
  assert.deepEqual(week("2024-01-07T19:00:00-05:00"), week("2024-01-08T05:00:00+05:00"));
  assert.throws(() => xpWeek(Infinity));
});

test("server XP curriculum matches the released manifest without modifying published lessons", () => {
  let expanded = 0;
  let modules = 0;
  for (const [release, metadata] of Object.entries(xpCurriculum)) {
    const course = learningManifest.courses.find(({ releaseId }) => releaseId === release);
    assert.ok(course);
    assert.equal(metadata.course, course.courseId);
    assert.equal(metadata.difficulty, course.difficulty);
    const projected = Object.fromEntries(
      course.outline.map((section) => [
        section.type === "lesson" ? "" : section.id,
        (section.type === "lesson"
          ? [section]
          : section.children.flatMap((child) =>
              child.type === "chapter" ? child.children : [child],
            )
        ).map(({ id, revisionId }) => (revisionId === id + "-v1" ? id : [id, revisionId])),
      ]),
    );
    assert.deepEqual(metadata.groups, projected);
    if (
      course.status === "published" &&
      !["cpp-expenses", "calculator-design"].includes(course.courseId)
    ) {
      modules += course.outline.length;
      expanded += Object.values(projected).flat().length;
    }
  }
  assert.equal(expanded, 105);
  assert.equal(modules, 30);
});
