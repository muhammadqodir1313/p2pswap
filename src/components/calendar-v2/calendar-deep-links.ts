import type { CalendarSnapshot, LessonBooking } from "./model.ts";
export type CalendarTarget = { booking?: string; generation?: number };
export function parseCalendarTarget(raw: Record<string, unknown>): CalendarTarget {
  const input = raw["generation"];
  if (typeof input !== "number" && (typeof input !== "string" || !/^\d+$/.test(input))) return {};
  const id = raw["booking"],
    generation = Number(raw["generation"]);
  return typeof id === "string" &&
    /^(booking_[a-zA-Z0-9_-]{1,100}|fixture-booking-[a-zA-Z0-9_-]{1,80})$/.test(id) &&
    Number.isSafeInteger(generation) &&
    generation > 0
    ? { booking: id, generation }
    : {};
}
export function bookingTarget(b: LessonBooking): CalendarTarget {
  return { booking: b.id, generation: b.generation };
}
export function resolveTarget(
  data: CalendarSnapshot,
  target: CalendarTarget,
  viewer = data.viewer.id,
) {
  return (
    data.bookings.find(
      (b) =>
        b.id === target.booking &&
        b.generation === target.generation &&
        [b.teacherId, b.learnerId].includes(viewer),
    ) ?? null
  );
}
