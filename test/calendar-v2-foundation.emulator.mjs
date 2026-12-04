import { test, after } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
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
  getFirestore as webFirestore,
  connectFirestoreEmulator,
  terminate,
} from "firebase/firestore";
import { initializeApp as webApp, deleteApp as deleteWebApp } from "firebase/app";

// Hard guard BEFORE Admin SDK import. Never reset an existing project or demo.
const project = process.env.GCLOUD_PROJECT;
if (
  !/^demo-peerswap-calendar-v2-[a-z0-9-]+$/.test(project ?? "") ||
  process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8187"
)
  throw Error("Requires a disposable Calendar V2 demo project on loopback 8187.");
process.env.CALENDAR_V2_FOUNDATION_EMULATOR_ENABLED = "true";
const require = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp, deleteApp } = require("firebase-admin/app");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");
const { runFoundationTransaction, prepareOpenSlots } = require("./lib/calendar-v2/transactions.js");
const { prepareReservations, reservationDays } = require("./lib/calendar-v2/reservations.js");
const {
  requireContact,
  sanitizeDiscovery,
  teachableSkill,
  participant,
} = require("./lib/calendar-v2/access.js");
const {
  prepareOutbox,
  outboxIntent,
  eventKey,
  processOutbox,
  prepareNoticeRead,
} = require("./lib/calendar-v2/notifications.js");
const { requireNoActiveProposal } = require("./lib/calendar-v2/policy.js");
const { chatPairKey, hash } = require("./lib/chat-keys.js");
const { PATHS } = require("./lib/calendar-v2/contracts.js");
const app = initializeApp({ projectId: project }, `calendar-${randomUUID()}`);
const db = getFirestore(app);
const env = await initializeTestEnvironment({
  projectId: project,
  firestore: {
    host: "127.0.0.1",
    port: 8187,
    rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8"),
  },
});
after(async () => {
  await env.cleanup();
  await db.terminate();
  await deleteApp(app);
});
const client = (uid) =>
  uid ? env.authenticatedContext(uid).firestore() : env.unauthenticatedContext().firestore();
const uid = () => "v2_" + randomUUID().replaceAll("-", "");
const NOW = Date.parse("2030-01-01T00:00:00.000Z");
const time = (m) => Timestamp.fromMillis(NOW + m * 60_000);
const profile = (id) => ({
  id,
  is_active: true,
  is_demo: false,
  onboarding_status: "completed",
  teach: ["Figma"],
  first_name: "Test",
  last_name: "User",
  peercoins: 10,
  weekly_lessons_used: 0,
  plan: "free",
});
async function users() {
  const ids = [uid(), uid(), uid()];
  await Promise.all(ids.map((id) => db.doc(`profiles/${id}`).set(profile(id))));
  return ids;
}
const req = (actor, input, clientRequestId = randomUUID()) => ({
  auth: actor ? { uid: actor, token: { email_verified: false } } : undefined,
  data: { input, clientRequestId },
});
const run = (request, operation, prepare, now = NOW) =>
  runFoundationTransaction(db, request, operation, prepare, { clock: () => now });
const noWrites = async () => ({ result: { success: true }, writes: [] });
const bInput = { slotId: "slot", generation: 1, revision: 1 };
const booking = (teacher, learner, patch = {}) => ({
  schemaVersion: 2,
  slotId: uid(),
  teacherId: teacher,
  learnerId: learner,
  participantIds: [teacher, learner].sort(),
  generation: 1,
  revision: 1,
  scheduleRevision: 1,
  state: "booked",
  startsAt: time(60),
  endsAt: time(90),
  confirmedBy: [],
  reportedBy: [],
  pendingProposalId: null,
  createdAt: time(0),
  updatedAt: time(0),
  ...patch,
});
const hold = (actor, resource = uid(), patch = {}) => ({
  uid: actor,
  resourceId: resource,
  resourceType: "booking",
  generation: 1,
  revision: 1,
  scheduleRevision: 1,
  startsAt: time(60),
  endsAt: time(90),
  ...patch,
});
const expectError = (promise, code) => assert.rejects(promise, (e) => e.code === code);

