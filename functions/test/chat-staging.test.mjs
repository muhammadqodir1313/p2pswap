import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { chatStagingWritesEnabled } = createRequire(import.meta.url)("../lib/chat.js");

const staging = {
  CHAT_REQUESTS_STAGING_ENABLED: "true",
  GCLOUD_PROJECT: "peerswap-staging",
  PEERSWAP_LEARNING_TARGET: "staging",
};

test("chat staging switch opens only on peerswap-staging", () => {
  assert.equal(chatStagingWritesEnabled(staging), true);
  assert.equal(chatStagingWritesEnabled({ ...staging, CHAT_REQUESTS_STAGING_ENABLED: "1" }), false);
  assert.equal(
    chatStagingWritesEnabled({ ...staging, GCLOUD_PROJECT: "beaming-multiplexer-qsmzh" }),
    false,
  );
  assert.equal(chatStagingWritesEnabled({ ...staging, PEERSWAP_LEARNING_TARGET: "" }), false);
  assert.equal(
    chatStagingWritesEnabled({ ...staging, FIRESTORE_EMULATOR_HOST: "127.0.0.1:8080" }),
    false,
  );
  assert.equal(chatStagingWritesEnabled({}), false);
});
