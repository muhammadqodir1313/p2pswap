import { test } from "node:test";
import assert from "node:assert/strict";
import { createMockProvider, demoClock } from "../src/components/calendar-v2/mock-provider.ts";
import { localMockStorage, STORAGE_KEY } from "../src/components/calendar-v2/mock-storage.ts";
import { lessonStatus, applyLifecycle } from "../src/components/calendar-v2/calendar-lifecycle.ts";
async function setup(kind = "learn") {
  let now = demoClock.now();
  const values = new Map();
  const storage = {
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v),
    removeItem: (k) => values.delete(k),
  };
  const adapter = localMockStorage("fixture-person-0", () => storage),
    clock = { mode: "demo", now: () => now };
  const provider = createMockProvider(clock, adapter);
  const booking =
    kind === "learn"
      ? await provider.bookSlot("fixture-slot-python", 1)
      : (await provider.load()).bookings[0];
  const command = (action, actorId = booking.teacherId, extra = {}) => ({
    action,
    actorId,
    bookingId: booking.id,
    generation: booking.generation,
    ...extra,
  });
  const propose = (actor = booking.teacherId) =>
    command("propose", actor, {
      start: "2026-11-14T06:00:00.000Z",
      end: new Date(
        Date.parse("2026-11-14T06:00:00Z") +
          Date.parse(booking.endsAt) -
          Date.parse(booking.startsAt),
      ).toISOString(),
    });
  return { provider, adapter, clock, values, booking, command, propose, setNow: (v) => (now = v) };
}
for (const actor of ["teacher", "learner"])
  test(actor + " proposes without reserving or moving", async () => {
    const e = await setup();
    await e.provider.lifecycle(
      e.propose(actor === "teacher" ? e.booking.teacherId : e.booking.learnerId),
    );
    const d = await e.provider.load();
    assert.equal(d.bookings.find((b) => b.id === e.booking.id).startsAt, e.booking.startsAt);
    assert.equal(d.proposals[0].status, "pending");
  });
for (const action of ["propose", "confirm", "noShow"])
  test("outsider " + action + " rejected", async () => {
    const e = await setup();
    e.setNow(e.booking.endsAt);
    await assert.rejects(
      e.provider.lifecycle(
        action === "propose" ? e.propose("outsider") : e.command(action, "outsider"),
      ),
    );
  });
for (const action of ["propose", "confirm", "noShow"])
  test("cancelled booking " + action + " rejected", async () => {
    const e = await setup();
    await e.provider.cancelBooking(e.booking.id, 1);
    e.setNow(e.booking.endsAt);
    await assert.rejects(
      e.provider.lifecycle(action === "propose" ? e.propose() : e.command(action)),
    );
  });
for (const [minutes, ok] of [
  [15, true],
  [14, false],
])
  test("proposal cutoff " + minutes, async () => {
    const e = await setup();
    e.setNow(new Date(Date.parse(e.booking.startsAt) - minutes * 60_000).toISOString());
    if (ok) await e.provider.lifecycle(e.propose());
    else await assert.rejects(e.provider.lifecycle(e.propose()));
  });
test("duplicate, same-time and duration-changing proposals rejected", async () => {
  const e = await setup();
  await assert.rejects(
    e.provider.lifecycle({ ...e.propose(), start: e.booking.startsAt, end: e.booking.endsAt }),
  );
  await assert.rejects(e.provider.lifecycle({ ...e.propose(), end: "2026-11-14T06:15:00.000Z" }));
  await e.provider.lifecycle(e.propose());
  await assert.rejects(e.provider.lifecycle(e.propose()));
});
for (const which of ["six-hour", "original-start"])
  test(which + " expiration exact boundary persists", async () => {
    const e = await setup(which === "six-hour" ? "teach" : "learn");
    await e.provider.lifecycle(e.propose());
    const p = (await e.provider.load()).proposals[0];
    e.setNow(p.expiresAt);
    const data = await e.provider.load();
    assert.equal(data.proposals[0].status, "expired");
    assert.equal(data.bookings.find((b) => b.id === e.booking.id).startsAt, e.booking.startsAt);
    await assert.rejects(
      e.provider.lifecycle(e.command("accept", p.recipientId, { proposalId: p.id })),
    );
    assert.equal(
      (await createMockProvider(e.clock, e.adapter).load()).proposals[0].status,
      "expired",
    );
  });
