import type {
  CalendarDataProvider,
  CalendarSnapshot,
  CalendarFilters,
  CalendarView,
  TeachingSlot,
  MockState,
} from "./model.ts";
import { snapshot, DEMO_NOW } from "./fixtures.ts";
import { validateDraft, normalizeName, parseWall } from "./calendar-validation.ts";
import { transitionNotices, evaluateReminders } from "./calendar-notifications.ts";
import { applyLifecycle, expireProposals } from "./calendar-lifecycle.ts";
import { bookingError, cancellationError } from "./booking-domain.ts";
import { localMockStorage, type MockStorage } from "./mock-storage.ts";
export type CalendarClock = { mode: "demo" | "real"; now(): string };
export const demoClock: CalendarClock = { mode: "demo", now: () => DEMO_NOW };
export const realClock: CalendarClock = { mode: "real", now: () => new Date().toISOString() };
export function createMockProvider(
  clock: CalendarClock = demoClock,
  storage?: MockStorage,
): CalendarDataProvider {
  const seed = structuredClone(snapshot);
  if (clock.mode === "real") {
    const shift =
      Math.ceil((Date.parse(clock.now()) - Date.parse(DEMO_NOW)) / 3_600_000) * 3_600_000;
    seed.slots = seed.slots.map((s) => ({
      ...s,
      startsAt: new Date(Date.parse(s.startsAt) + shift).toISOString(),
      endsAt: new Date(Date.parse(s.endsAt) + shift).toISOString(),
    }));
  }
  seed.bookings = seed.bookings.map((b) => ({
    ...b,
    startsAt: seed.slots.find((s) => s.id === b.slotId)!.startsAt,
    endsAt: seed.slots.find((s) => s.id === b.slotId)!.endsAt,
  }));
  const adapter = storage ?? localMockStorage(seed.viewer.id);
  let memory: MockState = { slots: [], bookings: [], slotStates: [] },
    warning = false,
    volatile = false;
  function hydrate(state: MockState): CalendarSnapshot {
    const bookings = [
      ...seed.bookings.filter((b) => !state.bookings.some((v) => v.id === b.id)),
      ...state.bookings,
    ];
    const slots = [...structuredClone(seed.slots), ...structuredClone(state.slots)].map((slot) => {
      const patch = state.slotStates.find((s) => s.id === slot.id);
      const next = {
        ...slot,
        ...patch,
        currentBookingId: patch ? patch.currentBookingId : slot.currentBookingId,
      };
      const active = bookings.find((b) => b.id === next.currentBookingId);
      if (
        next.status === "booked" &&
        (!active ||
          !["booked", "completed"].includes(active.status) ||
          active.slotId !== next.id ||
          active.generation !== next.version ||
          active.teacherId !== next.teacherId)
      )
        throw new Error("storage");
      if (active) {
        next.startsAt = active.startsAt;
        next.endsAt = active.endsAt;
      }
      return next;
    });
    for (const b of state.bookings) {
      const slot = slots.find((s) => s.id === b.slotId);
      if (
        !slot ||
        slot.teacherId !== b.teacherId ||
        !seed.people.some((p) => p.id === b.learnerId) ||
        (["booked", "completed"].includes(b.status) && slot.currentBookingId !== b.id)
      )
        throw new Error("storage");
    }
    if (state.slotStates.some((s) => !slots.some((v) => v.id === s.id))) throw new Error("storage");
    for (const record of [
      ...(state.proposals ?? []),
      ...(state.confirmations ?? []),
      ...(state.reports ?? []),
    ]) {
      const booking = bookings.find((b) => b.id === record.bookingId);
      if (!booking || booking.generation !== record.generation) throw new Error("storage");
      const ids = [booking.teacherId, booking.learnerId];
      if (
        "proposerId" in record &&
        (!ids.includes(record.proposerId) || !ids.includes(record.recipientId))
      )
        throw new Error("storage");
      if ("participantId" in record && !ids.includes(record.participantId))
        throw new Error("storage");
      if (
        "reporterId" in record &&
        (!ids.includes(record.reporterId) || !ids.includes(record.reportedId))
      )
        throw new Error("storage");
    }
    for (const n of state.notifications ?? []) {
      const b = bookings.find((b) => b.id === n.bookingId);
      if (
        !b ||
        b.generation !== n.bookingGeneration ||
        b.slotId !== n.slotId ||
        ![b.teacherId, b.learnerId].includes(n.recipientId)
      )
        throw new Error("storage");
    }
    return {
      ...structuredClone(seed),
      slots,
      bookings: structuredClone(bookings),
      warning,
      proposals: structuredClone(state.proposals ?? []),
      confirmations: structuredClone(state.confirmations ?? []),
      reports: structuredClone(state.reports ?? []),
      notifications: structuredClone(state.notifications ?? []),
    };
  }
  function read() {
    if (!volatile)
      try {
        const stored = adapter.readState
          ? adapter.readState()
          : { slots: adapter.read(), bookings: [], slotStates: [] };
        hydrate(stored);
        memory = structuredClone(stored);
        warning = false;
      } catch {
        warning = true;
        volatile = true;
      }
    const result = hydrate(memory);
    const expired = expireProposals(memory, clock.now(), result.bookings);
    const reminded = evaluateReminders(result, memory, clock.now());
    if (expired || reminded) {
      persist();
      return hydrate(memory);
    }
    return result;
  }
  function persist() {
    if (warning) return;
    try {
      if (adapter.writeState) adapter.writeState(memory);
      else adapter.write(memory.slots);
    } catch {
      warning = true;
      volatile = true;
    }
  }
  return {
    get now() {
      return clock.now();
    },
    async load(signal) {
      if (signal?.aborted) throw new Error("Aborted");
      return read();
    },
    async createTeachingSlot(input) {
      const errors = validateDraft(input, read(), clock.now());
      if (Object.keys(errors).length) throw new Error(Object.values(errors)[0]);
      const start = parseWall(input.date, input.time);
      const slot: TeachingSlot = {
        id: "mock_" + crypto.randomUUID(),
        teacherId: seed.viewer.id,
        skill: input.skill,
        description: input.description.trim(),
        startsAt: new Date(start).toISOString(),
        endsAt: new Date(start + input.duration * 60_000).toISOString(),
        status: "open",
        capacity: 1,
        version: 1,
      };
      memory.slots.push(slot);
      persist();
      return structuredClone(slot);
    },
    async bookSlot(slotId, version) {
      const data = read(),
        slot = data.slots.find((s) => s.id === slotId);
      const error = bookingError(data, slot, version, clock.now());
      if (error || !slot) throw new Error(error ?? "bookingUnavailable");
      const booking = {
        id: "booking_" + crypto.randomUUID(),
        slotId,
        teacherId: slot.teacherId,
        learnerId: data.viewer.id,
        startsAt: slot.startsAt,
        endsAt: slot.endsAt,
        createdAt: clock.now(),
        generation: slot.version,
        status: "booked" as const,
      };
      memory.bookings.push(booking);
      memory.slotStates = memory.slotStates.filter((s) => s.id !== slotId);
      memory.slotStates.push({
        id: slotId,
        version: slot.version,
        status: "booked",
        currentBookingId: booking.id,
        startsAt: booking.startsAt,
        endsAt: booking.endsAt,
      });
      transitionNotices(data, hydrate(memory), memory, clock.now());
      persist();
      return structuredClone(booking);
    },
    async cancelBooking(bookingId, generation) {
      const data = read(),
        booking = data.bookings.find((b) => b.id === bookingId);
      const error = cancellationError(data, booking, generation, clock.now());
      if (error || !booking) throw new Error(error ?? "bookingUnavailable");
      const cancelled = {
        ...booking,
        status: "cancelled" as const,
        cancelledAt: clock.now(),
        cancelledBy: data.viewer.id,
      };
      memory.bookings = memory.bookings.filter((b) => b.id !== bookingId);
      memory.bookings.push(cancelled);
      memory.slotStates = memory.slotStates.filter((s) => s.id !== booking.slotId);
      memory.slotStates.push({
        id: booking.slotId,
        version: generation + 1,
        status: "open",
        startsAt: booking.startsAt,
        endsAt: booking.endsAt,
      });
      transitionNotices(data, hydrate(memory), memory, clock.now());
      persist();
    },
    async lifecycle(command) {
      const data = read();
      const next = structuredClone(memory);
      applyLifecycle(next, data, command, clock.now());
      memory = next;
      transitionNotices(data, hydrate(memory), memory, clock.now());
      persist();
    },
    async markNotificationRead(id, recipientId) {
      read();
      const notice = memory.notifications?.find(
        (n) => n.id === id && n.recipientId === recipientId,
      );
      if (!notice) throw new Error("lifecycleError");
      notice.readAt ??= clock.now();
      persist();
    },
    async reset() {
      adapter.reset();
      memory = { slots: [], bookings: [], slotStates: [] };
      warning = false;
      volatile = false;
    },
  };
}
export const mockCalendarProvider = createMockProvider();
// No skill IDs exist in this fixture model; normalized names are the mock-only fallback.
export function visibleSlots(
  data: CalendarSnapshot,
  view: CalendarView,
  now = DEMO_NOW,
  filters?: CalendarFilters,
) {
  return data.slots
    .filter((s) =>
      view === "mine"
        ? s.teacherId === data.viewer.id ||
          data.bookings.some(
            (b) => b.slotId === s.id && b.learnerId === data.viewer.id && b.status !== "cancelled",
          )
        : s.status === "open" &&
          s.teacherId !== data.viewer.id &&
          Date.parse(s.startsAt) > Date.parse(now) &&
          (view === "all" ||
            data.viewer.learn.some((skill) => normalizeName(skill) === normalizeName(s.skill))),
    )
    .filter((s) => {
      if (!filters || view === "mine") return true;
      const teacher = data.people.find((p) => p.id === s.teacherId);
      return (
        (!filters.skill || s.skill === filters.skill) &&
        (!filters.search ||
          normalizeName(s.skill + " " + teacher?.name).includes(normalizeName(filters.search))) &&
        (!filters.date ||
          new Date(Date.parse(s.startsAt) + 18_000_000).toISOString().slice(0, 10) ===
            filters.date) &&
        (!filters.duration ||
          (Date.parse(s.endsAt) - Date.parse(s.startsAt)) / 60_000 === Number(filters.duration)) &&
        (!filters.language || teacher?.languages?.includes(filters.language))
      );
    });
}
