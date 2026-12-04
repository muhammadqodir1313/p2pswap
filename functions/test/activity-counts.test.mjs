import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const { Timestamp } = require("firebase-admin/firestore");
const {
  activityEnvironment,
  activityProject,
  isUnreadChatNotice,
  validateActivityInput,
} = require("../lib/activity-counts.js");

test("counter server gate allowlists the exact synthetic runtime tuple", () => {
  const config = {
    ACTIVITY_COUNTERS_EMULATOR_ENABLED: "true",
    FUNCTIONS_EMULATOR: "true",
    FIREBASE_EMULATOR_HUB: "127.0.0.1:4400",
    FIRESTORE_DATABASE_ID: "(default)",
    GCLOUD_PROJECT: activityProject,
    FIRESTORE_EMULATOR_HOST: "127.0.0.1:8187",
    FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9197",
    FUNCTION_REGION: "us-central1",
  };
  assert.equal(activityEnvironment(config, activityProject, "127.0.0.1:5187"), true);
  for (const key of Object.keys(config)) {
    assert.equal(
      activityEnvironment({ ...config, [key]: "different" }, activityProject, "127.0.0.1:5187"),
      false,
      key,
    );
  }
  assert.equal(activityEnvironment(config, "other", "127.0.0.1:5187"), false);
  assert.equal(activityEnvironment(config, activityProject, "127.0.0.1:5555"), false);
  assert.equal(
    activityEnvironment(
      { ...config, GOOGLE_APPLICATION_CREDENTIALS: "unexpected.json" },
      activityProject,
      "127.0.0.1:5187",
    ),
    false,
  );
});

test("only an empty activity request is accepted", () => {
  assert.doesNotThrow(() => validateActivityInput({}));
  for (const input of [undefined, null, [], { uid: "other" }, { region: "remote" }]) {
    assert.throws(() => validateActivityInput(input), { code: "invalid-argument" });
  }
});

test("notice classifier distinguishes valid legacy from invalid and excluded data", () => {
  const createdAt = Timestamp.fromMillis(1);
  assert.equal(isUnreadChatNotice("event_1", { kind: "legacy", createdAt }), true);
  assert.equal(
    isUnreadChatNotice("event_2", { kind: "private_message", createdAt, readAt: null }),
    true,
  );
  assert.equal(
    isUnreadChatNotice("event_3", { kind: "private_message", createdAt, readAt: createdAt }),
    false,
  );
  assert.equal(isUnreadChatNotice("calendar", { source: "calendar-v2" }), false);
  assert.equal(isUnreadChatNotice("learning", { source: "learning" }), false);
  assert.throws(() =>
    isUnreadChatNotice("bad", { kind: "private_message", createdAt, readAt: false }),
  );
  assert.throws(() => isUnreadChatNotice("bad", { kind: "legacy" }));
});
