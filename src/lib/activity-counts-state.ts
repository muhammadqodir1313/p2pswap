export const activityMetrics = [
  "actionableIncomingRequests",
  "unreadConversations",
  "unreadNotifications",
] as const;
export type ActivityMetricName = (typeof activityMetrics)[number];
export type ActivityMetric = { state: "ready"; count: number } | { state: "unavailable" };
export type ActivitySnapshot = Record<ActivityMetricName, ActivityMetric> & {
  schemaVersion: 1;
  subjectUid: string;
  asOfMs: number;
};

export const ACTIVITY_EVENT = "peerswap:activity-changed";
export const ACTIVITY_COALESCE_MS = 2_000;
export const ACTIVITY_FRESH_MS = 30_000;

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function metric(value: unknown): value is ActivityMetric {
  return (
    record(value) &&
    ((value["state"] === "unavailable" && Object.keys(value).length === 1) ||
      (value["state"] === "ready" &&
        Object.keys(value).length === 2 &&
        typeof value["count"] === "number" &&
        Number.isSafeInteger(value["count"]) &&
        value["count"] >= 0))
  );
}

export function parseActivitySnapshot(value: unknown, subject: string): ActivitySnapshot {
  if (
    !record(value) ||
    Object.keys(value).length !== 6 ||
    value["schemaVersion"] !== 1 ||
    value["subjectUid"] !== subject ||
    typeof value["asOfMs"] !== "number" ||
    !Number.isSafeInteger(value["asOfMs"]) ||
    value["asOfMs"] <= 0 ||
    !activityMetrics.every((key) => metric(value[key]))
  )
    throw Object.assign(new Error("Invalid activity snapshot."), {
      code: "activity/invalid-snapshot",
    });
  return value as ActivitySnapshot;
}

export const activityQueryKey = (
  app: string,
  project: string,
  database: string,
  uid: string,
  epoch: string,
) => ["my-activity-counts", app, project, database, uid, epoch] as const;

export function activityPermissionLost(error: unknown) {
  const code = (error as { code?: unknown } | null)?.code;
  return (
    code === "activity/invalid-snapshot" ||
    code === "functions/permission-denied" ||
    code === "functions/unauthenticated" ||
    code === "functions/failed-precondition"
  );
}

export function shouldRetryActivity(attempt: number, error: unknown) {
  return (
    attempt < 2 &&
    !activityPermissionLost(error) &&
    (error as { code?: unknown } | null)?.code !== "functions/invalid-argument"
  );
}

export function activityRetryDelay(attempt: number, jitter = Math.random()) {
  return Math.min(5_000, 750 * 2 ** attempt) + Math.floor(jitter * 300);
}

export function signalActivityChange(uid: string) {
  if (typeof window !== "undefined" && uid) {
    window.dispatchEvent(new CustomEvent(ACTIVITY_EVENT, { detail: uid }));
  }
}

export function activityViewState(input: {
  denied: boolean;
  presence: "foreground" | "hidden" | "offline";
  fetching: boolean;
  hasSnapshot: boolean;
  failed: boolean;
  stale: boolean;
}) {
  if (input.denied) return "denied";
  if (input.presence === "offline") return "offline";
  if (input.fetching) return input.hasSnapshot ? "refreshing" : "loading";
  if (input.failed) return "unavailable";
  if (!input.hasSnapshot) return "loading";
  return input.presence !== "foreground" || input.stale ? "stale" : "ready";
}

export function queueActivityRefresh(run: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    schedule() {
      timer ??= setTimeout(() => {
        timer = undefined;
        run();
      }, ACTIVITY_COALESCE_MS);
    },
    cancel() {
      clearTimeout(timer);
      timer = undefined;
    },
  };
}
