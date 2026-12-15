import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import {
  assertLearningEnvironment,
  learningBinding,
  learningCors,
  learningProductionTarget,
  learningProject,
  learningStagingTarget,
  learningTarget,
  learningTargetName,
} from "../lib/learning/environment.js";

const production = {
  PEERSWAP_LEARNING_TARGET: "production",
  GCLOUD_PROJECT: learningProductionTarget.project,
  PEERSWAP_LEARNING_REGION: learningProductionTarget.region,
};

// The target is fixed when the module loads, so the production side runs in a child process.
function inProduction(cases, target = "production") {
  const script = `
    const m = await import(${JSON.stringify(new URL("../lib/learning/environment.js", import.meta.url).href)});
    const cases = ${JSON.stringify(cases)};
    const verdicts = cases.map((env) => { try { m.assertLearningEnvironment(env); return "ok"; } catch (e) { return e.code; } });
    console.log(JSON.stringify({
      verdicts,
      loaded: m.learningTargetLoaded,
      cors: m.learningCors === true,
      project: m.learningProject,
      binding: m.learningBinding,
      xp: m.learningXpActivation({ ...cases[0], PEERSWAP_LEARNING_XP: "true", PEERSWAP_LEARNING_XP_ACTIVATED_AT: "1000000000000" }) ?? null,
    }));`;
  const env = { ...process.env, PEERSWAP_LEARNING_TARGET: target };
  for (const key of [
    "FUNCTIONS_EMULATOR",
    "FIRESTORE_EMULATOR_HOST",
    "FIREBASE_AUTH_EMULATOR_HOST",
  ])
    delete env[key];
  return JSON.parse(execFileSync(process.execPath, ["--input-type=module", "-e", script], { env }));
}

test("an emulator process keeps today's binding and refuses other targets", () => {
  assert.equal(learningTargetName({}), "emulator");
  assert.equal(learningTargetName({ PEERSWAP_LEARNING_TARGET: "emulator" }), "emulator");
  assert.equal(learningTargetName({ PEERSWAP_LEARNING_TARGET: "production" }), "production");
  assert.equal(learningTargetName({ PEERSWAP_LEARNING_TARGET: "staging" }), "staging");
  for (const raw of ["", "Staging", "Production"])
    assert.throws(() => learningTargetName({ PEERSWAP_LEARNING_TARGET: raw }), {
      code: "failed-precondition",
    });
  assert.ok(learningCors instanceof RegExp);
  assert.equal(learningProject, learningTarget.project);
  assert.equal(learningBinding, Object.values(learningTarget).join("|"));
  // A production environment cannot be accepted by a process loaded for the emulator.
  assert.throws(() => assertLearningEnvironment(production), { code: "failed-precondition" });
});

test("a production process accepts only a clean production environment", () => {
  const result = inProduction([
    production,
    { ...production, FIRESTORE_DATABASE_ID: learningProductionTarget.database },
    { ...production, FIREBASE_CONFIG: JSON.stringify({ projectId: production.GCLOUD_PROJECT }) },
    { ...production, PEERSWAP_LEARNING_TARGET: undefined },
    { ...production, PEERSWAP_LEARNING_TARGET: "emulator" },
    { ...production, FUNCTIONS_EMULATOR: "true" },
    { ...production, PEERSWAP_LEARNING_EMULATOR: "true" },
    { ...production, FIRESTORE_EMULATOR_HOST: "127.0.0.1:8187" },
    { ...production, FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9197" },
    { ...production, PEERSWAP_LEARNING_FUNCTIONS_HOST: "127.0.0.1:5187" },
    { ...production, GCLOUD_PROJECT: learningTarget.project },
    { ...production, GOOGLE_CLOUD_PROJECT: "other" },
    { ...production, FIRESTORE_DATABASE_ID: "(default)" },
    { ...production, PEERSWAP_LEARNING_REGION: "europe-west1" },
    { ...production, FIREBASE_CONFIG: "{}" },
    { ...production, FIREBASE_CONFIG: "not json" },
  ]);
  assert.deepEqual(result.verdicts.slice(0, 3), ["ok", "ok", "ok"]);
  for (const verdict of result.verdicts.slice(3)) assert.equal(verdict, "failed-precondition");
  assert.equal(result.loaded, "production");
  assert.equal(result.cors, true);
  assert.equal(result.project, learningProductionTarget.project);
  assert.equal(result.binding, Object.values(learningProductionTarget).join("|"));
  assert.equal(result.xp, null, "XP stays emulator-only");
});

test("a staging process accepts only a clean staging environment", () => {
  const staging = {
    PEERSWAP_LEARNING_TARGET: "staging",
    GCLOUD_PROJECT: learningStagingTarget.project,
    PEERSWAP_LEARNING_REGION: learningStagingTarget.region,
  };
  const result = inProduction(
    [
      staging,
      { ...staging, FIRESTORE_DATABASE_ID: "(default)" },
      { ...staging, FIREBASE_CONFIG: JSON.stringify({ projectId: learningStagingTarget.project }) },
      { ...staging, PEERSWAP_LEARNING_TARGET: "production" },
      { ...staging, GCLOUD_PROJECT: learningProductionTarget.project },
      { ...staging, FIRESTORE_DATABASE_ID: learningProductionTarget.database },
      { ...staging, FIRESTORE_EMULATOR_HOST: "127.0.0.1:8187" },
      { ...staging, FUNCTIONS_EMULATOR: "true" },
      {
        ...staging,
        FIREBASE_CONFIG: JSON.stringify({ projectId: learningProductionTarget.project }),
      },
    ],
    "staging",
  );
  assert.deepEqual(result.verdicts.slice(0, 3), ["ok", "ok", "ok"]);
  for (const verdict of result.verdicts.slice(3)) assert.equal(verdict, "failed-precondition");
  assert.equal(result.loaded, "staging");
  assert.equal(result.cors, true);
  assert.equal(result.project, learningStagingTarget.project);
  assert.equal(result.binding, Object.values(learningStagingTarget).join("|"));
  assert.equal(result.xp, null, "XP stays emulator-only");
});