test("auth, completed onboarding, teachable skill and no email-verification requirement", async () => {
  const [a] = await users();
  await expectError(run(req(null, bInput), "book", noWrites), "unauthenticated");
  await db.doc(`profiles/${a}`).update({ onboarding_status: "skipped" });
  await expectError(run(req(a, bInput), "book", noWrites), "permission-denied");
  await db.doc(`profiles/${a}`).update({ onboarding_status: "completed" });
  const result = await run(req(a, bInput), "book", async (tx, ctx) => {
    const p = (await tx.get(db.doc(`profiles/${ctx.uid}`))).data();
    teachableSkill(p, "Figma");
    return { result: { success: true }, writes: [] };
  });
  assert.equal(result.success, true);
});

test("bidirectional canonical and projection blocks deny new contact but preserve participant history", async () => {
  const [a, b] = await users();
  const check = () => db.runTransaction((tx) => requireContact(tx, db, a, b));
  await check();
  const id = uid(),
    record = booking(a, b);
  await db.doc(`${PATHS.bookings}/${id}`).set(record);
  for (const [owner, peer] of [
    [a, b],
    [b, a],
  ]) {
    await db.doc(`profiles/${owner}/chat_blocks/${peer}`).set({ peerUid: peer, blocked: true });
    await expectError(check(), "permission-denied");
    await assertSucceeds(getDoc(doc(client(a), PATHS.bookings, id)));
    await db.doc(`profiles/${owner}/chat_blocks/${peer}`).set({ peerUid: peer, blocked: false });
  }
  await db
    .doc(`chat_pairs/${chatPairKey(a, b)}`)
    .set({ participantIds: [a, b].sort(), blockedBy: [b] });
  await expectError(check(), "permission-denied");
  assert.equal((await db.doc(`${PATHS.bookings}/${id}`).get()).get("state"), "booked");
});

test("same receipt concurrent retries apply exactly once and altered payload fails", async () => {
  const [a] = await users(),
    request = req(a, bInput),
    ref = db.doc(`${PATHS.slots}/${uid()}`);
  const prepare = async (tx) => {
    const s = await tx.get(ref);
    return {
      result: { success: true },
      writes: [() => tx.set(ref, { count: (s.get("count") ?? 0) + 1 })],
    };
  };
  const results = await Promise.all(Array.from({ length: 6 }, () => run(request, "book", prepare)));
  assert.ok(results.every((r) => r.success));
  assert.equal((await ref.get()).get("count"), 1);
  await expectError(
    run(
      { ...request, data: { ...request.data, input: { ...bInput, revision: 2 } } },
      "book",
      prepare,
    ),
    "invalid-argument",
  );
  assert.equal(
    (await db.collection(PATHS.limits(a)).doc("mutations").get()).get("times").length,
    1,
  );
});

