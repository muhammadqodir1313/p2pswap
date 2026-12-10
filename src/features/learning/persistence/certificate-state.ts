import type { Plan } from "@/lib/peerswap";
import type { Enrollment } from "./api";

/** Founder decision 2026-12-10: completion certificate, in-app only, Pro plan only. */
export function certificateState(
  enrollment: Pick<Enrollment, "status" | "completedAt"> | null | undefined,
  plan: Plan | undefined,
) {
  if (enrollment?.status !== "completed" || !enrollment.completedAt) return "incomplete";
  return plan === "pro" ? "ready" : "locked";
}

const uzMonths = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
];

/** Some browsers ship no Uzbek date data ("2026 M12 10"), so Uzbek dates are built by hand. */
export function certificateDate(date: Date, language: "uz" | "en") {
  if (language === "en") return new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(date);
  return date.getDate() + "-" + uzMonths[date.getMonth()] + ", " + date.getFullYear();
}
