import { createHash } from "node:crypto";
import { type DocumentData, type Firestore, Timestamp } from "firebase-admin/firestore";
import { learningError, learningTargetLoaded } from "./environment";
import { learningRefs, readAccess, type LearningRefs } from "./service";
import { pilot } from "./v2-pilot";

// Learning gems (docs/learning-economy/ADR.md). Gems are not XP: they never touch XP
// Policy 2. The only path to PeerPoints is the capped, one-way exchange below.

export const gemPolicy = {
  earn: { lesson: 10, dailyGoal: 5, streak7: 20 },
  spend: { hint: 5, retry: 10, streakFreeze: 30 },
  gemsPerPoint: 100,
  monthlyPointCap: { free: 2, pro: 5 },
} as const;

export type GemSpend = keyof typeof gemPolicy.spend;
type Plan = keyof typeof gemPolicy.monthlyPointCap;

const maxBalance = 1_000_000;
const safeAmount = (value: unknown): value is number =>
  Number.isSafeInteger(value) && (value as number) >= 0 && (value as number) <= maxBalance;

export const gemsUnavailable = (reason = "gems") => learningError("failed-precondition", reason);

/** Calendar month in Asia/Tashkent (UTC+05:00, no daylight saving), e.g. "2026-12". */
export function tashkentMonth(at: number) {
  const local = new Date(at + 5 * 60 * 60 * 1000);
  return local.getUTCFullYear() + "-" + String(local.getUTCMonth() + 1).padStart(2, "0");
}

