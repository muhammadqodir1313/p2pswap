import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";

// Account deletion (docs/account-deletion/PLAN.md) against the Firestore emulator, with a fake
// Auth. Synthetic data only. Never run against a real project.
if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080") {
  throw new Error("These tests require the loopback Firestore emulator at 127.0.0.1:8080.");
}
process.env.GCLOUD_PROJECT = "demo-peerswap";
process.env.FIRESTORE_DATABASE_ID = "(default)";
const backend = await import("../functions/lib/index.js");
const { createAccountDeletionService, deletionPolicy } =
  await import("../functions/lib/account/deletion.js");
const { chatPairKey, hash } = await import("../functions/lib/chat-keys.js");
const db = backend.getDb();

function fakeAuth() {
  const users = {};
  const calls = { disabled: [], deleted: [] };
  return {
    users,
    calls,
    add: (uid, claims) => (users[uid] = { customClaims: claims }),
    async getUser(uid) {
      if (!users[uid]) throw new Error("auth/user-not-found");
      return { uid, ...users[uid] };
    },
    async getUserByEmail() {
      throw new Error("auth/user-not-found");
    },
    async setCustomUserClaims(uid, claims) {
      users[uid].customClaims = claims ?? undefined;
    },
    async revokeRefreshTokens() {},
    async updateUser(uid, update) {
      if (update.disabled) calls.disabled.push(uid);
    },
    async deleteUser(uid) {
      if (!users[uid]) throw new Error("auth/user-not-found");
      delete users[uid];
      calls.deleted.push(uid);
    },
  };
}

const day = 24 * 60 * 60_000;
let now = Date.UTC(2026, 11, 8, 6);
const fresh = () => Math.floor(now / 1000);
const auth = fakeAuth();
const service = createAccountDeletionService(db, auth, { clock: () => now });
const phrase = { confirm: deletionPolicy.confirmPhrase };

async function seedChat(a, b) {
  const key = chatPairKey(a, b);
  const conversationId = `dm_${key}`;
  const ids = [a, b].sort();
  const conversation = db.doc(`private_conversations/${conversationId}`);
  await db.doc(`chat_pairs/${key}`).set({
    participantIds: ids,
    conversationId,
    pendingRequestId: null,
    blockedBy: [],
  });
  await conversation.set({ participantIds: ids, consent: "accepted", lastSequence: 2 });
  await conversation
    .collection("messages")
    .doc("m1")
    .set({ senderId: a, text: "Salom", sequence: 1 });
  await conversation
    .collection("messages")
    .doc("m2")
    .set({ senderId: b, text: "Va alaykum", sequence: 2 });
  await conversation.collection("read_positions").doc("2").set({ uid: a, sequence: 2 });
  await db.doc(`profiles/${b}/chat_inbox/${conversationId}`).set({
    conversationId,
    peerUid: a,
    lastMessagePreview: "Salom",
  });
  return { key, conversation };
}

async function profile(uid, extra = {}) {
  auth.add(uid, { learningPilot: true, admin: true });
  await db.doc(`profiles/${uid}`).set({ id: uid, first_name: "Sinov", is_active: true, ...extra });
}

