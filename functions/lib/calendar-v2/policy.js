"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireNoActiveProposal = requireNoActiveProposal;
exports.historyDisposition = historyDisposition;
const contracts_1 = require("./contracts");
const validation_1 = require("./validation");
/** Read booking + pointed proposal in the SAME future mutation transaction, then
 * update the booking pointer/revision in that transaction. A standalone check is not a lock. */
function requireNoActiveProposal(bookingId, booking, pointed, now) {
    if (!booking.pendingProposalId) {
        if (pointed)
            (0, validation_1.fail)("invalid-proposal-pointer");
        return;
    }
    if (!pointed ||
        pointed.id !== booking.pendingProposalId ||
        pointed.data.bookingId !== bookingId ||
        pointed.data.generation !== booking.generation ||
        pointed.data.scheduleRevision !== booking.scheduleRevision ||
        JSON.stringify(pointed.data.participantIds) !== JSON.stringify(booking.participantIds))
        (0, validation_1.fail)("invalid-proposal-pointer");
    if (!["pending", "accepted", "rejected", "expired"].includes(pointed.data.state))
        (0, validation_1.fail)("invalid-proposal-pointer");
    if (pointed.data.state === "pending" && (0, validation_1.milliseconds)(pointed.data.expiresAt) > now)
        (0, validation_1.fail)("active-proposal");
}
/** Policy classification only. No archival/deletion job is registered in B2.1. */
function historyDisposition(terminalAt, now, hold = false) {
    const at = (0, validation_1.milliseconds)(terminalAt);
    if (at > now)
        (0, validation_1.fail)("future-history");
    const origin = new Date(at);
    const year = origin.getUTCFullYear() + 1, month = origin.getUTCMonth();
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const deletionAt = Date.UTC(year, month, Math.min(origin.getUTCDate(), lastDay), origin.getUTCHours(), origin.getUTCMinutes(), origin.getUTCSeconds(), origin.getUTCMilliseconds());
    return now < at + contracts_1.POLICY.visibleHistoryDays * 86_400_000
        ? "visible"
        : now >= deletionAt && !hold
            ? "deletion-eligible"
            : "archived";
}
//# sourceMappingURL=policy.js.map