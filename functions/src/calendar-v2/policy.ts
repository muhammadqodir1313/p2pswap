import type { Booking, Proposal } from "./contracts";
import { POLICY } from "./contracts";
import { fail, milliseconds } from "./validation";

/** Read booking + pointed proposal in the SAME future mutation transaction, then
 * update the booking pointer/revision in that transaction. A standalone check is not a lock. */
export function requireNoActiveProposal(
  bookingId: string,
  booking: Booking,
  pointed: { id: string; data: Proposal } | null,
  now: number,
) {
  if (!booking.pendingProposalId) {
    if (pointed) fail("invalid-proposal-pointer");
    return;
  }
  if (
    !pointed ||
    pointed.id !== booking.pendingProposalId ||
    pointed.data.bookingId !== bookingId ||
    pointed.data.generation !== booking.generation ||
    pointed.data.scheduleRevision !== booking.scheduleRevision ||
    JSON.stringify(pointed.data.participantIds) !== JSON.stringify(booking.participantIds)
  )
    fail("invalid-proposal-pointer");
  if (!["pending", "accepted", "rejected", "expired"].includes(pointed.data.state))
    fail("invalid-proposal-pointer");
  if (pointed.data.state === "pending" && milliseconds(pointed.data.expiresAt) > now)
    fail("active-proposal");
}
/** Policy classification only. No archival/deletion job is registered in B2.1. */
export function historyDisposition(
  terminalAt: Parameters<typeof milliseconds>[0],
  now: number,
  hold = false,
) {
  const at = milliseconds(terminalAt);
  if (at > now) fail("future-history");
  const origin = new Date(at);
  const year = origin.getUTCFullYear() + 1,
    month = origin.getUTCMonth();
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const deletionAt = Date.UTC(
    year,
    month,
    Math.min(origin.getUTCDate(), lastDay),
    origin.getUTCHours(),
    origin.getUTCMinutes(),
    origin.getUTCSeconds(),
    origin.getUTCMilliseconds(),
  );
  return now < at + POLICY.visibleHistoryDays * 86_400_000
    ? "visible"
    : now >= deletionAt && !hold
      ? "deletion-eligible"
      : "archived";
}
