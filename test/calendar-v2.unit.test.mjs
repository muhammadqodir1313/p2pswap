import { test } from "node:test";
import assert from "node:assert/strict";
import { monday, wallDay, segment, DAY, timeLabel } from "../src/components/calendar-v2/time.ts";
import { mockCalendarProvider, visibleSlots } from "../src/components/calendar-v2/mock-provider.ts";
test("Tashkent dates cross UTC midnight and weeks start Monday", () => {
  assert.equal(new Date(wallDay("2026-11-15T20:00:00Z")).toISOString(), "2026-11-16T00:00:00.000Z");
  assert.equal(new Date(monday("2026-11-15T20:00:00Z")).toISOString(), "2026-11-16T00:00:00.000Z");
  assert.equal(timeLabel("2026-11-13T04:00:00Z"), "09:00");
});
test("midnight events split across days without clipping duration", () => {
  const day = Date.UTC(2026, 10, 13);
  assert.deepEqual(segment("2026-11-13T18:45:00Z", "2026-11-13T19:15:00Z", day), {
    top: 1425,
    duration: 15,
  });
  assert.deepEqual(segment("2026-11-13T18:45:00Z", "2026-11-13T19:15:00Z", day + DAY), {
    top: 0,
    duration: 15,
  });
});
test("mock views isolate public open lessons from personal bookings", async () => {
  const data = await mockCalendarProvider.load();
  assert.deepEqual(
    visibleSlots(data, "recommended").map((s) => s.skill),
    ["Python"],
  );
  assert.deepEqual(
    visibleSlots(data, "all").map((s) => s.skill),
    ["Python", "React"],
  );
  assert.deepEqual(
    visibleSlots(data, "mine").map((s) => s.skill),
    ["Figma"],
  );
  data.slots.length = 0;
  assert.equal((await mockCalendarProvider.load()).slots.length, 3);
});
test("aborted mock loads reject", async () => {
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(mockCalendarProvider.load(controller.signal));
});

import {
  createMockProvider,
  demoClock,
  realClock,
} from "../src/components/calendar-v2/mock-provider.ts";
import { localMockStorage, STORAGE_KEY } from "../src/components/calendar-v2/mock-storage.ts";
import { validateDraft, parseWall } from "../src/components/calendar-v2/calendar-validation.ts";
const owner = "fixture-person-0";
const draft = {
  skill: "Figma",
  date: "2026-11-14",
  time: "10:00",
  duration: 30,
  description: "Example",
};
function backing() {
  const values = new Map();
  return {
    values,
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v),
    removeItem: (k) => values.delete(k),
  };
}
function setup() {
  const store = backing();
  const adapter = localMockStorage(owner, () => store);
  return { store, adapter, provider: createMockProvider(demoClock, adapter) };
}
test("creation persists through provider reinitialization without duplicate seeds", async () => {
  const { adapter, provider } = setup();
  const slot = await provider.createTeachingSlot(draft);
  const data = await createMockProvider(demoClock, adapter).load();
  assert.equal(data.slots.length, 4);
  assert.equal(data.slots.find((s) => s.id === slot.id).startsAt, "2026-11-14T05:00:00.000Z");
  assert.equal(
    visibleSlots(data, "all").some((s) => s.id === slot.id),
    false,
  );
  assert.equal(
    visibleSlots({ ...data, viewer: data.people[1] }, "all").some((s) => s.id === slot.id),
    true,
  );
});
for (const [name, patch, key] of [
  ["skill restriction", { skill: "React" }, "skill"],
  ["minimum", { duration: 14 }, "duration"],
  ["maximum", { duration: 121 }, "duration"],
  ["fractional", { duration: 15.5 }, "duration"],
  ["past", { date: "2026-11-12" }, "time"],
  ["horizon", { date: "2026-11-20", time: "09:00" }, "date"],
  ["invalid date", { date: "2026-02-30" }, "date"],
  ["invalid time", { time: "25:00" }, "date"],
  ["overlap", { date: "2026-11-13", time: "16:00" }, "time"],
  ["short buffer", { date: "2026-11-13", time: "16:49" }, "time"],
])
  test(name, async () => {
    const { provider } = setup();
    assert.ok(validateDraft({ ...draft, ...patch }, await provider.load(), provider.now)[key]);
  });
for (const duration of [15, 120])
  test("duration accepted " + duration, async () => {
    const { provider } = setup();
    await provider.createTeachingSlot({ ...draft, duration });
  });
