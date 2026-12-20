import assert from "node:assert/strict";
import { test } from "node:test";
import { sendMessage } from "../lib/private-message.js";
import { chatPairKey, hash } from "../lib/chat-keys.js";

// The site runs in asia-southeast1 and Firestore in europe-west3: each sequential Firestore
// round trip costs about 250 ms. A "wave" is a group of reads that run at the same time.
function fakeDb(docs) {
  const calls = { waves: 0, reads: 0 };
  let inFlight = 0;
  const read = async (fn) => {
    if (inFlight++ === 0) calls.waves++;
    calls.reads++;
    await new Promise((resolve) => setTimeout(resolve, 1));
    inFlight--;
    return fn();
  };
  const snap = (path) => ({
    id: path.split("/").pop(),
    exists: docs.has(path),
    data: () => docs.get(path),
    get: (key) => docs.get(path)?.[key],
  });
  const ref = (path) => ({
    path,
    id: path.split("/").pop(),
    collection: (name) => col(`${path}/${name}`),
  });
  const col = (path) => ({
    doc: (id) => ref(`${path}/${id}`),
    orderBy: (field, dir) => ({
      limit: (n) => ({
        query: () => {
          const rows = [...docs.keys()]
            .filter(
              (key) => key.startsWith(path + "/") && !key.slice(path.length + 1).includes("/"),
            )
            .map(snap)
            .sort((a, b) => (a.get(field) - b.get(field)) * (dir === "desc" ? -1 : 1))
            .slice(0, n);
          return { docs: rows, size: rows.length, empty: rows.length === 0 };
        },
      }),
    }),
  });
  const tx = {
    get: (target) => read(() => (target.query ? target.query() : snap(target.path))),
    getAll: (...refs) => read(() => refs.map((r) => snap(r.path))),
    set: (r, data) => docs.set(r.path, data),
    create: (r, data) => {
      assert.ok(!docs.has(r.path), `create over ${r.path}`);
      docs.set(r.path, data);
    },
    update: (r, data) => {
      assert.ok(docs.has(r.path), `update of missing ${r.path}`);
      docs.set(r.path, { ...docs.get(r.path), ...data });
    },
  };
  const db = { doc: ref, collection: col, runTransaction: (fn) => fn(tx) };
  return { db, calls, reset: () => Object.keys(calls).forEach((key) => (calls[key] = 0)) };
}

const [alice, bob] = ["alice", "bob"];
const key = chatPairKey(alice, bob);
const conversationId = `dm_${key}`;
const requestId = `req_${"c".repeat(64)}`;
const conversationPath = `private_conversations/${conversationId}`;

/** An accepted conversation holding only Alice's introduction, as the accept callable leaves it. */
function setup(profiles = {}) {
  const state = {
    version: 1,
    target: 1,
    through: 1,
    incoming: [0, 1],
    read: [0, 0],
    readSequence: [0, 0],
  };
  const inbox = (i) => ({
    conversationId,
    peerUid: [bob, alice][i],
    readVersion: 1,
    incomingTotal: state.incoming[i],
    readOrdinal: 0,
    readSequence: 0,
    unreadCount: state.incoming[i],
  });
  const docs = new Map([
    [`profiles/${alice}`, { id: alice, is_active: true, ...profiles[alice] }],
    [`profiles/${bob}`, { id: bob, is_active: true, ...profiles[bob] }],
    [`profiles/${alice}/chat_inbox/${conversationId}`, inbox(0)],
    [`profiles/${bob}/chat_inbox/${conversationId}`, inbox(1)],
    [
      conversationPath,
      {
        consent: "accepted",
        participantIds: [alice, bob],
        lastSequence: 1,
        originRequestId: requestId,
        pairKey: key,
        readState: state,
      },
    ],
    [
      `${conversationPath}/messages/intro_${requestId}`,
      { sequence: 1, originRequestId: requestId, senderId: alice, text: "Salom" },
    ],
    [
      `${conversationPath}/read_positions/1`,
      { messageId: `intro_${requestId}`, recipient: bob, ordinal: 1 },
    ],
    [
      `chat_pairs/${key}`,
      {
        conversationId,
        pendingRequestId: null,
        participantIds: [alice, bob],
        blockedBy: [],
        generation: 1,
      },
    ],
    [
      `chat_requests/${requestId}`,
      {
        status: "accepted",
        pairKey: key,
        conversationId,
        generation: 1,
        senderId: alice,
        recipientId: bob,
        introduction: "Salom",
      },
    ],
  ]);
  return { docs, ...fakeDb(docs) };
}

const payload = { conversationId, clientRequestId: "request-0001-abcdef", text: "Qalaysiz?" };
const now = () => 1_800_000_000_000;

test("a new message reads Firestore in two waves and writes every projection", async () => {
  const { db, docs, calls } = setup();
  const sent = await sendMessage(db, alice, payload, now);
  assert.equal(calls.waves, 2, `${calls.waves} sequential read waves`);
  const messageId = `msg_${hash([alice, payload.clientRequestId])}`;
  assert.deepEqual(sent, {
    success: true,
    conversationId,
    messageId,
    sequence: 2,
    createdAt: now(),
  });
  const conversation = docs.get(conversationPath);
  assert.equal(conversation.lastSequence, 2);
  assert.deepEqual(conversation.readState.incoming, [0, 2]);
  assert.equal(docs.get(`${conversationPath}/messages/${messageId}`).text, "Qalaysiz?");
  assert.equal(docs.get(`${conversationPath}/read_positions/2`).ordinal, 2);
  assert.equal(docs.get(`profiles/${bob}/notifications/message_${messageId}`).sequence, 2);
  assert.equal(docs.get(`profiles/${bob}/chat_inbox/${conversationId}`).unreadCount, 2);
  assert.equal(
    docs.get(`profiles/${alice}/chat_inbox/${conversationId}`).lastMessagePreview,
    "Qalaysiz?",
  );
  assert.deepEqual(docs.get(`profiles/${alice}/chat_limits/messages`).createdMs, [now()]);
});

test("a retried send replays its acknowledgment without writing again", async () => {
  const { db, docs, calls, reset } = setup();
  const first = await sendMessage(db, alice, payload, now);
  const size = docs.size;
  reset();
  assert.deepEqual(await sendMessage(db, alice, payload, () => now() + 5000), first);
  assert.equal(calls.waves, 2);
  assert.equal(docs.size, size);
  assert.equal(docs.get(conversationPath).lastSequence, 2);
});

test("a class-only peer still blocks contact that their guard does not allow", async () => {
  const blocked = setup({ [bob]: { class_only: true } });
  await assert.rejects(
    sendMessage(blocked.db, alice, payload, now),
    (error) => error.code === "failed-precondition",
  );
  const allowed = setup({ [bob]: { class_only: true } });
  allowed.docs.set(`classroom_guard/${bob}`, { allowed: [alice] });
  assert.equal((await sendMessage(allowed.db, alice, payload, now)).sequence, 2);
});
