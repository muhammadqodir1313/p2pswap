import { test } from "node:test";
import assert from "node:assert/strict";
import { createMockProvider, demoClock } from "../src/components/calendar-v2/mock-provider.ts";
import { localMockStorage, STORAGE_KEY } from "../src/components/calendar-v2/mock-storage.ts";
import { lessonStatus } from "../src/components/calendar-v2/calendar-lifecycle.ts";
import { getAgenda } from "../src/components/calendar-v2/calendar-agenda.ts";
import { monday, wallDay, timeLabel } from "../src/components/calendar-v2/time.ts";
import { validateDraft } from "../src/components/calendar-v2/calendar-validation.ts";

function environment(mode = "demo") {
  let now = demoClock.now();
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  const adapter = localMockStorage("fixture-person-0", () => storage);
  const clock = { mode, now: () => now };
  return {
    values,
    storage,
    adapter,
    clock,
    provider: createMockProvider(clock, adapter),
    setNow: (value) => (now = value),
    key: STORAGE_KEY + ":fixture-person-0",
  };
}
const command = (booking, action, actorId = booking.learnerId, extra = {}) => ({
  bookingId: booking.id,
  generation: booking.generation,
  actorId,
  action,
  ...extra,
});

test("canceling a pending proposal cannot revive a canceled or replacement booking", async () => {
  const e = environment();
  const first = await e.provider.bookSlot("fixture-slot-python", 1);
  await e.provider.lifecycle(
    command(first, "propose", first.learnerId, {
      start: "2026-11-14T06:00:00.000Z",
      end: "2026-11-14T06:45:00.000Z",
    }),
  );
  const proposal = (await e.provider.load()).proposals[0];
  await e.provider.cancelBooking(first.id, first.generation);
  const fresh = createMockProvider(e.clock, e.adapter);
  assert.equal((await fresh.load()).proposals[0].status, "expired");
  const second = await fresh.bookSlot(first.slotId, 2);
  await assert.rejects(
    fresh.lifecycle(command(first, "accept", first.teacherId, { proposalId: proposal.id })),
  );
  const data = await fresh.load();
  assert.equal(data.bookings.find((b) => b.id === first.id).status, "cancelled");
  assert.deepEqual(
    data.bookings.find((b) => b.id === second.id),
    second,
  );
  assert.equal(data.notifications.filter((n) => n.eventType === "rescheduleAccepted").length, 0);
});

test("clock rewind preserves completion/disagreement evidence without enabling duplicate confirmations", async () => {
  const e = environment();
  const b = await e.provider.bookSlot("fixture-slot-python", 1);
  e.setNow(b.endsAt);
  await e.provider.lifecycle(command(b, "confirm"));
  await e.provider.lifecycle(command(b, "confirm", b.teacherId));
  await e.provider.lifecycle(command(b, "noShow"));
  e.setNow(demoClock.now());
  const fresh = createMockProvider(e.clock, e.adapter);
  const data = await fresh.load();
  const booking = data.bookings.find((v) => v.id === b.id);
  assert.equal(lessonStatus(data, booking, e.clock.now()), "unconfirmed");
  assert.equal(
    getAgenda(data, e.clock.now()).find((item) => item.booking.id === b.id).status,
    "unconfirmed",
  );
  await assert.rejects(fresh.lifecycle(command(b, "confirm")), /confirmationError/);
  assert.equal((await fresh.load()).confirmations.length, 2);
});

test("invalid future envelope preserves bytes and last good in-memory records", async () => {
  const e = environment();
  const b = await e.provider.bookSlot("fixture-slot-python", 1);
  const future = JSON.stringify({ ...JSON.parse(e.values.get(e.key)), version: 99 });
  e.values.set(e.key, future);
  const data = await e.provider.load();
  assert.equal(data.warning, true);
  assert.equal(data.bookings.find((item) => item.id === b.id).status, "booked");
  await e.provider.cancelBooking(b.id, b.generation);
  assert.equal(e.values.get(e.key), future);
  assert.equal(
    (await e.provider.load()).bookings.find((item) => item.id === b.id).status,
    "cancelled",
  );
});

test("revision conflict preserves the other tab's valid storage bytes", () => {
  const e = environment();
  const other = localMockStorage("fixture-person-0", () => e.storage);
  const first = e.adapter.readState();
  const second = other.readState();
  other.writeState(second);
  const before = e.values.get(e.key);
  assert.throws(() => e.adapter.writeState(first), /staleStorage/);
  assert.equal(e.values.get(e.key), before);
});

test("failed reset preserves existing mock booking state", async () => {
  const e = environment();
  const provider = createMockProvider(e.clock, {
    ...e.adapter,
    reset() {
      throw Error("storage unavailable");
    },
  });
  const b = await provider.bookSlot("fixture-slot-python", 1);
  const before = e.values.get(e.key);
  await assert.rejects(provider.reset(), /storage unavailable/);
  assert.equal(e.values.get(e.key), before);
  assert.ok((await provider.load()).bookings.some((v) => v.id === b.id));
});

test("Tashkent year rollover and publication horizon use instants independent of host timezone", async () => {
  const e = environment();
  const data = await e.provider.load();
  const now = "2026-12-31T18:55:00.000Z";
  assert.equal(timeLabel("2026-12-31T19:00:00.000Z"), "00:00");
  assert.equal(wallDay("2026-12-31T19:00:00.000Z"), Date.UTC(2027, 0, 1));
  assert.equal(monday("2026-12-31T19:00:00.000Z"), Date.UTC(2026, 11, 28));
  const draft = {
    skill: "Figma",
    date: "2027-01-07",
    time: "23:40",
    duration: 15,
    description: "",
  };
  assert.deepEqual(validateDraft(draft, data, now), {});
  assert.equal(validateDraft({ ...draft, time: "23:41" }, data, now).date, "horizonError");
});

test("real-clock provider recreation preserves booked schedule rather than moving it with fresh seed dates", async () => {
  const e = environment("real");
  const b = await e.provider.bookSlot("fixture-slot-python", 1);
  e.setNow("2026-11-15T04:00:00.000Z");
  const data = await createMockProvider(e.clock, e.adapter).load();
  assert.equal(data.slots.find((s) => s.id === b.slotId).startsAt, b.startsAt);
  assert.deepEqual(
    data.bookings.find((v) => v.id === b.id),
    b,
  );
});