test("exact buffer and no booking lead-time imposed on publication", async () => {
  const { provider } = setup();
  await provider.createTeachingSlot({ ...draft, date: "2026-11-13", time: "16:50" });
  await provider.createTeachingSlot({ ...draft, date: "2026-11-13", time: "09:01", duration: 15 });
});
test("midnight and Sunday boundary intervals are validated", async () => {
  const { provider } = setup();
  const slot = await provider.createTeachingSlot({ ...draft, date: "2026-11-15", time: "23:45" });
  assert.equal(slot.endsAt, "2026-11-15T19:15:00.000Z");
  assert.equal(parseWall("2026-11-15", "23:45"), Date.parse(slot.startsAt));
});
test("combined filters and normalized recommendation fallback", async () => {
  const { provider } = setup();
  const data = await provider.load();
  data.viewer.learn = ["  pYtHoN "];
  assert.equal(visibleSlots(data, "recommended").length, 1);
  const f = {
    skill: "Python",
    search: "demo b",
    date: "2026-11-13",
    duration: "45",
    language: "English",
  };
  assert.equal(visibleSlots(data, "all", provider.now, f).length, 1);
  assert.equal(visibleSlots(data, "all", provider.now, { ...f, duration: "30" }).length, 0);
  assert.equal(visibleSlots(data, "all", "2027-01-01T00:00:00Z").length, 0);
});
for (const raw of [
  "{",
  JSON.stringify({ version: 2, slots: [] }),
  JSON.stringify({ version: 1, slots: [{}] }),
])
  test("invalid storage safely retained " + raw, async () => {
    const { provider, store } = setup();
    const key = STORAGE_KEY + ":" + owner;
    store.setItem(key, raw);
    assert.equal((await provider.load()).warning, true);
    await provider.createTeachingSlot(draft);
    assert.equal(store.getItem(key), raw);
    assert.equal((await provider.load()).slots.length, 4);
  });
test("write failure keeps memory-only slot and warning", async () => {
  const store = backing();
  store.setItem = () => {
    throw new Error("quota");
  };
  const provider = createMockProvider(
    demoClock,
    localMockStorage(owner, () => store),
  );
  await provider.createTeachingSlot(draft);
  const data = await provider.load();
  assert.equal(data.slots.length, 4);
  assert.equal(data.warning, true);
});
test("mock identity isolation and scoped reset", async () => {
  const { provider, store } = setup();
  store.setItem("unrelated", "keep");
  await provider.createTeachingSlot(draft);
  assert.deepEqual(localMockStorage("other-preview", () => store).read(), []);
  await provider.reset();
  assert.equal(store.getItem("unrelated"), "keep");
  assert.equal((await provider.load()).slots.length, 3);
});
test("demo clock is fixed; real clock follows current time", () => {
  assert.equal(demoClock.now(), "2026-11-13T04:00:00.000Z");
  assert.ok(Math.abs(Date.parse(realClock.now()) - Date.now()) < 1000);
});

test("unavailable storage falls back without crashing", async () => {
  const provider = createMockProvider(
    demoClock,
    localMockStorage(owner, () => {
      throw new Error("denied");
    }),
  );
  assert.equal((await provider.load()).warning, true);
  await provider.createTeachingSlot(draft);
  assert.equal((await provider.load()).slots.length, 4);
});
test("a second provider preserves existing valid created slots", async () => {
  const { provider, adapter } = setup();
  await provider.createTeachingSlot(draft);
  const second = createMockProvider(demoClock, adapter);
  await second.createTeachingSlot({ ...draft, time: "11:00" });
  assert.equal((await createMockProvider(demoClock, adapter).load()).slots.length, 5);
});
test("whole interval horizon boundary is inclusive", async () => {
  const { provider } = setup();
  await provider.createTeachingSlot({ ...draft, date: "2026-11-20", time: "08:45", duration: 15 });
  await assert.rejects(
    provider.createTeachingSlot({ ...draft, date: "2026-11-20", time: "08:46", duration: 15 }),
  );
});