test("rolling minute limit is shared across operation types and retries do not charge", async () => {
  const [a] = await users();
  for (let i = 0; i < 10; i++)
    await run(
      req(a, i % 2 ? { bookingId: "booking", generation: 1 } : bInput),
      i % 2 ? "cancel" : "book",
      noWrites,
    );
  await expectError(run(req(a, bInput), "book", noWrites, NOW + 59_999), "resource-exhausted");
  await run(req(a, bInput), "book", noWrites, NOW + 60_000);
});
test("competing final limiter requests cannot exceed ten", async () => {
  const [a] = await users();
  for (let i = 0; i < 9; i++) await run(req(a, bInput), "book", noWrites);
  const results = await Promise.allSettled([
    run(req(a, bInput), "book", noWrites),
    run(req(a, bInput), "book", noWrites),
  ]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.equal(
    (await db.collection(PATHS.limits(a)).doc("mutations").get()).get("times").length,
    10,
  );
});
test("failed preparation rolls back reservations, limiter and receipt", async () => {
  const [a] = await users();
  await expectError(
    run(req(a, bInput), "book", async (tx, ctx) => {
      await prepareReservations(tx, db, ctx, [], [hold(a)]);
      throw Object.assign(Error("fixture failure"), { code: "aborted" });
    }),
    "aborted",
  );
  assert.equal((await db.collection(PATHS.limits(a)).get()).size, 0);
  assert.equal((await db.collection(PATHS.receipts(a)).get()).size, 0);
});

test("20 rolling open slots: concurrent 20th/21st request cannot bypass index document", async () => {
  const [a] = await users();
  const create = () =>
    run(
      req(a, {
        skill: "Figma",
        startsAt: time(60).toDate().toISOString(),
        endsAt: time(90).toDate().toISOString(),
        description: "",
      }),
      "createSlot",
      async (tx, ctx) => ({
        result: { success: true },
        writes: [
          await prepareOpenSlots(
            tx,
            db,
            ctx,
            [],
            [{ slotId: uid(), startsAt: time(60), endsAt: time(90) }],
          ),
        ],
      }),
    );
  for (let i = 0; i < 19; i++) await create();
  const result = await Promise.allSettled([create(), create()]);
  assert.equal(result.filter((r) => r.status === "fulfilled").length, 1);
  assert.equal(
    (await db.collection(PATHS.limits(a)).doc("open_slots").get()).get("entries").length,
    20,
  );
  await createAtFuture();
  async function createAtFuture() {
    await run(
      req(a, {
        skill: "Figma",
        startsAt: time(1500).toDate().toISOString(),
        endsAt: time(1530).toDate().toISOString(),
        description: "",
      }),
      "createSlot",
      async (tx, ctx) => ({
        result: { success: true },
        writes: [
          await prepareOpenSlots(
            tx,
            db,
            ctx,
            [],
            [{ slotId: uid(), startsAt: time(1500), endsAt: time(1530) }],
          ),
        ],
      }),
      NOW + 86_400_000,
    );
  }
});

for (const role of ["teacher", "learner"])
  test(`different resources protect the shared ${role} with distinct counterparties`, async () => {
    const [shared, first, second] = await users();
    const attempt = (other) =>
      run(req(role === "teacher" ? other : shared, bInput), "book", async (tx, ctx) => ({
        result: { success: true },
        writes: [await prepareReservations(tx, db, ctx, [], [hold(shared), hold(other)])],
      }));
    const result = await Promise.allSettled([attempt(first), attempt(second)]);
    assert.equal(result.filter((r) => r.status === "fulfilled").length, 1);
    assert.equal(
      result.filter((r) => r.status === "rejected")[0].reason.details.reason,
      "schedule-conflict",
    );
  });

test("commit failure rolls back already-staged reservation, limiter and receipt writes", async () => {
  const [a] = await users(),
    existing = db.doc(`${PATHS.slots}/${uid()}`);
  await existing.set({ fixture: true });
  await assert.rejects(
    run(req(a, bInput), "book", async (tx, ctx) => ({
      result: { success: true },
      writes: [
        await prepareReservations(tx, db, ctx, [], [hold(a)]),
        () => tx.create(existing, { fixture: false }),
      ],
    })),
  );
  assert.equal((await db.collection(PATHS.limits(a)).get()).size, 0);
  assert.equal((await db.collection(PATHS.receipts(a)).get()).size, 0);
  await run(req(a, bInput), "book", async (tx, ctx) => ({
    result: { success: true },
    writes: [await prepareReservations(tx, db, ctx, [], [hold(a)])],
  }));
});

test("creation rejects forged skill and out-of-horizon input before any write", async () => {
  const [a] = await users();
  const input = {
    skill: "React",
    startsAt: time(60).toDate().toISOString(),
    endsAt: time(90).toDate().toISOString(),
    description: "",
  };
  await expectError(run(req(a, input), "createSlot", noWrites), "permission-denied");
  await expectError(
    run(
      req(a, {
        ...input,
        skill: "Figma",
        endsAt: time(7 * 1440 + 1)
          .toDate()
          .toISOString(),
      }),
      "createSlot",
      noWrites,
    ),
    "invalid-argument",
  );
  assert.equal((await db.collection(PATHS.receipts(a)).get()).size, 0);
});
test("cross-midnight trailing buffer shares a day lock and protects both schedules", async () => {
  const [teacher, learner, other] = await users();
  const r = hold(teacher, uid(), { startsAt: time(1421), endsAt: time(1436) });
  await run(req(teacher, bInput), "book", async (tx, ctx) => ({
    result: { success: true },
    writes: [
      await prepareReservations(
        tx,
        db,
        ctx,
        [],
        [r, hold(learner, uid(), { startsAt: r.startsAt, endsAt: r.endsAt })],
      ),
    ],
  }));
  assert.equal(reservationDays(r).length, 2);
  await expectError(
    run(req(other, bInput), "book", async (tx, ctx) => ({
      result: { success: true },
      writes: [
        await prepareReservations(
          tx,
          db,
          ctx,
          [],
          [hold(teacher, uid(), { startsAt: time(1440), endsAt: time(1455) })],
        ),
      ],
    })),
    "failed-precondition",
  );
  await run(req(other, bInput), "book", async (tx, ctx) => ({
    result: { success: true },
    writes: [
      await prepareReservations(
        tx,
        db,
        ctx,
        [],
        [hold(teacher, uid(), { startsAt: time(1441), endsAt: time(1456) })],
      ),
    ],
  }));
});
test("exact releases/moves reject stale revisions and are atomic on destination conflict", async () => {
  const [a] = await users();
  const first = hold(a),
    second = hold(a, uid(), { startsAt: time(120), endsAt: time(150) });
  const change = (release, acquire) =>
    run(req(a, bInput), "book", async (tx, ctx) => ({
      result: { success: true },
      writes: [await prepareReservations(tx, db, ctx, release, acquire)],
    }));
  await change([], [first, second]);
  await expectError(change([{ ...first, revision: 2 }], []), "failed-precondition");
  await expectError(
    change(
      [first],
      [{ ...first, startsAt: time(125), endsAt: time(155), revision: 2, scheduleRevision: 2 }],
    ),
    "failed-precondition",
  );
  // The failed move did not release the old interval.
  await expectError(change([], [hold(a)]), "failed-precondition");
  await change(
    [first],
    [{ ...first, startsAt: time(180), endsAt: time(210), revision: 2, scheduleRevision: 2 }],
  );
  await change([], [hold(a)]);
});
test("one proposal parent guard serializes competing claims; no full reschedule workflow", async () => {
  const [a, b] = await users(),
    id = uid(),
    base = booking(a, b);
  await db.doc(`${PATHS.bookings}/${id}`).set(base);
  const claim = () =>
    run(
      req(a, {
        bookingId: id,
        generation: 1,
        scheduleRevision: 1,
        startsAt: time(180).toDate().toISOString(),
        endsAt: time(210).toDate().toISOString(),
      }),
      "propose",
      async (tx, ctx) => {
        const ref = db.doc(`${PATHS.bookings}/${id}`),
          current = (await tx.get(ref)).data();
        const p = current.pendingProposalId
          ? await tx.get(db.doc(`${PATHS.proposals}/${current.pendingProposalId}`))
          : null;
        participant(current, ctx.uid, 1, 1);
        requireNoActiveProposal(id, current, p ? { id: p.id, data: p.data() } : null, ctx.now);
        const proposedId = uid();
        return {
          result: { success: true },
          writes: [
            () => tx.update(ref, { pendingProposalId: proposedId, revision: current.revision + 1 }),
            () =>
              tx.create(db.doc(`${PATHS.proposals}/${proposedId}`), {
                ...current,
                bookingId: id,
                state: "pending",
                expiresAt: time(60),
              }),
          ],
        };
      },
    );
  const result = await Promise.allSettled([claim(), claim()]);
  assert.equal(result.filter((r) => r.status === "fulfilled").length, 1);
});

test("sanitized discovery get is authenticated/unblocked only; lists and leaked fields fail closed", async () => {
  const [a, b] = await users(),
    id = uid();
  const slot = {
    ...booking(a, b),
    teacherId: a,
    state: "open",
    skill: "Figma",
    description: "Example",
    capacity: 1,
    currentBookingId: null,
  };
  const projection = sanitizeDiscovery(id, slot, profile(a));
  await db.doc(`${PATHS.discovery}/${id}`).set(projection);
  await assertFails(getDoc(doc(client(null), PATHS.discovery, id)));
  await assertSucceeds(getDoc(doc(client(b), PATHS.discovery, id)));
  await assertFails(getDocs(query(collection(client(b), PATHS.discovery), limit(50))));
  for (const [owner, peer] of [
    [a, b],
    [b, a],
  ]) {
    await db.doc(`profiles/${owner}/chat_blocks/${peer}`).set({ peerUid: peer, blocked: true });
    await assertFails(getDoc(doc(client(b), PATHS.discovery, id)));
    await db.doc(`profiles/${owner}/chat_blocks/${peer}`).set({ peerUid: peer, blocked: false });
  }
  await db
    .doc(`chat_pairs/${chatPairKey(a, b)}`)
    .set({ participantIds: [a, b].sort(), blockedBy: [a] });
  await assertFails(getDoc(doc(client(b), PATHS.discovery, id)));
  await db.doc(`chat_pairs/${chatPairKey(a, b)}`).update({ blockedBy: [] });
  await db.doc(`${PATHS.discovery}/${id}`).update({ learnerId: b });
  await assertFails(getDoc(doc(client(b), PATHS.discovery, id)));
});

for (const path of [PATHS.bookings, PATHS.proposals, PATHS.confirmations, PATHS.reports])
  test(`${path}: participant reads only; no direct/admin writes or collection-group queries`, async () => {
    const [a, b, outsider] = await users(),
      id = uid(),
      value = booking(a, b);
    await db.doc(`${path}/${id}`).set(value);
    await assertSucceeds(getDoc(doc(client(a), path, id)));
    await assertSucceeds(getDoc(doc(client(b), path, id)));
    await assertFails(getDoc(doc(client(outsider), path, id)));
    await assertFails(getDoc(doc(client(null), path, id)));
    const admin = env.authenticatedContext(outsider, { admin: true }).firestore();
    await assertFails(getDoc(doc(admin, path, id)));
    const clientValue = Object.fromEntries(
      Object.entries(value).map(([key, v]) => [key, v instanceof Timestamp ? v.toDate() : v]),
    );
    await assertFails(setDoc(doc(admin, path, id), clientValue));
    await assertFails(updateDoc(doc(client(a), path, id), { state: "completed" }));
    await assertFails(deleteDoc(doc(client(a), path, id)));
    await assertFails(
      getDocs(
        query(
          collectionGroup(client(a), path),
          where("participantIds", "array-contains", a),
          limit(50),
        ),
      ),
    );
    await assertFails(getDocs(collection(client(a), path)));
    // This bounded query includes the schema and ownership constraints required by Rules.
    await assertSucceeds(
      getDocs(
        query(
          collection(client(a), path),
          where("schemaVersion", "==", 2),
          where("participantIds", "array-contains", a),
          limit(50),
        ),
      ),
    );
  });

test("canonical slots owner-only; internal receipts/reservations/outbox/limits inaccessible", async () => {
  const [a, b] = await users(),
    id = uid();
  await db.doc(`${PATHS.slots}/${id}`).set({ schemaVersion: 2, teacherId: a });
  await assertSucceeds(getDoc(doc(client(a), PATHS.slots, id)));
  await assertFails(getDoc(doc(client(b), PATHS.slots, id)));
  await assertFails(setDoc(doc(client(a), PATHS.slots, id), { schemaVersion: 2, teacherId: a }));
  for (const path of [
    PATHS.reservations,
    PATHS.outbox,
    PATHS.reminders,
    PATHS.receipts(a),
    PATHS.limits(a),
  ]) {
    await db.doc(`${path}/${id}`).set({ schemaVersion: 2, uid: a });
    await assertFails(getDoc(doc(client(a), path, id)));
    await assertFails(setDoc(doc(client(a), path, id), {}));
  }
});

test("concurrent outbox processing deduplicates, read state is independent of Chat", async () => {
  const [a, b] = await users(),
    id = uid(),
    value = booking(a, b);
  await db.doc(`${PATHS.bookings}/${id}`).set(value);
  const event = outboxIntent({ uid: b, now: NOW, at: time(0) }, id, value, "bookingCreated");
  await db.runTransaction(async (tx) => {
    const plan = await prepareOutbox(tx, db, event);
    plan();
  });
  const key = eventKey(event),
    notice = `cv2_${key}`,
    chat = db.doc(`profiles/${a}/notifications/chat_fixture`);
  await chat.set({ readAt: null, kind: "chat_request" });
  await Promise.all([
    processOutbox(db, key, { clock: () => NOW }),
    processOutbox(db, key, { clock: () => NOW }),
  ]);
  assert.equal((await db.collection(PATHS.notices(a)).get()).size, 1);
  const noticeInput = { notificationId: notice };
  await run(req(a, noticeInput), "markRead", async (tx, ctx) => ({
    result: { success: true },
    writes: [await prepareNoticeRead(tx, db, ctx, notice)],
  }));
  await processOutbox(db, key, { clock: () => NOW + 1 });
  assert.ok((await db.doc(`${PATHS.notices(a)}/${notice}`).get()).get("readAt"));
  assert.equal((await chat.get()).get("readAt"), null);
  await expectError(
    run(req(b, noticeInput), "markRead", async (tx, ctx) => ({
      result: { success: true },
      writes: [await prepareNoticeRead(tx, db, ctx, notice)],
    })),
    "permission-denied",
  );
  await assertSucceeds(getDoc(doc(client(a), PATHS.notices(a), notice)));
  await assertFails(getDoc(doc(client(b), PATHS.notices(a), notice)));
  await assertFails(updateDoc(doc(client(a), PATHS.notices(a), notice), { readAt: null }));
  await assertFails(
    getDocs(query(collectionGroup(client(a), "calendar_v2_notifications"), limit(50))),
  );
});
test("stale reminders are suppressed without an activated scheduler", async () => {
  const [a, b] = await users(),
    id = uid(),
    value = booking(a, b);
  await db.doc(`${PATHS.bookings}/${id}`).set(value);
  const event = {
    schemaVersion: 2,
    eventType: "lessonReminder",
    bookingId: id,
    generation: 1,
    scheduleRevision: 1,
    actorId: null,
    recipientIds: value.participantIds,
    relatedProposalId: null,
    scheduledFor: value.startsAt,
    createdAt: time(45),
    state: "pending",
  };
  const key = eventKey(event);
  await db.doc(`${PATHS.outbox}/${key}`).set(event);
  assert.equal(
    (await processOutbox(db, key, { clock: () => time(60).toMillis() })).state,
    "suppressed",
  );
  assert.equal((await db.collection(PATHS.notices(a)).get()).size, 0);
});
test("foundation leaves legacy financial and Chat records unchanged", async () => {
  const [a, b] = await users(),
    id = uid();
  const paths = [
    `profiles/${a}`,
    `profiles/${b}`,
    `calendar_slots/${id}`,
    `swap_sessions/${id}`,
    `point_transactions/${id}`,
    `profiles/${a}/notifications/${id}`,
  ];
  for (const path of paths.slice(2))
    await db.doc(path).set({ fixture: true, peercoins: 123, state: "unchanged" });
  const before = (await db.getAll(...paths.map((p) => db.doc(p)))).map((s) => s.data());
  await run(req(a, bInput), "book", async (tx, ctx) => ({
    result: { success: true },
    writes: [await prepareReservations(tx, db, ctx, [], [hold(a), hold(b)])],
  }));
  assert.deepEqual(
    (await db.getAll(...paths.map((p) => db.doc(p)))).map((s) => s.data()),
    before,
  );
});

test("corrupted reservation days and non-JSON receipt results fail without mutation", async () => {
  const [a] = await users(),
    day = "2030-01-01",
    ref = db.collection(PATHS.reservations).doc(hash([a, day]));
  const data = {
    schemaVersion: 2,
    uid: a,
    day,
    revision: 1,
    entries: [hold(a), hold(a)],
    updatedAt: time(0),
  };
  await ref.set(data);
  await expectError(
    run(req(a, bInput), "book", async (tx, ctx) => ({
      result: { success: true },
      writes: [
        await prepareReservations(
          tx,
          db,
          ctx,
          [],
          [hold(a, uid(), { startsAt: time(180), endsAt: time(210) })],
        ),
      ],
    })),
    "failed-precondition",
  );
  assert.deepEqual((await ref.get()).data(), data);
  for (const result of [{ bad: undefined }, { bad: NaN }, { bad: () => true }])
    await expectError(
      run(req(a, bInput), "book", async () => ({ result, writes: [] })),
      "failed-precondition",
    );
  assert.equal((await db.collection(PATHS.receipts(a)).get()).size, 0);
});

test("configured named database has V2 Rules and remains isolated inside the demo project", async () => {
  const config = JSON.parse(
    await readFile(new URL("../firebase-applet-config.json", import.meta.url), "utf8"),
  );
  const deployment = JSON.parse(
    await readFile(new URL("../firebase.json", import.meta.url), "utf8"),
  );
  const databaseId = config.firestoreDatabaseId;
  assert.notEqual(databaseId, "(default)");
  assert.equal(deployment.firestore[0].database, databaseId);
  const response = await fetch(
    `http://127.0.0.1:8187/emulator/v1/projects/${project}/databases/${databaseId}:securityRules`,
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
  assert.equal(response.status, 200, await response.text());
  const named = getFirestore(app, databaseId),
    a = uid(),
    b = uid(),
    id = uid();
  const browserApp = webApp({ projectId: project, apiKey: "demo-calendar-local-only" }, uid());
  const browserDb = webFirestore(browserApp, databaseId);
  connectFirestoreEmulator(browserDb, "127.0.0.1", 8187, { mockUserToken: { sub: a, user_id: a } });
  try {
    await named.doc(`profiles/${a}`).set(profile(a));
    await named.doc(`${PATHS.bookings}/${id}`).set(booking(a, b));
    await assertSucceeds(getDoc(doc(browserDb, PATHS.bookings, id)));
    await assertFails(updateDoc(doc(browserDb, PATHS.bookings, id), { state: "completed" }));
    await runFoundationTransaction(named, req(a, bInput), "book", noWrites, {
      clock: () => NOW,
      env: { ...process.env, FIRESTORE_DATABASE_ID: databaseId },
    });
    assert.equal((await db.doc(`${PATHS.bookings}/${id}`).get()).exists, false);
  } finally {
    await terminate(browserDb);
    await deleteWebApp(browserApp);
    await named.terminate();
  }
});
