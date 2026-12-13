import { HttpsError } from "firebase-functions/v2/https";

export const SESSION_DISABLED_REASON = "MVP1_FINANCIAL_SESSION_DISABLED";
export const SESSION_DISABLED_MESSAGE =
  "Session and financial operations are unavailable in MVP-1.";

/** Deliberately no enable switch: missing, unknown and client/admin flags stay closed. */
export function sessionScheduledWritesEnabled(): boolean {
  return false;
}

/** Must precede database acquisition and side-effecting admin authorization. */
export function requireSessionMutationAvailability(auth: { uid: string } | undefined): void {
  if (!auth) throw new HttpsError("unauthenticated", "Please sign in first.");
  throw new HttpsError("failed-precondition", SESSION_DISABLED_MESSAGE, {
    reason: SESSION_DISABLED_REASON,
  });
}