describe("account deletion (docs/account-deletion/PLAN.md)", () => {
  it("requires the phrase, a fresh sign-in and no open case; cancel restores the profile", async () => {
    const a = `del-${randomUUID().slice(0, 8)}`;
    await profile(a);
    await assert.rejects(service.request(a, { confirm: "ha" }, fresh()), {
      details: { reason: "confirm" },
    });
    await assert.rejects(service.request(a, phrase, fresh() - 600), {
      details: { reason: "fresh_auth" },
    });
    const report = db.doc(`reports/case-${a}`);
    await report.set({ reported_user_id: a, reporter_id: "someone", status: "pending" });
    await assert.rejects(service.request(a, phrase, fresh()), { details: { reason: "open_case" } });
    await report.update({ status: "resolved" });

    const pending = await service.request(a, phrase, fresh());
    assert.equal(pending.state, "pending");
    assert.equal(pending.runAfter, now + 14 * day);
    assert.equal((await db.doc(`profiles/${a}`).get()).get("is_active"), false);
    assert.equal((await service.request(a, phrase, fresh())).state, "pending", "idempotent");
    assert.deepEqual(await service.run(a), { state: "waiting" });

    assert.deepEqual(await service.cancel(a), { state: "none" });
    assert.equal((await db.doc(`profiles/${a}`).get()).get("is_active"), true);
    assert.deepEqual(await service.mine(a), { state: "none" });
  });

  it("refuses an owner of an active group", async () => {
    const owner = `own-${randomUUID().slice(0, 8)}`;
    await profile(owner);
    await db.doc(`classrooms/g-${owner}`).set({ ownerUid: owner, state: "active" });
    await db.doc(`profiles/${owner}/classroom_index/g-${owner}`).set({ role: "owner" });
    await assert.rejects(service.request(owner, phrase, fresh()), {
      details: { reason: "owner_groups" },
    });
  });

  it("erases, anonymizes and keeps exactly what the plan says, then deletes the Auth user", async () => {
    const a = `del-${randomUUID().slice(0, 8)}`;
    const b = `peer-${randomUUID().slice(0, 8)}`;
    await profile(a);
    await profile(b);
    const { key, conversation } = await seedChat(a, b);
    await db
      .doc(`chat_requests/req-${a}`)
      .set({ senderId: a, recipientId: "c", status: "pending", introduction: "Salom" });
    await db.doc(`profiles/${a}/learning_enrollments/x`).set({ any: true });
    await db.doc(`swap_sessions/s-${a}`).set({ requester_id: a, partner_id: b });
    await db.doc(`swap_sessions/s-${a}/messages/1`).set({ sender: a, text: "Uchrashamiz" });
    await db.doc(`room_exchanges/${hash(["swap_sessions", `s-${a}`])}`).set({ offer: "x" });
    await db.doc(`calendar_mvp_availability/own-${a}`).set({ owner_id: a, partner_id: null });
    await db.doc(`calendar_mvp_availability/shared-${a}`).set({ owner_id: b, partner_id: a });
    await db.doc(`feedback/f-${a}`).set({ user_id: a, text: "Yaxshi" });
    await db.doc(`point_transactions/t-${a}`).set({ learner_id: a, teacher_id: b, amount: 1 });
    await db.doc(`reports/r-${a}`).set({ reporter_id: a, reported_user_id: b, status: "resolved" });
    for (const path of [
      `learning_lifecycle/${a}`,
      `learning_access/${a}`,
      `admins/${a}`,
      `classroom_teachers/${a}`,
    ])
      await db.doc(path).set({ seeded: true });

    await service.request(a, phrase, fresh());
    now += 15 * day;
    assert.deepEqual(await service.sweep(), { [a]: "done" });

    assert.deepEqual(auth.calls.disabled.at(-1), a);
    assert.deepEqual(auth.calls.deleted.at(-1), a);
    assert.equal((await db.doc(`profiles/${a}`).get()).exists, false);
    assert.equal((await db.doc(`profiles/${a}/learning_enrollments/x`).get()).exists, false);
    assert.equal((await db.doc(`account_deletions/${a}`).get()).exists, false);
    const digest = createHash("sha256").update(a).digest("hex");
    assert.equal((await db.doc(`account_deletions_done/${digest}`).get()).exists, true);

    // Chat: the peer keeps the history, without the deleted user's text or ID.
    const [mine, theirs] = await Promise.all([
      conversation.collection("messages").doc("m1").get(),
      conversation.collection("messages").doc("m2").get(),
    ]);
    const ghost = mine.get("senderId");
    assert.match(ghost, /^deleted_[a-f0-9]{24}$/);
    assert.equal(mine.get("text"), "");
    assert.equal(theirs.get("text"), "Va alaykum");
    assert.deepEqual((await conversation.get()).get("participantIds").sort(), [b, ghost].sort());
    assert.equal(
      (await conversation.collection("read_positions").doc("2").get()).get("uid"),
      ghost,
    );
    const inbox = await db.doc(`profiles/${b}/chat_inbox/${conversation.id}`).get();
    assert.equal(inbox.get("peerUid"), ghost);
    assert.equal(inbox.get("lastMessagePreview"), "");
    const pair = await db.doc(`chat_pairs/${key}`).get();
    assert.deepEqual(pair.get("blockedBy"), [ghost]);
    const request = await db.doc(`chat_requests/req-${a}`).get();
    assert.equal(request.get("status"), "closed");
    assert.equal(request.get("senderId"), ghost);
    assert.equal(request.get("introduction"), "");

    // Sessions and calendar.
    const session = await db.doc(`swap_sessions/s-${a}`).get();
    assert.equal(session.get("requester_id"), ghost);
    assert.equal((await db.doc(`swap_sessions/s-${a}/messages/1`).get()).get("text"), "");
    assert.equal(
      (await db.doc(`room_exchanges/${hash(["swap_sessions", `s-${a}`])}`).get()).exists,
      false,
    );
    assert.equal((await db.doc(`calendar_mvp_availability/own-${a}`).get()).exists, false);
    assert.equal(
      (await db.doc(`calendar_mvp_availability/shared-${a}`).get()).get("partner_id"),
      ghost,
    );

    // Records: deleted, or kept with the pseudonym (decisions 3 and 4).
    assert.equal((await db.doc(`feedback/f-${a}`).get()).exists, false);
    const tx = await db.doc(`point_transactions/t-${a}`).get();
    assert.deepEqual([tx.get("learner_id"), tx.get("teacher_id"), tx.get("amount")], [ghost, b, 1]);
    assert.equal((await db.doc(`reports/r-${a}`).get()).get("reporter_id"), ghost);
    for (const path of [
      `learning_lifecycle/${a}`,
      `learning_access/${a}`,
      `admins/${a}`,
      `classroom_teachers/${a}`,
    ])
      assert.equal((await db.doc(path).get()).exists, false, path);

    // When the other side is deleted too, the conversation and the pair go entirely.
    await service.request(b, phrase, fresh());
    now += 15 * day;
    assert.deepEqual(await service.run(b), { state: "done" });
    assert.equal((await conversation.get()).exists, false);
    assert.equal((await conversation.collection("messages").doc("m2").get()).exists, false);
    assert.equal((await db.doc(`chat_pairs/${key}`).get()).exists, false);
  });

  it("resumes an interrupted run from the last finished step", async () => {
    const a = `del-${randomUUID().slice(0, 8)}`;
    await profile(a);
    await service.request(a, phrase, fresh());
    await db
      .doc(`account_deletions/${a}`)
      .update({ state: "running", step: "roles", ghost: "deleted_" + "a".repeat(24) });
    now += 15 * day;
    assert.deepEqual(await service.sweep(), { [a]: "done" });
    assert.equal((await db.doc(`profiles/${a}`).get()).exists, false);
    assert.equal(auth.calls.deleted.at(-1), a);
  });
});
