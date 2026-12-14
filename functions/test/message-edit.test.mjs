import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { changeMessage } = require("../lib/message-edit.js");

// Any database call means validation let a bad payload through.
const db = new Proxy({}, { get: () => () => assert.fail("database touched") });
const conversationId = "dm_" + "a".repeat(64);
const messageId = "msg_" + "b".repeat(64);

async function rejects(kind, data, code = "invalid-argument") {
  await assert.rejects(changeMessage(db, "uid1", kind, data), (error) => error.code === code);
}

test("edit and delete reject malformed payloads before any read", async () => {
  await rejects("edit", null);
  await rejects("edit", { conversationId, messageId });
  await rejects("edit", { conversationId, messageId, text: "hi", extra: 1 });
  await rejects("delete", { conversationId, messageId, text: "hi" });
  await rejects("delete", { conversationId: "dm_x", messageId });
  await rejects("delete", { conversationId, messageId: "msg_../../profiles" });
  await rejects("edit", { conversationId, messageId, text: "   " });
});
