import assert from "node:assert/strict";
import { test } from "node:test";
import { learningFixture, invokeLearning } from "./learning-emulator-fixture.mjs";
import { awardXpV2, readXpV2, xpV2Refs } from "../functions/lib/learning/xp-v2.js";
import { repairXpV2Page } from "../functions/lib/learning/xp-v2-maintenance.js";
import { learningRefs } from "../functions/lib/learning/service.js";
import { xpWeek } from "../functions/lib/learning/xp-policy.js";

test("synthetic XP reset resumes, fences V1 and preserves educational and profile data", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const owner = await fixture.learner();
  const { result: session } = await invokeLearning("getLearningSession", {}, owner);
  const generation = session.generation;
  const refs = learningRefs(fixture.db, owner.uid);
  const enrollment = await invokeLearning(
    "enrollLearningCourse",
    {
      generation,
      courseReleaseId: "cpp-fundamentals-v2",
    },
    owner,
  );
  assert.ok(enrollment.result);
  const begin = await invokeLearning(
    "beginVerifiedLearningAttempt",
    {
      generation,
      courseReleaseId: "cpp-fundamentals-v2",
      activityId: "cpp-programming-check",
      activityVersionId: "cpp-programming-check-v1",
      lessonRevisionId: "cpp-programming-v1",
    },
    owner,
  );
  assert.ok(begin.result?.attemptToken);
  const { cppAnswers } = await import("../functions/lib/learning/expanded/cpp.js");
  const grade = () =>
    invokeLearning(
      "submitVerifiedLearningAttempt",
      {
        attemptToken: begin.result.attemptToken,
        answer: cppAnswers["cpp-programming"],
      },
      owner,
    );
  assert.equal((await grade()).result?.outcome, "passed");
  const enrollmentRef = refs.enrollments.doc("cpp-fundamentals-v2");
  const receipts = await refs.attempts.get();
  assert.equal(receipts.size, 1);
  const preserved = [
    refs.profile,
    refs.lifecycle,
    enrollmentRef,
    enrollmentRef.collection("results").doc("cpp-programming-check"),
    receipts.docs[0].ref,
  ];
  const baseline = (await fixture.db.getAll(...preserved)).map((row) => row.data());
  const batch = fixture.db.batch();
  const priorEventCount = (await refs.profile.collection("learning_xp_events").count().get()).data()
    .count;
  for (let index = priorEventCount; index < 61; index++)
    batch.set(refs.profile.collection("learning_xp_events").doc("event-" + index), { policy: 1 });
  for (const [collection, id] of [
    ["learning_xp_summary", "current"],
    ["learning_xp_weeks", xpWeek(Date.now()).id],
    ["learning_xp_private", "reconciliation"],
    ["learning_xp_private", "repair"],
  ])
    batch.set(refs.profile.collection(collection).doc(id), { policy: 1 });
  await batch.commit();
  await assert.rejects(fixture.resetXp(owner, true), /Inventory/);
  const inventory = await fixture.resetXp(owner);
  assert.deepEqual(inventory.counts, {
    learning_xp_events: 61,
    learning_xp_summary: 1,
    learning_xp_weeks: 1,
    learning_xp_private: 2,
  });
  assert.equal((await fixture.resetXp(owner, true)).status, "resetting");
  const read = () => fixture.db.runTransaction((tx) => readXpV2(tx, refs, generation));
  assert.equal((await read()).lifetimeXp, null);
  const reconciliation = await invokeLearning("reconcileLearningXp", { generation }, owner);
  assert.ok(reconciliation.error);
  assert.equal((await fixture.resetXp(owner, true)).status, "ready");
  assert.equal((await fixture.resetXp(owner, true)).status, "ready");
  assert.equal(
    Object.values((await fixture.resetXp(owner)).counts).reduce((a, b) => a + b),
    0,
  );
  assert.equal((await read()).lifetimeXp, 0);
  const replay = await grade();
  assert.equal(replay.result?.outcome, "passed");
  assert.equal(replay.result?.xp, undefined);
  assert.deepEqual(
    (await fixture.db.getAll(...preserved)).map((row) => row.data()),
    baseline,
  );
});

