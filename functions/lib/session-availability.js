"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SESSION_DISABLED_MESSAGE = exports.SESSION_DISABLED_REASON = void 0;
exports.sessionScheduledWritesEnabled = sessionScheduledWritesEnabled;
exports.requireSessionMutationAvailability = requireSessionMutationAvailability;
const https_1 = require("firebase-functions/v2/https");
exports.SESSION_DISABLED_REASON = "MVP1_FINANCIAL_SESSION_DISABLED";
exports.SESSION_DISABLED_MESSAGE = "Session and financial operations are unavailable in MVP-1.";
/** Deliberately no enable switch: missing, unknown and client/admin flags stay closed. */
function sessionScheduledWritesEnabled() {
    return false;
}
/** Must precede database acquisition and side-effecting admin authorization. */
function requireSessionMutationAvailability(auth) {
    if (!auth)
        throw new https_1.HttpsError("unauthenticated", "Please sign in first.");
    throw new https_1.HttpsError("failed-precondition", exports.SESSION_DISABLED_MESSAGE, {
        reason: exports.SESSION_DISABLED_REASON,
    });
}
//# sourceMappingURL=session-availability.js.map