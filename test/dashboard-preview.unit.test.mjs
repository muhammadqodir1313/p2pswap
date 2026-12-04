import { test } from "node:test";
import assert from "node:assert/strict";
import {
  incomingPreviews,
  previewState,
  sentPreviews,
  unreadPreviews,
} from "../src/lib/dashboard-preview.ts";

const uid = "account-a";
const request = (value, fields = {}) => ({
  id: "req_" + value.toString(16).padStart(64, "0"),
  senderId: "peer-a",
  recipientId: uid,
  status: "pending",
  ...fields,
});

test("incoming preview preserves snapshot order and bounds the owner’s pending requests", () => {
  const expected = [request(9), request(3), request(8)];
  assert.deepEqual(
    incomingPreviews(
      [
        request(0, { recipientId: "other" }),
        request(1, { senderId: "blocked" }),
        request(2, { status: "accepted" }),
        request(4, { conversationId: "already-opened" }),
        request(5, { senderId: uid }),
        request(6, { id: "legacy" }),
        ...expected,
        request(7),
      ],
      uid,
      new Set(["blocked"]),
    ),
    expected,
  );
});

test("sent preview uses only the current account’s established request statuses", () => {
  const sent = (id, status) => request(id, { status, senderId: uid, recipientId: "peer-a" });
  const expected = [sent(1, "cancelled"), sent(2, "accepted"), sent(3, "rejected")];
  assert.deepEqual(
    sentPreviews([request(0), sent(4, "declined"), ...expected, sent(5, "pending")], uid),
    expected,
  );
});

test("unread preview shows each valid versioned inbox row without summing unread messages", () => {
  const chat = (value, unreadCount, readVersion = 1) => ({
    id: "dm_" + value.toString(16).padStart(64, "0"),
    peerUid: "peer-a",
    unreadCount,
    readVersion,
  });
  const expected = [chat(1, 18), chat(2, 1), chat(3, 4)];
  assert.deepEqual(
    unreadPreviews([
      chat(5, 0),
      chat(6, 3, 0),
      chat(7, Number.NaN),
      chat(8, 0.5),
      ...expected,
      chat(4, 1),
    ]),
    expected,
  );
});

test("loading, failed, and cached previews cannot be treated as confirmed empty data", () => {
  assert.equal(previewState(undefined), "unavailable");
  assert.equal(previewState({ loading: true, error: false, synced: false }), "loading");
  assert.equal(previewState({ loading: false, error: true, synced: false }), "error");
  assert.equal(previewState({ loading: false, error: false, synced: false }), "stale");
  assert.equal(previewState({ loading: false, error: false, synced: true }), "ready");
});
