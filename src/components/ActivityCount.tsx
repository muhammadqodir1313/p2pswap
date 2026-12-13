import { useTranslation } from "@/lib/i18n";
import type { ActivityMetricName } from "@/lib/activity-counts-state";
import { activityCount, useActivityCounts } from "./useActivityCounts";

export function ActivityBadge({ text }: { text: string }) {
  return (
    <span className="peer-activity-badge" aria-hidden="true">
      {text}
    </span>
  );
}

export function HomeActivityCount({ name }: { name: ActivityMetricName }) {
  const view = useActivityCounts();
  const { t, interfaceLanguage } = useTranslation();
  if (!view) return null;
  const count = activityCount(view, name);
  const state = view.state === "ready" && count === undefined ? "unavailable" : view.state;
  return (
    <div className="exchange-activity-total" data-counter={name} data-counter-state={state}>
      {count === undefined
        ? t(`activityCounts.${state}`)
        : t(`activityCounts.${name}`).replace(
            "{{count}}",
            new Intl.NumberFormat(interfaceLanguage).format(count),
          )}
      {state === "unavailable" && (
        <button type="button" onClick={view.retry} className="exchange-link">
          {t("mvp.retry")}
        </button>
      )}
    </div>
  );
}
