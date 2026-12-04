import type { CalendarSnapshot, MockState, LifecycleCommand, LessonBooking } from "./model.ts";
import { conflicts } from "./booking-domain.ts";
export function expireProposals(state: MockState, now: string, bookings: LessonBooking[]) {
  let changed = false;
  for (const p of state.proposals ?? [])
    if (
      p.status === "pending" &&
      (Date.parse(now) >= Date.parse(p.expiresAt) ||
        bookings.find((b) => b.id === p.bookingId)?.status !== "booked")
    ) {
      p.status = "expired";
      p.resolvedAt = now;
      changed = true;
    }
  return changed;
}
export function lessonStatus(data: CalendarSnapshot, b: LessonBooking, now: string) {
  if (b.status === "cancelled") return "cancelled";
  const confirmations = (data.confirmations ?? []).filter(
    (c) => c.bookingId === b.id && c.generation === b.generation,
  );
  const reports = (data.reports ?? []).filter(
    (r) => r.bookingId === b.id && r.generation === b.generation,
  );
  // Reports always take precedence over completion claims; evidence is never removed.
  if (reports.length && confirmations.length) return "unconfirmed";
  if (reports.length) return "reported";
  if (confirmations.length === 2) return "completed";
  if (confirmations.length === 1) return "waitingOther";
  return Date.parse(now) >= Date.parse(b.endsAt) ? "waitingConfirmation" : "scheduled";
}
export function scheduleConflict(
  data: CalendarSnapshot,
  b: LessonBooking,
  actor: string,
  start: string,
  end: string,
) {
  const intervals = new Map<string, { startsAt: string; endsAt: string }>();
  for (const slot of data.slots)
    if (slot.id !== b.slotId && slot.teacherId === actor) intervals.set(slot.id, slot);
  for (const booking of data.bookings)
    if (
      booking.id !== b.id &&
      booking.slotId !== b.slotId &&
      booking.status !== "cancelled" &&
      [booking.teacherId, booking.learnerId].includes(actor)
    )
      intervals.set(booking.slotId, booking);
  return [...intervals.values()].some((s) => conflicts(start, end, s.startsAt, s.endsAt));
}
export function applyLifecycle(
  state: MockState,
  data: CalendarSnapshot,
  c: LifecycleCommand,
  now: string,
) {
  const fail = (key = "lifecycleError"): never => {
    throw new Error(key);
  };
  const b = data.bookings.find((b) => b.id === c.bookingId);
  if (
    !b ||
    b.generation !== c.generation ||
    b.status === "cancelled" ||
    ![b.teacherId, b.learnerId].includes(c.actorId)
  )
    return fail();
  const slot = data.slots.find((s) => s.id === b.slotId);
  if (!slot || slot.currentBookingId !== b.id || slot.version !== b.generation) return fail();
  state.proposals ??= [];
  state.confirmations ??= [];
  state.reports ??= [];
  const proposals = state.proposals,
    confirmations = state.confirmations,
    reports = state.reports;
  const same = (v: { bookingId: string; generation: number }) =>
    v.bookingId === b.id && v.generation === b.generation;
  const valid = (start: string, end: string) => {
    if (
      !Number.isFinite(Date.parse(start)) ||
      !Number.isFinite(Date.parse(end)) ||
      new Date(start).toISOString() !== start ||
      new Date(end).toISOString() !== end ||
      Date.parse(start) <= Date.parse(now) ||
      Date.parse(end) - Date.parse(start) !== Date.parse(b.endsAt) - Date.parse(b.startsAt)
    )
      fail("proposalTimeError");
  };
  if (c.action === "propose") {
    if (b.status !== "booked" || Date.parse(b.startsAt) - Date.parse(now) < 900_000)
      fail("proposalCutoff");
    if (proposals.some((p) => same(p) && p.status === "pending")) fail("pendingProposalError");
    valid(c.start, c.end);
    if (c.start === b.startsAt) fail("proposalTimeError");
    if (scheduleConflict(data, b, c.actorId, c.start, c.end)) fail("bookingConflict");
    proposals.push({
      id: "proposal_" + crypto.randomUUID(),
      bookingId: b.id,
      generation: b.generation,
      proposerId: c.actorId,
      recipientId: c.actorId === b.teacherId ? b.learnerId : b.teacherId,
      originalStart: b.startsAt,
      originalEnd: b.endsAt,
      proposedStart: c.start,
      proposedEnd: c.end,
      createdAt: now,
      expiresAt: new Date(
        Math.min(Date.parse(now) + 6 * 3_600_000, Date.parse(b.startsAt)),
      ).toISOString(),
      status: "pending",
    });
  } else if (c.action === "accept" || c.action === "reject") {
    const p = proposals.find((p) => p.id === c.proposalId);
    if (
      !p ||
      !same(p) ||
      p.status !== "pending" ||
      Date.parse(now) >= Date.parse(p.expiresAt) ||
      p.recipientId !== c.actorId ||
      b.status !== "booked" ||
      p.originalStart !== b.startsAt ||
      p.originalEnd !== b.endsAt
    )
      fail();
    if (c.action === "accept") {
      valid(p!.proposedStart, p!.proposedEnd);
      if (
        [b.teacherId, b.learnerId].some((actor) =>
          scheduleConflict(data, b, actor, p!.proposedStart, p!.proposedEnd),
        )
      )
        fail("bookingConflict");
      const updated = { ...b, startsAt: p!.proposedStart, endsAt: p!.proposedEnd };
      state.bookings = state.bookings.filter((v) => v.id !== b.id);
      state.bookings.push(updated);
      state.slotStates = state.slotStates.filter((v) => v.id !== b.slotId);
      state.slotStates.push({
        id: b.slotId,
        version: b.generation,
        status: "booked",
        currentBookingId: b.id,
        startsAt: updated.startsAt,
        endsAt: updated.endsAt,
      });
    }
    p!.status = c.action === "accept" ? "accepted" : "rejected";
    p!.resolvedAt = now;
  } else if (c.action === "confirm") {
    if (
      Date.parse(now) < Date.parse(b.endsAt) ||
      confirmations.some((v) => same(v) && v.participantId === c.actorId)
    )
      fail("confirmationError");
    confirmations.push({
      bookingId: b.id,
      generation: b.generation,
      participantId: c.actorId,
      confirmedAt: now,
      state: "confirmed",
    });
    if (confirmations.filter(same).length === 2) {
      state.bookings = state.bookings.filter((v) => v.id !== b.id);
      state.bookings.push({ ...b, status: "completed" });
    }
  } else {
    if (
      Date.parse(now) < Date.parse(b.startsAt) ||
      reports.some((v) => same(v) && v.reporterId === c.actorId)
    )
      fail("noShowError");
    reports.push({
      id: "noshow_" + crypto.randomUUID(),
      bookingId: b.id,
      generation: b.generation,
      reporterId: c.actorId,
      reportedId: c.actorId === b.teacherId ? b.learnerId : b.teacherId,
      createdAt: now,
      status: "reported",
    });
  }
}
