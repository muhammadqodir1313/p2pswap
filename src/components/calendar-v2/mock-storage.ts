import type { TeachingSlot, MockState, LessonBooking } from "./model.ts";
export const STORAGE_KEY = "peerswap:calendar-v2:mock:v1";
export interface MockStorage {
  read(): TeachingSlot[];
  write(slots: TeachingSlot[]): void;
  reset(): void;
  readState?(): MockState;
  writeState?(state: MockState): void;
}
export function validStoredSlot(s: unknown, owner: string): s is TeachingSlot {
  if (!s || typeof s !== "object") return false;
  const v = s as TeachingSlot;
  const start = Date.parse(v.startsAt),
    end = Date.parse(v.endsAt);
  return (
    typeof v.id === "string" &&
    /^mock_[a-zA-Z0-9_-]+$/.test(v.id) &&
    v.teacherId === owner &&
    typeof v.skill === "string" &&
    v.skill.length > 0 &&
    v.skill.length <= 80 &&
    typeof v.startsAt === "string" &&
    typeof v.endsAt === "string" &&
    Number.isFinite(start) &&
    Number.isFinite(end) &&
    new Date(start).toISOString() === v.startsAt &&
    new Date(end).toISOString() === v.endsAt &&
    (end - start) % 60_000 === 0 &&
    end - start >= 900_000 &&
    end - start <= 7_200_000 &&
    v.status === "open" &&
    v.capacity === 1 &&
    v.version === 1 &&
    (v.description === undefined ||
      (typeof v.description === "string" && v.description.length <= 280))
  );
}
export function localMockStorage(
  owner: string,
  storage: () => Pick<Storage, "getItem" | "setItem" | "removeItem"> = () => localStorage,
): MockStorage {
  const key = STORAGE_KEY + ":" + encodeURIComponent(owner);
  let revision: string | null = null;
  function readState(): MockState {
    const raw = storage().getItem(key);
    revision = raw;
    if (!raw) return { slots: [], bookings: [], slotStates: [] };
    const value = JSON.parse(raw);
    if (
      !value ||
      ![1, 2, 3, 4].includes(value.version) ||
      !Array.isArray(value.slots) ||
      !value.slots.every((s: unknown) => validStoredSlot(s, owner)) ||
      new Set(value.slots.map((s: TeachingSlot) => s.id)).size !== value.slots.length
    )
      throw new Error("storage");
    if (value.version === 1) return { slots: value.slots, bookings: [], slotStates: [] };
    if (
      !Array.isArray(value.bookings) ||
      !Array.isArray(value.slotStates) ||
      !value.bookings.every(
        (b: LessonBooking) =>
          b &&
          typeof b.id === "string" &&
          /^(booking_|fixture-booking-)/.test(b.id) &&
          typeof b.slotId === "string" &&
          typeof b.teacherId === "string" &&
          typeof b.learnerId === "string" &&
          b.teacherId !== b.learnerId &&
          [b.teacherId, b.learnerId].includes(owner) &&
          Number.isSafeInteger(b.generation) &&
          b.generation > 0 &&
          ["booked", "completed", "cancelled"].includes(b.status) &&
          validInstant(b.startsAt) &&
          validInstant(b.endsAt) &&
          Date.parse(b.endsAt) > Date.parse(b.startsAt) &&
          validInstant(b.createdAt) &&
          (b.status !== "cancelled" ||
            (validInstant(b.cancelledAt) &&
              [b.teacherId, b.learnerId].includes(b.cancelledBy ?? ""))),
      ) ||
      !value.slotStates.every(
        (s: TeachingSlot) =>
          s &&
          typeof s.id === "string" &&
          validInstant(s.startsAt) &&
          validInstant(s.endsAt) &&
          Date.parse(s.endsAt) > Date.parse(s.startsAt) &&
          Number.isSafeInteger(s.version) &&
          s.version > 0 &&
          ["open", "booked"].includes(s.status) &&
          (s.status === "open"
            ? s.currentBookingId === undefined
            : typeof s.currentBookingId === "string"),
      ) ||
      new Set(value.bookings.map((b: LessonBooking) => b.id)).size !== value.bookings.length ||
      new Set(value.slotStates.map((s: TeachingSlot) => s.id)).size !== value.slotStates.length
    )
      throw new Error("storage");
    if (value.version >= 3 && !validLifecycle(value)) throw new Error("storage");
    if (value.version === 4 && !validNotifications(value.notifications)) throw new Error("storage");
    return {
      slots: value.slots,
      bookings: value.bookings,
      slotStates: value.slotStates,
      proposals: value.proposals ?? [],
      confirmations: value.confirmations ?? [],
      reports: value.reports ?? [],
      notifications: value.notifications ?? [],
    };
  }
  function writeState(state: MockState) {
    if (storage().getItem(key) !== revision) throw new Error("staleStorage");
    const raw = JSON.stringify({
      version: 4,
      notifications: [],
      proposals: [],
      confirmations: [],
      reports: [],
      ...state,
    });
    storage().setItem(key, raw);
    revision = raw;
  }
  return {
    read() {
      return readState().slots;
    },
    write(slots) {
      const state = readState();
      writeState({ ...state, slots });
    },
    readState,
    writeState,
    reset() {
      storage().removeItem(key);
      revision = null;
    },
  };
}
function validInstant(value: unknown): value is string {
  return (
    typeof value === "string" &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString() === value
  );
}

