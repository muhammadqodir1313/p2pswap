// Learning gems: callable integration on the local Learning emulator stack.
// Run while `npm.cmd run demo:learning` is up with VITE_LEARNING_GEMS=true and VITE_LEARNING_V2=true.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";
import { project } from "../scripts/seed-learning-emulator.mjs";
import { pilot } from "../functions/lib/learning/v2-pilot.js";

const call = async (method, data, actor) => {
  const response = await fetch(`http://127.0.0.1:5187/${project}/us-central1/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${actor.idToken}` },
    body: JSON.stringify({ data }),
  });
  return response.json();
};
const reason = (body) => body.error?.details?.reason;

test("gems: claim, spend, capped one-way exchange and closed Rules", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const free = await fixture.learner();
  const pro = await fixture.learner({ profile: { plan: "pro" } });
  const { db } = fixture;
  const profile = (who) => db.doc(`profiles/${who.uid}`);

  // Mastery is server-recorded in the V2 enrollment; the fixture stands in for verified submits.
  // Each pilot lesson is verified on its own Tashkent day; Python practice on a third day counts for nothing.
  const day = 86_400_000;
  const start = Date.UTC(2026, 11, 1, 6);
  const progress = Object.fromEntries(
    pilot.lessons.map(({ id }, index) => [id, { masteryAt: start + index * day }]),
  );
  progress["py-basics"] = { masteryAt: start + pilot.lessons.length * day };
  await profile(free).collection("learning_v2_enrollments").doc(pilot.id).set({ progress });

  const claimed = (await call("claimLearningGems", {}, free)).result;
  assert.equal(
    claimed.earned,
    pilot.lessons.length * (10 + 5),
    "+10 per verified lesson and +5 per verified practice day; Python earns nothing",
  );
  assert.equal(
    (await call("claimLearningGems", {}, free)).result.earned,
    0,
    "lesson and daily-goal awards are paid once",
  );
  const sources = (await profile(free).collection("learning_gem_events").get()).docs
    .map((doc) => doc.get("source"))
    .sort();
  assert.deepEqual(sources, [
    ...Array(pilot.lessons.length).fill("dailyGoal"),
    ...Array(pilot.lessons.length).fill("lesson"),
  ]);

  const hint = randomUUID();
  const spent = (await call("spendLearningGems", { kind: "hint", requestId: hint }, free)).result;
  assert.equal(spent.spent, 5);
  assert.equal(
    (await call("spendLearningGems", { kind: "hint", requestId: hint }, free)).result.replayed,
    true,
  );
  assert.equal(
    reason(await call("spendLearningGems", { kind: "energy", requestId: randomUUID() }, free)),
    "kind",
  );

  // Top up for the exchange checks.
  await profile(free)
    .collection("learning_gem_summary")
    .doc("current")
    .set({ gems: 500, sequence: 100 });
  await profile(pro)
    .collection("learning_gem_summary")
    .doc("current")
    .set({ gems: 450, sequence: 1 });
  const coins = async (who) => (await profile(who).get()).get("peercoins");
  const before = await coins(free);

  const first = randomUUID();
  const one = (await call("exchangeLearningGems", { points: 1, requestId: first }, free)).result;
  assert.deepEqual([one.points, one.gems, one.peercoins], [1, 400, before + 1]);
  assert.equal(
    (await call("exchangeLearningGems", { points: 1, requestId: first }, free)).result.replayed,
    true,
  );
  assert.equal(
    reason(await call("exchangeLearningGems", { points: 2, requestId: randomUUID() }, free)),
    "monthly_cap",
  );
  assert.equal(
    (await call("exchangeLearningGems", { points: 1, requestId: randomUUID() }, free)).result
      .points,
    1,
  );
  assert.equal(
    reason(await call("exchangeLearningGems", { points: 1, requestId: randomUUID() }, free)),
    "monthly_cap",
  );
  assert.equal(await coins(free), before + 2, "Free cap: 2 points a month");

  const status = (await call("getLearningGems", {}, free)).result;
  assert.deepEqual([status.gems, status.exchangedPoints, status.monthlyPointCap], [300, 2, 2]);

  assert.equal(
    reason(await call("exchangeLearningGems", { points: 6, requestId: randomUUID() }, pro)),
    "monthly_cap",
  );
  assert.equal(
    reason(await call("exchangeLearningGems", { points: 5, requestId: randomUUID() }, pro)),
    "insufficient_gems",
  );
  pro.gems = (
    await call("exchangeLearningGems", { points: 4, requestId: randomUUID() }, pro)
  ).result.gems;
  assert.equal(pro.gems, 50);

  // The ledger records every change.
  const ledger = await profile(free).collection("learning_gem_events").get();
  // Lessons, their daily goals, one hint and two exchanges.
  assert.equal(ledger.size, pilot.lessons.length * 2 + 1 + 2);

  // Rules: owners cannot read or write gem documents directly.
  for (const path of [
    "learning_gem_summary/current",
    "learning_gem_exchange/x",
    "learning_gem_events/x",
  ]) {
    const url = `http://127.0.0.1:8187/v1/projects/${project}/databases/(default)/documents/profiles/${free.uid}/${path}`;
    const read = await fetch(url, { headers: { Authorization: `Bearer ${free.idToken}` } });
    assert.equal(read.status, 403, "read " + path);
    const write = await fetch(url, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${free.idToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ fields: { gems: { integerValue: "9999" } } }),
    });
    assert.equal(write.status, 403, "write " + path);
  }
});
