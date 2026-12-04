import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
const require = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp, deleteApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");

// Real callable HTTP/auth verification, exclusively disposable loopback emulators.
if (
  process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8187" ||
  process.env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9197" ||
  !["demo-peerswap-chat-http", "demo-peerswap-chat-ui"].includes(process.env.GCLOUD_PROJECT)
)
  throw new Error("Unsafe HTTP test environment");
const project = process.env.GCLOUD_PROJECT;
const app = initializeApp({ projectId: project }, `http-${randomUUID()}`);
const db = getFirestore(app);
const endpoint = (name) => `http://127.0.0.1:5187/${project}/us-central1/${name}`;
async function invoke(name, data, token) {
  const response = await fetch(endpoint(name), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ data }),
  });
  const body = await response.json();
  return { status: response.status, body };
}
async function user() {
  // Disposable generated credential stays in memory and is never printed.
  const response = await fetch(
    "http://127.0.0.1:9197/identitytoolkit.googleapis.com/v1/accounts:signUp?key=emulator-only",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: `chat-${randomUUID()}@example.test`,
        password: randomUUID(),
        returnSecureToken: true,
      }),
    },
  );
  assert.equal(response.status, 200);
  const value = await response.json();
  await db.doc(`profiles/${value.localId}`).set({
    id: value.localId,
    is_active: true,
    is_demo: false,
    peercoins: 10,
    plan: "free",
    weekly_lessons_used: 0,
  });
  return { uid: value.localId, token: value.idToken };
}
try {
  const [a, b, c] = await Promise.all([user(), user(), user()]);
  const payload = {
    recipientUid: b.uid,
    introduction: "Salom, Pythonni birga o‘rganamizmi?",
    clientRequestId: randomUUID(),
  };
  assert.equal((await invoke("createChatRequest", payload)).body.error.status, "UNAUTHENTICATED");
  const created = await invoke("createChatRequest", payload, a.token);
  assert.equal(created.status, 200);
  assert.equal(created.body.result.status, "pending");
  const requestId = created.body.result.requestId;
  const acceptance = { requestId, clientRequestId: randomUUID() };
  assert.equal(
    (await invoke("acceptChatRequest", acceptance, c.token)).body.error.status,
    "FAILED_PRECONDITION",
  );
  assert.equal(
    (await invoke("acceptChatRequest", acceptance, a.token)).body.error.status,
    "FAILED_PRECONDITION",
  );
  const accepted = await invoke("acceptChatRequest", acceptance, b.token);
  assert.equal(accepted.status, 200);
  assert.equal(accepted.body.result.status, "accepted");
  const retry = await invoke("acceptChatRequest", acceptance, b.token);
  assert.deepEqual(retry.body.result, accepted.body.result);
  assert.equal(
    (
      await db
        .collection(`private_conversations/${accepted.body.result.conversationId}/messages`)
        .get()
    ).size,
    1,
  );
  for (const u of [a, b])
    assert.equal((await db.doc(`profiles/${u.uid}`).get()).data().peercoins, 10);
  const dm = {
    conversationId: accepted.body.result.conversationId,
    text: "Salom 👋",
    clientRequestId: randomUUID(),
  };
  assert.equal((await invoke("sendPrivateMessage", dm)).body.error.status, "UNAUTHENTICATED");
  assert.equal(
    (await invoke("sendPrivateMessage", dm, c.token)).body.error.status,
    "FAILED_PRECONDITION",
  );
  const sent = await invoke("sendPrivateMessage", dm, a.token);
  assert.equal(sent.status, 200);
  assert.equal(sent.body.result.sequence, 2);
  assert.deepEqual((await invoke("sendPrivateMessage", dm, a.token)).body.result, sent.body.result);
  const read = {
    conversationId: dm.conversationId,
    messageId: sent.body.result.messageId,
    upToSequence: 2,
    clientRequestId: randomUUID(),
  };
  assert.equal((await invoke("markConversationRead", read)).body.error.status, "UNAUTHENTICATED");
  assert.equal(
    (await invoke("markConversationRead", read, c.token)).body.error.status,
    "FAILED_PRECONDITION",
  );
  const marked = await invoke("markConversationRead", read, b.token);
  assert.equal(marked.status, 200);
  assert.equal(marked.body.result.unreadCount, 0);
  assert.deepEqual(
    (await invoke("markConversationRead", read, b.token)).body.result,
    marked.body.result,
  );
  assert.deepEqual(
    (await invoke("initializeConversationReads", { conversationId: dm.conversationId }, a.token))
      .body.result,
    { ready: true, through: 2 },
  );
  console.log(
    "PASS: HTTP read authentication, isolation, acknowledgment, replay and initialization.",
  );
  console.log(
    "PASS: HTTP private send: authentication required, outsider denied, participant accepted, acknowledgment replayed.",
  );
  console.log(
    "PASS: 7 HTTP assertions/groups: local Auth signup, unauthenticated denial, create, outsider/sender denial, recipient acceptance, retry/one intro, unchanged balances. No production authentication claim.",
  );
} finally {
  await db.terminate();
  await deleteApp(app);
}
