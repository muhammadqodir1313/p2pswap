import assert from "node:assert/strict";
import { test } from "node:test";
import {
  currentStreak,
  exchangeCost,
  gemKey,
  gemPolicy,
  lessonKey,
  lessonsToReward,
  planOf,
  practiceDays,
  streakMilestones,
  tashkentDay,
  tashkentMonth,
} from "../lib/learning/gems.js";
import { pilot } from "../lib/learning/v2-pilot.js";

test("gem policy matches the founder ADR", () => {
  assert.deepEqual(gemPolicy.earn, { lesson: 10, dailyGoal: 5, streak7: 20 });
  assert.deepEqual(gemPolicy.spend, { hint: 5, retry: 10, streakFreeze: 30 });
  assert.equal(gemPolicy.gemsPerPoint, 100);
  assert.deepEqual(gemPolicy.monthlyPointCap, { free: 2, pro: 5 });
});

test("months follow Asia/Tashkent, not UTC", () => {
  assert.equal(tashkentMonth(Date.UTC(2026, 10, 30, 18, 59)), "2026-11");
  assert.equal(tashkentMonth(Date.UTC(2026, 10, 30, 19, 0)), "2026-12");
  assert.equal(tashkentMonth(Date.UTC(2026, 11, 31, 19, 0)), "2027-01");
});

test("only pro gets the higher cap", () => {
  assert.equal(planOf("pro"), "pro");
  for (const plan of ["free", "premium", undefined, "PRO", 5]) assert.equal(planOf(plan), "free");
});

test("exchange enforces rate, balance and monthly cap", () => {
  assert.equal(exchangeCost(1, 100, 0, "free"), 100);
  assert.equal(exchangeCost(2, 250, 0, "free"), 200);
  assert.throws(() => exchangeCost(1, 99, 0, "free"), /bajarib/);
  assert.throws(
    () => exchangeCost(3, 1000, 0, "free"),
    (e) => e.details.reason === "monthly_cap",
  );
  assert.throws(
    () => exchangeCost(1, 1000, 2, "free"),
    (e) => e.details.reason === "monthly_cap",
  );
  assert.equal(exchangeCost(3, 1000, 2, "pro"), 300);
  assert.throws(
    () => exchangeCost(1, 1000, 5, "pro"),
    (e) => e.details.reason === "monthly_cap",
  );
  for (const bad of [0, -1, 1.5, "1", null])
    assert.throws(
      () => exchangeCost(bad, 1000, 0, "pro"),
      (e) => e.details.reason === "amount",
    );
});

test("lesson rewards need server mastery, a known pilot lesson and no prior award", () => {
  const [first, second] = pilot.lessons.map(({ id }) => id);
  const progress = {
    [first]: { masteryAt: 1 },
    [second]: { evidence: {} },
    "py-basics": { masteryAt: 1 },
    unknown: { masteryAt: 1 },
  };
  assert.deepEqual(lessonsToReward(progress, new Set()), [first]);
  assert.deepEqual(lessonsToReward(progress, new Set([lessonKey(first)])), []);
  assert.deepEqual(lessonsToReward(null, new Set()), []);
});

test("ledger keys are stable and separated by kind", () => {
  assert.equal(gemKey("spend", "abc12345"), gemKey("spend", "abc12345"));
  assert.notEqual(gemKey("spend", "abc12345"), gemKey("exchange", "abc12345"));
  assert.match(gemKey("spend", "x"), /^[a-f0-9]{64}$/);
});

test("practice days end at 00:00 Tashkent and count only server-verified pilot lessons", () => {
  assert.equal(tashkentDay(Date.UTC(2026, 11, 3, 18, 59)), "2026-12-03");
  assert.equal(tashkentDay(Date.UTC(2026, 11, 3, 19, 0)), "2026-12-04");
  const [a, b, c] = pilot.lessons.map(({ id }) => id);
  const progress = {
    [a]: { masteryAt: Date.UTC(2026, 11, 3, 10) },
    [b]: { masteryAt: Date.UTC(2026, 11, 3, 12) },
    [c]: {},
    "py-basics": { masteryAt: Date.UTC(2026, 11, 1, 10) },
  };
  assert.deepEqual(practiceDays(progress), ["2026-12-03"]);
  assert.deepEqual(practiceDays(null), []);
});

test("streak rewards every 7 consecutive days and resets after a gap", () => {
  const run = (start, length) =>
    Array.from({ length }, (_, i) =>
      new Date(Date.UTC(2026, 11, start + i)).toISOString().slice(0, 10),
    );
  assert.deepEqual(streakMilestones(run(1, 6)), []);
  assert.deepEqual(streakMilestones(run(1, 7)), ["2026-12-07"]);
  assert.deepEqual(streakMilestones(run(1, 14)), ["2026-12-07", "2026-12-14"]);
  assert.deepEqual(streakMilestones([...run(1, 5), ...run(7, 7)]), ["2026-12-13"]);
});

test("current streak survives until the day ends, then resets", () => {
  const days = ["2026-12-01", "2026-12-02", "2026-12-03"];
  assert.equal(currentStreak(days, Date.UTC(2026, 11, 3, 12)), 3);
  assert.equal(currentStreak(days, Date.UTC(2026, 11, 4, 12)), 3);
  assert.equal(currentStreak(days, Date.UTC(2026, 11, 5, 12)), 0);
  assert.equal(currentStreak([], Date.UTC(2026, 11, 5, 12)), 0);
});