function validLifecycle(value: MockState) {
  const validRef = (v: { bookingId: string; generation: number }) =>
    v && typeof v.bookingId === "string" && Number.isSafeInteger(v.generation) && v.generation > 0;
  return (
    Array.isArray(value.proposals) &&
    Array.isArray(value.confirmations) &&
    Array.isArray(value.reports) &&
    value.proposals.every(
      (p) =>
        validRef(p) &&
        typeof p.id === "string" &&
        typeof p.proposerId === "string" &&
        typeof p.recipientId === "string" &&
        p.proposerId !== p.recipientId &&
        [
          p.originalStart,
          p.originalEnd,
          p.proposedStart,
          p.proposedEnd,
          p.createdAt,
          p.expiresAt,
        ].every(validInstant) &&
        Date.parse(p.proposedEnd) > Date.parse(p.proposedStart) &&
        Date.parse(p.originalEnd) > Date.parse(p.originalStart) &&
        Date.parse(p.proposedEnd) - Date.parse(p.proposedStart) ===
          Date.parse(p.originalEnd) - Date.parse(p.originalStart) &&
        Date.parse(p.expiresAt) ===
          Math.min(Date.parse(p.createdAt) + 6 * 3_600_000, Date.parse(p.originalStart)) &&
        ["pending", "accepted", "rejected", "expired"].includes(p.status) &&
        (p.status === "pending" || validInstant(p.resolvedAt)),
    ) &&
    value.confirmations.every(
      (c) =>
        validRef(c) &&
        typeof c.participantId === "string" &&
        validInstant(c.confirmedAt) &&
        c.state === "confirmed",
    ) &&
    value.reports.every(
      (r) =>
        validRef(r) &&
        typeof r.id === "string" &&
        typeof r.reporterId === "string" &&
        typeof r.reportedId === "string" &&
        r.reporterId !== r.reportedId &&
        validInstant(r.createdAt) &&
        r.status === "reported",
    ) &&
    new Set(value.proposals.map((p) => p.id)).size === value.proposals.length &&
    new Set(value.proposals.filter((p) => p.status === "pending").map((p) => p.bookingId)).size ===
      value.proposals.filter((p) => p.status === "pending").length &&
    new Set(value.reports.map((r) => r.id)).size === value.reports.length &&
    new Set(value.confirmations.map((c) => c.bookingId + ":" + c.participantId)).size ===
      value.confirmations.length &&
    new Set(value.reports.map((r) => r.bookingId + ":" + r.reporterId)).size ===
      value.reports.length
  );
}

function validNotifications(value: unknown): boolean {
  if (!Array.isArray(value)) return false;
  return (
    value.every(
      (n) =>
        n &&
        typeof n.id === "string" &&
        n.id === "calendar-v2-mock:" + n.deduplicationKey &&
        n.source === "calendar-v2-mock" &&
        typeof n.recipientId === "string" &&
        typeof n.bookingId === "string" &&
        typeof n.slotId === "string" &&
        Number.isSafeInteger(n.bookingGeneration) &&
        n.bookingGeneration > 0 &&
        ["booking", "cancellation", "rescheduling", "completion", "noShow", "reminder"].includes(
          n.category,
        ) &&
        [
          "bookingCreated",
          "bookingCancelled",
          "rescheduleProposed",
          "rescheduleAccepted",
          "rescheduleRejected",
          "completionRequested",
          "noShowReported",
          "lessonReminder",
        ].includes(n.eventType) &&
        validInstant(n.createdAt) &&
        (n.readAt === undefined || validInstant(n.readAt)) &&
        (n.scheduledFor === undefined || validInstant(n.scheduledFor)),
    ) && new Set(value.map((n) => n.id)).size === value.length
  );
}
