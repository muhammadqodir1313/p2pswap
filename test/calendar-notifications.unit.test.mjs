import { test } from "node:test";
import assert from "node:assert/strict";
import { createMockProvider, demoClock } from "../src/components/calendar-v2/mock-provider.ts";
import { localMockStorage, STORAGE_KEY } from "../src/components/calendar-v2/mock-storage.ts";
import { visibleNotifications } from "../src/components/calendar-v2/calendar-notifications.ts";
import { getAgenda } from "../src/components/calendar-v2/calendar-agenda.ts";
import {
  parseCalendarTarget,
  resolveTarget,
  bookingTarget,
} from "../src/components/calendar-v2/calendar-deep-links.ts";
async function setup() {
  let now = demoClock.now();
  const values = new Map();
  const storage = {
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v),
    removeItem: (k) => values.delete(k),
  };
  const adapter = localMockStorage("fixture-person-0", () => storage),
    clock = { mode: "demo", now: () => now },
    provider = createMockProvider(clock, adapter);
  const b = await provider.bookSlot("fixture-slot-python", 1);
  const command = (action, actorId = b.teacherId, extra = {}) => ({
    action,
    actorId,
    bookingId: b.id,
    generation: b.generation,
    ...extra,
  });
  const propose = () =>
    command("propose", b.teacherId, {
      start: "2026-11-14T06:00:00.000Z",
      end: "2026-11-14T06:45:00.000Z",
    });
  return {
    provider,
    b,
    values,
    storage,
    adapter,
    clock,
    command,
    propose,
    setNow: (v) => (now = v),
  };
}
test("booking and cancellation notify other participant only", async () => {
  const e = await setup();
  let data = await e.provider.load();
  assert.equal(data.notifications.length, 1);
  assert.equal(data.notifications[0].recipientId, e.b.teacherId);
  assert.equal(visibleNotifications(data, e.b.learnerId, e.clock.now()).length, 0);
  await e.provider.cancelBooking(e.b.id, 1);
  data = await e.provider.load();
  assert.equal(data.notifications.filter((n) => n.eventType === "bookingCancelled").length, 1);
  assert.equal(
    data.notifications.find((n) => n.eventType === "bookingCancelled").recipientId,
    e.b.teacherId,
  );
});
for (const action of ["accept", "reject"])
  test("reschedule " + action + " notifies proposer", async () => {
    const e = await setup();
    await e.provider.lifecycle(e.propose());
    let d = await e.provider.load(),
      p = d.proposals[0];
    assert.equal(
      d.notifications.find((n) => n.eventType === "rescheduleProposed").recipientId,
      e.b.learnerId,
    );
    await e.provider.lifecycle(e.command(action, p.recipientId, { proposalId: p.id }));
    d = await e.provider.load();
    assert.equal(
      d.notifications.find(
        (n) => n.eventType === (action === "accept" ? "rescheduleAccepted" : "rescheduleRejected"),
      ).recipientId,
      p.proposerId,
    );
  });
test("completion and no-show recipients and failed transitions", async () => {
  const e = await setup();
  e.setNow(e.b.endsAt);
  await e.provider.lifecycle(e.command("confirm"));
  let d = await e.provider.load();
  assert.equal(
    d.notifications.find((n) => n.eventType === "completionRequested").recipientId,
    e.b.learnerId,
  );
  const count = d.notifications.length;
  await assert.rejects(e.provider.lifecycle(e.command("confirm")));
  assert.equal((await e.provider.load()).notifications.length, count);
  await e.provider.lifecycle(e.command("noShow"));
  d = await e.provider.load();
  assert.equal(
    d.notifications.find((n) => n.eventType === "noShowReported").recipientId,
    e.b.learnerId,
  );
});
test("repeated reads and provider initialization deduplicate", async () => {
  const e = await setup();
  for (let i = 0; i < 5; i++) await e.provider.load();
  assert.equal((await createMockProvider(e.clock, e.adapter).load()).notifications.length, 1);
  await assert.rejects(e.provider.bookSlot(e.b.slotId, 1));
  assert.equal((await e.provider.load()).notifications.length, 1);
});
for (const [minutes, expected] of [
  [16, 0],
  [15, 1],
  [1, 1],
  [0, 0],
  [-1, 0],
])
  test("reminder window " + minutes, async () => {
    const e = await setup();
    e.setNow(new Date(Date.parse(e.b.startsAt) - minutes * 60_000).toISOString());
    const d = await e.provider.load();
    assert.equal(
      visibleNotifications(d, e.b.learnerId, e.clock.now()).filter(
        (n) => n.eventType === "lessonReminder",
      ).length,
      expected,
    );
  });
