export const excludedFinancialCalls = new Set([
  "createSwapRequest",
  "confirmSessionAttendance",
  "confirmCalendarSessionAttendance",
  "completeSession",
  "adminResolveSession",
  "requestSubscriptionUpgrade",
  "cancelSubscription",
  "adminSetUserPlan",
]);
/** Fail the scenario if active MVP UI even attempts an excluded operation. */
export function mvpNetworkGuard(attempts) {
  return (route) => {
    const url = new URL(route.request().url());
    const operation = url.pathname.split("/").at(-1);
    if (excludedFinancialCalls.has(operation)) {
      attempts.push(operation);
      return route.abort();
    }
    return ["127.0.0.1", "localhost"].includes(url.hostname) || url.protocol === "data:"
      ? route.continue()
      : route.abort();
  };
}
