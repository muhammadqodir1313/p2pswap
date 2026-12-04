import { createHash } from "node:crypto";

export const xpPolicy = {
  version: 1,
  activation: "local-xp-v1",
  clock: "UTC",
  assessment: 10,
  perfect: 5,
  lesson: 20,
  difficulty: { beginner: 0, intermediate: 10, advanced: 20 },
  module: 50,
  course: 100,
  maxEvent: 100,
  maxBalance: 1_000_000_000,
} as const;

export type Difficulty = keyof typeof xpPolicy.difficulty;
export type RewardKind = "assessment" | "lesson" | "module" | "course";
export type Reward = {
  id: string;
  kind: RewardKind;
  base: number;
  perfect: number;
  difficulty: number;
  total: number;
};

export const xpAmount = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isSafeInteger(value) &&
  value >= 0 &&
  value <= xpPolicy.maxBalance;

const identity = /^[a-zA-Z0-9_-]{1,128}$/;
export function rewardId(kind: RewardKind, course: string, subject: string) {
  if (
    !["assessment", "lesson", "module", "course"].includes(kind) ||
    !identity.test(course) ||
    !identity.test(subject)
  )
    throw new Error("Invalid Learning XP identity");
  return createHash("sha256")
    .update(JSON.stringify(["peerswap-learning-xp", kind, course, subject]))
    .digest("hex");
}

export function rewardAmount(
  version: number,
  kind: RewardKind,
  course: string,
  subject: string,
  firstCorrect: boolean,
  difficulty: string | undefined,
): Reward {
  if (version !== xpPolicy.version) throw new Error("Unknown Learning XP policy");
  const id = rewardId(kind, course, subject);
  const base = xpPolicy[kind];
  const perfect = kind === "assessment" && firstCorrect ? xpPolicy.perfect : 0;
  const bonus =
    kind === "lesson" &&
    difficulty &&
    Object.prototype.hasOwnProperty.call(xpPolicy.difficulty, difficulty)
      ? xpPolicy.difficulty[difficulty as Difficulty]
      : 0;
  const total = base + perfect + bonus;
  if (!xpAmount(total) || total > xpPolicy.maxEvent) throw new Error("Invalid Learning XP value");
  return { id, kind, base, perfect, difficulty: bonus, total };
}

const day = 86_400_000;
export function xpWeek(at: number) {
  const calendar = new Date(at);
  if (!Number.isSafeInteger(at) || !Number.isFinite(calendar.getTime()))
    throw new Error("Invalid XP time");
  const offset = (calendar.getUTCDay() + 6) % 7;
  const start = Math.floor(at / day) * day - offset * day;
  const thursday = new Date(start + 3 * day);
  const year = thursday.getUTCFullYear();
  const iso = Math.ceil(((thursday.getTime() - Date.UTC(year, 0, 1)) / day + 1) / 7);
  return { id: `${year}-W${String(iso).padStart(2, "0")}`, start, end: start + 7 * day };
}