test("clock rollback and refresh keep reminder identity/read state", async () => {
  const e = await setup();
  e.setNow(new Date(Date.parse(e.b.startsAt) - 900_000).toISOString());
  let d = await e.provider.load();
  const n = visibleNotifications(d, e.b.learnerId, e.clock.now())[0];
  await e.provider.markNotificationRead(n.id, e.b.learnerId);
  await assert.rejects(e.provider.markNotificationRead(n.id, e.b.teacherId));
  e.setNow(demoClock.now());
  await e.provider.load();
  e.setNow(new Date(Date.parse(e.b.startsAt) - 900_000).toISOString());
  d = await createMockProvider(e.clock, e.adapter).load();
  assert.equal(d.notifications.filter((v) => v.id === n.id).length, 1);
  assert.ok(d.notifications.find((v) => v.id === n.id).readAt);
});
test("cancellation hides reminders without deleting event history", async () => {
  const e = await setup();
  e.setNow(new Date(Date.parse(e.b.startsAt) - 900_000).toISOString());
  await e.provider.load();
  await e.provider.cancelBooking(e.b.id, 1);
  assert.equal(
    visibleNotifications(await e.provider.load(), e.b.learnerId, e.clock.now()).filter(
      (n) => n.eventType === "lessonReminder",
    ).length,
    0,
  );
});
test("accepted schedule invalidates old upcoming reminder", async () => {
  const e = await setup();
  e.setNow(new Date(Date.parse(e.b.startsAt) - 900_000).toISOString());
  await e.provider.load();
  await e.provider.lifecycle(e.propose());
  let d = await e.provider.load(),
    p = d.proposals[0];
  await e.provider.lifecycle(e.command("accept", p.recipientId, { proposalId: p.id }));
  d = await e.provider.load();
  assert.equal(
    visibleNotifications(d, e.b.learnerId, e.clock.now()).filter(
      (n) => n.eventType === "lessonReminder",
    ).length,
    0,
  );
  e.setNow(new Date(Date.parse(p.proposedStart) - 900_000).toISOString());
  d = await e.provider.load();
  assert.equal(
    visibleNotifications(d, e.b.learnerId, e.clock.now()).find(
      (n) => n.eventType === "lessonReminder",
    ).scheduledFor,
    p.proposedStart,
  );
});
test("notifications survive v4 refresh, reset is scoped", async () => {
  const e = await setup(),
    key = STORAGE_KEY + ":fixture-person-0";
  assert.equal(JSON.parse(e.values.get(key)).version, 4);
  e.values.set("real-notification-example", "untouched");
  assert.equal((await createMockProvider(e.clock, e.adapter).load()).notifications.length, 1);
  await e.provider.reset();
  assert.equal(e.values.get("real-notification-example"), "untouched");
  assert.equal((await e.provider.load()).notifications.length, 0);
});
test("malformed notification data is preserved safely", async () => {
  const e = await setup(),
    key = STORAGE_KEY + ":fixture-person-0",
    raw = JSON.parse(e.values.get(key));
  raw.notifications[0].recipientId = "outsider";
  const bytes = JSON.stringify(raw);
  e.values.set(key, bytes);
  assert.equal((await createMockProvider(e.clock, e.adapter).load()).warning, true);
  assert.equal(e.values.get(key), bytes);
});
test("storage failure keeps notification in memory", async () => {
  const values = new Map(),
    storage = {
      getItem: (k) => values.get(k) ?? null,
      setItem: () => {
        throw new Error("quota");
      },
      removeItem: (k) => values.delete(k),
    };
  const provider = createMockProvider(
    demoClock,
    localMockStorage("fixture-person-0", () => storage),
  );
  await provider.bookSlot("fixture-slot-python", 1);
  const d = await provider.load();
  assert.equal(d.warning, true);
  assert.equal(d.notifications.length, 1);
});
test("agenda is sorted, unique, role-aware and cancellation-safe", async () => {
  const e = await setup();
  let d = await e.provider.load(),
    items = getAgenda(d, e.clock.now());
  assert.equal(items.length, 2);
  assert.equal(new Set(items.map((i) => i.booking.id)).size, 2);
  assert.equal(items[0].role, "learn");
  assert.equal(items[1].role, "teach");
  assert.equal(
    items.every((i) => i.today),
    true,
  );
  await e.provider.cancelBooking(e.b.id, 1);
  assert.equal(
    getAgenda(await e.provider.load(), e.clock.now()).some((i) => i.booking.id === e.b.id),
    false,
  );
});
test("agenda proposal, pending completion and completed states", async () => {
  const e = await setup();
  await e.provider.lifecycle(e.propose());
  let d = await e.provider.load();
  assert.equal(getAgenda(d, e.clock.now()).find((i) => i.booking.id === e.b.id).response, true);
  e.setNow(e.b.endsAt);
  d = await e.provider.load();
  assert.equal(getAgenda(d, e.clock.now()).find((i) => i.booking.id === e.b.id).completion, true);
  await e.provider.lifecycle(e.command("confirm"));
  await e.provider.lifecycle(e.command("confirm", e.b.learnerId));
  d = await e.provider.load();
  assert.equal(
    getAgenda(d, e.clock.now()).find((i) => i.booking.id === e.b.id).status,
    "completed",
  );
});
test("Tashkent today includes midnight crossing independent of UTC date", async () => {
  const e = await setup();
  const d = await e.provider.load(),
    b = d.bookings.find((b) => b.id === e.b.id);
  b.startsAt = "2026-11-15T18:45:00.000Z";
  b.endsAt = "2026-11-15T19:15:00.000Z";
  const item = getAgenda(d, "2026-11-15T19:05:00.000Z").find((i) => i.booking.id === b.id);
  assert.equal(item.today, true);
});
test("deep links validate identity and preserve historical generation", async () => {
  const e = await setup();
  let d = await e.provider.load();
  const target = bookingTarget(e.b);
  assert.equal(
    resolveTarget(d, parseCalendarTarget({ ...target, generation: String(target.generation) })).id,
    e.b.id,
  );
  assert.deepEqual(parseCalendarTarget({ booking: "../../secret", generation: 1 }), {});
  assert.equal(resolveTarget(d, target, "outsider"), null);
  await e.provider.cancelBooking(e.b.id, 1);
  await e.provider.bookSlot(e.b.slotId, 2);
  d = await e.provider.load();
  assert.equal(resolveTarget(d, target).status, "cancelled");
  assert.equal(resolveTarget(d, { ...target, generation: 99 }), null);
});

