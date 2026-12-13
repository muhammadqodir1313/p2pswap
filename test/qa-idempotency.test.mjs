import { test, after } from "node:test";
import assert from "node:assert/strict";
if (
  process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080" ||
  process.env.GCLOUD_PROJECT !== "demo-peerswap"
)
  throw new Error("Loopback demo emulator only.");
const backend = await import("../functions/lib/index.js");
const db = backend.getDb();
const suffix = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
const caller = `qa_owner_${suffix}`,
  partner = `qa_partner_${suffix}`;
const fixture = (id) => ({
  id,
  first_name: "Sinov",
  teach: [],
  learn: [],
  plan: "free",
  peercoins: 10,
  weekly_lessons_used: 0,
});
const create = (uid, data) => backend.createSwapRequest.run({ auth: { uid, token: {} }, data });
after(async () => db.terminate());

const disabled = (error) =>
  error.code === "failed-precondition" &&
  error.details?.reason === "MVP1_FINANCIAL_SESSION_DISABLED";

test("disabled swap requests leave profiles and sessions untouched under concurrent retries", async () => {
  const ownerRef = db.doc(`profiles/${caller}`);
  const peerRef = db.doc(`profiles/${partner}`);
  await Promise.all([ownerRef.set(fixture(caller)), peerRef.set(fixture(partner))]);
  const requestId = `qa_request_${suffix}`;
  await Promise.all(
    Array.from({ length: 4 }, () =>
      assert.rejects(() => create(caller, { partnerId: partner, requestId }), disabled),
    ),
  );
  await assert.rejects(() => create(partner, { partnerId: caller, requestId }), disabled);
  await assert.rejects(() => create(caller, { partnerId: caller, requestId }), disabled);
  assert.deepEqual((await ownerRef.get()).data(), fixture(caller));
  assert.deepEqual((await peerRef.get()).data(), fixture(partner));
  assert.ok(
    (await db.collection("swap_sessions").where("requester_id", "in", [caller, partner]).get())
      .empty,
  );
});

test("disabled swap requests still reject missing authentication and malformed request IDs", async () => {
  for (const requestId of [true, 7, {}, "../path", "short", "x".repeat(81)])
    await assert.rejects(() => create(caller, { partnerId: partner, requestId }), disabled);
  await assert.rejects(
    () =>
      backend.createSwapRequest.run({
        data: { partnerId: partner, requestId: `qa_request_${suffix}` },
      }),
    { code: "unauthenticated" },
  );
});
