import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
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
  query,
  orderBy,
  getDocs,
  getFirestore,
  connectFirestoreEmulator,
  terminate,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { initializeApp, deleteApp } from "firebase/app";

// Hard guard before importing any Admin SDK code. Never run against a real project.
if (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080") {
  throw new Error("These tests require the loopback Firestore emulator at 127.0.0.1:8080.");
}
process.env.GCLOUD_PROJECT = "demo-peerswap";
process.env.FIRESTORE_DATABASE_ID = "(default)";
const backend = await import("../functions/lib/index.js");
const adminDb = backend.getDb();
let env;
const slot = {
  owner_id: "alice",
  partner_id: null,
  status: "open",
  kind: "teach",
  peerpoint_cost: 1,
  owner_done: false,
  partner_done: false,
  skill: "React",
  description: "Test lesson",
  is_online: true,
  starts_at: "2026-11-03T10:00:00Z",
  ends_at: "2026-11-03T10:30:00Z",
};
const auth = (uid, token = {}) => ({ uid, token });
const dbFor = (uid, claims) => env.authenticatedContext(uid, claims).firestore();
const slotFor = (uid, claims) => doc(dbFor(uid, claims), "calendar_slots", "slot_1");
const confirm = (uid) =>
  backend.confirmCalendarSessionAttendance.run({
    auth: auth(uid),
    data: { sessionId: "slot_1" },
  });
const ledger = () => adminDb.collection("point_transactions").get();
const disabled = (error) =>
  error.code === "failed-precondition" &&
  error.details?.reason === "MVP1_FINANCIAL_SESSION_DISABLED";

before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-peerswap",
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8"),
    },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  // Trusted fixture writes only to the guarded demo emulator, never a live database.
  await adminDb
    .collection("profiles")
    .doc("alice")
    .set({ id: "alice", peercoins: 5, plan: "free", weekly_lessons_used: 0 });
  await adminDb
    .collection("profiles")
    .doc("bob")
    .set({ id: "bob", peercoins: 10, plan: "free", weekly_lessons_used: 0 });
  await adminDb.collection("calendar_slots").doc("slot_1").set(slot);
});
after(async () => {
  await env?.cleanup();
  await adminDb.terminate();
});

describe("calendar rules evaluated by the Firestore emulator", () => {
  it("allows an owner to create and reschedule new availability while denying booking", async () => {
    const id = "availability_1";
    const owner = doc(dbFor("alice"), "calendar_mvp_availability", id);
    const peer = doc(dbFor("bob"), "calendar_mvp_availability", id);
    const future = Date.now() + 86_400_000;
    await assertSucceeds(
      setDoc(owner, {
        ...slot,
        id,
        created_at: serverTimestamp(),
        starts_at: Timestamp.fromMillis(future),
        ends_at: Timestamp.fromMillis(future + 1_800_000),
      }),
    );
    await assertSucceeds(
      updateDoc(owner, {
        starts_at: Timestamp.fromMillis(future + 3_600_000),
        ends_at: Timestamp.fromMillis(future + 5_400_000),
      }),
    );
    for (const ref of [owner, peer])
      await assertFails(updateDoc(ref, { partner_id: "bob", status: "requested" }));
    await assertFails(setDoc(doc(dbFor("alice"), "calendar_slots", "new_legacy"), slot));
    await assertFails(updateDoc(slotFor("bob"), { partner_id: "bob", status: "requested" }));
  });
  it("rejects preconfirmed slots and forged prices at creation", async () => {
    for (const patch of [
      { owner_done: true },
      { partner_done: true },
      { status: "completed" },
      { peerpoint_cost: 0 },
      { peerpoint_cost: 10 },
      { partner_id: "bob" },
    ]) {
      await assertFails(
        setDoc(doc(dbFor("alice"), "calendar_slots", "bad_slot"), { ...slot, ...patch }),
      );
    }
  });
  it("rejects direct completion and attendance writes by either participant or an admin", async () => {
    await adminDb
      .collection("calendar_slots")
      .doc("slot_1")
      .update({ partner_id: "bob", status: "requested" });
    for (const [uid, claims] of [
      ["alice", {}],
      ["bob", {}],
      ["admin", { admin: true }],
    ]) {
      for (const patch of [{ status: "completed" }, { owner_done: true }, { partner_done: true }]) {
        await assertFails(updateDoc(slotFor(uid, claims), patch));
      }
    }
  });
  it("rejects booked role/cost changes, deletion and outsider cancellation", async () => {
    await adminDb
      .collection("calendar_slots")
      .doc("slot_1")
      .update({ partner_id: "bob", status: "requested" });
    for (const patch of [
      { partner_id: "eve" },
      { kind: "learn" },
      { peerpoint_cost: 0 },
      { owner_id: "eve" },
    ]) {
      await assertFails(updateDoc(slotFor("alice"), patch));
    }
    await assertFails(deleteDoc(slotFor("alice")));
    await assertFails(updateDoc(slotFor("eve"), { status: "cancelled" }));
  });
  it("keeps historical cancelled slots read-only and cannot transfer points", async () => {
    await adminDb.collection("calendar_slots").doc("slot_1").update({
      partner_id: "bob",
      status: "cancelled",
    });
    await assertFails(updateDoc(slotFor("alice"), { status: "requested" }));
    await assertFails(updateDoc(slotFor("bob"), { status: "confirmed" }));
    await assert.rejects(() => confirm("alice"), disabled);
    assert.equal((await ledger()).size, 0);
  });
  it("denies self-joining and joining legacy personal slots", async () => {
    await assertFails(updateDoc(slotFor("alice"), { partner_id: "alice", status: "requested" }));
    await adminDb
      .collection("calendar_slots")
      .doc("slot_1")
      .update({ kind: "personal", peerpoint_cost: 0 });
    await assertFails(updateDoc(slotFor("bob"), { partner_id: "bob", status: "requested" }));
  });
  it("keeps client profile balance and ledger writes forbidden", async () => {
    const db = dbFor("bob");
    await assertFails(updateDoc(doc(db, "profiles", "bob"), { peercoins: 100 }));
    await assertFails(setDoc(doc(db, "point_transactions", "fake"), { session_id: "slot_1" }));
  });
});

