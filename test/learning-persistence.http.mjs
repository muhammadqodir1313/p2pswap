import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { test } from "node:test";
import { invokeLearning, learningFixture } from "./learning-emulator-fixture.mjs";

const cpp = "cpp-expenses-v2";
const coursePath = (uid) => `profiles/${uid}/learning_enrollments/${cpp}`;
const input = (generation, activityId = "basket-total") => ({
  generation,
  courseReleaseId: cpp,
  activityId,
  activityVersionId: `${activityId}-v1`,
  lessonRevisionId: "calculate-expense-v2",
});
const status = (response, error, reason) => {
  assert.equal(response.error?.status, error);
  if (reason) assert.equal(response.error.details?.reason, reason);
};
const success = (response) => {
  assert.ok("result" in response, JSON.stringify(response.error));
  return response.result;
};

test("authenticated Learning callable, transaction, lifecycle and release contracts", async (t) => {
  const fixture = await learningFixture();
  const { db, learner, Timestamp } = fixture;
  t.after(fixture.close);
  const a = await learner();
  const b = await learner({ profile: { onboarding_status: "skipped" } });
  const deniedUsers = await Promise.all([
    learner({ capability: false }),
    learner({ skipProfile: true }),
    learner({ profile: { onboarding_status: "pending" } }),
    learner({ profile: { is_active: false } }),
    learner({ profile: { is_demo: true } }),
  ]);
  const use = (method, data, actor = a) => invokeLearning(method, data, actor);
  const session = (actor) => use("getLearningSession", {}, actor).then(success);
  const enroll = (generation, actor) =>
    use("enrollLearningCourse", { generation, courseReleaseId: cpp }, actor).then(success);
  const begin = (generation, activityId, actor) =>
    use("beginVerifiedLearningAttempt", input(generation, activityId), actor).then(success);
  const submit = (attemptToken, answer, actor) =>
    use("submitVerifiedLearningAttempt", { attemptToken, answer }, actor);
  const path = db.doc(coursePath(a.uid));
  const releases = db.doc(`learning_releases/${cpp}`);
  let generation;

  await t.test(
    "anonymous, wrong capability, absent or ineligible profile deny without creating a fence",
    async () => {
      status(await invokeLearning("getLearningSession", {}), "UNAUTHENTICATED");
      for (const actor of deniedUsers) {
        status(await use("getLearningSession", {}, actor), "PERMISSION_DENIED", "eligibility");
        assert.equal((await db.doc(`learning_lifecycle/${actor.uid}`).get()).exists, false);
      }
      ({ generation } = await session(a));
      assert.equal((await session(a)).generation, generation);
      status(await use("getLearningSession", { uid: b.uid }), "INVALID_ARGUMENT");
      status(
        await use("enrollLearningCourse", { generation, courseReleaseId: "cpp-expenses-v1" }),
        "FAILED_PRECONDITION",
        "release",
      );
    },
  );

  await t.test(
    "enrollment is idempotent and exact version and forged score fields are rejected",
    async () => {
      const [left, right] = await Promise.all([enroll(generation), enroll(generation)]);
      assert.deepEqual(left, right);
      const stored = (await path.get()).data();
      assert.deepEqual(stored.verifiedActivityIds, []);
      assert.equal(stored.completedAt, null);
      status(
        await use("beginVerifiedLearningAttempt", {
          ...input(generation),
          lessonRevisionId: "calculate-expense-v1",
        }),
        "FAILED_PRECONDITION",
      );
      status(
        await use("beginVerifiedLearningAttempt", {
          ...input(generation),
          activityVersionId: "basket-total-v2",
        }),
        "FAILED_PRECONDITION",
      );
      status(
        await use("submitVerifiedLearningAttempt", { answer: "product", score: 1 }),
        "INVALID_ARGUMENT",
      );
      assert.equal((await path.collection("results").get()).size, 0);
    },
  );

  await t.test(
    "duplicate and lost-response replays commit once, different answers and cross-user access deny",
    async () => {
      const { attemptToken } = await begin(generation);
      status(await submit(attemptToken, "product", b), "PERMISSION_DENIED");
      status(await submit(attemptToken, { outcome: "passed" }), "INVALID_ARGUMENT", "answer");
      const results = (
        await Promise.all(Array.from({ length: 6 }, () => submit(attemptToken, "product")))
      ).map(success);
      for (const result of results) assert.deepEqual(result, results[0]);
      assert.equal(results[0].completedAt, null);
      assert.equal(results[0].attemptNumber, 1);
      const retry = await begin(generation);
      assert.equal(success(await submit(retry.attemptToken, "add")).outcome, "retry");
      assert.deepEqual(success(await submit(attemptToken, "product")), results[0]);
      status(await submit(attemptToken, "add"), "INVALID_ARGUMENT", "nonce_reuse");
      const result = (await path.collection("results").doc("basket-total").get()).data();
      assert.equal(result.bestOutcome, "passed");
      assert.equal(result.latestOutcome, "retry");
      assert.equal(result.attemptCount, 2);
      const receipts = await db.collection(`profiles/${a.uid}/learning_attempts`).get();
      assert.equal(receipts.size, 2);
      for (const receipt of receipts.docs) {
        assert.equal(Object.hasOwn(receipt.data(), "answer"), false);
        assert.equal(
          receipt.get("expiresAt").toMillis() - receipt.get("createdAt").toMillis(),
          86_400_000,
        );
      }
    },
  );

  await t.test(
    "archived cohorts grade, optional work cannot finish, final passes race and withdrawal only permits replay",
    async () => {
      await releases.update({ status: "archived" });
      try {
        assert.equal((await session(a)).releases[cpp], "archived");
        const other = await session(b);
        status(
          await use(
            "enrollLearningCourse",
            { generation: other.generation, courseReleaseId: cpp },
            b,
          ),
          "FAILED_PRECONDITION",
          "release",
        );
        assert.equal((await enroll(generation)).courseReleaseId, cpp);
        const extra = await begin(generation, "budget-inputs");
        const extraResult = success(await submit(extra.attemptToken, ["unit-price", "quantity"]));
        assert.equal(extraResult.completedAt, null);
        assert.deepEqual(
          success(await submit(extra.attemptToken, ["quantity", "unit-price"])),
          extraResult,
        );
        const tickets = await Promise.all(
          Array.from({ length: 3 }, () => begin(generation, "ticket-output")),
        );
        const [one, two] = (
          await Promise.all(
            tickets.slice(0, 2).map((ticket) => submit(ticket.attemptToken, "42000")),
          )
        ).map(success);
        assert.equal(one.completedAt, two.completedAt);
        assert.ok(one.completedAt > 0);
        const data = (await path.get()).data();
        assert.equal(data.status, "completed");
        assert.deepEqual(data.verifiedActivityIds, ["basket-total", "ticket-output"]);
        await releases.update({ status: "withdrawn" });
        assert.equal((await session(a)).releases[cpp], "withdrawn");
        status(await submit(tickets[2].attemptToken, "42000"), "FAILED_PRECONDITION", "release");
        assert.deepEqual(success(await submit(tickets[0].attemptToken, "42000")), one);
      } finally {
        await releases.update({ status: "published" });
      }
    },
  );

  await t.test("distinct concurrent submissions respect daily and per-activity caps", async () => {
    const first = await learner();
    const { generation: gen } = await session(first);
    await enroll(gen, first);
    const day = Math.floor(Date.now() / 86_400_000);
    const limit = db.doc(`profiles/${first.uid}/learning_limits/submit-${day}`);
    await limit.set({
      schemaVersion: 1,
      generation: gen,
      windowStart: day,
      count: 19,
      expiresAt: Timestamp.fromMillis((day + 1) * 86_400_000 + 3_600_000),
    });
    const issued = await Promise.all([
      begin(gen, "basket-total", first),
      begin(gen, "ticket-output", first),
    ]);
    const competing = await Promise.all([
      submit(issued[0].attemptToken, "product", first),
      submit(issued[1].attemptToken, "42000", first),
    ]);
    assert.equal(competing.filter((response) => response.result).length, 1);
    status(
      competing.find((response) => response.error),
      "RESOURCE_EXHAUSTED",
      "quota",
    );
    assert.equal((await limit.get()).get("count"), 20);
    const second = await learner();
    const { generation: gen2 } = await session(second);
    await enroll(gen2, second);
    const hits = await Promise.all(
      Array.from({ length: 6 }, () => begin(gen2, "basket-total", second)),
    );
    const graded = await Promise.all(hits.map((item) => submit(item.attemptToken, "add", second)));
    assert.equal(graded.filter((item) => item.result).length, 5);
    status(
      graded.find((item) => item.error),
      "RESOURCE_EXHAUSTED",
      "quota",
    );
  });

  await t.test(
    "restartable purge closes the fence before any deletes, races and retries cannot resurrect data",
    async () => {
      const { createLearningService, learningRefs } =
        await import("../functions/lib/learning/service.js");
      const { learningKeys } = await import("../functions/lib/learning/attempt-token.js");
      const actor = await learner();
      const refs = learningRefs(db, actor.uid);
      const scoped = await session(actor);
      await enroll(scoped.generation, actor);
      const keys = learningKeys("test", `test:${randomBytes(32).toString("hex")}`);
      const now = Date.now();
      const runner = createLearningService(db, keys, { clock: () => now });
      const testReq = (data) => ({ auth: actor.identity, data });
      const issued = await runner.begin(testReq(input(scoped.generation)));
      const expired = createLearningService(db, keys, { clock: () => now + 900_000 });
      assert.throws(
        () => expired.submit(testReq({ attemptToken: issued.attemptToken, answer: "product" })),
        { code: "failed-precondition" },
      );
      await assert.rejects(
        expired.erase(testReq({ generation: scoped.generation })),
        (error) => error.details.reason === "fresh_auth",
      );
      const untouched = refs.profile.collection("chat_inbox").doc("untouched");
      await untouched.set({ sentinel: true });
      const failing = createLearningService(db, keys, {
        clock: () => now,
        beforeEraseBatch() {
          throw new Error("Synthetic worker interruption");
        },
      });
      const result = await Promise.allSettled([
        failing.erase(testReq({ generation: scoped.generation })),
        runner.submit(testReq({ attemptToken: issued.attemptToken, answer: "product" })),
      ]);
      assert.equal(result[0].status, "rejected");
      assert.equal((await refs.lifecycle.get()).get("state"), "erasing");
      assert.equal((await session(actor)).state, "erasing");
      await assert.rejects(
        runner.submit(testReq({ attemptToken: issued.attemptToken, answer: "product" })),
        { code: "failed-precondition" },
      );
      // Simulate orphaned result documents for a retained release after partial legacy cleanup.
      await refs.enrollments
        .doc("calculator-design-v2")
        .collection("results")
        .doc("orphan")
        .set({ synthetic: true });
      let erased;
      for (let retry = 0; retry < 5; retry++) {
        erased = success(
          await use("requestLearningErase", { generation: scoped.generation }, actor),
        );
        if (erased.state === "complete") break;
      }
      assert.equal(erased.state, "complete");
      assert.deepEqual(
        success(await use("requestLearningErase", { generation: scoped.generation }, actor)),
        erased,
      );
      const newGen = (await session(actor)).generation;
      assert.notEqual(newGen, scoped.generation);
      status(
        await use(
          "enrollLearningCourse",
          { generation: scoped.generation, courseReleaseId: cpp },
          actor,
        ),
        "FAILED_PRECONDITION",
        "generation",
      );
      for (const child of [
        refs.enrollments,
        refs.attempts,
        refs.limits,
        refs.enrollments.doc(cpp).collection("results"),
        refs.enrollments.doc("calculator-design-v2").collection("results"),
      ])
        assert.equal((await child.get()).size, 0);
      assert.equal((await untouched.get()).get("sentinel"), true);
      assert.equal((await refs.profile.get()).get("peercoins"), 10);
      assert.equal((await fixture.auth.getUser(actor.uid)).uid, actor.uid);
      assert.equal((await path.get()).get("status"), "completed");
    },
  );
});