test("Model B evidence converges under concurrent replay and paginated repair spans 751 events", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const owner = await fixture.learner({ xpV2: true });
  const { result: session } = await invokeLearning("getLearningSession", {}, owner);
  const generation = session.generation;
  const refs = learningRefs(fixture.db, owner.uid);
  const xp = xpV2Refs(refs);
  const at = Date.now();
  const week = xpWeek(at).id;
  const read = () => fixture.db.runTransaction((tx) => readXpV2(tx, refs, generation));
  const award = (kind, family, receipt = "receipt-" + family) =>
    fixture.db.runTransaction((tx) =>
      awardXpV2(tx, refs, generation, [
        { kind, family, identity: "layout", release: "web-pilot", receipt, at },
      ]),
    );
  const concurrent = await Promise.all([
    award("independent", "layout-a"),
    award("independent", "layout-b"),
  ]);
  assert.equal(
    concurrent.reduce((total, item) => total + item.earned, 0),
    3,
  );
  const winning = (await xp.events.get()).docs[0].get("family");
  assert.equal((await award("transfer", winning, "alternate-receipt")).earned, 0);
  assert.equal((await award("transfer", "copied-proof", "receipt-" + winning)).earned, 0);
  assert.equal((await award("transfer", "new-context")).earned, 2);
  assert.equal((await award("transfer", "split-activity")).earned, 0);
  assert.equal((await read()).lifetimeXp, 5);

  const common = { epoch: (await read()).epoch, generation, policy: 2 };
  for (let start = 3; start <= 750; start += 350) {
    const batch = fixture.db.batch();
    for (let seq = start; seq < Math.min(start + 350, 751); seq++)
      batch.set(xp.events.doc("sample-" + seq), { ...common, sequence: seq, amount: 3, week });
    await batch.commit();
  }
  await xp.private.doc("head").set({ ...common, sequence: 750 });
  const repair = (target) => repairXpV2Page(fixture.db, owner.uid, generation, target);
  assert.deepEqual(await repair("lifetime"), { done: false, scanned: 100 });
  assert.equal((await read()).lifetimeXp, 5);
  const late = await fixture.db.runTransaction((tx) =>
    awardXpV2(tx, refs, generation, [
      {
        kind: "independent",
        family: "anchor-a",
        identity: "anchor",
        release: "web-pilot",
        receipt: "late-receipt",
        at,
      },
    ]),
  );
  assert.equal(late.earned, 3);
  for (const target of ["lifetime", week]) {
    let final;
    for (let page = 0; page < 9; page++) {
      final = await repair(target);
      if (final.done) break;
    }
    assert.deepEqual(final, { done: true, scanned: 751, xp: 2252 });
  }
  const rebuilt = await read();
  assert.equal(rebuilt.lifetimeXp, 2252);
  assert.equal(rebuilt.weeklyXp, 2252);

  const milestone = (kind, identity, family, receipt) =>
    fixture.db.runTransaction((tx) =>
      awardXpV2(tx, refs, generation, [
        { kind, identity, family, receipt, release: "synthetic", at },
      ]),
    );
  assert.equal((await milestone("module", "module-a", "module-proof", "module-receipt")).earned, 5);
  assert.equal((await milestone("course", "course-a", "course-proof", "module-receipt")).earned, 0);
  assert.equal(
    (await milestone("course", "course-a", "course-proof", "course-receipt")).earned,
    10,
  );
  assert.equal(
    (await milestone("project", "capstone-a", "project-proof", "project-receipt")).earned,
    10,
  );
  assert.equal(
    (await milestone("project", "capstone-a", "project-retry", "project-replay")).earned,
    0,
  );
});

test("Learning erasure discards V2 progress and awards while retaining legacy XP suppression", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const owner = await fixture.learner({ xpV2: true });
  const { result: session } = await invokeLearning("getLearningSession", {}, owner);
  const { generation } = session;
  const refs = learningRefs(fixture.db, owner.uid);
  const xp = xpV2Refs(refs);
  await fixture.db.runTransaction((tx) =>
    awardXpV2(tx, refs, generation, [
      {
        kind: "project",
        identity: "synthetic-capstone",
        family: "distinct-project",
        receipt: "fixture-project-receipt",
        release: "synthetic",
        at: Date.now(),
      },
    ]),
  );
  await refs.profile.collection("learning_v2_enrollments").doc("synthetic").set({ generation });
  await xp.epoch.update({ state: "resetting", resetGeneration: generation });
  let state;
  for (let page = 0; page < 4 && state !== "complete"; page++) {
    const response = await invokeLearning("requestLearningErase", { generation }, owner);
    state = response.result?.state;
    assert.ok(["erasing", "complete"].includes(state), JSON.stringify(response));
  }
  assert.equal(state, "complete");
  assert.equal((await xp.events.count().get()).data().count, 0);
  assert.equal((await xp.weeks.count().get()).data().count, 0);
  assert.equal((await xp.summary.get()).exists, false);
  assert.equal((await xp.private.count().get()).data().count, 0);
  assert.equal(
    (await refs.profile.collection("learning_v2_enrollments").count().get()).data().count,
    0,
  );
  assert.equal((await refs.profile.get()).get("peercoins"), 10);
  assert.equal((await xp.epoch.get()).get("state"), "ready");
  const { result: fresh } = await invokeLearning("getLearningSession", {}, owner);
  assert.notEqual(fresh.generation, generation);
  assert.ok(
    (await invokeLearning("reconcileLearningXp", { generation: fresh.generation }, owner)).error,
  );
  const summary = await fixture.db.runTransaction((tx) => readXpV2(tx, refs, fresh.generation));
  assert.equal(summary.lifetimeXp, 0);
});