describe("disabled financial callables on the demo emulator", () => {
  it("rejects attendance and admin settlement without changing records", async () => {
    const sessionRef = adminDb.doc("swap_sessions/lesson");
    const slotRef = adminDb.doc("calendar_slots/slot_1");
    const ownerRef = adminDb.doc("profiles/alice");
    const peerRef = adminDb.doc("profiles/bob");
    await slotRef.update({ partner_id: "bob", status: "confirmed" });
    await sessionRef.set({ requester_id: "alice", partner_id: "bob", status: "disputed" });
    const snapshot = async () =>
      (await adminDb.getAll(sessionRef, slotRef, ownerRef, peerRef)).map((ref) => ref.data());
    const before = await snapshot();
    for (const uid of ["alice", "bob", "eve"]) await assert.rejects(() => confirm(uid), disabled);
    await assert.rejects(
      () => backend.confirmCalendarSessionAttendance.run({ data: { sessionId: "slot_1" } }),
      { code: "unauthenticated" },
    );
    await assert.rejects(
      () =>
        backend.confirmSessionAttendance.run({
          auth: auth("alice"),
          data: { sessionId: "lesson", didAttend: true },
        }),
      disabled,
    );
    for (const resolution of ["completed", "cancelled"])
      await assert.rejects(
        () =>
          backend.adminResolveSession.run({
            auth: auth("admin", { admin: true }),
            data: { sessionId: "lesson", resolution },
          }),
        disabled,
      );
    assert.deepEqual(await snapshot(), before);
    assert.equal((await ledger()).size, 0);
  });
});

describe("legacy swap lifecycle rules", () => {
  it("denies client creation, acceptance, cancellation and deletion", async () => {
    const session = { requester_id: "alice", partner_id: "bob", status: "pending" };
    await assertFails(setDoc(doc(dbFor("alice"), "swap_sessions", "new"), session));
    await adminDb.doc("swap_sessions/legacy").set(session);
    for (const uid of ["alice", "bob", "eve", "admin"]) {
      const ref = doc(
        dbFor(uid, uid === "admin" ? { admin: true } : {}),
        "swap_sessions",
        "legacy",
      );
      await assertFails(updateDoc(ref, { status: "accepted" }));
      await assertFails(updateDoc(ref, { status: "cancelled" }));
      await assertFails(deleteDoc(ref));
    }
    assert.deepEqual((await adminDb.doc("swap_sessions/legacy").get()).data(), session);
  });
});

