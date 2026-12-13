import type {
  CalendarSnapshot,
  MockState,
  LessonBooking,
  CalendarEventType,
  CalendarNotification,
} from "./model.ts";
export function addNotice(
  state: MockState,
  b: LessonBooking,
  eventType: CalendarEventType,
  recipientId: string,
  key: string,
  now: string,
  proposalId?: string,
  scheduledFor?: string,
) {
  state.notifications ??= [];
  const id = "calendar-v2-mock:" + key;
  if (state.notifications.some((n) => n.id === id)) return;
  const category =
    eventType === "bookingCreated"
      ? "booking"
      : eventType === "bookingCancelled"
        ? "cancellation"
        : eventType.startsWith("reschedule")
          ? "rescheduling"
          : eventType === "completionRequested"
            ? "completion"
            : eventType === "noShowReported"
              ? "noShow"
              : "reminder";
  state.notifications.push({
    id,
    recipientId,
    category,
    eventType,
    bookingId: b.id,
    bookingGeneration: b.generation,
    slotId: b.slotId,
    createdAt: now,
    deduplicationKey: key,
    source: "calendar-v2-mock",
    ...(proposalId ? { relatedProposalId: proposalId } : {}),
    ...(scheduledFor ? { scheduledFor } : {}),
  });
}
export function transitionNotices(
  before: CalendarSnapshot,
  after: CalendarSnapshot,
  state: MockState,
  now: string,
) {
  for (const b of after.bookings) {
    const old = before.bookings.find((v) => v.id === b.id);
    if (!old) addNotice(state, b, "bookingCreated", b.teacherId, b.id + ":created", now);
    if (old && old.status !== "cancelled" && b.status === "cancelled")
      addNotice(
        state,
        b,
        "bookingCancelled",
        b.cancelledBy === b.teacherId ? b.learnerId : b.teacherId,
        b.id + ":cancelled",
        now,
      );
  }
  for (const p of after.proposals ?? []) {
    const old = before.proposals?.find((v) => v.id === p.id),
      b = after.bookings.find((b) => b.id === p.bookingId)!;
    if (!old)
      addNotice(
        state,
        b,
        "rescheduleProposed",
        p.recipientId,
        p.id + ":proposed",
        now,
        p.id,
        p.proposedStart,
      );
    else if (old.status === "pending" && ["accepted", "rejected"].includes(p.status))
      addNotice(
        state,
        b,
        p.status === "accepted" ? "rescheduleAccepted" : "rescheduleRejected",
        p.proposerId,
        p.id + ":" + p.status,
        now,
        p.id,
        p.proposedStart,
      );
  }
  for (const c of after.confirmations ?? [])
    if (
      !before.confirmations?.some(
        (v) => v.bookingId === c.bookingId && v.participantId === c.participantId,
      )
    ) {
      const b = after.bookings.find((b) => b.id === c.bookingId)!;
      const other = c.participantId === b.teacherId ? b.learnerId : b.teacherId;
      if (
        !after.confirmations?.some((v) => v.bookingId === c.bookingId && v.participantId === other)
      )
        addNotice(
          state,
          b,
          "completionRequested",
          other,
          b.id + ":confirm:" + c.participantId,
          now,
        );
    }
  for (const r of after.reports ?? [])
    if (!before.reports?.some((v) => v.id === r.id)) {
      const b = after.bookings.find((b) => b.id === r.bookingId)!;
      addNotice(state, b, "noShowReported", r.reportedId, r.id, now);
    }
}
export function evaluateReminders(data: CalendarSnapshot, state: MockState, now: string) {
  const count = state.notifications?.length ?? 0;
  for (const b of data.bookings)
    if (
      b.status === "booked" &&
      Date.parse(now) >= Date.parse(b.startsAt) - 900_000 &&
      Date.parse(now) < Date.parse(b.startsAt)
    )
      for (const recipient of [b.teacherId, b.learnerId])
        addNotice(
          state,
          b,
          "lessonReminder",
          recipient,
          [b.id, b.generation, recipient, b.startsAt, "reminder"].join(":"),
          now,
          undefined,
          b.startsAt,
        );
  return count !== (state.notifications?.length ?? 0);
}
export function visibleNotifications(data: CalendarSnapshot, recipient: string, now: string) {
  return (data.notifications ?? [])
    .filter(
      (n) =>
        n.recipientId === recipient &&
        (n.eventType !== "lessonReminder" ||
          data.bookings.some(
            (b) =>
              b.id === n.bookingId &&
              b.generation === n.bookingGeneration &&
              b.status === "booked" &&
              b.startsAt === n.scheduledFor &&
              Date.parse(now) >= Date.parse(b.startsAt) - 900_000 &&
              Date.parse(now) < Date.parse(b.startsAt),
          )),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
}