/** Calendar day in Asia/Tashkent, e.g. "2026-12-04". The day ends at 00:00 Tashkent time. */
export function tashkentDay(at: number) {
  return new Date(at + 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

const dayNumber = (day: string) => Date.parse(day + "T00:00:00Z") / 86_400_000;

/**
 * Practice days: the Tashkent days on which the server verified at least one pilot lesson.
 * Only server-recorded mastery counts (founder option 1); device-only practice never does.
 */
export function practiceDays(progress: unknown) {
  if (!progress || typeof progress !== "object") return [];
  const known = new Set<string>(pilot.lessons.map(({ id }) => id));
  const days = new Set<string>();
  for (const [id, entry] of Object.entries(progress as Record<string, { masteryAt?: unknown }>))
    if (known.has(id) && typeof entry?.masteryAt === "number" && Number.isFinite(entry.masteryAt))
      days.add(tashkentDay(entry.masteryAt));
  return [...days].sort();
}

/** Last day of every completed 7-day run (days 7, 14, ... of consecutive practice). */
export function streakMilestones(days: readonly string[]) {
  const ends: string[] = [];
  let run = 0;
  days.forEach((day, index) => {
    const previous = days[index - 1];
    run = previous !== undefined && dayNumber(day) - dayNumber(previous) === 1 ? run + 1 : 1;
    if (run % 7 === 0) ends.push(day);
  });
  return ends;
}

/** Consecutive practice days ending today or yesterday (a streak survives until the day ends). */
export function currentStreak(days: readonly string[], now: number) {
  const today = dayNumber(tashkentDay(now));
  let last = days.length - 1;
  const end = days[last];
  if (end === undefined || today - dayNumber(end) > 1) return 0;
  let run = 1;
  while (last > 0 && dayNumber(days[last] as string) - dayNumber(days[last - 1] as string) === 1) {
    run++;
    last--;
  }
  return run;
}

/** Free and premium both count as Free here; only "pro" gets the higher cap. */
export const planOf = (value: unknown): Plan => (value === "pro" ? "pro" : "free");

/** Validates a gem -> PeerPoints exchange. Returns the gem cost or throws. */
export function exchangeCost(points: unknown, balance: number, usedThisMonth: number, plan: Plan) {
  if (!Number.isSafeInteger(points) || (points as number) < 1) throw gemsUnavailable("amount");
  const cost = (points as number) * gemPolicy.gemsPerPoint;
  if (usedThisMonth + (points as number) > gemPolicy.monthlyPointCap[plan])
    throw learningError("resource-exhausted", "monthly_cap");
  if (cost > balance) throw learningError("failed-precondition", "insufficient_gems");
  return cost;
}

/** Lessons on the verified V2 pilot whose mastery the server recorded and that have no gem award yet. */
export function lessonsToReward(progress: unknown, rewarded: ReadonlySet<string>) {
  if (!progress || typeof progress !== "object") return [];
  const known = new Set<string>(pilot.lessons.map(({ id }) => id));
  return Object.entries(progress as Record<string, { masteryAt?: unknown }>)
    .filter(
      ([id, entry]) =>
        known.has(id) && typeof entry?.masteryAt === "number" && !rewarded.has(lessonKey(id)),
    )
    .map(([id]) => id)
    .sort();
}

export const lessonKey = (lessonId: string) => gemKey("lesson", pilot.id + "/" + lessonId);

export const gemKey = (kind: string, id: string) =>
  createHash("sha256")
    .update(JSON.stringify(["learning-gems", kind, id]))
    .digest("hex");

function gemRefs(refs: LearningRefs) {
  const { profile } = refs;
  return {
    summary: profile.collection("learning_gem_summary").doc("current"),
    events: profile.collection("learning_gem_events"),
    months: profile.collection("learning_gem_exchange"),
    enrollment: profile.collection("learning_v2_enrollments").doc(pilot.id),
  };
}

function balanceOf(data: DocumentData | undefined) {
  if (!data) return { gems: 0, sequence: 0 };
  if (!safeAmount(data.gems) || !safeAmount(data.sequence)) throw gemsUnavailable();
  return { gems: data.gems as number, sequence: data.sequence as number };
}

export function createGemService(db: Firestore, clock = Date.now) {
  function enabled() {
    // Gems stay emulator-only until production gets its own decision (docs/learning-economy/ADR.md).
    if (process.env.PEERSWAP_LEARNING_GEMS !== "true" || learningTargetLoaded !== "emulator")
      throw gemsUnavailable("gems_disabled");
  }

  async function get(uid: string) {
    enabled();
    const refs = learningRefs(db, uid);
    return db.runTransaction(async (tx) => {
      await readAccess(tx, refs, uid);
      const gems = gemRefs(refs);
      const month = tashkentMonth(clock());
      const [summary, used, profile] = await tx.getAll(
        gems.summary,
        gems.months.doc(month),
        refs.profile,
      );
      const plan = planOf(profile.get("plan"));
      const usedPoints = used.exists ? used.get("points") : 0;
      if (!safeAmount(usedPoints)) throw gemsUnavailable();
      const enrollment = await tx.get(gems.enrollment);
      const days = practiceDays(enrollment.get("progress"));
      const now = clock();
      return {
        streak: currentStreak(days, now),
        dailyGoalMet: days.includes(tashkentDay(now)),
        gems: balanceOf(summary.data()).gems,
        month,
        exchangedPoints: usedPoints,
        monthlyPointCap: gemPolicy.monthlyPointCap[plan],
        gemsPerPoint: gemPolicy.gemsPerPoint,
      };
    });
  }

  /** Awards +10 gems once per lesson whose mastery the server already verified. */
  async function claim(uid: string) {
    enabled();
    const refs = learningRefs(db, uid);
    return db.runTransaction(async (tx) => {
      await readAccess(tx, refs, uid);
      const gems = gemRefs(refs);
      const enrollment = await tx.get(gems.enrollment);
      const progress = enrollment.get("progress");
      const candidates = lessonsToReward(progress, new Set());
      const days = practiceDays(progress);
      const milestones = streakMilestones(days);
      const [summary, ...events] = await tx.getAll(
        gems.summary,
        ...candidates.map((id) => gems.events.doc(lessonKey(id))),
        ...days.map((day) => gems.events.doc(gemKey("dailyGoal", day))),
        ...milestones.map((day) => gems.events.doc(gemKey("streak7", day))),
      );
      const fresh = candidates.filter((_, index) => !events[index]?.exists);
      const freshDays = days.filter((_, index) => !events[candidates.length + index]?.exists);
      const freshStreaks = milestones.filter(
        (_, index) => !events[candidates.length + days.length + index]?.exists,
      );
      let { gems: balance, sequence } = balanceOf(summary.data());
      const now = clock();
      for (const lessonId of fresh) {
        sequence++;
        balance += gemPolicy.earn.lesson;
        tx.create(gems.events.doc(lessonKey(lessonId)), {
          kind: "earn",
          source: "lesson",
          release: pilot.id,
          lessonId,
          amount: gemPolicy.earn.lesson,
          sequence,
          at: Timestamp.fromMillis(now),
        });
      }
      for (const [source, list, amount] of [
        ["dailyGoal", freshDays, gemPolicy.earn.dailyGoal],
        ["streak7", freshStreaks, gemPolicy.earn.streak7],
      ] as const) {
        for (const day of list) {
          sequence++;
          balance += amount;
          tx.create(gems.events.doc(gemKey(source, day)), {
            kind: "earn",
            source,
            release: pilot.id,
            day,
            amount,
            sequence,
            at: Timestamp.fromMillis(now),
          });
        }
      }
      const earned =
        fresh.length * gemPolicy.earn.lesson +
        freshDays.length * gemPolicy.earn.dailyGoal +
        freshStreaks.length * gemPolicy.earn.streak7;
      if (earned) {
        if (!safeAmount(balance)) throw gemsUnavailable();
        tx.set(gems.summary, { gems: balance, sequence });
      }
      return { earned, gems: balance };
    });
  }

  /** Debits gems for a hint, retry or streak freeze. The caller delivers the item. */
  async function spend(uid: string, kind: unknown, requestId: unknown) {
    enabled();
    if (typeof kind !== "string" || !Object.prototype.hasOwnProperty.call(gemPolicy.spend, kind))
      throw gemsUnavailable("kind");
    if (typeof requestId !== "string" || !/^[a-zA-Z0-9_-]{8,64}$/.test(requestId))
      throw gemsUnavailable("request");
    const cost = gemPolicy.spend[kind as GemSpend];
    const refs = learningRefs(db, uid);
    return db.runTransaction(async (tx) => {
      await readAccess(tx, refs, uid);
      const gems = gemRefs(refs);
      const eventRef = gems.events.doc(gemKey("spend", requestId));
      const [summary, prior] = await tx.getAll(gems.summary, eventRef);
      const state = balanceOf(summary.data());
      if (prior.exists) return { spent: 0, gems: state.gems, replayed: true };
      if (cost > state.gems) throw learningError("failed-precondition", "insufficient_gems");
      const sequence = state.sequence + 1;
      const balance = state.gems - cost;
      tx.create(eventRef, {
        kind: "spend",
        source: kind,
        amount: -cost,
        sequence,
        at: Timestamp.fromMillis(clock()),
      });
      tx.set(gems.summary, { gems: balance, sequence });
      return { spent: cost, gems: balance, replayed: false };
    });
  }

  /** One-way gems -> PeerPoints, capped per Tashkent calendar month by plan. */
  async function exchange(uid: string, points: unknown, requestId: unknown) {
    enabled();
    if (typeof requestId !== "string" || !/^[a-zA-Z0-9_-]{8,64}$/.test(requestId))
      throw gemsUnavailable("request");
    const refs = learningRefs(db, uid);
    return db.runTransaction(async (tx) => {
      await readAccess(tx, refs, uid);
      const gems = gemRefs(refs);
      const now = clock();
      const month = tashkentMonth(now);
      const eventRef = gems.events.doc(gemKey("exchange", requestId));
      const [summary, used, profile, prior] = await tx.getAll(
        gems.summary,
        gems.months.doc(month),
        refs.profile,
        eventRef,
      );
      const state = balanceOf(summary.data());
      if (prior.exists) return { points: 0, gems: state.gems, replayed: true };
      const usedPoints = used.exists ? used.get("points") : 0;
      const coins = profile.get("peercoins");
      if (!safeAmount(usedPoints) || !safeAmount(coins)) throw gemsUnavailable();
      const plan = planOf(profile.get("plan"));
      const cost = exchangeCost(points, state.gems, usedPoints, plan);
      const sequence = state.sequence + 1;
      const balance = state.gems - cost;
      tx.create(eventRef, {
        kind: "exchange",
        source: "peerpoints",
        amount: -cost,
        points,
        month,
        plan,
        sequence,
        at: Timestamp.fromMillis(now),
      });
      tx.set(gems.summary, { gems: balance, sequence });
      tx.set(gems.months.doc(month), { points: usedPoints + (points as number), plan });
      tx.update(refs.profile, { peercoins: coins + (points as number) });
      return { points, gems: balance, peercoins: coins + (points as number), replayed: false };
    });
  }

  return { get, claim, spend, exchange };
}
