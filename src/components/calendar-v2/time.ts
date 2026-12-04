export const ZONE = "Asia/Tashkent";
export const DAY = 86_400_000;
// Calendar arithmetic uses a UTC carrier for Tashkent wall dates (UTC+05, no DST).
export function wallDay(instant: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(instant));
  const part = (type: string) => parts.find((p) => p.type === type)!.value;
  return Date.UTC(Number(part("year")), Number(part("month")) - 1, Number(part("day")));
}
export function monday(instant: string) {
  const day = wallDay(instant);
  return day - ((new Date(day).getUTCDay() + 6) % 7) * DAY;
}
export function minutes(instant: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(instant));
  return (
    Number(parts.find((p) => p.type === "hour")!.value) * 60 +
    Number(parts.find((p) => p.type === "minute")!.value)
  );
}
export const timeLabel = (instant: string) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(instant));
export const dayLabel = (wall: number, lang: "uz" | "en" = "uz") => {
  const months = [
    "yanvar",
    "fevral",
    "mart",
    "aprel",
    "may",
    "iyun",
    "iyul",
    "avgust",
    "sentabr",
    "oktabr",
    "noyabr",
    "dekabr",
  ];
  const date = new Date(wall);
  if (lang === "en")
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "UTC",
      day: "numeric",
      month: "short",
    }).format(date);
  return `${date.getUTCDate()} ${months[date.getUTCMonth()]}`;
};
export function segment(start: string, end: string, day: number) {
  const from = day - 5 * 60 * 60 * 1000,
    to = from + DAY;
  const a = Math.max(Date.parse(start), from),
    b = Math.min(Date.parse(end), to);
  return a < b ? { top: (a - from) / 60_000, duration: (b - a) / 60_000 } : null;
}
