import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { assertLearningEnvironment, learningTarget } from "../lib/learning/environment.js";
import { actorOf, eligibleProfile } from "../lib/learning/service.js";
import {
  advanceProgress,
  buildRegistry,
  canonicalAnswer,
  grade,
  registry,
} from "../lib/learning/publication.js";
import {
  answerMac,
  learningKeys,
  readAttempt,
  receiptId,
  signAttempt,
} from "../lib/learning/attempt-token.js";

const target = learningTarget;
const environment = {
  PEERSWAP_LEARNING_EMULATOR: "true",
  FUNCTIONS_EMULATOR: "true",
  GCLOUD_PROJECT: target.project,
  FIRESTORE_DATABASE_ID: target.database,
  FIREBASE_AUTH_EMULATOR_HOST: target.auth,
  FIRESTORE_EMULATOR_HOST: target.firestore,
  PEERSWAP_LEARNING_FUNCTIONS_HOST: target.functions,
  PEERSWAP_LEARNING_REGION: target.region,
};
const cpp = registry.get("cpp-expenses-v2");

test("Learning binding requires every emulator component and no credential file", () => {
  assert.doesNotThrow(() => assertLearningEnvironment(environment));
  for (const key of Object.keys(environment)) {
    assert.throws(() => assertLearningEnvironment({ ...environment, [key]: undefined }), {
      code: "failed-precondition",
    });
  }
  for (const bad of [
    { GOOGLE_APPLICATION_CREDENTIALS: "unexpected.json" },
    { FIREBASE_CONFIG: "{}" },
    { GOOGLE_CLOUD_PROJECT: "other" },
    { FIRESTORE_EMULATOR_HOST: "localhost:8187" },
    { FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099" },
    { FIRESTORE_DATABASE_ID: "named" },
  ])
    assert.throws(() => assertLearningEnvironment({ ...environment, ...bad }), {
      code: "failed-precondition",
    });
});

test("Classroom identity does not need learningPilot; Learning still does", () => {
  const auth = {
    uid: "alice",
    token: {
      sub: "alice",
      aud: target.project,
      iss: `https://securetoken.google.com/${target.project}`,
      firebase: { sign_in_provider: "password" },
    },
  };
  assert.throws(() => actorOf(auth), { code: "permission-denied" });
  assert.equal(actorOf(auth, false).uid, "alice");
  assert.throws(() => actorOf({ ...auth, token: { ...auth.token, aud: "other" } }, false), {
    code: "permission-denied",
  });
});

test("identity capability and eligible profile require independent checks", () => {
  const token = {
    sub: "alice",
    aud: target.project,
    iss: `https://securetoken.google.com/${target.project}`,
    learningPilot: true,
    firebase: { sign_in_provider: "password" },
  };
  assert.equal(actorOf({ uid: "alice", token }).uid, "alice");
  for (const patch of [
    { sub: "bob" },
    { aud: "other" },
    { iss: "other" },
    { learningPilot: false },
    { firebase: { sign_in_provider: "anonymous" } },
    { firebase: { sign_in_provider: "password", tenant: "other" } },
  ])
    assert.throws(() => actorOf({ uid: "alice", token: { ...token, ...patch } }), {
      code: "permission-denied",
    });
  const profile = { id: "alice", is_active: true, is_demo: false };
  for (const state of [undefined, "completed", "skipped"]) {
    assert.equal(eligibleProfile({ ...profile, onboarding_status: state }, "alice"), true);
  }
  for (const data of [
    undefined,
    { ...profile, is_demo: true },
    { ...profile, is_active: false },
    { ...profile, id: "bob" },
    { ...profile, onboarding_status: "pending" },
  ]) {
    assert.equal(eligibleProfile(data, "alice"), false);
  }
});

test("publication validates references and fingerprints a changed rubric", () => {
  assert.throws(() => buildRegistry([{ ...cpp, activities: [] }]));
  assert.throws(() =>
    buildRegistry([{ ...cpp, activities: [...cpp.activities, cpp.activities[0]] }]),
  );
  assert.throws(() => buildRegistry([cpp, cpp]));
  const modified = buildRegistry([
    {
      ...cpp,
      activities: cpp.activities.map((a) =>
        a.rubric.kind === "output" ? { ...a, rubric: { ...a.rubric, expected: "123" } } : a,
      ),
    },
  ]);
  assert.notEqual(modified.get(cpp.id).digest, cpp.digest);
});

test("private grader canonicalizes bounded input and returns only safe feedback", () => {
  const [one, output, multiple] = cpp.activities;
  assert.deepEqual(grade(one, canonicalAnswer(one, "add")), {
    outcome: "retry",
    feedbackKey: "verified_retry",
  });
  assert.deepEqual(grade(output, canonicalAnswer(output, "42000\r\n")), {
    outcome: "passed",
    feedbackKey: "verified_pass",
  });
  assert.equal(
    grade(multiple, canonicalAnswer(multiple, ["unit-price", "quantity"])).outcome,
    "passed",
  );
  assert.equal(grade(multiple, canonicalAnswer(multiple, ["quantity"])).outcome, "retry");
  for (const value of ["42000\n\n", " 42000", "42000\r", "٤٢٠٠٠", "4".repeat(257), 42000]) {
    assert.throws(() => canonicalAnswer(output, value), { code: "invalid-argument" });
  }
  assert.throws(() => canonicalAnswer(multiple, ["quantity", "quantity"]), {
    code: "invalid-argument",
  });
  assert.throws(() => canonicalAnswer(one, ["product"]), { code: "invalid-argument" });
});

test("signed attempts bind identity, expiry, canonical answer and key rotation", () => {
  const firstKey = randomBytes(32).toString("hex");
  const newKey = randomBytes(32).toString("hex");
  const first = learningKeys("a", `a:${firstKey}`);
  const rotated = learningKeys("b", `a:${firstKey},b:${newKey}`);
  const ticket = {
    uid: "alice",
    generation: "a".repeat(32),
    nonce: "b".repeat(32),
    courseReleaseId: cpp.id,
    digest: cpp.digest,
    activityId: "basket-total",
    activityVersionId: "basket-total-v1",
    lessonRevisionId: "calculate-expense-v2",
    evaluatorVersionId: "basket-total-eval-v1",
    until: 9500,
  };
  const signed = signAttempt(ticket, first);
  const unpacked = readAttempt(signed, "alice", 9499, rotated);
  assert.equal(unpacked.kid, "a");
  assert.equal(receiptId(unpacked.ticket), receiptId(ticket));
  assert.notEqual(
    answerMac(signed, "add", unpacked.key),
    answerMac(signed, "product", unpacked.key),
  );
  assert.throws(() => readAttempt(signed, "bob", 9499, rotated), { code: "permission-denied" });
  assert.throws(() => readAttempt(signed, "alice", 9500, rotated), { code: "failed-precondition" });
  assert.throws(() => readAttempt(signed.slice(0, -2) + "xx", "alice", 9499, rotated), {
    code: "invalid-argument",
  });
  assert.throws(() => readAttempt(signed, "alice", 9499, learningKeys("b", `b:${newKey}`)), {
    code: "invalid-argument",
  });
});

test("progress keeps canonical order and only required verified passes count", () => {
  assert.deepEqual(advanceProgress(cpp.required, [], "budget-inputs", true), {
    verifiedActivityIds: [],
    complete: false,
  });
  assert.equal(
    advanceProgress(cpp.required, ["ticket-output"], "ticket-output", false).complete,
    false,
  );
  assert.deepEqual(advanceProgress(cpp.required, ["ticket-output"], "basket-total", true), {
    verifiedActivityIds: ["basket-total", "ticket-output"],
    complete: true,
  });
  assert.equal(advanceProgress([], [], "anything", true).complete, false);
});
