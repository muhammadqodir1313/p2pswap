import { createContext, useContext } from "react";
import { useTranslation } from "@/lib/i18n";
import type { ActivityMetricName, ActivitySnapshot } from "@/lib/activity-counts-state";

type ActivityView = {
  state: "loading" | "ready" | "refreshing" | "stale" | "offline" | "unavailable" | "denied";
  snapshot: ActivitySnapshot | undefined;
  retry: () => void;
};

export const ActivityContext = createContext<ActivityView | null>(null);
export const useActivityCounts = () => useContext(ActivityContext);

export function activityCount(view: ActivityView | null, name: ActivityMetricName) {
  const metric = view?.state === "ready" ? view.snapshot?.[name] : undefined;
  return metric?.state === "ready" ? metric.count : undefined;
}

export function useActivityBadge(name: ActivityMetricName | undefined) {
  const view = useActivityCounts();
  const { t, interfaceLanguage } = useTranslation();
  const count = name ? activityCount(view, name) : undefined;
  if (!name || !count) return undefined;
  const formatted = new Intl.NumberFormat(interfaceLanguage).format(count);
  return {
    label: t(`activityCounts.${name}`).replace("{{count}}", formatted),
    text: count > 99 ? "99+" : formatted,
  };
}
