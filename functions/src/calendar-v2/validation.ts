import { Timestamp } from "firebase-admin/firestore";
import { HttpsError, type FunctionsErrorCode } from "firebase-functions/v2/https";
import { POLICY, type Interval, type Operation } from "./contracts";

export function fail(reason: string, code: FunctionsErrorCode = "failed-precondition"): never {
  throw new HttpsError(code, "Kalendar amali hozir bajarilmadi.", { reason });
}
export function identifier(value: unknown): string {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(value))
    return fail("invalid-id", "invalid-argument");
  return value;
}
export function positive(value: unknown): number {
  if (!Number.isSafeInteger(value) || (value as number) < 1)
    return fail("invalid-revision", "invalid-argument");
  return value as number;
}
export function record(
  raw: unknown,
  required: readonly string[],
  optional: readonly string[] = [],
): Record<string, unknown> {
  if (
    !raw ||
    typeof raw !== "object" ||
    Array.isArray(raw) ||
    Object.getPrototypeOf(raw) !== Object.prototype
  )
    return fail("invalid-input", "invalid-argument");
  const v = raw as Record<string, unknown>;
  if (
    required.some((k) => !(k in v)) ||
    Object.keys(v).some((k) => ![...required, ...optional].includes(k))
  )
    return fail("invalid-fields", "invalid-argument");
  return v;
}
export function instant(value: unknown): Timestamp {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value))
    return fail("invalid-time", "invalid-argument");
  const ms = Date.parse(value);
  if (!Number.isSafeInteger(ms) || new Date(ms).toISOString() !== value)
    return fail("invalid-time", "invalid-argument");
  try {
    return Timestamp.fromMillis(ms);
  } catch {
    return fail("invalid-time", "invalid-argument");
  }
}
export function milliseconds(value: unknown): number {
  if (!(value instanceof Timestamp)) return fail("invalid-stored-time");
  const ms = value.toMillis();
  // Minute-aligned input and millisecond server clocks never require sub-ms precision.
  if (!Number.isSafeInteger(ms)) return fail("invalid-stored-time");
  return ms;
}
export function interval(value: Interval): void {
  const start = milliseconds(value.startsAt),
    end = milliseconds(value.endsAt);
  if ((end - start) % 60_000 !== 0 || end - start < 900_000 || end - start > 7_200_000)
    fail("invalid-duration", "invalid-argument");
}
export function withinHorizon(value: Interval, now: number): void {
  interval(value);
  if (milliseconds(value.startsAt) <= now || milliseconds(value.endsAt) > now + POLICY.horizonMs)
    fail("outside-horizon");
}
export function beforeCutoff(start: Timestamp, now: number): void {
  if (milliseconds(start) - now < POLICY.cutoffMs) fail("cutoff");
}
export const proposalExpiry = (now: number, originalStart: Timestamp) =>
  Timestamp.fromMillis(Math.min(now + POLICY.proposalMs, milliseconds(originalStart)));
export function requestInput(operation: Operation, raw: unknown) {
  const envelope = record(raw, ["clientRequestId", "input"]);
  if (
    typeof envelope.clientRequestId !== "string" ||
    !/^[A-Za-z0-9_-]{16,80}$/.test(envelope.clientRequestId)
  )
    fail("invalid-request-id", "invalid-argument");
  const shapes: Record<Operation, string[]> = {
    createSlot: ["skill", "startsAt", "endsAt", "description"],
    book: ["slotId", "generation", "revision"],
    cancel: ["bookingId", "generation"],
    propose: ["bookingId", "generation", "scheduleRevision", "startsAt", "endsAt"],
    accept: ["bookingId", "generation", "scheduleRevision", "proposalId"],
    reject: ["bookingId", "generation", "scheduleRevision", "proposalId"],
    confirm: ["bookingId", "generation", "scheduleRevision"],
    noShow: ["bookingId", "generation", "scheduleRevision"],
    markRead: ["notificationId"],
  };
  if (!Object.prototype.hasOwnProperty.call(shapes, operation))
    return fail("invalid-operation", "invalid-argument");
  const data = record(envelope.input, shapes[operation]);
  const input: Record<string, unknown> = {};
  for (const key of shapes[operation]) {
    const value = data[key];
    if (key.endsWith("Id")) input[key] = identifier(value);
    else if (["generation", "revision", "scheduleRevision"].includes(key))
      input[key] = positive(value);
    else if (key === "startsAt" || key === "endsAt") {
      instant(value);
      input[key] = value;
    } else {
      if (
        typeof value !== "string" ||
        value.length > (key === "skill" ? 80 : 280) ||
        (key === "skill" && !value.trim())
      )
        fail("invalid-text", "invalid-argument");
      input[key] = value;
    }
  }
  return { clientRequestId: envelope.clientRequestId as string, input };
}