describe("participant-only realtime message queries", () => {
  for (const collectionName of ["swap_sessions", "calendar_slots"]) {
    it(`${collectionName}: allows empty and populated queries while rejecting outsiders/spoofing`, async () => {
      const id = "chat_test";
      const parent =
        collectionName === "swap_sessions"
          ? { requester_id: "alice", partner_id: "bob", status: "accepted" }
          : { ...slot, partner_id: "bob", status: "confirmed" };
      await adminDb.collection(collectionName).doc(id).set(parent);
      const messagesFor = (uid) => collection(dbFor(uid), collectionName, id, "messages");
      const queryFor = (uid) => query(messagesFor(uid), orderBy("createdAt", "asc"));
      await assertSucceeds(getDocs(queryFor("alice")));
      await assertSucceeds(getDocs(queryFor("bob")));
      await assertFails(getDocs(queryFor("eve")));
      const message = {
        senderId: "alice",
        text: "Real authenticated message",
        createdAt: new Date().toISOString(),
      };
      await assertSucceeds(setDoc(doc(messagesFor("alice"), "message_1"), message));
      assert.equal((await assertSucceeds(getDocs(queryFor("bob")))).size, 1);
      await assertFails(setDoc(doc(messagesFor("bob"), "spoof"), message));
      await assertFails(getDocs(queryFor("eve")));
    });
  }
});

describe("explicit named-database rules target", () => {
  it("enforces the same protections in the intended database under the demo project", async () => {
    const appConfig = JSON.parse(
      await readFile(new URL("../firebase-applet-config.json", import.meta.url), "utf8"),
    );
    const deployment = JSON.parse(
      await readFile(new URL("../firebase.json", import.meta.url), "utf8"),
    );
    const databaseId = appConfig.firestoreDatabaseId;
    assert.notEqual(databaseId, "(default)");
    assert.equal(deployment.firestore[0].database, databaseId);
    // CLI startup loads only one database's rules. Explicitly load the identical
    // file into this demo-only named instance before performing any data writes.
    const rulesResponse = await fetch(
      `http://127.0.0.1:8080/emulator/v1/projects/demo-peerswap/databases/${encodeURIComponent(databaseId)}:securityRules`,
      {
        method: "PUT",
        body: JSON.stringify({
          rules: {
            files: [
              {
                name: "firestore.rules",
                content: await readFile(new URL("../firestore.rules", import.meta.url), "utf8"),
              },
            ],
          },
        }),
      },
    );
    assert.equal(rulesResponse.status, 200, await rulesResponse.text());
    const clients = ["alice", "bob", "eve", "fixture"].map((uid) => {
      const app = initializeApp(
        { projectId: "demo-peerswap", apiKey: "demo-local-only" },
        `named-${uid}`,
      );
      const db = getFirestore(app, databaseId);
      connectFirestoreEmulator(db, "127.0.0.1", 8080, {
        mockUserToken: uid === "fixture" ? "owner" : { sub: uid, user_id: uid },
      });
      return { app, db };
    });
    try {
      const [alice, bob, eve, fixture] = clients;
      const slotId = `named_target_slot_${Date.now()}`;
      for (const uid of ["alice", "bob"])
        await setDoc(doc(fixture.db, "profiles", uid), { id: uid, is_active: true });
      await assertFails(setDoc(doc(alice.db, "calendar_slots", slotId), slot));
      await setDoc(doc(fixture.db, "calendar_slots", slotId), {
        ...slot,
        partner_id: "bob",
        status: "confirmed",
      });
      await assertFails(
        updateDoc(doc(alice.db, "calendar_slots", slotId), { status: "completed" }),
      );
      await assertFails(updateDoc(doc(bob.db, "calendar_slots", slotId), { status: "requested" }));
      await assertFails(updateDoc(doc(bob.db, "calendar_slots", slotId), { owner_done: true }));
      await assertSucceeds(
        setDoc(doc(alice.db, "calendar_slots", slotId, "messages", "named_message"), {
          senderId: "alice",
          text: "Named database rules enforced",
          createdAt: new Date().toISOString(),
        }),
      );
      await assertSucceeds(getDocs(collection(bob.db, "calendar_slots", slotId, "messages")));
      await assertFails(getDocs(collection(eve.db, "calendar_slots", slotId, "messages")));
    } finally {
      await Promise.all(
        clients.map(async ({ db, app }) => {
          await terminate(db);
          await deleteApp(app);
        }),
      );
    }
  });
});
