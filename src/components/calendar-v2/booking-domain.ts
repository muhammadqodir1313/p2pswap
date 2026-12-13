import type { CalendarSnapshot, TeachingSlot, LessonBooking, MyRole } from "./model.ts";
export function conflicts(start: string, end: string, otherStart: string, otherEnd: string) {
  return (
    Date.parse(start) < Date.parse(otherEnd) + 300_000 &&
    Date.parse(end) + 300_000 > Date.parse(otherStart)
  );
}
export function bookingError(
  data: CalendarSnapshot,
  slot: TeachingSlot | undefined,
  version: number,
  now: string,
) {
  if (!data.viewer.id || !data.people.some((p) => p.id === data.viewer.id))
    return "bookingUnavailable";
  if (
    !slot ||
    slot.status !== "open" ||
    slot.currentBookingId ||
    slot.version !== version ||
    data.bookings.some((b) => b.slotId === slot.id && b.status === "booked")
  )
    return "bookingUnavailable";
  if (slot.teacherId === data.viewer.id) return "selfBooking";
  if (Date.parse(slot.startsAt) - Date.parse(now) < 900_000) return "leadError";
  const own = data.slots.filter((s) => s.teacherId === data.viewer.id && s.id !== slot.id);
  const active = data.bookings.filter(
    (b) => b.status === "booked" && [b.teacherId, b.learnerId].includes(data.viewer.id),
  );
  if ([...own, ...active].some((s) => conflicts(slot.startsAt, slot.endsAt, s.startsAt, s.endsAt)))
    return "bookingConflict";
  return null;
}
export function cancellationError(
  data: CalendarSnapshot,
  booking: LessonBooking | undefined,
  generation: number,
  now: string,
) {
  if (
    !booking ||
    booking.status !== "booked" ||
    booking.generation !== generation ||
    ![booking.teacherId, booking.learnerId].includes(data.viewer.id)
  )
    return "bookingUnavailable";
  const slot = data.slots.find((s) => s.id === booking.slotId);
  if (
    !slot ||
    slot.currentBookingId !== booking.id ||
    slot.version !== generation ||
    slot.status !== "booked"
  )
    return "bookingUnavailable";
  if (Date.parse(booking.startsAt) - Date.parse(now) < 900_000) return "cancelCutoff";
  return null;
}
export function mySlots(data: CalendarSnapshot, role: MyRole) {
  return data.slots.filter(
    (s) =>
      (role !== "learn" && s.teacherId === data.viewer.id) ||
      (role !== "teach" &&
        data.bookings.some(
          (b) =>
            b.slotId === s.id &&
            b.id === s.currentBookingId &&
            b.status !== "cancelled" &&
            b.learnerId === data.viewer.id,
        )),
  );
}
export function recentHistory(data: CalendarSnapshot, now: string, role: MyRole) {
  return data.bookings
    .filter(
      (b) =>
        b.status === "cancelled" &&
        Date.parse(b.cancelledAt ?? b.startsAt) >= Date.parse(now) - 30 * 86_400_000 &&
        Date.parse(b.cancelledAt ?? b.startsAt) <= Date.parse(now) &&
        (role === "teach"
          ? b.teacherId === data.viewer.id
          : role === "learn"
            ? b.learnerId === data.viewer.id
            : [b.teacherId, b.learnerId].includes(data.viewer.id)),
    )
    .sort((a, b) => Date.parse(b.cancelledAt!) - Date.parse(a.cancelledAt!));
}