import {
  bookingError,
  cancellationError,
  mySlots,
  recentHistory,
  conflicts,
} from "../src/components/calendar-v2/booking-domain.ts";
const pythonId = "fixture-slot-python";
test("book, persist, cancel, reopen and rebook keep separate generations", async () => {
  const { provider, adapter } = setup();
  const before = await provider.load();
  const slot = before.slots.find((s) => s.id === pythonId);
  const first = await provider.bookSlot(pythonId, slot.version);
  assert.notEqual(first.id, slot.id);
  let data = await createMockProvider(demoClock, adapter).load();
  assert.equal(data.slots.find((s) => s.id === pythonId).currentBookingId, first.id);
  assert.equal(
    visibleSlots(data, "all").some((s) => s.id === pythonId),
    false,
  );
  assert.equal(mySlots(data, "learn").length, 1);
  await provider.cancelBooking(first.id, first.generation);
  data = await provider.load();
  assert.equal(data.slots.length, 3);
  assert.equal(data.slots.find((s) => s.id === pythonId).status, "open");
  assert.equal(recentHistory(data, provider.now, "learn").length, 1);
  const second = await provider.bookSlot(pythonId, 2);
  assert.notEqual(first.id, second.id);
  await assert.rejects(provider.cancelBooking(first.id, first.generation));
  data = await createMockProvider(demoClock, adapter).load();
  assert.equal(data.slots.find((s) => s.id === pythonId).currentBookingId, second.id);
  assert.equal(data.bookings.find((b) => b.id === first.id).status, "cancelled");
});
test("teacher may cancel seeded booking, clearing its reference", async () => {
  const { provider } = setup();
  await provider.cancelBooking("fixture-booking-1", 1);
  const slot = (await provider.load()).slots.find((s) => s.skill === "Figma");
  assert.equal(slot.currentBookingId, undefined);
  assert.equal(slot.version, 2);
  assert.equal(slot.status, "open");
  await assert.rejects(provider.cancelBooking("fixture-booking-1", 1));
});
test("self booking, missing slot and rapid duplicate booking rejected", async () => {
  const { provider } = setup();
  await assert.rejects(provider.bookSlot("missing", 1));
  const own = await provider.createTeachingSlot(draft);
  await assert.rejects(provider.bookSlot(own.id, 1), /selfBooking/);
  const results = await Promise.allSettled([
    provider.bookSlot(pythonId, 1),
    provider.bookSlot(pythonId, 1),
  ]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  await assert.rejects(provider.bookSlot(pythonId, 1));
});
for (const [offset, accepted] of [
  [15, true],
  [14, false],
  [0, false],
])
  test("booking lead time " + offset, async () => {
    const { adapter } = setup();
    const start = Date.parse("2026-11-13T06:00:00Z");
    const clock = { mode: "demo", now: () => new Date(start - offset * 60_000).toISOString() };
    const provider = createMockProvider(clock, adapter);
    if (accepted) await provider.bookSlot(pythonId, 1);
    else await assert.rejects(provider.bookSlot(pythonId, 1), /leadError/);
  });
for (const [offset, accepted] of [
  [15, true],
  [14, false],
  [0, false],
])
  test("cancellation cutoff " + offset, async () => {
    const { adapter } = setup();
    let now = demoClock.now();
    const clock = { mode: "demo", now: () => now };
    const provider = createMockProvider(clock, adapter);
    const booking = await provider.bookSlot(pythonId, 1);
    now = new Date(Date.parse(booking.startsAt) - offset * 60_000).toISOString();
    if (accepted) await provider.cancelBooking(booking.id, booking.generation);
    else
      await assert.rejects(provider.cancelBooking(booking.id, booking.generation), /cancelCutoff/);
  });
test("unauthorized and stale cancellation rejected", async () => {
  const { provider } = setup();
  const data = await provider.load(),
    booking = data.bookings[0];
  data.viewer = { ...data.viewer, id: "outsider" };
  assert.equal(cancellationError(data, booking, 1, provider.now), "bookingUnavailable");
  data.viewer = (await provider.load()).viewer;
  assert.equal(cancellationError(data, booking, 99, provider.now), "bookingUnavailable");
});
for (const [label, a, b, result] of [
  ["overlap", "10:00", "10:30", true],
  ["exact earlier buffer", "09:25", "09:55", false],
  ["short earlier buffer", "09:26", "09:56", true],
  ["exact later buffer", "10:35", "11:00", false],
  ["short later buffer", "10:34", "11:00", true],
])
  test(label, () =>
    assert.equal(
      conflicts(
        "2026-11-13T10:00:00Z",
        "2026-11-13T10:30:00Z",
        "2026-11-13T" + a + ":00Z",
        "2026-11-13T" + b + ":00Z",
      ),
      result,
    ),
  );
test("booking checks owned and active learning intervals", async () => {
  const { provider } = setup();
  const data = await provider.load();
  const slot = data.slots.find((s) => s.id === pythonId);
  data.slots.push({ ...slot, id: "own-conflict", teacherId: data.viewer.id });
  assert.equal(bookingError(data, slot, 1, provider.now), "bookingConflict");
  data.slots.pop();
  data.bookings.push({
    id: "learning",
    slotId: "other",
    teacherId: "other",
    learnerId: data.viewer.id,
    startsAt: slot.startsAt,
    endsAt: slot.endsAt,
    status: "booked",
    generation: 1,
    createdAt: provider.now,
  });
  assert.equal(bookingError(data, slot, 1, provider.now), "bookingConflict");
});
test("midnight week and month neighbor conflicts", () => {
  assert.equal(
    conflicts(
      "2026-11-30T23:45:00Z",
      "2026-12-01T00:15:00Z",
      "2026-12-01T00:19:00Z",
      "2026-12-01T00:45:00Z",
    ),
    true,
  );
  assert.equal(
    conflicts(
      "2026-11-15T23:45:00Z",
      "2026-11-16T00:15:00Z",
      "2026-11-16T00:20:00Z",
      "2026-11-16T00:45:00Z",
    ),
    false,
  );
});
test("F2 storage upgrade preserves created slots", async () => {
  const { store, adapter } = setup();
  const slot = {
    id: "mock_old",
    teacherId: owner,
    skill: "Figma",
    startsAt: "2026-11-14T05:00:00.000Z",
    endsAt: "2026-11-14T05:30:00.000Z",
    status: "open",
    capacity: 1,
    version: 1,
  };
  store.setItem(STORAGE_KEY + ":" + owner, JSON.stringify({ version: 1, slots: [slot] }));
  const provider = createMockProvider(demoClock, adapter);
  await provider.bookSlot(pythonId, 1);
  const raw = JSON.parse(store.getItem(STORAGE_KEY + ":" + owner));
  assert.equal(raw.version, 4);
  assert.equal(raw.slots[0].id, "mock_old");
  assert.equal((await createMockProvider(demoClock, adapter).load()).slots.length, 4);
});
test("history 30 day window hides without deleting", async () => {
  const { provider } = setup();
  const b = await provider.bookSlot(pythonId, 1);
  await provider.cancelBooking(b.id, b.generation);
  const data = await provider.load();
  assert.equal(
    recentHistory(data, new Date(Date.parse(provider.now) + 30 * DAY).toISOString(), "all").length,
    1,
  );
  assert.equal(
    recentHistory(data, new Date(Date.parse(provider.now) + 31 * DAY).toISOString(), "all").length,
    0,
  );
  assert.equal(
    data.bookings.some((v) => v.id === b.id),
    true,
  );
});
test("role filters isolate teaching and learning", async () => {
  const { provider } = setup();
  await provider.bookSlot(pythonId, 1);
  const data = await provider.load();
  assert.equal(mySlots(data, "all").length, 2);
  assert.equal(mySlots(data, "teach").length, 1);
  assert.equal(mySlots(data, "learn").length, 1);
});
test("real-time mode uses its injected clock for booking and cancellation", async () => {
  const { adapter } = setup();
  const clock = { mode: "real", now: () => demoClock.now() };
  const provider = createMockProvider(clock, adapter);
  const b = await provider.bookSlot(pythonId, 1);
  await provider.cancelBooking(b.id, b.generation);
  assert.equal((await provider.load()).slots.find((s) => s.id === pythonId).status, "open");
});

test("latest storage state prevents stale provider booking", async () => {
  const { provider, adapter } = setup();
  await provider.load();
  await createMockProvider(demoClock, adapter).bookSlot(pythonId, 1);
  await assert.rejects(provider.bookSlot(pythonId, 1), /bookingUnavailable/);
});
test("booking storage failures remain usable in memory", async () => {
  const store = backing();
  store.setItem = () => {
    throw new Error("quota");
  };
  const provider = createMockProvider(
    demoClock,
    localMockStorage(owner, () => store),
  );
  const b = await provider.bookSlot(pythonId, 1);
  assert.equal((await provider.load()).warning, true);
  await provider.cancelBooking(b.id, b.generation);
  assert.equal((await provider.load()).bookings.find((v) => v.id === b.id).status, "cancelled");
});
test("confirmed reset removes booking overlays and preserves unrelated data", async () => {
  const { provider, store } = setup();
  store.setItem("other", "keep");
  await provider.bookSlot(pythonId, 1);
  await provider.reset();
  const data = await provider.load();
  assert.equal(data.bookings.length, 1);
  assert.equal(data.slots.find((s) => s.id === pythonId).status, "open");
  assert.equal(store.getItem("other"), "keep");
});
