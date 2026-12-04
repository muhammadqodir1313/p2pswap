import { test } from "node:test";
import assert from "node:assert/strict";
import { Timestamp } from "firebase-admin/firestore";
import {
  context,
  eligibleProfile,
  participant,
  recipient,
  sanitizeDiscovery,
  teachableSkill,
} from "../lib/calendar-v2/access.js";
import {
  beforeCutoff,
  instant,
  interval,
  requestInput,
  withinHorizon,
  proposalExpiry,
} from "../lib/calendar-v2/validation.js";
import { reservationDays, reservationKey, overlaps } from "../lib/calendar-v2/reservations.js";
import { historyDisposition, requireNoActiveProposal } from "../lib/calendar-v2/policy.js";
import { requireFoundationEnvironment } from "../lib/calendar-v2/transactions.js";
import { outboxIntent, eventKey } from "../lib/calendar-v2/notifications.js";
import { POLICY, PATHS } from "../lib/calendar-v2/contracts.js";

const now = Date.parse("2030-01-01T00:00:00.000Z");
const time = (minutes) => Timestamp.fromMillis(now + minutes * 60_000);
const ctx = context({ uid: "alice", token: { email_verified: false } }, () => now);
const profile = {
  id: "alice",
  is_active: true,
  is_demo: false,
  onboarding_status: "completed",
  teach: ["Figma"],
  first_name: "Alice",
  last_name: "Teacher",
  spokenLanguages: ["uz"],
  peercoins: 999,
  email: "private@example.invalid",
};
const booking = {
  schemaVersion: 2,
  teacherId: "alice",
  learnerId: "bob",
  participantIds: ["alice", "bob"],
  generation: 1,
  revision: 1,
  scheduleRevision: 1,
  state: "booked",
  startsAt: time(60),
  endsAt: time(90),
  createdAt: time(0),
  updatedAt: time(0),
  confirmedBy: [],
  reportedBy: [],
  pendingProposalId: null,
  slotId: "slot",
};
const reservation = {
  uid: "alice",
  resourceType: "booking",
  resourceId: "booking_a",
  generation: 1,
  revision: 1,
  scheduleRevision: 1,
  startsAt: time(60),
  endsAt: time(90),
};
const rejects = (fn, code) => assert.throws(fn, (e) => e.code === code);

test("V2 context requires authenticated UID; ignores email verification and client clocks", () => {
  rejects(() => context(undefined), "unauthenticated");
  rejects(() => context({ uid: "../forged" }), "invalid-argument");
  assert.equal(ctx.uid, "alice");
  assert.equal(ctx.now, now);
  rejects(() => context({ uid: "alice" }, () => NaN), "failed-precondition");
});
for (const patch of [
  { id: "bob" },
  { is_active: false },
  { is_demo: true },
  { onboarding_status: "skipped" },
  { onboarding_status: "pending" },
])
  test("V2 eligibility rejects " + JSON.stringify(patch), () =>
    rejects(() => eligibleProfile({ ...profile, ...patch }, "alice", true), "permission-denied"),
  );
test("discovery eligibility does not require completed onboarding", () =>
  assert.ok(eligibleProfile({ ...profile, onboarding_status: "pending" }, "alice", false)));
test("skills come from actual profile, exact membership only", () => {
  assert.equal(teachableSkill(profile, "Figma"), "Figma");
  for (const skill of ["figma", "React", "", [], null])
    rejects(() => teachableSkill(profile, skill), "permission-denied");
});
test("participant, generation, schedule revision and recipient checks have no admin bypass", () => {
  participant(booking, "alice", 1, 1);
  rejects(() => participant(booking, "admin", 1), "permission-denied");
  rejects(() => participant(booking, "alice", 2), "failed-precondition");
  rejects(() => participant(booking, "alice", 1, 2), "failed-precondition");
  rejects(() => recipient({ recipientId: "bob" }, "alice"), "permission-denied");
});
for (const ms of [899_999, 900_000, 900_001])
  test("inclusive 15-minute boundary " + ms, () => {
    const start = Timestamp.fromMillis(now + ms);
    if (ms < 900_000) rejects(() => beforeCutoff(start, now), "failed-precondition");
    else beforeCutoff(start, now);
  });
for (const minutes of [14, 15, 120, 121, 15.5])
  test("duration boundary " + minutes, () => {
    const value = { startsAt: time(1), endsAt: time(1 + minutes) };
    if (minutes < 15 || minutes > 120 || !Number.isInteger(minutes))
      rejects(() => interval(value), "invalid-argument");
    else interval(value);
  });
test("whole reschedule/publication interval fits exact seven-day horizon", () => {
  withinHorizon({ startsAt: time(7 * 1440 - 15), endsAt: time(7 * 1440) }, now);
  rejects(
    () => withinHorizon({ startsAt: time(7 * 1440 - 14), endsAt: time(7 * 1440 + 1) }, now),
    "failed-precondition",
  );
  rejects(() => withinHorizon({ startsAt: time(0), endsAt: time(15) }, now), "failed-precondition");
});
for (const value of [
  "2030-02-30T00:00:00.000Z",
  "2030-01-01T00:00:00+05:00",
  1,
  null,
  "2030-01-01T00:00:00Z",
])
  test("reject noncanonical timestamp " + value, () =>
    rejects(() => instant(value), "invalid-argument"),
  );
