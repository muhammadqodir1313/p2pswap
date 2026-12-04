import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { initializeTestEnvironment, assertFails } from "@firebase/rules-unit-testing";
import { collection, doc, getDocs, limit, query, setDoc, where } from "firebase/firestore";

const project = "demo-peerswap-chat-activity";
assert.equal(process.env.GCLOUD_PROJECT, project);
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8187");
assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, "127.0.0.1:9197");
assert.equal(process.env.FIRESTORE_DATABASE_ID, "(default)");
assert.ok(!process.env.GOOGLE_APPLICATION_CREDENTIALS);

const require = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp, deleteApp } = require("firebase-admin/app");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");
const { readActivityCounts } = require("../functions/lib/activity-counts.js");
const { createChatService } = require("../functions/lib/chat.js");
const { chatPairKey } = require("../functions/lib/chat-keys.js");
const { activityLimits } = require("../functions/lib/activity-counts.js");
const app = initializeApp({ projectId: project }, "activity-counters-emulator-test");
const db = getFirestore(app);
const at = Timestamp.fromMillis(1_705_000_000_000);
const ready = (count) => ({ state: "ready", count });
const unknown = { state: "unavailable" };
const profile = (uid) => ({ id: uid, is_active: true, is_demo: false });
const notice = (readAt = null) => ({ kind: "private_message", createdAt: at, readAt });
const notes = (uid, id) => db.doc(`profiles/${uid}/notifications/${id}`);
const invoke = (token, data = {}, region = "us-central1") =>
  fetch(`http://127.0.0.1:5187/${project}/${region}/getMyActivityCounts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ data }),
    signal: AbortSignal.timeout(10000),
  });

async function actor(withAuth = false) {
  let uid = randomUUID();
  let token;
  if (withAuth) {
    const response = await fetch(
      "http://127.0.0.1:9197/identitytoolkit.googleapis.com/v1/accounts:signUp?key=emulator-only",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: `${uid}@example.test`,
          password: randomUUID(),
          returnSecureToken: true,
        }),
        signal: AbortSignal.timeout(6000),
      },
    );
    assert.equal(response.status, 200);
    const result = await response.json();
    uid = result.localId;
    token = result.idToken;
  }
  await db.doc(`profiles/${uid}`).set(profile(uid));
  return { uid, token };
}

test.after(async () => {
  await db.terminate();
  await deleteApp(app);
});

test("authenticated HTTP, empty DTO, true zero, unchanged records and owner isolation", async () => {
  const [a, b] = await Promise.all([actor(true), actor(true)]);
  await notes(b.uid, "owned_by_b").set(notice());
  const forbidden = await invoke();
  assert.equal(forbidden.status, 401);
  assert.equal((await forbidden.json()).error.status, "UNAUTHENTICATED");
  const forged = await invoke(a.token, { subjectUid: b.uid });
  assert.equal(forged.status, 400);
  assert.equal((await forged.json()).error.status, "INVALID_ARGUMENT");
  const wrongRegion = await invoke(a.token, {}, "europe-west1");
  assert.equal(wrongRegion.status, 404);
  const before = await db.doc(`profiles/${a.uid}`).get();
  const noticeBefore = await notes(b.uid, "owned_by_b").get();
  const collections = (await before.ref.listCollections()).map((ref) => ref.id).sort();
  const response = await invoke(a.token);
  const body = await response.json();
  assert.equal(response.status, 200, JSON.stringify(body));
  assert.deepEqual(Object.keys(body.result).sort(), [
    "actionableIncomingRequests",
    "asOfMs",
    "schemaVersion",
    "subjectUid",
    "unreadConversations",
    "unreadNotifications",
  ]);
  assert.ok(Number.isSafeInteger(body.result.asOfMs) && body.result.asOfMs > 0);
  assert.equal(body.result.subjectUid, a.uid);
  for (const metric of [
    "actionableIncomingRequests",
    "unreadConversations",
    "unreadNotifications",
  ]) {
    assert.deepEqual(body.result[metric], ready(0));
  }
  assert.equal(
    (await db.doc(`profiles/${a.uid}`).get()).updateTime.isEqual(before.updateTime),
    true,
  );
  assert.deepEqual((await (await invoke(b.token)).json()).result.unreadNotifications, ready(1));
  assert.deepEqual((await before.ref.listCollections()).map((ref) => ref.id).sort(), collections);
  assert.ok((await noticeBefore.ref.get()).updateTime.isEqual(noticeBefore.updateTime));
});

test("the read-only transaction excludes a write committed between subject and paginated queries", async () => {
  const { uid } = await actor();
  const before = await readActivityCounts(db, uid, {
    afterSubjectRead: async () => {
      await notes(uid, "committed_after_snapshot").set(notice());
    },
  });
  assert.deepEqual(before.actionableIncomingRequests, ready(0));
  assert.deepEqual(before.unreadConversations, ready(0));
  assert.deepEqual(before.unreadNotifications, ready(0));
  const after = await readActivityCounts(db, uid);
  assert.deepEqual(after.unreadNotifications, ready(1));
  assert.ok(after.asOfMs >= before.asOfMs);
});

test("a named local database uses the same consistent read service", async () => {
  const named = getFirestore(app, "activity-counts-qa");
  const uid = randomUUID();
  try {
    await named.doc(`profiles/${uid}`).set(profile(uid));
    await named.doc(`profiles/${uid}/notifications/legacy`).set({ kind: "legacy", createdAt: at });
    const result = await readActivityCounts(named, uid);
    assert.deepEqual(result.unreadNotifications, ready(1));
    assert.deepEqual(result.unreadConversations, ready(0));
  } finally {
    await named.terminate();
  }
});

const requestOp = (uid, operation, data, now) =>
  createChatService(db, { enabled: true, now })(operation, {
    auth: { uid },
    data: { ...data, clientRequestId: randomUUID() },
  });

test("old requests, duplicate/reverse create, competing close and canonical blocks", async () => {
  const [a, b, c] = await Promise.all([actor(), actor(), actor()]);
  const start = await requestOp(
    a.uid,
    "create",
    { recipientUid: b.uid, introduction: "Salom, React!" },
    () => at.toMillis(),
  );
  const duplicate = await requestOp(a.uid, "create", {
    recipientUid: b.uid,
    introduction: "Duplicate",
  });
  const reverse = await requestOp(b.uid, "create", {
    recipientUid: a.uid,
    introduction: "Reverse",
  });
  assert.equal(duplicate.requestId, start.requestId);
  assert.equal(reverse.requestId, start.requestId);
  assert.deepEqual((await readActivityCounts(db, a.uid)).actionableIncomingRequests, ready(0));
  assert.deepEqual((await readActivityCounts(db, b.uid)).actionableIncomingRequests, ready(1));
  await requestOp(b.uid, "report", { requestId: start.requestId, reason: "spam", details: "" });
  assert.deepEqual((await readActivityCounts(db, b.uid)).actionableIncomingRequests, ready(1));
  let launch;
  const barrier = new Promise((resolve) => {
    launch = resolve;
  });
  const attempts = [
    barrier.then(() => requestOp(b.uid, "accept", { requestId: start.requestId })),
    barrier.then(() => requestOp(a.uid, "cancel", { requestId: start.requestId })),
  ];
  launch();
  const closed = await Promise.allSettled(attempts);
  assert.equal(closed.filter(({ status }) => status === "fulfilled").length, 1);
  const state = (await db.doc(`chat_requests/${start.requestId}`).get()).get("status");
  assert.ok(["accepted", "cancelled"].includes(state));
  const bAfter = await readActivityCounts(db, b.uid);
  assert.deepEqual(bAfter.actionableIncomingRequests, ready(0));
  assert.deepEqual(bAfter.unreadNotifications, ready(state === "accepted" ? 2 : 1));
  const another = await requestOp(c.uid, "create", {
    recipientUid: b.uid,
    introduction: "Test decline",
  });
  await requestOp(b.uid, "reject", { requestId: another.requestId });
  assert.deepEqual((await readActivityCounts(db, b.uid)).actionableIncomingRequests, ready(0));
  const again = await requestOp(b.uid, "block", { peerUid: c.uid });
  assert.equal(again.blocked, true);
  assert.deepEqual((await readActivityCounts(db, b.uid)).actionableIncomingRequests, ready(0));
});

test("read cursor and notification acknowledgement remain independent across concurrency and unblock", async () => {
  const [a, b] = await Promise.all([actor(), actor()]);
  const pending = await requestOp(a.uid, "create", {
    recipientUid: b.uid,
    introduction: "Ochiq suhbat",
  });
  const { conversationId } = await requestOp(b.uid, "accept", { requestId: pending.requestId });
  const opening = `intro_${pending.requestId}`;
  const first = await requestOp(a.uid, "send", { conversationId, text: "First unread" });
  let release;
  const barrier = new Promise((resolve) => {
    release = resolve;
  });
  const concurrent = [
    barrier.then(() => requestOp(a.uid, "send", { conversationId, text: "Later unread" })),
    barrier.then(() =>
      requestOp(b.uid, "read", { conversationId, upToSequence: 1, messageId: opening }),
    ),
  ];
  release();
  const [later] = await Promise.all(concurrent);
  assert.equal(later.sequence, first.sequence + 1);
  const readOne = await readActivityCounts(db, b.uid);
  assert.deepEqual(readOne.unreadConversations, ready(1));
  assert.deepEqual(readOne.unreadNotifications, ready(4));
  const cursor = db.doc(`profiles/${b.uid}/chat_inbox/${conversationId}`);
  assert.equal((await cursor.get()).get("unreadCount"), 2);
  await requestOp(a.uid, "block", { peerUid: b.uid });
  assert.deepEqual((await readActivityCounts(db, b.uid)).unreadConversations, ready(0));
  assert.equal((await cursor.get()).get("unreadCount"), 2);
  await requestOp(a.uid, "unblock", { peerUid: b.uid });
  assert.deepEqual((await readActivityCounts(db, b.uid)).unreadConversations, ready(1));
  await db.doc(`profiles/${a.uid}`).update({ is_active: false });
  assert.deepEqual((await readActivityCounts(db, b.uid)).unreadConversations, ready(0));
  await db.doc(`profiles/${a.uid}`).update({ is_active: true });
  await requestOp(b.uid, "read", {
    conversationId,
    upToSequence: later.sequence,
    messageId: later.messageId,
  });
  assert.deepEqual((await readActivityCounts(db, b.uid)).unreadConversations, ready(0));
  const eventId = `incoming_${pending.requestId}`;
  await requestOp(b.uid, "acknowledge", { notificationId: eventId });
  const readAt = (await notes(b.uid, eventId).get()).get("readAt");
  await requestOp(b.uid, "acknowledge", { notificationId: eventId });
  assert.ok((await notes(b.uid, eventId).get()).get("readAt").isEqual(readAt));
  assert.deepEqual((await readActivityCounts(db, b.uid)).unreadNotifications, ready(3));
  assert.equal((await cursor.get()).get("readSequence"), later.sequence);
});

test("a contradiction and exhausted budget never become exact zero", async () => {
  const [a, b] = await Promise.all([actor(), actor()]);
  const { requestId } = await requestOp(a.uid, "create", {
    recipientUid: b.uid,
    introduction: "Check generation",
  });
  const pair = db.doc(`chat_pairs/${chatPairKey(a.uid, b.uid)}`);
  await pair.update({ generation: 2 });
  assert.deepEqual((await readActivityCounts(db, b.uid)).actionableIncomingRequests, ready(0));
  await pair.update({ generation: 1 });
  await db.doc(`profiles/${a.uid}/chat_blocks/${b.uid}`).set({ blocked: true, peerUid: b.uid });
  assert.deepEqual((await readActivityCounts(db, b.uid)).actionableIncomingRequests, unknown);
  await db.doc(`profiles/${a.uid}/chat_blocks/${b.uid}`).set({ blocked: false, peerUid: b.uid });
  await db.doc(`profiles/${a.uid}`).update({ is_demo: true });
  assert.deepEqual((await readActivityCounts(db, b.uid)).actionableIncomingRequests, ready(0));
  await db.doc(`profiles/${a.uid}`).update({ is_demo: false });
  const { conversationId } = await requestOp(b.uid, "accept", { requestId });
  const inbox = db.doc(`profiles/${b.uid}/chat_inbox/${conversationId}`);
  await inbox.delete();
  assert.deepEqual((await readActivityCounts(db, b.uid)).unreadConversations, unknown);
  const parent = db.doc(`private_conversations/${conversationId}`);
  await parent.update({ readState: require("firebase-admin/firestore").FieldValue.delete() });
  assert.deepEqual((await readActivityCounts(db, b.uid)).unreadConversations, unknown);
  await notes(b.uid, "bad").set({ kind: "legacy", createdAt: at, readAt: false });
  assert.deepEqual((await readActivityCounts(db, b.uid)).unreadNotifications, unknown);

  const high = await actor();
  const batch = db.batch();
  for (let n = 0; n <= activityLimits.notifications; n++)
    batch.set(notes(high.uid, `notice_${n}`), notice());
  await batch.commit();
  let tallies;
  const highResult = await readActivityCounts(db, high.uid, {
    onMeasure: (x) => {
      tallies = x;
    },
  });
  assert.deepEqual(highResult.unreadNotifications, unknown);
  assert.deepEqual(highResult.unreadConversations, ready(0));
  assert.deepEqual(tallies.notifications, {
    reads: activityLimits.notifications,
    reason: "read-budget",
  });
  let elapsed = 0;
  const expired = await readActivityCounts(db, high.uid, {
    now: () => elapsed,
    deadlineMs: 10,
    afterSubjectRead: async () => {
      elapsed = 11;
    },
  });
  assert.deepEqual(expired.actionableIncomingRequests, unknown);
  assert.deepEqual(expired.unreadConversations, unknown);
  assert.deepEqual(expired.unreadNotifications, unknown);
  console.log("ACTIVITY_EXCLUDED", JSON.stringify({ overBudget: tallies, injectedDeadline: true }));
});

async function seedSize(uid, total, substantialHistory = false) {
  let batch = db.batch(),
    operations = 0;
  async function flush() {
    if (operations) await batch.commit();
    batch = db.batch();
    operations = 0;
  }
  async function put(path, data) {
    if (operations >= 400) await flush();
    batch.set(db.doc(path), data);
    operations++;
  }
  for (let n = 0; n < total; n++) {
    const sender = randomUUID(),
      partner = randomUUID();
    const pendingPair = chatPairKey(uid, sender),
      acceptedPair = chatPairKey(uid, partner);
    const pending = `req_${pendingPair}`,
      grant = `req_${acceptedPair}`,
      conversation = `dm_${acceptedPair}`;
    const members = [uid, partner].sort(),
      i = members.indexOf(uid);
    const sequence = substantialHistory && n === 0 ? 140 : 1;
    const unread = i === 0 ? [sequence, 0] : [0, sequence];
    await put(`profiles/${sender}`, profile(sender));
    await put(`profiles/${partner}`, profile(partner));
    await put(`chat_pairs/${pendingPair}`, {
      participantIds: [uid, sender].sort(),
      blockedBy: [],
      generation: 1,
      conversationId: null,
      pendingRequestId: pending,
    });
    await put(`chat_requests/${pending}`, {
      senderId: sender,
      recipientId: uid,
      pairKey: pendingPair,
      generation: 1,
      status: "pending",
      introduction: "Fixture",
      createdAt: at,
    });
    await put(`profiles/${uid}/notifications/incoming_${pending}`, {
      kind: "chat_request",
      requestId: pending,
      createdAt: at,
      readAt: null,
    });
    await put(`chat_pairs/${acceptedPair}`, {
      participantIds: members,
      blockedBy: [],
      generation: 1,
      conversationId: conversation,
      pendingRequestId: null,
    });
    await put(`chat_requests/${grant}`, {
      senderId: partner,
      recipientId: uid,
      pairKey: acceptedPair,
      generation: 1,
      status: "accepted",
      conversationId: conversation,
      introduction: "Hello",
      createdAt: at,
    });
    await put(`private_conversations/${conversation}`, {
      participantIds: members,
      consent: "accepted",
      originRequestId: grant,
      pairKey: acceptedPair,
      lastSequence: sequence,
      readState: {
        version: 1,
        target: sequence,
        through: sequence,
        incoming: unread,
        read: [0, 0],
        readSequence: [0, 0],
      },
    });
    for (let seq = 1; seq <= sequence; seq++) {
      const messageId = seq === 1 ? `intro_${grant}` : `msg_${seq}`;
      await put(`private_conversations/${conversation}/messages/${messageId}`, {
        sequence: seq,
        senderId: partner,
        text: seq === 1 ? "Hello" : "History",
        createdAt: at,
        ...(seq === 1 ? { originRequestId: grant } : {}),
      });
      await put(`private_conversations/${conversation}/read_positions/${seq}`, {
        messageId,
        recipient: uid,
        ordinal: seq,
      });
    }
    for (const member of members)
      await put(`profiles/${member}/chat_inbox/${conversation}`, {
        conversationId: conversation,
        peerUid: member === uid ? partner : uid,
        readVersion: 1,
        readSequence: 0,
        readOrdinal: 0,
        incomingTotal: member === uid ? sequence : 0,
        unreadCount: member === uid ? sequence : 0,
        lastMessageAt: at,
      });
    await put(`profiles/${uid}/notifications/legacy_${n}`, { kind: "legacy", createdAt: at });
  }
  await put(`profiles/${uid}/calendar_v2_notifications/excluded`, notice());
  await flush();
}

test("beyond-preview exactness, direct Rules denial and representative latency", async () => {
  const cohorts = [];
  for (const [label, size, history] of [
    ["new", 0, false],
    ["typical", 3, false],
    ["beyond-preview", 52, false],
    ["history-140", 3, true],
  ]) {
    const { uid } = await actor();
    await seedSize(uid, size, history);
    const extra = label === "history-140" ? 160 : 0;
    if (extra) {
      const batch = db.batch();
      for (let n = 0; n < extra; n++) batch.set(notes(uid, `extra_${n}`), notice());
      await batch.commit();
    }
    cohorts.push({ uid, label, size, extra });
  }
  const measurements = [];
  for (const { uid, label, size, extra } of cohorts) {
    for (let sample = 0; sample < 5; sample++) {
      const start = performance.now();
      let reads;
      const result = await readActivityCounts(db, uid, {
        onMeasure: (x) => {
          reads = x;
        },
      });
      measurements.push({
        label,
        ms: Math.round(performance.now() - start),
        reads: 1 + Object.values(reads).reduce((sum, x) => sum + x.reads, 0),
      });
      assert.deepEqual(result.actionableIncomingRequests, ready(size));
      assert.deepEqual(result.unreadConversations, ready(size));
      assert.deepEqual(result.unreadNotifications, ready(size * 2 + extra));
    }
  }
  const sorted = measurements.map((m) => m.ms).sort((a, b) => a - b);
  console.log(
    "ACTIVITY_MEASUREMENTS",
    JSON.stringify({
      observations: measurements.length,
      p50: sorted[Math.ceil(sorted.length * 0.5) - 1],
      p95: sorted[Math.ceil(sorted.length * 0.95) - 1],
      unavailable: 0,
      timeouts: 0,
      samples: measurements,
    }),
  );

  const principal = cohorts[2].uid;
  const rules = await initializeTestEnvironment({
    projectId: project,
    firestore: {
      host: "127.0.0.1",
      port: 8187,
      rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8"),
    },
  });
  try {
    const owner = rules.authenticatedContext(principal, { admin: true }).firestore();
    await assertFails(
      getDocs(
        query(collection(owner, "chat_requests"), where("recipientId", "==", principal), limit(51)),
      ),
    );
    await assertFails(
      getDocs(
        query(
          collection(owner, "private_conversations"),
          where("participantIds", "array-contains", principal),
          limit(1),
        ),
      ),
    );
    await assertFails(getDocs(collection(owner, "chat_pairs")));
    await assertFails(
      getDocs(query(collection(owner, "profiles", cohorts[0].uid, "notifications"), limit(1))),
    );
    await assertFails(
      setDoc(doc(owner, "profiles", principal, "activity_summaries", "current"), {
        unreadConversations: 999,
      }),
    );
  } finally {
    await rules.cleanup();
  }
});
