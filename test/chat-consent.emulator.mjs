import { after, test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  collectionGroup,
  getDocs,
  query,
  where,
  limit,
} from "firebase/firestore";

// Dedicated process/project/port only. No reset, clearFirestore, deletion or production credentials.
if (
  process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8187" ||
  !/^demo-peerswap-chat-[a-z0-9-]+$/.test(process.env.GCLOUD_PROJECT || "")
) {
  throw new Error("Use only a disposable demo-peerswap-chat-* project at 127.0.0.1:8187.");
}
process.env.CHAT_REQUESTS_EMULATOR_ENABLED = "true";
const backend = await import("../functions/lib/index.js");
const { createChatService, chatPairKey, chatEmulatorWritesEnabled } =
  await import("../functions/lib/chat.js");
const { normalizeChatIntroduction } = await import("../functions/lib/chat-text.js");
const db = backend.getChatDb();
const env = await initializeTestEnvironment({
  projectId: process.env.GCLOUD_PROJECT,
  firestore: {
    host: "127.0.0.1",
    port: 8187,
    rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8"),
  },
});
after(async () => {
  await env.cleanup();
  await db.terminate();
});
const uid = () => `u_${randomUUID().replaceAll("-", "")}`;

const action = () => randomUUID();

test("MVP-1B offered proficiency is owner-only, bounded and cannot change financial state", async () => {
  const [a, b] = await users();
  const own = doc(client(a), "profiles", a);
  const before = (await db.doc(`profiles/${a}`).get()).data();
  await assertSucceeds(updateDoc(own, { teach: ["React"], offeredLevels: { React: "advanced" } }));
  for (const offeredLevels of [
    { React: "expert" },
    { Secret: "beginner" },
    { React: 7 },
    ["beginner"],
  ])
    await assertFails(updateDoc(own, { offeredLevels }));
  await assertFails(
    updateDoc(doc(client(b), "profiles", a), { offeredLevels: { React: "beginner" } }),
  );
  await assertFails(updateDoc(own, { offeredLevels: { React: "beginner" }, peercoins: 100 }));
  assert.deepEqual((await db.doc(`profiles/${a}`).get()).data().offeredLevels, {
    React: "advanced",
  });
  assert.equal((await db.doc(`profiles/${a}`).get()).data().peercoins, before.peercoins);
  await assertSucceeds(updateDoc(own, { teach: [], offeredLevels: {} }));
});
const auth = (uid) => ({ uid, token: {} });
const create = (
  actor,
  recipientUid,
  introduction = "Python o‘rganmoqchiman 👩‍💻",
  clientRequestId = action(),
) =>
  backend.createChatRequest.run({
    auth: auth(actor),
    data: { recipientUid, introduction, clientRequestId },
  });
const call = (name, actor, requestId, clientRequestId = action()) =>
  backend[name].run({ auth: auth(actor), data: { requestId, clientRequestId } });
const block = (name, actor, peerUid, clientRequestId = action()) =>
  backend[name].run({ auth: auth(actor), data: { peerUid, clientRequestId } });
const client = (uid, claims = {}) => env.authenticatedContext(uid, claims).firestore();
const data = async (path) => (await db.doc(path).get()).data();
async function users(count = 2) {
  const ids = Array.from({ length: count }, uid);
  await Promise.all(
    ids.map((id) =>
      db.doc(`profiles/${id}`).set({
        id,
        is_active: true,
        is_demo: false,
        plan: "premium",
        peercoins: 7,
        weekly_lessons_used: 2,
        weekly_points_used: 2,
        teach: [],
        learn: [],
      }),
    ),
  );
  return ids;
}
const rejects = (promise, code) => assert.rejects(promise, (e) => !code || e.code === code);

test("production gate cannot be enabled by a flag alone; disabled callable never obtains data", async () => {
  assert.equal(
    chatEmulatorWritesEnabled({
      CHAT_REQUESTS_EMULATOR_ENABLED: "true",
      GCLOUD_PROJECT: "real-project",
      FIRESTORE_EMULATOR_HOST: "127.0.0.1:8187",
    }),
    false,
  );
  assert.equal(
    chatEmulatorWritesEnabled({
      CHAT_REQUESTS_EMULATOR_ENABLED: "true",
      GCLOUD_PROJECT: "demo-peerswap-chat-safe",
      FIRESTORE_EMULATOR_HOST: "remote:8187",
    }),
    false,
  );
  process.env.CHAT_REQUESTS_EMULATOR_ENABLED = "false";
  try {
    await rejects(create(uid(), uid()), "failed-precondition");
  } finally {
    process.env.CHAT_REQUESTS_EMULATOR_ENABLED = "true";
  }
});
test("canonical key is symmetric and unambiguous", () => {
  assert.equal(chatPairKey("a", "b"), chatPairKey("b", "a"));
  assert.notEqual(chatPairKey("ab", "c"), chatPairKey("a", "bc"));
});