for (const version of [1, 2, 3])
  test("explicit envelope " + version + " upgrade preserves valid data", async () => {
    const e = await setup(),
      key = STORAGE_KEY + ":fixture-person-0";
    await e.provider.createTeachingSlot({
      skill: "Figma",
      date: "2026-11-14",
      time: "10:00",
      duration: 30,
      description: "preserve",
    });
    const raw = JSON.parse(e.values.get(key));
    raw.version = version;
    delete raw.notifications;
    if (version === 1) {
      delete raw.bookings;
      delete raw.slotStates;
      delete raw.proposals;
      delete raw.confirmations;
      delete raw.reports;
    }
    if (version === 2) {
      delete raw.proposals;
      delete raw.confirmations;
      delete raw.reports;
    }
    e.values.set(key, JSON.stringify(raw));
    const provider = createMockProvider(e.clock, e.adapter);
    const before = await provider.load();
    assert.equal(
      before.slots.some((s) => s.description === "preserve"),
      true,
    );
    if (version === 1) await provider.bookSlot("fixture-slot-python", 1);
    else await provider.cancelBooking(e.b.id, 1);
    assert.equal(JSON.parse(e.values.get(key)).version, 4);
    assert.equal(
      (await provider.load()).slots.some((s) => s.description === "preserve"),
      true,
    );
  });

test("deep link rejects coercible nonnumeric parameter types", () => {
  for (const generation of [true, [1], {}, null, "1.2", "-1"])
    assert.deepEqual(parseCalendarTarget({ booking: "fixture-booking-1", generation }), {});
});