for (const action of ["accept", "reject"])
  test("recipient " + action + " and proposer restriction", async () => {
    const e = await setup();
    await e.provider.lifecycle(e.propose());
    const p = (await e.provider.load()).proposals[0];
    await assert.rejects(
      e.provider.lifecycle(e.command(action, p.proposerId, { proposalId: p.id })),
    );
    await e.provider.lifecycle(e.command(action, p.recipientId, { proposalId: p.id }));
    const data = await createMockProvider(e.clock, e.adapter).load();
    assert.equal(data.proposals[0].status, action === "accept" ? "accepted" : "rejected");
    const b = data.bookings.find((b) => b.id === e.booking.id),
      s = data.slots.find((s) => s.id === b.slotId);
    assert.equal(b.startsAt, action === "accept" ? p.proposedStart : p.originalStart);
    assert.equal(s.startsAt, b.startsAt);
    assert.equal(b.generation, 1);
    await assert.rejects(
      e.provider.lifecycle(e.command(action, p.recipientId, { proposalId: p.id })),
    );
  });
test("accept rechecks new commitments", async () => {
  const e = await setup();
  await e.provider.lifecycle(e.propose());
  const p = (await e.provider.load()).proposals[0];
  await e.provider.createTeachingSlot({
    skill: "Figma",
    date: "2026-11-14",
    time: "11:00",
    duration: 30,
    description: "",
  });
  await assert.rejects(
    e.provider.lifecycle(e.command("accept", p.recipientId, { proposalId: p.id })),
    /bookingConflict/,
  );
  assert.equal(
    (await e.provider.load()).bookings.find((b) => b.id === e.booking.id).startsAt,
    p.originalStart,
  );
});
test("proposals are not reserved", async () => {
  const e = await setup();
  await e.provider.lifecycle(e.propose(e.booking.learnerId));
  await e.provider.createTeachingSlot({
    skill: "Figma",
    date: "2026-11-14",
    time: "11:00",
    duration: 30,
    description: "",
  });
});
test("acceptance checks teacher schedule and exact buffer", async () => {
  const e = await setup();
  await e.provider.lifecycle(e.propose());
  const d = await e.provider.load(),
    p = d.proposals[0];
  for (const [gap, ok] of [
    [4, false],
    [5, true],
  ]) {
    const data = structuredClone(d);
    data.slots.push({
      id: "other",
      teacherId: e.booking.teacherId,
      skill: "Python",
      startsAt: new Date(Date.parse(p.proposedEnd) + gap * 60_000).toISOString(),
      endsAt: new Date(Date.parse(p.proposedEnd) + (gap + 30) * 60_000).toISOString(),
      status: "open",
      capacity: 1,
      version: 1,
    });
    const state = {
      slots: [],
      bookings: [],
      slotStates: [],
      proposals: structuredClone(d.proposals),
    };
    const call = () =>
      applyLifecycle(
        state,
        data,
        e.command("accept", p.recipientId, { proposalId: p.id }),
        e.clock.now(),
      );
    if (ok) assert.doesNotThrow(call);
    else assert.throws(call, /bookingConflict/);
  }
});
test("midnight cross-week move has unchanged duration and identity", async () => {
  const e = await setup();
  await e.provider.lifecycle({
    ...e.propose(),
    start: "2026-11-15T18:45:00.000Z",
    end: "2026-11-15T19:30:00.000Z",
  });
  const p = (await e.provider.load()).proposals[0];
  await e.provider.lifecycle(e.command("accept", p.recipientId, { proposalId: p.id }));
  assert.equal(
    (await e.provider.load()).bookings.find((b) => b.id === e.booking.id).endsAt,
    p.proposedEnd,
  );
});
test("stale proposal generation cannot affect new booking", async () => {
  const e = await setup();
  await e.provider.lifecycle(e.propose());
  const p = (await e.provider.load()).proposals[0];
  await e.provider.cancelBooking(e.booking.id, 1);
  await e.provider.bookSlot(e.booking.slotId, 2);
  await assert.rejects(
    e.provider.lifecycle(e.command("accept", p.recipientId, { proposalId: p.id })),
  );
});
test("completion exact end, dual records, duplicate and persistence", async () => {
  const e = await setup();
  await assert.rejects(e.provider.lifecycle(e.command("confirm")));
  e.setNow(e.booking.endsAt);
  await e.provider.lifecycle(e.command("confirm"));
  let d = await e.provider.load();
  assert.equal(lessonStatus(d, e.booking, e.clock.now()), "waitingOther");
  await assert.rejects(e.provider.lifecycle(e.command("confirm")));
  await e.provider.lifecycle(e.command("confirm", e.booking.learnerId));
  d = await createMockProvider(e.clock, e.adapter).load();
  assert.equal(d.confirmations.length, 2);
  assert.equal(d.bookings.find((b) => b.id === e.booking.id).status, "completed");
  assert.equal(lessonStatus(d, e.booking, e.clock.now()), "completed");
});
test("no automatic completion; late confirmations allowed", async () => {
  const e = await setup();
  e.setNow(new Date(Date.parse(e.booking.endsAt) + 25 * 3_600_000).toISOString());
  let d = await e.provider.load();
  assert.equal(lessonStatus(d, e.booking, e.clock.now()), "waitingConfirmation");
  await e.provider.lifecycle(e.command("confirm"));
  await e.provider.lifecycle(e.command("confirm", e.booking.learnerId));
  d = await e.provider.load();
  assert.equal(lessonStatus(d, e.booking, e.clock.now()), "completed");
});
test("manual no-show exact start, duplicate, disagreement and no financial fields", async () => {
  const e = await setup();
  await assert.rejects(e.provider.lifecycle(e.command("noShow")));
  e.setNow(e.booking.startsAt);
  await e.provider.lifecycle(e.command("noShow"));
  await assert.rejects(e.provider.lifecycle(e.command("noShow")));
  let d = await e.provider.load();
  assert.equal(lessonStatus(d, e.booking, e.clock.now()), "reported");
  e.setNow(e.booking.endsAt);
  await e.provider.lifecycle(e.command("confirm", e.booking.learnerId));
  await e.provider.lifecycle(e.command("confirm"));
  d = await createMockProvider(e.clock, e.adapter).load();
  assert.equal(lessonStatus(d, e.booking, e.clock.now()), "unconfirmed");
  assert.equal(d.reports.length, 1);
  assert.equal(/peercoins|peerpoint|payment/i.test(JSON.stringify(d)), false);
});
test("no-show after completion cannot be silently overwritten", async () => {
  const e = await setup();
  e.setNow(e.booking.endsAt);
  await e.provider.lifecycle(e.command("confirm"));
  await e.provider.lifecycle(e.command("confirm", e.booking.learnerId));
  await e.provider.lifecycle(e.command("noShow"));
  assert.equal(lessonStatus(await e.provider.load(), e.booking, e.clock.now()), "unconfirmed");
});
test("F3 envelope upgrades to v3 preserving bookings", async () => {
  const e = await setup();
  const key = STORAGE_KEY + ":fixture-person-0";
  const raw = JSON.parse(e.values.get(key));
  raw.version = 2;
  delete raw.proposals;
  delete raw.confirmations;
  delete raw.reports;
  e.values.set(key, JSON.stringify(raw));
  const provider = createMockProvider(e.clock, e.adapter);
  await provider.lifecycle(e.propose());
  assert.equal(JSON.parse(e.values.get(key)).version, 4);
  assert.equal(
    (await provider.load()).bookings.some((b) => b.id === e.booking.id),
    true,
  );
});

