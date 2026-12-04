import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("legacy and DM selectors reject an unexpected database before obtaining a handle", () => {
  const env = {
    ...process.env,
    FIRESTORE_DATABASE_ID: "(default)",
    GCLOUD_PROJECT: "demo-peerswap-chat-offline",
  };
  delete env.FIRESTORE_EMULATOR_HOST;
  const run = spawnSync(
    process.execPath,
    [
      "-e",
      `
    const assert = require("node:assert/strict");
    const {getDb, getChatDb} = require("./functions/lib/index.js");
    for (const select of [getDb, getChatDb]) assert.throws(select, {code: "failed-precondition"});
  `,
    ],
    { cwd: new URL("../", import.meta.url), env, encoding: "utf8" },
  );
  assert.equal(run.status, 0, run.stderr);
});

test("session room adapter exposes no message-body broadcast events or plaintext chat cache", () => {
  const source = readFileSync(new URL("../src/lib/session-room.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /chat-message|peerswap_chat_history_v1/);
  assert.match(source, /subscribeSessionMessages/);
});

test("standalone room unsubscribe closes its browser channel and detaches callbacks", async () => {
  const { createMockSupabaseClient } = await import("../src/integrations/supabase/mock-client.ts");
  const adapter = createMockSupabaseClient();
  const previous = globalThis.window;
  let port;
  class Port {
    constructor() {
      port = this;
    }
    close() {
      this.closed = true;
    }
  }
  globalThis.window = { BroadcastChannel: Port };
  try {
    const ch = adapter.channel("fixture");
    assert.equal(typeof port.onmessage, "function");
    adapter.removeChannel(ch);
    assert.equal(port.onmessage, null);
    assert.equal(port.closed, true);
    adapter.removeChannel(ch);
  } finally {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  }
});
