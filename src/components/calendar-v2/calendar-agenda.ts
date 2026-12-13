import type { CalendarSnapshot } from "./model.ts";
import { wallDay, DAY } from "./time.ts";
import { lessonStatus } from "./calendar-lifecycle.ts";
export function getAgenda(data: CalendarSnapshot, now: string, viewer = data.viewer.id) {
  const from = wallDay(now) - 18_000_000,
    to = from + DAY;
  return data.bookings
    .filter((b) => b.status !== "cancelled" && [b.teacherId, b.learnerId].includes(viewer))
    .map((b) => {
      const today = Date.parse(b.startsAt) < to && Date.parse(b.endsAt) > from;
      const upcoming = Date.parse(b.startsAt) > Date.parse(now);
      const response = !!data.proposals?.some(
        (p) => p.bookingId === b.id && p.status === "pending" && p.recipientId === viewer,
      );
      const completion =
        Date.parse(now) >= Date.parse(b.endsAt) &&
        b.status !== "completed" &&
        !data.confirmations?.some((c) => c.bookingId === b.id && c.participantId === viewer);
      return {
        booking: b,
        today,
        upcoming,
        response,
        completion,
        role: b.teacherId === viewer ? "teach" : "learn",
        status: lessonStatus(data, b, now) as ReturnType<typeof lessonStatus>,
      };
    })
    .filter((v) => v.today || v.upcoming || v.response || v.completion)
    .sort((a, b) => a.booking.startsAt.localeCompare(b.booking.startsAt));
}