test("malformed v3 lifecycle records preserve bytes and fallback safely", async () => {
  const e = await setup();
  await e.provider.lifecycle(e.propose());
  const key = STORAGE_KEY + ":fixture-person-0",
    raw = JSON.parse(e.values.get(key));
  raw.confirmations = [
    {
      bookingId: e.booking.id,
      generation: 1,
      participantId: "outsider",
      confirmedAt: e.clock.now(),
      state: "confirmed",
    },
  ];
  const bytes = JSON.stringify(raw);
  e.values.set(key, bytes);
  const fresh = createMockProvider(e.clock, e.adapter);
  assert.equal((await fresh.load()).warning, true);
  assert.equal(e.values.get(key), bytes);
});
test("real clock mode obeys proposal expiry without timers", async () => {
  const e = await setup();
  const clock = { mode: "real", now: () => e.clock.now() },
    provider = createMockProvider(clock, e.adapter);
  await provider.lifecycle(e.propose());
  const p = (await provider.load()).proposals[0];
  e.setNow(p.expiresAt);
  assert.equal((await provider.load()).proposals[0].status, "expired");
});
test("reset clears lifecycle state only", async () => {
  const e = await setup();
  await e.provider.lifecycle(e.propose());
  e.values.set("unrelated", "keep");
  await e.provider.reset();
  const d = await e.provider.load();
  assert.equal(d.proposals.length, 0);
  assert.equal(d.confirmations.length, 0);
  assert.equal(d.reports.length, 0);
  assert.equal(e.values.get("unrelated"), "keep");
});
