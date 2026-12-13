import { useLocation } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useId, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { app, auth, emulatorSettings } from "@/lib/firebase";
import { activityCountsEnabled, fetchActivitySnapshot } from "@/lib/activity-counts";
import {
  ACTIVITY_EVENT,
  ACTIVITY_FRESH_MS,
  activityPermissionLost,
  activityQueryKey,
  activityRetryDelay,
  activityViewState,
  queueActivityRefresh,
  shouldRetryActivity,
} from "@/lib/activity-counts-state";
import { ActivityContext } from "./useActivityCounts";

const presence = (): "offline" | "foreground" | "hidden" =>
  !navigator.onLine ? "offline" : document.visibilityState === "visible" ? "foreground" : "hidden";

function watchPresence(update: () => void) {
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
  document.addEventListener("visibilitychange", update);
  return () => {
    window.removeEventListener("online", update);
    window.removeEventListener("offline", update);
    document.removeEventListener("visibilitychange", update);
  };
}

export function ActivityCountsProvider({ children }: { children: ReactNode }) {
  const { user, loading, onboardingStatus, profileIssue } = useAuth();
  const uid =
    activityCountsEnabled &&
    user &&
    user.uid === auth.currentUser?.uid &&
    !loading &&
    onboardingStatus !== "pending" &&
    !profileIssue
      ? user.uid
      : "";
  const instance = useId();
  const [session, setSession] = useState({ uid, epoch: 0, revoked: false });
  if (session.uid !== uid) setSession({ uid, epoch: session.epoch + 1, revoked: false });
  const path = useLocation({ select: (location) => location.pathname });
  const workspace =
    path.startsWith("/learn") ||
    ["/dashboard", "/chats", "/matches", "/partner", "/profile", "/calendar"].includes(path);
  const activePresence = useSyncExternalStore<ReturnType<typeof presence>>(
    watchPresence,
    presence,
    () => "hidden",
  );
  const cache = useQueryClient();
  const key = useMemo(
    () =>
      activityQueryKey(
        app.name,
        app.options.projectId ?? "",
        emulatorSettings?.databaseId ?? "",
        uid,
        `${instance}:${session.epoch}`,
      ),
    [instance, uid, session.epoch],
  );
  const query = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => fetchActivitySnapshot(uid, signal),
    enabled: !!uid && workspace && activePresence === "foreground" && !session.revoked,
    staleTime: ACTIVITY_FRESH_MS,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: shouldRetryActivity,
    retryDelay: activityRetryDelay,
  });
  const { refetch, dataUpdatedAt, errorUpdatedAt } = query;
  const denied = session.revoked || activityPermissionLost(query.error);
  const visible = !!uid && workspace && activePresence === "foreground";
  useEffect(
    () => () => {
      void cache.cancelQueries({ queryKey: key, exact: true });
      cache.removeQueries({ queryKey: key, exact: true });
    },
    [cache, key],
  );
  useEffect(() => {
    if (!denied) return;
    setSession((previous) => (previous.revoked ? previous : { ...previous, revoked: true }));
    void cache.cancelQueries({ queryKey: key, exact: true });
    cache.removeQueries({ queryKey: key, exact: true });
  }, [cache, denied, key]);
  useEffect(() => {
    if (!visible || denied) return;
    const { schedule: queue, cancel } = queueActivityRefresh(() => {
      if (auth.currentUser?.uid === uid && presence() === "foreground") {
        void refetch({ cancelRefetch: false });
      }
    });
    const changed = (event: Event) => {
      if ((event as CustomEvent<unknown>).detail === uid) queue();
    };
    if (cache.getQueryData(key)) queue();
    window.addEventListener(ACTIVITY_EVENT, changed);
    window.addEventListener("online", queue);
    window.addEventListener("focus", queue);
    document.addEventListener("visibilitychange", queue);
    return () => {
      cancel();
      window.removeEventListener(ACTIVITY_EVENT, changed);
      window.removeEventListener("online", queue);
      window.removeEventListener("focus", queue);
      document.removeEventListener("visibilitychange", queue);
    };
  }, [visible, denied, uid, refetch, cache, key]);
  useEffect(() => {
    if (!visible || denied) return;
    const updatedAt = Math.max(dataUpdatedAt, errorUpdatedAt);
    const freshness = updatedAt
      ? Math.max(0, updatedAt + ACTIVITY_FRESH_MS - Date.now())
      : ACTIVITY_FRESH_MS;
    const expiration = window.setTimeout(() => {
      if (auth.currentUser?.uid === uid && presence() === "foreground") {
        void refetch({ cancelRefetch: false });
      }
    }, freshness);
    return () => window.clearTimeout(expiration);
  }, [visible, denied, uid, dataUpdatedAt, errorUpdatedAt, refetch]);

  const state = activityViewState({
    denied: denied || auth.currentUser?.uid !== uid,
    presence: activePresence,
    fetching: query.isFetching,
    hasSnapshot: !!query.data,
    failed: query.isError,
    stale: query.isStale,
  });
  return (
    <ActivityContext.Provider
      value={
        uid && workspace
          ? {
              state,
              snapshot: state === "ready" ? query.data : undefined,
              retry: () => {
                if (visible && !denied) void refetch({ cancelRefetch: false });
              },
            }
          : null
      }
    >
      {children}
    </ActivityContext.Provider>
  );
}
