import { test } from "node:test";
import assert from "node:assert/strict";
import { chatEntryState, pendingRequestCount } from "../src/lib/chat-entry.ts";
import { normalizeChatIntroduction } from "../functions/src/chat-text.ts";
const base = {
  enabled: true,
  self: false,
  eligible: true,
  loading: false,
  error: false,
  blocked: false,
};
test("chat entry fails closed for unavailable, self, loading, error and blocked states", () => {
  assert.equal(chatEntryState({ ...base, enabled: false }), "unavailable");
  assert.equal(chatEntryState({ ...base, self: true }), "unavailable");
  assert.equal(chatEntryState({ ...base, eligible: false }), "unavailable");
  assert.equal(chatEntryState({ ...base, loading: true, conversation: "chat" }), "loading");
  assert.equal(chatEntryState({ ...base, error: true }), "error");
  assert.equal(chatEntryState({ ...base, blocked: true, conversation: "chat" }), "blocked");
});
test("existing conversation takes priority over pending request and eligible action", () => {
  assert.equal(chatEntryState(base), "eligible");
  assert.equal(chatEntryState({ ...base, outgoing: "req" }), "outgoing");
  assert.equal(chatEntryState({ ...base, incoming: "req" }), "incoming");
  assert.equal(chatEntryState({ ...base, conversation: "chat", incoming: "req" }), "conversation");
});
test("pending request counts exclude terminal rows and duplicate IDs", () => {
  assert.equal(
    pendingRequestCount([
      { id: "a", status: "pending" },
      { id: "a", status: "pending" },
      { id: "b", status: "accepted" },
      { id: "c", status: "cancelled" },
      { id: "d", status: "rejected" },
    ]),
    1,
  );
});
test("introduction shares backend trim, Unicode and empty/length validation", () => {
  assert.equal(normalizeChatIntroduction("  Salom 👋  "), "Salom 👋");
  assert.throws(() => normalizeChatIntroduction("  "));
  assert.throws(() => normalizeChatIntroduction("a".repeat(1001)));
});
