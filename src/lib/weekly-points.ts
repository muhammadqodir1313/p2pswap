import type { Plan, WeeklyPoints } from "./peerswap";

/** Mirrors the server's counter precedence; reset remains server-authoritative. */
export function weeklyPointsFromProfile(
  profile: Record<string, unknown>,
  now = new Date(),
): WeeklyPoints {
  const plan: Plan =
    profile["plan"] === "premium" || profile["plan"] === "pro" ? profile["plan"] : "free";
  const rawUsed =
    typeof profile["weekly_lessons_used"] === "number"
      ? profile["weekly_lessons_used"]
      : profile["weekly_points_used"];
  const used =
    typeof rawUsed === "number" && Number.isFinite(rawUsed) ? Math.max(0, Math.floor(rawUsed)) : 0;
  const allowance = plan === "pro" ? null : plan === "premium" ? 15 : 3;

  // The weeklyReset schedule runs on Monday at 00:00 Asia/Tashkent (UTC+5).
  const local = new Date(now.getTime() + 5 * 60 * 60 * 1000);
  const elapsedDays = (local.getUTCDay() + 6) % 7;
  local.setUTCDate(local.getUTCDate() - elapsedDays);
  local.setUTCHours(0, 0, 0, 0);
  return {
    weekStart: local.toISOString().slice(0, 10),
    used,
    allowance,
    remaining: allowance === null ? null : Math.max(0, allowance - used),
    plan,
    daysUntilReset: 7 - elapsedDays,
  };
}