test("all operation envelopes reject forged identities/clock/extra fields", () => {
  const valid = {
    clientRequestId: "request_1234567890",
    input: { slotId: "slot", generation: 1, revision: 1 },
  };
  assert.equal(requestInput("book", valid).input.slotId, "slot");
  for (const extra of [{ actorId: "admin" }, { now: 0 }, { teacherId: "mallory" }])
    rejects(
      () => requestInput("book", { ...valid, input: { ...valid.input, ...extra } }),
      "invalid-argument",
    );
  rejects(() => requestInput("unknown", valid), "invalid-argument");
  rejects(() => requestInput("book", { ...valid, clientRequestId: "x" }), "invalid-argument");
});
test("discovery projection contains no booking IDs, balance, email or participant arrays", () => {
  const slot = {
    ...booking,
    teacherId: "alice",
    skill: "Figma",
    description: "Hello",
    capacity: 1,
    state: "open",
    currentBookingId: null,
  };
  const result = sanitizeDiscovery("slot", slot, profile);
  assert.equal(result.teacherName, "Alice Teacher");
  for (const key of ["peercoins", "email", "participantIds", "learnerId", "currentBookingId"])
    assert.equal(key in result, false);
});
test("buffer is five minutes, not ten; touching exclusive endpoints do not overlap", () => {
  assert.equal(
    overlaps(reservation, { ...reservation, startsAt: time(95), endsAt: time(110) }),
    false,
  );
  assert.equal(
    overlaps(reservation, { ...reservation, startsAt: time(94), endsAt: time(109) }),
    true,
  );
});
test("UTC days include trailing buffer over midnight and exclude exact end", () => {
  assert.deepEqual(
    reservationDays({ ...reservation, startsAt: time(23 * 60 + 40), endsAt: time(23 * 60 + 55) }),
    ["2030-01-01"],
  );
  assert.deepEqual(
    reservationDays({ ...reservation, startsAt: time(23 * 60 + 41), endsAt: time(23 * 60 + 56) }),
    ["2030-01-01", "2030-01-02"],
  );
  assert.notEqual(reservationKey(reservation), reservationKey({ ...reservation, uid: "bob" }));
});
test("one active proposal; exact expiry permits a new proposal after transactional revalidation", () => {
  const b = { ...booking, pendingProposalId: "proposal" };
  const p = {
    id: "proposal",
    data: { ...b, bookingId: "booking", state: "pending", expiresAt: time(360) },
  };
  rejects(() => requireNoActiveProposal("booking", b, p, now), "failed-precondition");
  requireNoActiveProposal("booking", b, p, time(360).toMillis());
  rejects(() => requireNoActiveProposal("booking", b, null, now), "failed-precondition");
  assert.equal(proposalExpiry(now, time(60)).toMillis(), time(60).toMillis());
  assert.equal(proposalExpiry(now, time(1440)).toMillis(), time(360).toMillis());
});
test("history uses 90 days and 12 calendar months with holds; does not delete", () => {
  const at = instant("2028-02-29T10:00:00.000Z"),
    ms = at.toMillis();
  assert.equal(historyDisposition(at, ms + 90 * 86_400_000 - 1), "visible");
  assert.equal(historyDisposition(at, ms + 90 * 86_400_000), "archived");
  const anniversary = Date.parse("2029-02-28T10:00:00.000Z");
  assert.equal(historyDisposition(at, anniversary), "deletion-eligible");
  assert.equal(historyDisposition(at, anniversary, true), "archived");
});
test("outbox identity deduplicates independent of processing time, no actor self notice", () => {
  const event = outboxIntent(ctx, "booking", booking, "noShowReported");
  assert.deepEqual(event.recipientIds, ["bob"]);
  assert.equal(eventKey(event), eventKey({ ...event, createdAt: time(1) }));
  assert.notEqual(eventKey(event), eventKey({ ...event, scheduleRevision: 2 }));
  assert.notEqual(PATHS.notices("alice"), "profiles/alice/notifications");
  assert.equal(POLICY.reminderCadenceMinutes, 5);
});
test("foundation gate fails closed for production, missing flag, wrong database and remote host", () => {
  const env = {
    CALENDAR_V2_FOUNDATION_EMULATOR_ENABLED: "true",
    GCLOUD_PROJECT: "demo-peerswap-calendar-v2-unit",
    FIRESTORE_EMULATOR_HOST: "127.0.0.1:8187",
  };
  const db = { projectId: env.GCLOUD_PROJECT, databaseId: "(default)" };
  requireFoundationEnvironment(db, env);
  for (const patch of [
    { GCLOUD_PROJECT: "production" },
    { CALENDAR_V2_FOUNDATION_EMULATOR_ENABLED: "false" },
    { FIRESTORE_EMULATOR_HOST: "remote:8187" },
  ])
    rejects(() => requireFoundationEnvironment(db, { ...env, ...patch }), "failed-precondition");
  rejects(
    () => requireFoundationEnvironment({ ...db, databaseId: "production" }, env),
    "failed-precondition",
  );
});
