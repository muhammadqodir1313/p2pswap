import type { CalendarSnapshot, SlotDraft } from "./model.ts";
import { DAY } from "./time.ts";
export const normalizeName = (s: string) =>
  s
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[‘’ʻʼ']/g, "'")
    .replace(/\s+/g, " ");
export function parseWall(date: string, time: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return NaN;
  const value = Date.parse(date + "T" + time + ":00+05:00");
  return Number.isFinite(value) &&
    new Date(value + 18_000_000).toISOString().slice(0, 16) === date + "T" + time
    ? value
    : NaN;
}
export function validateDraft(input: SlotDraft, data: CalendarSnapshot, now: string) {
  const errors: Partial<Record<keyof SlotDraft, string>> = {};
  const start = parseWall(input.date, input.time),
    end = start + input.duration * 60_000;
  if (!data.viewer.teach.includes(input.skill)) errors.skill = "skillError";
  if (!Number.isInteger(input.duration) || input.duration < 15 || input.duration > 120)
    errors.duration = "durationError";
  if (!Number.isFinite(start)) errors.date = "dateError";
  else if (start <= Date.parse(now)) errors.time = "pastError";
  else if (end > Date.parse(now) + 7 * DAY) errors.date = "horizonError";
  if (input.description.length > 280) errors.description = "descriptionError";
  const scheduled = data.slots.filter(
    (s) =>
      s.teacherId === data.viewer.id ||
      data.bookings.some(
        (b) => b.slotId === s.id && b.learnerId === data.viewer.id && b.status !== "cancelled",
      ),
  );
  if (
    scheduled.some(
      (s) => start < Date.parse(s.endsAt) + 300_000 && end + 300_000 > Date.parse(s.startsAt),
    )
  )
    errors.time = "conflictError";
  return errors;
}