test("configured production database matches explicit DM target; no default fallback in chat resolver", async () => {
  const config = JSON.parse(
    await readFile(new URL("../firebase-applet-config.json", import.meta.url), "utf8"),
  );
  const source = await readFile(new URL("../functions/src/index.ts", import.meta.url), "utf8");
  assert.match(source, /export function getChatDb\(\) \{\s*return getDb\(\);/);
  const resolver = source.slice(
    source.indexOf("export function getDb()"),
    source.indexOf("export const confirmCalendar"),
  );
  const production = resolver.slice(resolver.indexOf("if (databaseId"));
  assert.ok(production.includes(config.firestoreDatabaseId));
  assert.ok(production.includes("getFirestore(app, databaseId)"));
  assert.ok(!production.includes("catch"));
  assert.ok(!production.includes("getFirestore(app);"));
});

test("failure during introduction write aborts every acceptance mutation", async () => {
  const [a, b] = await users();
  const { requestId } = await create(a, b);
  const failingDb = new Proxy(db, {
    get(target, property) {
      if (property === "runTransaction")
        return (callback) =>
          target.runTransaction((transaction) =>
            callback(
              new Proxy(transaction, {
                get(t, method) {
                  if (method === "set")
                    return (ref, ...args) => {
                      if (ref.path.includes("/messages/"))
                        throw new Error("Injected write failure");
                      return t.set(ref, ...args);
                    };
                  const value = t[method];
                  return typeof value === "function" ? value.bind(t) : value;
                },
              }),
            ),
          );
      const value = target[property];
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
  await assert.rejects(
    createChatService(failingDb, { enabled: true })("accept", {
      auth: auth(b),
      data: { requestId, clientRequestId: action() },
    }),
    /Injected write failure/,
  );
  assert.equal((await data(`chat_requests/${requestId}`)).status, "pending");
  assert.equal((await data(`chat_pairs/${chatPairKey(a, b)}`)).conversationId, null);
  assert.equal((await db.doc(`private_conversations/dm_${chatPairKey(a, b)}`).get()).exists, false);
  await call("acceptChatRequest", b, requestId);
});

test("direct reporting is closed, with or without scoped chat evidence", async () => {
  const [a, b] = await users();
  await assertFails(
    setDoc(doc(client(a), "reports", uid()), {
      reporter_id: a,
      reported_user_id: b,
      source: "chat_request",
      chat_request_id: "forged",
    }),
  );
  await assertFails(
    setDoc(doc(client(a), "reports", uid()), {
      reporter_id: a,
      reported_user_id: b,
      reason: "spam",
      details: "Legacy report",
    }),
  );
});
test("shared text normalization preserves Unicode, internal spacing, emoji; bounds and malformed input fail", () => {
  assert.equal(normalizeChatIntroduction("  e\u0301\r\n👩‍💻  salom  "), "é\n👩‍💻  salom");
  assert.equal([...normalizeChatIntroduction("😀".repeat(1000))].length, 1000);
  for (const bad of [" \n\t", "a".repeat(1001), "\uD800", "\uDC00", null])
    assert.throws(() => normalizeChatIntroduction(bad));
});
test("unauthenticated/self/nonexistent/demo/inactive actors and forged fields are rejected", async () => {
  const [a, b] = await users();
  await rejects(backend.createChatRequest.run({ data: {} }), "unauthenticated");
  await rejects(create(a, a), "invalid-argument");
  await rejects(create(a, uid()), "failed-precondition");
  await db.doc(`profiles/${b}`).update({ is_demo: true });
  await rejects(create(a, b), "failed-precondition");
  await db.doc(`profiles/${b}`).update({ is_demo: false, is_active: false });
  await rejects(create(a, b), "failed-precondition");
  await rejects(create(b, a), "failed-precondition");
  await rejects(
    backend.createChatRequest.run({
      auth: auth(a),
      data: { recipientUid: b, introduction: "salom", clientRequestId: action(), senderId: b },
    }),
    "invalid-argument",
  );
  await rejects(create(a, b, "   "), "invalid-argument");
  await rejects(create(a, b, "salom", "short"), "invalid-argument");
});
test("simultaneous A→B/B→A and retry produce one pending request without auto-acceptance", async () => {
  const [a, b] = await users();
  const ids = [action(), action()];
  const [one, two] = await Promise.all([
    create(a, b, "salom A", ids[0]),
    create(b, a, "salom B", ids[1]),
  ]);
  assert.equal(one.requestId, two.requestId);
  assert.equal(one.status, "pending");
  assert.equal(two.status, "pending");
  assert.deepEqual(await create(a, b, "salom A", ids[0]), one);
  await rejects(create(a, b, "changed", ids[0]), "invalid-argument");
  const pair = await data(`chat_pairs/${chatPairKey(a, b)}`);
  assert.equal(pair.generation, 1);
  assert.equal(pair.conversationId, null);
  assert.equal(
    (await db.collection("chat_requests").where("pairKey", "==", chatPairKey(a, b)).get()).size,
    1,
  );
});
test("only intended actors accept/reject/cancel; outsiders receive generic failures", async () => {
  const [a, b, c] = await users(3);
  const { requestId } = await create(a, b);
  for (const [name, actor] of [
    ["acceptChatRequest", a],
    ["rejectChatRequest", a],
    ["cancelChatRequest", b],
    ["acceptChatRequest", c],
  ]) {
    await rejects(call(name, actor, requestId), "failed-precondition");
  }
  await call("cancelChatRequest", a, requestId);
  await rejects(call("acceptChatRequest", b, requestId), "failed-precondition");
});
test("atomic acceptance exactly once; fresh action reuse resolves accepted conversation; economy untouched", async () => {
  const [a, b] = await users();
  const before = [await data(`profiles/${a}`), await data(`profiles/${b}`)];
  const { requestId } = await create(a, b, "<script>not executable</script> 👩‍💻");
  const request = await data(`chat_requests/${requestId}`);
  const acceptId = action();
  const [r1, r2] = await Promise.all([
    call("acceptChatRequest", b, requestId, acceptId),
    call("acceptChatRequest", b, requestId),
  ]);
  assert.equal(r1.conversationId, r2.conversationId);
  assert.deepEqual(await call("acceptChatRequest", b, requestId, acceptId), r1);
  const resolved = await create(a, b, "new intro must not append");
  assert.equal(resolved.conversationId, r1.conversationId);
  const messages = await db.collection(`private_conversations/${r1.conversationId}/messages`).get();
  assert.equal(messages.size, 1);
  const message = messages.docs[0].data();
  assert.equal(message.sequence, 1);
  assert.equal(message.senderId, a);
  assert.equal(message.text, request.introduction);
  assert.equal(message.submittedAt.toMillis(), request.createdAt.toMillis());
  assert.deepEqual([await data(`profiles/${a}`), await data(`profiles/${b}`)], before);
  for (const path of [
    "swap_sessions",
    "learning_sessions",
    "point_transactions",
    "calendar_slots",
  ]) {
    assert.equal((await db.collection(path).get()).size, 0);
  }
  assert.equal((await db.collection(`profiles/${a}/notifications`).get()).size, 1);
});
test("accept/reject/cancel races have exactly one terminal outcome", async () => {
  const [a, b] = await users();
  const { requestId } = await create(a, b);
  const outcomes = await Promise.allSettled([
    call("acceptChatRequest", b, requestId),
    call("rejectChatRequest", b, requestId),
    call("cancelChatRequest", a, requestId),
  ]);
  assert.equal(outcomes.filter((r) => r.status === "fulfilled").length, 1);
  assert.ok(
    ["accepted", "rejected", "cancelled"].includes(
      (await data(`chat_requests/${requestId}`)).status,
    ),
  );
});
test("cancelled old generation cannot accept a fresh request", async () => {
  const [a, b] = await users();
  const old = await create(a, b);
  await call("cancelChatRequest", a, old.requestId);
  const fresh = await create(a, b);
  assert.notEqual(old.requestId, fresh.requestId);
  await rejects(call("acceptChatRequest", b, old.requestId), "failed-precondition");
  assert.equal((await data(`chat_requests/${fresh.requestId}`)).status, "pending");
});
test("rolling limit allows five, rejects sixth; cancellation/retry do not refund/charge", async () => {
  const [a, ...peers] = await users(7);
  for (const b of peers.slice(0, 5)) {
    const r = await create(a, b);
    await call("cancelChatRequest", a, r.requestId);
  }
  await rejects(create(a, peers[5]), "resource-exhausted");
  assert.equal((await data(`profiles/${a}/chat_limits/requests`)).createdMs.length, 5);
});
test("parallel requests to different pairs cannot exceed five", async () => {
  const [a, ...peers] = await users(8);
  const outcomes = await Promise.allSettled(peers.map((b) => create(a, b)));
  assert.equal(outcomes.filter((r) => r.status === "fulfilled").length, 5);
  assert.equal(outcomes.filter((r) => r.status === "rejected").length, 2);
});
test("authoritative rolling window and rejection cooldown expire at 24h, both directions", async () => {
  const [a, b] = await users();
  let now = Date.now();
  const service = createChatService(db, { enabled: true, now: () => now });
  const invoke = (op, actor, payload) =>
    service(op, { auth: auth(actor), data: { ...payload, clientRequestId: action() } });
  const request = await invoke("create", a, { recipientUid: b, introduction: "salom" });
  await invoke("reject", b, { requestId: request.requestId });
  await rejects(
    invoke("create", a, { recipientUid: b, introduction: "salom" }),
    "failed-precondition",
  );
  await rejects(
    invoke("create", b, { recipientUid: a, introduction: "salom" }),
    "failed-precondition",
  );
  now += 24 * 60 * 60 * 1000;
  await invoke("create", a, { recipientUid: b, introduction: "salom" });
  assert.equal((await data(`profiles/${a}/chat_limits/requests`)).createdMs.length, 1);
});
test("block cancels pending; both directions prevent creation/acceptance; own unblock only", async () => {
  const [a, b] = await users();
  const r = await create(a, b);
  await block("blockChatUser", a, b);
  assert.equal((await data(`chat_requests/${r.requestId}`)).status, "cancelled");
  await rejects(create(b, a), "failed-precondition");
  await rejects(create(a, b), "failed-precondition");
  await rejects(call("acceptChatRequest", b, r.requestId), "failed-precondition");
  await block("blockChatUser", b, a);
  await block("unblockChatUser", a, b);
  await rejects(create(a, b), "failed-precondition");
  await block("unblockChatUser", b, a);
  assert.equal((await data(`chat_requests/${r.requestId}`)).status, "cancelled");
  assert.notEqual((await create(a, b)).requestId, r.requestId);
});
test("block/accept race never leaves an accepted writable path; accepted history remains readable", async () => {
  const [a, b] = await users();
  const r = await create(a, b);
  await call("acceptChatRequest", b, r.requestId);
  await block("blockChatUser", b, a);
  const conversationId = `dm_${chatPairKey(a, b)}`;
  await assertSucceeds(getDoc(doc(client(a), "private_conversations", conversationId)));
  await assertFails(
    setDoc(doc(client(a), `private_conversations/${conversationId}/messages/new`), {
      text: "blocked",
      senderId: a,
    }),
  );
  await rejects(create(a, b), "failed-precondition");
  await block("unblockChatUser", b, a);
  assert.equal((await create(a, b)).conversationId, conversationId);
  const [c, d] = await users();
  const pending = await create(c, d);
  await Promise.allSettled([
    call("acceptChatRequest", d, pending.requestId),
    block("blockChatUser", c, d),
  ]);
  assert.ok((await data(`chat_pairs/${chatPairKey(c, d)}`)).blockedBy.includes(c));
  await rejects(create(d, c), "failed-precondition");
});
test("pending request privacy and bounded participant queries; no pending conversation", async () => {
  const [a, b, outsider] = await users(3);
  const { requestId } = await create(a, b);
  for (const who of [a, b])
    await assertSucceeds(getDoc(doc(client(who), "chat_requests", requestId)));
  for (const claims of [{}, { admin: true }])
    await assertFails(getDoc(doc(client(outsider, claims), "chat_requests", requestId)));
  await assertFails(
    getDoc(doc(env.unauthenticatedContext().firestore(), "chat_requests", requestId)),
  );
  await assertSucceeds(
    getDocs(query(collection(client(a), "chat_requests"), where("senderId", "==", a), limit(50))),
  );
  await assertFails(getDocs(query(collection(client(a), "chat_requests"), limit(50))));
  await assertFails(
    getDocs(query(collection(client(a), "chat_requests"), where("senderId", "==", a))),
  );
  await assertFails(getDoc(doc(client(a), "private_conversations", `dm_${chatPairKey(a, b)}`)));
});
test("DM rules deny outsiders/admin, mutations, global/group queries; projections self-only", async () => {
  const [a, b, outsider] = await users(3);
  const { requestId } = await create(a, b);
  const { conversationId } = await call("acceptChatRequest", b, requestId);
  const paths = [
    `chat_requests/${requestId}`,
    `private_conversations/${conversationId}`,
    `private_conversations/${conversationId}/messages/intro_${requestId}`,
  ];
  for (const path of paths) {
    await assertSucceeds(getDoc(doc(client(a), path)));
    for (const claims of [{}, { admin: true }])
      await assertFails(getDoc(doc(client(outsider, claims), path)));
    for (const claims of [{}, { admin: true }]) {
      const ref = doc(client(a, claims), path);
      await assertFails(setDoc(ref, { participantIds: [a, outsider], consent: "accepted" }));
      await assertFails(updateDoc(ref, { status: "accepted" }));
      await assertFails(deleteDoc(ref));
    }
  }
  const privatePaths = [
    `chat_pairs/${chatPairKey(a, b)}`,
    `profiles/${a}/chat_limits/requests`,
    `profiles/${a}/chat_operations/unknown`,
  ];
  for (const path of privatePaths) {
    await assertFails(getDoc(doc(client(a), path)));
    await assertFails(setDoc(doc(client(a), path), {}));
  }
  for (const path of [
    `profiles/${a}/chat_inbox/${conversationId}`,
    `profiles/${a}/notifications/accepted_${requestId}`,
  ]) {
    await assertSucceeds(getDoc(doc(client(a), path)));
    await assertFails(getDoc(doc(client(b), path)));
    await assertFails(updateDoc(doc(client(a), path), { readAt: null }));
  }
  await assertSucceeds(
    getDocs(
      query(collection(client(a), `private_conversations/${conversationId}/messages`), limit(50)),
    ),
  );
  await assertFails(getDocs(query(collectionGroup(client(a), "messages"), limit(50))));
  await assertFails(getDocs(query(collection(client(a), "private_conversations"), limit(50))));
  await assertFails(getDocs(query(collectionGroup(client(a), "notifications"), limit(50))));
});
test("notification acknowledgment is own-only, repeat-safe and never changes consent", async () => {
  const [a, b] = await users();
  const { requestId } = await create(a, b);
  const payload = { notificationId: `incoming_${requestId}`, clientRequestId: action() };
  await rejects(
    backend.acknowledgeChatNotification.run({ auth: auth(a), data: payload }),
    "failed-precondition",
  );
  await backend.acknowledgeChatNotification.run({ auth: auth(b), data: payload });
  const first = await data(`profiles/${b}/notifications/${payload.notificationId}`);
  await backend.acknowledgeChatNotification.run({ auth: auth(b), data: payload });
  assert.deepEqual(await data(`profiles/${b}/notifications/${payload.notificationId}`), first);
  assert.equal((await data(`chat_requests/${requestId}`)).status, "pending");
});
test("request report checks membership, limits evidence schema, deduplicates, hides report", async () => {
  const [a, b, outsider] = await users(3);
  const { requestId } = await create(a, b);
  const payload = {
    requestId,
    reason: "spam",
    details: "Keraksiz so‘rov",
    clientRequestId: action(),
  };
  await rejects(
    backend.reportChatRequest.run({ auth: auth(outsider), data: payload }),
    "failed-precondition",
  );
  const r = await backend.reportChatRequest.run({ auth: auth(b), data: payload });
  assert.deepEqual(await backend.reportChatRequest.run({ auth: auth(b), data: payload }), r);
  assert.ok(Number.isFinite(Date.parse((await data(`reports/${r.reportId}`)).created_at)));
  await assertFails(getDoc(doc(client(a), "reports", r.reportId)));
  await assertFails(getDoc(doc(client(b), "reports", r.reportId)));
  await assertSucceeds(getDoc(doc(client(outsider, { admin: true }), "reports", r.reportId)));
});
test("legacy profile/economy/session and calendar protections remain intact", async () => {
  const [a, b, c] = await users(3);
  await assertFails(updateDoc(doc(client(a), "profiles", a), { peercoins: 999, plan: "pro" }));
  await assertFails(
    setDoc(doc(client(a), "point_transactions", uid()), {
      learner_id: a,
      teacher_id: b,
      points: 1,
    }),
  );
  const sid = uid();
  await db.doc(`swap_sessions/${sid}`).set({ requester_id: a, partner_id: b, status: "accepted" });
  await assertSucceeds(getDoc(doc(client(a), "swap_sessions", sid)));
  await assertFails(getDoc(doc(client(c), "swap_sessions", sid)));
  const slot = uid();
  await db
    .doc(`calendar_slots/${slot}`)
    .set({ owner_id: a, partner_id: null, kind: "personal", status: "open" });
  await assertSucceeds(getDoc(doc(client(a), "calendar_slots", slot)));
  await assertFails(getDoc(doc(client(b), "calendar_slots", slot)));
});

async function acceptedDm() {
  const [a, b, x] = await users(3);
  const { requestId } = await create(a, b);
  const { conversationId } = await call("acceptChatRequest", b, requestId);
  const ref = db.doc(`private_conversations/${conversationId}`);
  const send = (actor = a, text = "Salom 👋", clientRequestId = action()) =>
    backend.sendPrivateMessage.run({
      auth: auth(actor),
      data: { conversationId, text, clientRequestId },
    });
  return { a, b, x, send, ref, conversationId, requestId };
}

test("MVP-1D inbox preview follows introduction and sends, remains owner-only and financially isolated", async () => {
  const { a, b, x, send, conversationId } = await acceptedDm();
  const before = await Promise.all(
    [a, b].map(async (id) => (await db.doc(`profiles/${id}`).get()).data()),
  );
  const inbox = (id) => db.doc(`profiles/${id}/chat_inbox/${conversationId}`);
  assert.equal((await inbox(a).get()).data().lastMessagePreview, "Python o‘rganmoqchiman 👩‍💻");
  await send(a, "Salom 👋");
  assert.equal((await inbox(b).get()).data().lastMessagePreview, "Salom 👋");
  await assertSucceeds(getDoc(doc(client(b), "profiles", b, "chat_inbox", conversationId)));
  await assertFails(getDoc(doc(client(x), "profiles", b, "chat_inbox", conversationId)));
  await assertFails(
    updateDoc(doc(client(b), "profiles", b, "chat_inbox", conversationId), {
      lastMessagePreview: "forged",
    }),
  );
  assert.deepEqual(
    await Promise.all([a, b].map(async (id) => (await db.doc(`profiles/${id}`).get()).data())),
    before,
  );
});

test("send requires authenticated accepted membership and rejects forged fields", async () => {
  const { a, b, x, send, conversationId } = await acceptedDm();
  const payload = { conversationId, text: "Salom", clientRequestId: action() };
  await rejects(backend.sendPrivateMessage.run({ data: payload }), "unauthenticated");
  await rejects(send(x), "failed-precondition");
  await create(a, x);
  await rejects(
    backend.sendPrivateMessage.run({
      auth: auth(a),
      data: { ...payload, conversationId: `dm_${chatPairKey(a, x)}` },
    }),
    "failed-precondition",
  );
  for (const metadata of [
    { senderId: b },
    { system: true },
    { sequence: 3 },
    { createdAt: 1 },
    { messageId: "fake" },
    { peercoins: 1 },
  ])
    await rejects(
      backend.sendPrivateMessage.run({ auth: auth(a), data: { ...payload, ...metadata } }),
      "invalid-argument",
    );
  for (const text of ["   ", "a".repeat(4001), "\ud83d", "\udc01"])
    await rejects(send(a, text), "invalid-argument");
  await db.doc(`profiles/${b}`).update({ is_active: false });
  await rejects(send(a), "failed-precondition");
});

test("concurrent normalized retries converge and subsequent sends serialize in both directions", async () => {
  const { a, b, send, ref, requestId } = await acceptedDm();
  const key = action();
  const intro = ref.collection("messages").doc(`intro_${requestId}`);
  const original = (await intro.get()).data();
  const results = await Promise.all([send(a, "e\u0301\r\n  👋", key), send(a, "é\n  👋", key)]);
  assert.deepEqual(results[0], results[1]);
  assert.equal(results[0].sequence, 2);
  const saved = (await ref.collection("messages").doc(results[0].messageId).get()).data();
  assert.equal(saved.text, "é\n  👋");
  assert.equal(saved.createdAt.toMillis(), results[0].createdAt);
  await rejects(send(a, "changed", key), "invalid-argument");
  const both = await Promise.all([send(a), send(b)]);
  assert.deepEqual(both.map((v) => v.sequence).sort(), [3, 4]);
  assert.deepEqual(await send(a, "é\n  👋", key), results[0]);
  assert.deepEqual((await intro.get()).data(), original);
  assert.equal(original.sequence, 1);
  assert.equal((await ref.get()).get("lastSequence"), 4);
  assert.equal((await data(`profiles/${a}/chat_limits/messages`)).createdMs.length, 2);
});

test("canonical block races serialize; post-block sends and old acknowledgments fail", async () => {
  const { a, b, send, ref } = await acceptedDm();
  const key = action();
  await send(a, "Salom", key);
  const [outcome] = await Promise.all([
    send(a).then(
      () => true,
      (e) => {
        assert.equal(e.code, "failed-precondition");
        return false;
      },
    ),
    block("blockChatUser", b, a),
  ]);
  assert.equal((await ref.get()).get("lastSequence"), outcome ? 3 : 2);
  await rejects(send(a), "failed-precondition");
  await rejects(send(b), "failed-precondition");
  await rejects(send(a, "Salom", key), "failed-precondition");
});

test("rolling sender-wide limiter serializes competing final slots and expires exactly at 60 seconds", async () => {
  const { a, b, conversationId, ref } = await acceptedDm();
  let now = Date.now();
  const service = createChatService(db, { enabled: true, now: () => now });
  const send = (id) =>
    service("send", {
      auth: auth(a),
      data: { conversationId, text: "Salom", clientRequestId: id },
    });
  const quota = db.doc(`profiles/${a}/chat_limits/messages`);
  await quota.set({ createdMs: Array(29).fill(now) });
  const keys = [action(), action()];
  const results = await Promise.allSettled(keys.map(send));
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.equal(results.find((r) => r.status === "rejected").reason.code, "resource-exhausted");
  await send(keys[results.findIndex((r) => r.status === "fulfilled")]);
  now += 59999;
  await rejects(send(action()), "resource-exhausted");
  now++;
  await send(action());
  assert.equal((await quota.get()).get("createdMs").length, 1);
  assert.equal((await ref.get()).get("lastSequence"), 3);
  assert.equal((await data(`profiles/${b}`)).peercoins, 7);
});

test("pagination uses exclusive descending cursors during concurrent appends; rules deny outsiders and direct writes", async () => {
  const { a, b, x, conversationId, send, ref } = await historicalDm(55);
  await initialize(a, conversationId);
  assert.equal((await initialize(a, conversationId)).ready, true);
  const { fetchPrivateMessagePage } = await import("../src/lib/private-message-history.ts");
  const reader = client(b);
  const first = await fetchPrivateMessagePage(reader, conversationId);
  assert.deepEqual(
    first.map((m) => m.sequence),
    Array.from({ length: 50 }, (_, i) => 55 - i),
  );
  await send();
  const second = await fetchPrivateMessagePage(reader, conversationId, first.at(-1).sequence);
  assert.deepEqual(
    second.map((m) => m.sequence),
    [5, 4, 3, 2, 1],
  );
  assert.deepEqual(await fetchPrivateMessagePage(reader, conversationId, 1), []);
  assert.equal(
    (await fetchPrivateMessagePage(reader, conversationId, undefined, 1))[0].sequence,
    56,
  );
  await assert.rejects(
    fetchPrivateMessagePage(client(x, { admin: true }), conversationId),
    (e) => e.code === "permission-denied",
  );
  const message = doc(reader, ref.path, "messages", "seed_2");
  await assertFails(updateDoc(message, { text: "x" }));
  await assertFails(deleteDoc(message));
  await assertFails(
    setDoc(doc(reader, ref.path, "messages", "forged"), { senderId: b, sequence: 57 }),
  );
  await assertFails(getDocs(query(collection(reader, ref.path, "messages"), limit(51))));
});

test("inconsistent tail, overflow and stale receipt fail closed", async () => {
  const { a, send, ref } = await acceptedDm();
  const key = action(),
    ack = await send(a, "Salom", key);
  for (const lastSequence of [0, 1, 2.5, Number.MAX_SAFE_INTEGER]) {
    await ref.update({ lastSequence });
    await rejects(send(), "failed-precondition");
    assert.equal((await ref.collection("messages").get()).size, 2);
  }
  await ref.update({ lastSequence: 2 });
  await ref.collection("messages").doc(ack.messageId).update({ senderId: "corrupt" });
  await rejects(send(a, "Salom", key), "failed-precondition");
});

test("failed commit rolls back message, tail, inboxes, limiter and receipt together", async () => {
  const { a, b, conversationId, ref } = await acceptedDm();
  const quota = db.doc(`profiles/${a}/chat_limits/messages`);
  const before = (await ref.get()).data();
  const inboxes = [a, b].map((uid) => db.doc(`profiles/${uid}/chat_inbox/${conversationId}`));
  const receipts = db.collection(`profiles/${a}/chat_operations`);
  const count = (await receipts.get()).size;
  // Add an impossible create precondition after the real service staged its writes.
  const failingDb = {
    doc: (path) => db.doc(path),
    runTransaction: (cb) =>
      db.runTransaction(async (tx) => {
        const result = await cb(tx);
        tx.create(db.doc(`profiles/${a}`), {});
        return result;
      }),
  };
  const service = createChatService(failingDb, { enabled: true });
  await assert.rejects(
    service("send", {
      auth: auth(a),
      data: { conversationId, text: "Salom", clientRequestId: action() },
    }),
    (e) => e.code === 6,
  );
  assert.equal((await ref.collection("read_positions").get()).size, 1);
  assert.equal(
    (
      await db
        .collection(`profiles/${b}/notifications`)
        .where("kind", "==", "private_message")
        .get()
    ).size,
    1,
  );
  assert.equal((await userInbox(b, conversationId).get()).get("unreadCount"), 1);
  assert.deepEqual((await ref.get()).data(), before);
  for (const inbox of inboxes)
    assert.deepEqual((await inbox.get()).get("lastMessageAt"), before.lastMessageAt);
  assert.equal((await ref.collection("messages").get()).size, 1);
  assert.equal((await quota.get()).exists, false);
  assert.equal((await receipts.get()).size, count);
});

const initialize = (uid, conversationId) =>
  backend.initializeConversationReads.run({ auth: auth(uid), data: { conversationId } });
const read = (uid, conversationId, messageId, upToSequence, clientRequestId = action()) =>
  backend.markConversationRead.run({
    auth: auth(uid),
    data: { conversationId, messageId, upToSequence, clientRequestId },
  });

async function historicalDm(count) {
  const [a, b, x] = await users(3),
    members = [a, b].sort(),
    key = chatPairKey(a, b);
  const conversationId = "dm_" + key,
    requestId = "req_" + key;
  const ref = db.doc("private_conversations/" + conversationId);
  const at = new Date(),
    batch = db.batch();
  batch.create(ref, {
    participantIds: members,
    pairKey: key,
    consent: "accepted",
    originRequestId: requestId,
    lastSequence: count,
    createdAt: at,
    lastMessageAt: at,
  });
  batch.create(db.doc("chat_pairs/" + key), {
    participantIds: members,
    conversationId,
    generation: 1,
    pendingRequestId: null,
    blockedBy: [],
  });
  batch.create(db.doc("chat_requests/" + requestId), {
    senderId: a,
    recipientId: b,
    pairKey: key,
    generation: 1,
    status: "accepted",
    conversationId,
    introduction: "Salom",
    createdAt: at,
  });
  for (const uid of members)
    batch.create(db.doc(`profiles/${uid}/chat_inbox/${conversationId}`), {
      conversationId,
      peerUid: uid === a ? b : a,
      originRequestId: requestId,
      lastMessageAt: at,
    });
  for (let seq = 1; seq <= count; seq++)
    batch.create(ref.collection("messages").doc(seq === 1 ? "intro_" + requestId : "seed_" + seq), {
      senderId: seq % 2 ? a : b,
      sequence: seq,
      text: "Salom",
      createdAt: at,
      ...(seq === 1 ? { originRequestId: requestId, submittedAt: at } : {}),
    });
  await batch.commit();
  const send = () =>
    backend.sendPrivateMessage.run({
      auth: auth(a),
      data: { conversationId, text: "Salom", clientRequestId: action() },
    });
  return { a, b, x, ref, conversationId, requestId, send };
}
const userInbox = (uid, id) => db.doc(`profiles/${uid}/chat_inbox/${id}`);

test("3B introduction, recipient-only notifications, retries and read receipts stay independent", async () => {
  const { a, b, ref, send, conversationId, requestId } = await acceptedDm();
  const state = async (uid) => (await userInbox(uid, conversationId).get()).data();
  assert.equal((await state(a)).unreadCount, 0);
  assert.equal((await state(b)).unreadCount, 1);
  const id = action(),
    sent = await send(a, "Salom", id);
  await send(a, "Salom", id);
  const note = db.doc(`profiles/${b}/notifications/message_${sent.messageId}`);
  assert.deepEqual(Object.keys((await note.get()).data()).sort(), [
    "conversationId",
    "createdAt",
    "kind",
    "messageId",
    "readAt",
    "sequence",
  ]);
  assert.equal((await db.doc(`profiles/${a}/notifications/${note.id}`).get()).exists, false);
  await backend.acknowledgeChatNotification.run({
    auth: auth(b),
    data: { notificationId: note.id, clientRequestId: action() },
  });
  assert.equal((await state(b)).unreadCount, 2);
  const { outgoingMessageReceipt } = await import("../src/lib/private-message-history.ts");
  const status = async () =>
    outgoingMessageReceipt({ senderId: a, sequence: sent.sequence }, a, (await ref.get()).data());
  const partialParent = (await ref.get()).data();
  partialParent.readState.readSequence = [];
  assert.equal(outgoingMessageReceipt({ senderId: a, sequence: 2 }, a, partialParent), "sent");
  assert.equal(await status(), "sent");
  await read(b, conversationId, "intro_" + requestId, 1);
  assert.equal((await state(b)).unreadCount, 1);
  const rid = action();
  const ack = await read(b, conversationId, sent.messageId, 2, rid);
  assert.deepEqual(await read(b, conversationId, sent.messageId, 2, rid), ack);
  assert.equal(ack.unreadCount, 0);
  assert.equal(await status(), "read");
  await rejects(read(b, conversationId, "intro_" + requestId, 1, rid), "invalid-argument");
  assert.equal(
    (await db.doc(`profiles/${b}/notifications/message_intro_${requestId}`).get()).get("readAt"),
    null,
  );
  assert.equal((await state(a)).readOrdinal, 0);
});

test("3B historical batches resume after interruption and interlock with concurrent sends/reads", async () => {
  const { a, b, x, send, ref, conversationId, requestId } = await historicalDm(68);
  await rejects(initialize(x, conversationId), "failed-precondition");
  const before = (
    await ref
      .collection("messages")
      .doc("intro_" + requestId)
      .get()
  ).data();
  const [first, sent, seen] = await Promise.allSettled([
    initialize(a, conversationId),
    send(),
    read(b, conversationId, "intro_" + requestId, 1),
  ]);
  assert.deepEqual(first.value, { ready: false, through: 32 });
  for (const result of [sent, seen])
    assert.equal(result.reason.details.reason, "read-initialization-required");
  assert.equal((await userInbox(b, conversationId).get()).get("unreadCount"), undefined);
  const progress = await Promise.all([
    initialize(b, conversationId),
    initialize(a, conversationId),
  ]);
  assert.deepEqual(
    progress.map((v) => v.through).sort((a, b) => a - b),
    [64, 68],
  );
  assert.deepEqual(await initialize(a, conversationId), { ready: true, through: 68 });
  assert.equal((await ref.collection("read_positions").get()).size, 68);
  assert.deepEqual(
    (
      await ref
        .collection("messages")
        .doc("intro_" + requestId)
        .get()
    ).data(),
    before,
  );
  assert.equal((await userInbox(b, conversationId).get()).get("unreadCount"), 34);
  assert.equal((await db.collection(`profiles/${b}/notifications`).get()).size, 0);
  assert.equal((await send()).sequence, 69);
  assert.equal((await read(b, conversationId, "seed_67", 67)).unreadCount, 1);
});

test("3B two devices converge through 10 and 6 while later sends remain unread", async () => {
  const { a, b, ref, conversationId } = await historicalDm(11);
  await initialize(a, conversationId);
  // Even historical sequences are incoming for A.
  const devices = [client(a), client(a)].map((d) => doc(d, userInbox(a, conversationId).path));
  const [v10, v6] = await Promise.all([
    read(a, conversationId, "seed_10", 10),
    read(a, conversationId, "seed_6", 6),
  ]);
  assert.equal(v10.readSequence, 10);
  assert.ok([6, 10].includes(v6.readSequence));
  assert.equal((await read(a, conversationId, "seed_6", 6)).readSequence, 10);
  await Promise.all([
    read(a, conversationId, "seed_10", 10),
    backend.sendPrivateMessage.run({
      auth: auth(b),
      data: { conversationId, text: "Salom", clientRequestId: action() },
    }),
  ]);
  for (const d of devices) {
    const snapshot = await getDoc(d);
    assert.equal(snapshot.get("readSequence"), 10);
    assert.equal(snapshot.get("unreadCount"), 1);
  }
  assert.equal((await ref.get()).get("lastSequence"), 12);
});

test("3B read authorization, scoped boundaries and server-owned projections", async () => {
  const { a, b, x, conversationId, ref, requestId } = await acceptedDm();
  const other = await acceptedDm(),
    messageId = "intro_" + requestId;
  const payload = { conversationId, messageId, upToSequence: 1, clientRequestId: action() };
  await rejects(backend.markConversationRead.run({ data: payload }), "unauthenticated");
  await rejects(read(x, conversationId, messageId, 1), "failed-precondition");
  await rejects(read(a, conversationId, messageId, 1), "invalid-argument");
  await rejects(read(b, conversationId, "intro_" + other.requestId, 1), "invalid-argument");
  await rejects(read(b, conversationId, messageId, 2), "invalid-argument");
  await rejects(
    backend.markConversationRead.run({ auth: auth(b), data: { ...payload, readOrdinal: 3 } }),
    "invalid-argument",
  );
  const reader = client(b),
    stranger = client(x, { admin: true });
  await assertFails(getDoc(doc(stranger, ref.path)));
  const ownerInbox = userInbox(b, conversationId).path;
  await assertFails(getDoc(doc(client(a), ownerInbox)));
  for (const path of [
    ref.path,
    ownerInbox,
    ref.path + "/read_positions/1",
    `profiles/${b}/notifications/message_${messageId}`,
  ])
    await assertFails(updateDoc(doc(reader, path), { readOrdinal: 2 }));
  await assertFails(getDoc(doc(reader, ref.path + "/read_positions/1")));
});

test("3B concurrent block and account disable serialize against read, including replay", async () => {
  for (const mode of ["block", "disable"]) {
    const { a, b, conversationId, requestId } = await acceptedDm(),
      rid = action();
    const acknowledge = () => read(b, conversationId, "intro_" + requestId, 1, rid);
    const [r] = await Promise.allSettled([
      acknowledge(),
      mode === "block"
        ? block("blockChatUser", a, b)
        : db.doc("profiles/" + b).update({ is_active: false }),
    ]);
    if (r.status === "rejected") assert.equal(r.reason.code, "failed-precondition");
    assert.equal(
      (await userInbox(b, conversationId).get()).get("readOrdinal"),
      r.status === "fulfilled" ? 1 : 0,
    );
    await rejects(acknowledge(), "failed-precondition");
  }
});

test("3B missing, inconsistent and overflowing metadata cannot change cursor or tail", async () => {
  const { a, b, ref, conversationId, send, requestId } = await acceptedDm();
  const orig = (await ref.get()).get("readState");
  for (const state of [
    null,
    { ...orig, incoming: [Number.MAX_SAFE_INTEGER + 1, 0] },
    { ...orig, read: [3, -1] },
  ]) {
    await ref.update({ readState: state });
    await rejects(send(), "failed-precondition");
    await rejects(read(b, conversationId, "intro_" + requestId, 1), "failed-precondition");
    await rejects(initialize(a, conversationId), "failed-precondition");
  }
  assert.equal((await ref.collection("messages").get()).size, 1);
  await ref.update({ readState: orig });
  await userInbox(b, conversationId).update({ unreadCount: 99 });
  await rejects(send(), "failed-precondition");
});

test("3B advancing read racing a new incoming send leaves exactly the new message unread", async () => {
  const { a, b, ref, conversationId, send, requestId } = await acceptedDm();
  const key = action();
  const [ack, sent] = await Promise.all([
    read(b, conversationId, "intro_" + requestId, 1, key),
    send(a),
  ]);
  assert.equal(ack.readOrdinal, 1);
  const projection = await userInbox(b, conversationId).get();
  assert.equal(projection.get("unreadCount"), 1);
  assert.equal(projection.get("readSequence"), 1);
  await read(b, conversationId, sent.messageId, 2);
  assert.equal((await read(b, conversationId, "intro_" + requestId, 1, key)).readSequence, 2);
  assert.equal((await ref.collection("read_positions").get()).size, 2);
});
test("3B malformed history or checkpoint cannot publish partial unread counts", async () => {
  const { a, b, ref, conversationId } = await historicalDm(36);
  await initialize(a, conversationId);
  await ref.collection("messages").doc("seed_35").update({ sequence: 34 });
  await rejects(initialize(b, conversationId), "failed-precondition");
  assert.equal((await ref.get()).get("readState.through"), 32);
  assert.equal((await ref.collection("read_positions").get()).size, 32);
  assert.equal((await userInbox(b, conversationId).get()).get("unreadCount"), undefined);
  await ref.update({ "readState.incoming": [15, 17] });
  await rejects(initialize(a, conversationId), "failed-precondition");
});
for (const [group, ownerField, active, pending] of [
  ["swap_sessions", "requester_id", "accepted", "pending"],
  ["calendar_slots", "owner_id", "confirmed", "requested"],
]) {
  test("3D " + group + " protects live writes and preserves participant history", async () => {
    const [a, b, c] = await users(3);
    const parent = db.collection(group).doc(uid());
    await parent.set({ [ownerField]: a, partner_id: b, status: pending });
    const history = parent.path + "/messages/history";
    const aDb = client(a),
      bDb = client(b);
    const put = (store, senderId) =>
      setDoc(doc(store, parent.path + "/messages/" + action()), { senderId, text: "Salom" });
    await assertFails(put(aDb, a));
    await parent.update({ status: active });
    await assertSucceeds(setDoc(doc(aDb, history), { senderId: a, text: "Salom" }));
    await assertSucceeds(updateDoc(doc(bDb, history), { logistics: { status: "accepted" } }));
    await assertFails(put(client(c, { admin: true }), c));
    await assertFails(getDoc(doc(client(c), history)));
    for (const [owner, peer] of [
      [a, b],
      [b, a],
    ]) {
      await block("blockChatUser", owner, peer);
      await assertFails(put(aDb, a));
      await assertFails(put(bDb, b));
      await assertFails(updateDoc(doc(bDb, history), { logistics: { status: "declined" } }));
      await assertSucceeds(getDoc(doc(bDb, history)));
      await block("unblockChatUser", owner, peer);
      await assertSucceeds(put(bDb, b));
    }
    await db.doc("profiles/" + a).update({ is_active: false });
    await assertFails(put(bDb, b));
    await assertSucceeds(getDoc(doc(aDb, history)));
    await db.doc("profiles/" + a).update({ is_active: true });
    await parent.update({ status: "completed" });
    await assertFails(put(bDb, b));
    await assertSucceeds(getDoc(doc(aDb, history)));
  });
}

test("3D historical initialization boundaries converge without changing messages", async () => {
  for (const count of [0, 1, 32, 33, 64, 65]) {
    const { a, b, ref, conversationId } = await historicalDm(count);
    if (!count) {
      await rejects(initialize(a, conversationId), "failed-precondition");
      continue;
    }
    for (let i = 0; i < Math.ceil(count / 32); i++) {
      const through = Math.min(count, (i + 1) * 32);
      assert.deepEqual(await initialize(i % 2 ? a : b, conversationId), {
        ready: through === count,
        through,
      });
    }
    assert.deepEqual(await initialize(a, conversationId), { ready: true, through: count });
    assert.equal((await ref.collection("read_positions").get()).size, count);
    assert.equal((await ref.collection("messages").get()).size, count);
  }
});

test("3D shared sender across two DMs preserves sequence, unread and notification identity", async () => {
  const { a, b, x, conversationId } = await acceptedDm();
  const request = await create(a, x);
  const second = await call("acceptChatRequest", x, request.requestId);
  const times = [],
    tasks = [];
  for (const [id, peer] of [
    [conversationId, b],
    [second.conversationId, x],
  ]) {
    const key = action();
    for (const [actor, op] of [
      [a, key],
      [a, key],
      [peer, action()],
    ]) {
      const start = performance.now();
      tasks.push(
        backend.sendPrivateMessage
          .run({
            auth: auth(actor),
            data: { conversationId: id, text: "Salom", clientRequestId: op },
          })
          .then(() => times.push(Math.round(performance.now() - start))),
      );
    }
  }
  await Promise.all(tasks);
  times.sort((a, b) => a - b);
  console.log("3D contention ms samples:", times.join(","));
  for (const [id, peer] of [
    [conversationId, b],
    [second.conversationId, x],
  ]) {
    const ref = db.doc("private_conversations/" + id);
    const rows = await ref.collection("messages").orderBy("sequence").get();
    assert.deepEqual(
      rows.docs.map((row) => row.get("sequence")),
      [1, 2, 3],
    );
    assert.equal((await ref.collection("read_positions").get()).size, 3);
    assert.equal((await userInbox(a, id).get()).get("unreadCount"), 1);
    assert.equal((await userInbox(peer, id).get()).get("unreadCount"), 2);
    for (const row of rows.docs.slice(1)) {
      const recipient = row.get("senderId") === a ? peer : a;
      assert.equal(
        (await db.doc(`profiles/${recipient}/notifications/message_${row.id}`).get()).get(
          "sequence",
        ),
        row.get("sequence"),
      );
    }
  }
});

test("3D malformed sender or sequence gap cannot publish a checkpoint", async () => {
  for (const field of ["senderId", "sequence"]) {
    const { a, x, ref, conversationId } = await historicalDm(3);
    await ref
      .collection("messages")
      .doc("seed_3")
      .update({ [field]: field === "senderId" ? x : 4 });
    await rejects(initialize(a, conversationId), "failed-precondition");
    assert.equal((await ref.get()).get("readState"), undefined);
    assert.equal((await ref.collection("read_positions").get()).size, 0);
  }
});

const { roomExchange } = await import("../functions/lib/room-exchange.js");
const sdpFixture = [
  "v=0",
  "o=- 1 1 IN IP4 127.0.0.1",
  "s=-",
  "t=0 0",
  "m=audio 9 UDP/TLS/RTP/SAVPF 111",
  "a=ice-ufrag:test",
  "a=ice-pwd:abcdefghijklmnopqrstuv",
  "a=fingerprint:sha-256 " + Array(32).fill("AA").join(":"),
  "a=candidate:1 1 udp 1 127.0.0.1 9 typ host",
  "a=candidate:2 1 udp 2 127.0.0.1 10 typ host",
].join("\r\n");

for (const [group, ownerKey, active] of [
  ["swap_sessions", "requester_id", "accepted"],
  ["calendar_slots", "owner_id", "confirmed"],
]) {
  test(
    "3E " + group + " authorizes each exchange and binds packet replay to room version",
    async () => {
      const [a, b, c] = await users(3);
      const parent = db.collection(group).doc(uid()),
        sessionId = parent.id;
      const fields = { group, sessionId };
      const times = {
        starts_at: new Date(Date.now() - 60000).toISOString(),
        ends_at: new Date(Date.now() + 3600000).toISOString(),
      };
      let now = Date.now();
      const op = (actor, operation, more = {}) =>
        roomExchange(db, actor, { ...fields, operation, ...more }, () => now);
      await parent.set({ [ownerKey]: a, partner_id: b, status: active, ...times });
      const grants = await Promise.all([op(a, "join"), op(b, "join")]);
      assert.deepEqual(grants[0], grants[1]);
      const ticket = { generation: grants[0].generation };
      await rejects(op(c, "join"), "permission-denied");
      await rejects(op(c, "read", ticket), "permission-denied");
      await rejects(op(c, "publish", { ...ticket, sdp: sdpFixture }), "permission-denied");
      await rejects(
        op(a, "publish", { ...ticket, senderId: b, sdp: sdpFixture }),
        "invalid-argument",
      );
      await rejects(op(a, "publish", { ...ticket, sdp: "x".repeat(32769) }), "invalid-argument");
      await rejects(
        op(a, "publish", {
          ...ticket,
          sdp: sdpFixture.replace("candidate:1 1 udp", "candidate:???"),
        }),
        "invalid-argument",
      );
      await rejects(op(b, "publish", { ...ticket, sdp: sdpFixture }), "permission-denied");
      const packet = { ...ticket, sdp: sdpFixture };
      const started = performance.now();
      await Promise.all([op(a, "publish", packet), op(a, "publish", packet)]);
      console.log("3E duplicate offer round ms", group, Math.round(performance.now() - started));
      assert.deepEqual(await op(b, "read", ticket), { type: "offer", sdp: sdpFixture });
      await op(b, "publish", packet);
      assert.deepEqual(await op(a, "read", ticket), { type: "answer", sdp: sdpFixture });
      await rejects(
        op(a, "publish", { ...ticket, sdp: sdpFixture.replace("s=-", "s=test") }),
        "permission-denied",
      );
      const other = db.collection(group).doc(uid());
      await other.set({ [ownerKey]: a, partner_id: b, status: active, ...times });
      await rejects(
        roomExchange(db, a, { group, sessionId: other.id, operation: "read", ...ticket }),
        "permission-denied",
      );
      now += 60000;
      await rejects(op(b, "read", ticket), "permission-denied");
      const rotated = { generation: (await op(b, "join")).generation };
      assert.notEqual(rotated.generation, ticket.generation);
      assert.equal((await op(b, "read", rotated)).sdp, null);
      await parent.update({ updated_at: "rescheduled" });
      await rejects(op(a, "read", rotated), "permission-denied");
      const race = { generation: (await op(a, "join")).generation };
      const [during, restriction] = await Promise.allSettled([
        op(a, "publish", { ...race, sdp: sdpFixture }),
        block("blockChatUser", b, a),
      ]);
      assert.equal(restriction.status, "fulfilled");
      if (during.status === "rejected") assert.equal(during.reason.code, "permission-denied");
      await rejects(op(a, "read", race), "permission-denied");
      await rejects(op(b, "join"), "permission-denied");
      await block("unblockChatUser", b, a);
      await rejects(op(a, "read", race), "permission-denied");
      const last = { generation: (await op(a, "join")).generation };
      const [closing, closed] = await Promise.allSettled([
        op(a, "publish", { ...last, sdp: sdpFixture }),
        parent.update({ status: "completed" }),
      ]);
      assert.equal(closed.status, "fulfilled");
      if (closing.status === "rejected") assert.equal(closing.reason.code, "permission-denied");
      for (const status of ["completed", "pending", "cancelled", "unknown"]) {
        await parent.update({ status });
        await rejects(op(b, "read", last), "permission-denied");
        await rejects(op(a, "join"), "permission-denied");
      }
    },
  );
}

test("3E canonical blocks protect legacy writes with missing or inconsistent projections", async () => {
  const [a, b] = await users();
  const session = db.collection("swap_sessions").doc(uid());
  await session.set({ requester_id: a, partner_id: b, status: "accepted" });
  const pair = db.doc("chat_pairs/" + chatPairKey(a, b));
  const store = client(a);
  const put = () =>
    setDoc(doc(store, session.path + "/messages/" + action()), { text: "Salom", senderId: a });
  const join = () =>
    roomExchange(db, a, { group: "swap_sessions", sessionId: session.id, operation: "join" });
  await pair.set({ participantIds: [a, b].sort(), blockedBy: [b] });
  await assertFails(put());
  await rejects(join(), "permission-denied");
  await db.doc(`profiles/${b}/chat_blocks/${a}`).set({ peerUid: a, blocked: false });
  await assertFails(put());
  await pair.update({ blockedBy: [] });
  await assertSucceeds(put());
  await Promise.all([block("blockChatUser", a, b), block("blockChatUser", b, a)]);
  await block("unblockChatUser", a, b);
  await assertFails(put());
  await block("unblockChatUser", b, a);
  await assertSucceeds(put());
  await db.doc("profiles/" + b).update({ is_active: false });
  await rejects(join(), "permission-denied");
  const missing = uid();
  await session.update({ partner_id: missing });
  await assertFails(put());
  await rejects(join(), "permission-denied");
  await db.doc("profiles/" + missing).set({ id: missing });
  await assertSucceeds(put());
  await rejects(join(), "permission-denied");
  const outsider = client(uid(), { admin: true });
  await assertFails(getDocs(collection(outsider, "room_exchanges")));
  await assertFails(setDoc(doc(store, "room_exchanges/" + uid()), { generation: "client" }));
});

test("3E calendar window and rapid rejoins honor current authority", async () => {
  const [a, b] = await users(),
    parent = db.collection("calendar_slots").doc(uid());
  const now = Date.now(),
    iso = (t) => new Date(t).toISOString();
  const input = { group: "calendar_slots", sessionId: parent.id, operation: "join" };
  const join = (actor) => roomExchange(db, actor, input, () => now);
  await parent.set({ owner_id: a, partner_id: b, status: "confirmed" });
  await rejects(join(a), "permission-denied");
  for (const [start, end] of [
    [now + 1, now + 1500],
    [now - 1500, now],
  ]) {
    await parent.update({ starts_at: iso(start), ends_at: iso(end) });
    await rejects(join(a), "permission-denied");
  }
  await parent.update({ starts_at: iso(now - 1), ends_at: iso(now + 1400) });
  const grants = await Promise.all([join(a), join(b), join(a), join(b)]);
  assert.equal(new Set(grants.map((r) => r.generation)).size, 1);
  assert.equal(grants[0].expires, now + 1400);
  const [refresh, blocked] = await Promise.allSettled([join(b), block("blockChatUser", a, b)]);
  assert.equal(blocked.status, "fulfilled");
  if (refresh.status === "rejected") assert.equal(refresh.reason.code, "permission-denied");
  await rejects(join(b), "permission-denied");
});

test("3F room protocol, competing devices and transaction-time token expiry", async () => {
  const [a, b] = await users();
  const session = db.collection("calendar_slots").doc(uid());
  const now = Date.now();
  await session.set({
    owner_id: a,
    partner_id: b,
    status: "in_progress",
    starts_at: new Date(now - 1000).toISOString(),
    ends_at: new Date(now + 120000).toISOString(),
  });
  const base = { group: "calendar_slots", sessionId: session.id };
  const op = (actor, operation, extra = {}, expiry = now + 60000) =>
    roomExchange(db, actor, { ...base, operation, ...extra }, () => now, expiry);
  await rejects(op(a, "join", { protocolVersion: 0 }), "failed-precondition");
  const start = performance.now();
  const [oldShape, v1] = await Promise.all([op(a, "join"), op(b, "join", { protocolVersion: 1 })]);
  const joinMs = Math.round(performance.now() - start);
  assert.deepEqual(oldShape, v1);
  const ticket = { generation: v1.generation };
  await rejects(op(a, "publish", { ...ticket, sdp: sdpFixture }, now), "unauthenticated");
  const pollStart = performance.now();
  for (let i = 0; i < 3; i++) assert.equal((await op(b, "read", ticket)).sdp, null);
  const pollMs = Math.round(performance.now() - pollStart);
  const packets = [sdpFixture, sdpFixture.replace("s=-", "s=second")];
  const results = await Promise.allSettled(
    packets.map((sdp) => op(a, "publish", { ...ticket, sdp })),
  );
  const winner = results.findIndex((r) => r.status === "fulfilled");
  assert.ok(winner >= 0);
  assert.equal(results[1 - winner].reason.code, "permission-denied");
  assert.equal((await op(b, "read", ticket)).sdp, packets[winner]);
  await session.update({ status: "completed" });
  await rejects(op(b, "publish", { ...ticket, sdp: sdpFixture }), "permission-denied");
  await session.update({ status: "disputed" });
  await rejects(op(a, "join"), "permission-denied");
  console.log("3F local concurrent join and three sequential polls (ms)", joinMs, pollMs);
});

test("MVP-1 calendar attendance rejects every caller without financial or slot writes", async () => {
  const [owner, partner, outsider] = await users(3);
  const id = uid();
  const slot = db.doc(`calendar_slots/${id}`);
  const ownerProfile = db.doc(`profiles/${owner}`);
  const partnerProfile = db.doc(`profiles/${partner}`);
  const marker = db.doc(`point_transactions/calendar_${id}`);
  await slot.set({
    owner_id: owner,
    partner_id: partner,
    status: "confirmed",
    kind: "teach",
    peerpoint_cost: 1,
    owner_done: false,
    partner_done: false,
  });
  const snapshot = async () =>
    (await db.getAll(slot, ownerProfile, partnerProfile, marker)).map((row) => row.data());
  const invoke = (auth) =>
    backend.confirmCalendarSessionAttendance.run({ auth, data: { sessionId: id } });
  const disabled = (error) =>
    error.code === "failed-precondition" &&
    error.details?.reason === "MVP1_FINANCIAL_SESSION_DISABLED";

  const initial = await snapshot();
  await assert.rejects(() => invoke(undefined), { code: "unauthenticated" });
  for (const who of [owner, partner, outsider])
    await assert.rejects(() => invoke({ uid: who, token: {} }), disabled);
  await assert.rejects(() => invoke({ uid: outsider, token: { admin: true } }), disabled);
  assert.deepEqual(await snapshot(), initial);
  assert.equal(initial[3], undefined);

  for (const status of ["open", "cancelled", "disputed", "no_show", "unknown", "completed", null]) {
    await slot.update({ status });
    const before = await snapshot();
    await assert.rejects(() => invoke({ uid: owner, token: {} }), disabled);
    assert.deepEqual(await snapshot(), before);
  }
  await assertFails(updateDoc(doc(client(owner), "profiles", owner), { peercoins: 500 }));
  await assertFails(updateDoc(doc(client(owner), "calendar_slots", id), { owner_done: true }));
});
