import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { weeklyPointsFromProfile } from "../src/lib/weekly-points.ts";

describe("persisted weekly quota", () => {
  const monday = new Date("2026-11-01T19:00:00Z");
  it("subtracts persisted free-plan usage", () => {
    assert.deepEqual(weeklyPointsFromProfile({ weekly_lessons_used: 2 }, monday), {
      weekStart: "2026-11-02",
      used: 2,
      allowance: 3,
      remaining: 1,
      plan: "free",
      daysUntilReset: 7,
    });
  });
  it("uses the legacy counter when the current counter is absent", () => {
    assert.equal(weeklyPointsFromProfile({ weekly_points_used: 3 }).remaining, 0);
  });
  it("uses the current counter even when it is zero", () => {
    assert.equal(
      weeklyPointsFromProfile({ weekly_lessons_used: 0, weekly_points_used: 3 }).used,
      0,
    );
  });
  it("preserves premium usage and clamps exhausted remaining quota", () => {
    assert.equal(
      weeklyPointsFromProfile({ plan: "premium", weekly_lessons_used: 14 }).remaining,
      1,
    );
    assert.equal(weeklyPointsFromProfile({ plan: "free", weekly_lessons_used: 5 }).remaining, 0);
  });
  it("preserves usage for unlimited plans", () => {
    const result = weeklyPointsFromProfile({ plan: "pro", weekly_lessons_used: 20 });
    assert.equal(result.used, 20);
    assert.equal(result.allowance, null);
    assert.equal(result.remaining, null);
  });
  it("does not reset persisted usage on the client when Monday arrives", () => {
    assert.equal(weeklyPointsFromProfile({ weekly_lessons_used: 3 }, monday).used, 3);
  });
  it("handles the Tashkent Sunday/Monday boundary independently of host timezone", () => {
    const result = weeklyPointsFromProfile({}, new Date("2026-11-01T18:59:59Z"));
    assert.equal(result.weekStart, "2026-10-26");
    assert.equal(result.daysUntilReset, 1);
  });
  it("defaults unknown plans and malformed counters safely", () => {
    assert.equal(
      weeklyPointsFromProfile({ plan: "unknown", weekly_lessons_used: NaN }).remaining,
      3,
    );
    assert.equal(weeklyPointsFromProfile({ weekly_lessons_used: -2 }).used, 0);
  });
});
