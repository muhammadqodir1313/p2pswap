import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { initializeTestEnvironment, assertFails } from "@firebase/rules-unit-testing";
import { deleteDoc, doc, getDocFromServer, setDoc, updateDoc } from "firebase/firestore";
import { xpWeek } from "../functions/lib/learning/xp-policy.js";
import { createLearningService } from "../functions/lib/learning/service.js";
import { learningKeys } from "../functions/lib/learning/attempt-token.js";
import { cppAnswers } from "../functions/lib/learning/expanded/cpp.js";
import { invokeLearning, learningFixture } from "./learning-emulator-fixture.mjs";
import { begin, call, gradeLearning, seedVerifiedHistory } from "./learning-xp-fixture.mjs";

const cash = "cpp-expenses-v2";
const expanded = "cpp-fundamentals-v2";
const archived = "cpp-fundamentals-v1";
const join = (uid, collection) => `profiles/${uid}/learning_xp_${collection}`;
const status = (response, expected) =>
  assert.equal(response.error?.status, expected, JSON.stringify(response));
const balance = (generation, learner) => call("getLearningXpSummary", { generation }, learner);

test("XP atomic, weekly, historical and private Firebase contracts", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const { db, learner } = fixture;
  async function actor() {
    const user = await learner();
    const { generation } = await call("getLearningSession", {}, user);
    return { user, generation };
  }
  const a = await actor();
  const b = await actor();
  const history = await actor();
  const enroll = (who, release) =>
    call(
      "enrollLearningCourse",
      {
        generation: who.generation,
        courseReleaseId: release,
      },
      who.user,
    );
  const grade = (who, release, activity, answer) =>
    gradeLearning(who.generation, release, activity, answer, who.user);
  const read = (who) => balance(who.generation, who.user);
  const events = (who) => db.collection(join(who.user.uid, "events")).get();
  const weeks = (who) => db.collection(join(who.user.uid, "weeks")).get();

  await t.test(
    "signed replay, forgery and concurrent final checks award one valid ledger set",
    async () => {
      await enroll(a, cash);
      const wrong = await grade(a, cash, "basket-total", "add");
      assert.equal(wrong.outcome, "retry");
      assert.equal(wrong.xp, undefined);
      const both = await Promise.all([
        begin(a.generation, cash, "basket-total", a.user),
        begin(a.generation, cash, "ticket-output", a.user),
      ]);
      const submit = (index, answer) =>
        call(
          "submitVerifiedLearningAttempt",
          {
            attemptToken: both[index].attemptToken,
            answer,
          },
          a.user,
        );
      status(
        await invokeLearning(
          "submitVerifiedLearningAttempt",
          {
            attemptToken: both[0].attemptToken,
            answer: "product",
            xp: 1000,
          },
          a.user,
        ),
        "INVALID_ARGUMENT",
      );
      const [one, replay, two] = await Promise.all([
        submit(0, "product"),
        submit(0, "product"),
        submit(1, "42000"),
      ]);
      assert.equal([one, replay].filter((item) => item.xp).length, 1);
      assert.equal(
        [one, replay, two].reduce((sum, item) => sum + (item.xp?.earned ?? 0), 0),
        145,
      );
      assert.equal((await read(a)).lifetimeXp, 145);
      const rows = (await events(a)).docs.map((row) => row.data());
      assert.deepEqual(
        rows.map((row) => row.total).sort((x, y) => x - y),
        [10, 15, 20, 100],
      );
      assert.ok(
        rows.every((row) => row.weekId === xpWeek(row.achievedAt.toMillis()).id && !row.historical),
      );
      const weekly = await weeks(a);
      assert.equal(weekly.size, 1);
      assert.equal(weekly.docs[0].data().xp, 145);
      assert.equal((await grade(a, cash, "ticket-output", "42000")).xp, undefined);
      const original = (await db.doc(`profiles/${a.user.uid}`).get()).data();
      assert.equal(original.peercoins, 10);
      assert.equal(original.plan, "free");
    },
  );

  await t.test(
    "prior work resumes across releases, preserves source rows and earns lifetime without weekly credit",
    async () => {
      const prior = await seedVerifiedHistory(
        fixture,
        history.user,
        history.generation,
        archived,
        {
          "stock-remaining": { attempts: 1 },
          "restock-boundary": { attempts: 2, missingTimestamp: true },
        },
        { missingCompletionTimestamp: true },
      );
      await seedVerifiedHistory(fixture, history.user, history.generation, "calculator-design-v2", {
        "invoice-action": { latestOutcome: "retry", attempts: 2 },
      });
      const scores = await prior.collection("results").get();
      assert.equal((await read(history)).lifetimeXp, 0);
      const response = await call(
        "reconcileLearningXp",
        { generation: history.generation },
        history.user,
      );
      assert.equal(response.reconciled, false);
      await enroll(history, expanded);
      const repeat = await grade(
        history,
        expanded,
        "cpp-stock-check",
        cppAnswers["cpp-stock"],
        history.user,
      );
      assert.equal(repeat.xp, undefined);
      async function nextPage() {
        for (let attempt = 0; attempt < 4; attempt++) {
          const result = await invokeLearning(
            "reconcileLearningXp",
            { generation: history.generation },
            history.user,
          );
          if (result.result) return result.result;
          assert.equal(result.error.details.reason, "xp_retry");
          await new Promise((resolve) => setTimeout(resolve, 800));
        }
        throw new Error("Checkpoint did not resume");
      }
      for (let i = 0; i < 4 && !(await read(history)).reconciled; i++) await nextPage();
      const after = await read(history);
      assert.equal(after.reconciled, true);
      assert.equal(after.lifetimeXp, 345);
      assert.equal((await weeks(history)).empty, true);
      await nextPage();
      assert.equal((await read(history)).lifetimeXp, 345);
      const joined = (await events(history)).docs.map((row) => row.data());
      assert.ok(joined.every((row) => row.historical && row.weekId === null));
      assert.equal(joined.find((row) => row.activity === "restock-boundary").achievedAt, null);
      assert.equal(joined.find((row) => row.activity === "invoice-action").perfect, 0);
      assert.deepEqual(
        (await prior.collection("results").get()).docs.map((x) => x.data()),
        scores.docs.map((x) => x.data()),
      );
    },
  );

  await t.test(
    "module and course milestones award atomically and a second account remains empty",
    async () => {
      await enroll(b, "calculator-design-v2");
      const result = await grade(b, "calculator-design-v2", "invoice-action", [
        "near-input",
        "visible-label",
      ]);
      assert.equal(result.xp.earned, 185);
      assert.deepEqual(
        result.xp.rewards.map((row) => row.kind),
        ["assessment", "lesson", "module", "course"],
      );
      assert.equal((await read(b)).lifetimeXp, 185);
      assert.equal((await read(a)).lifetimeXp, 145);
      assert.equal((await weeks(b)).docs[0].data().xp, 185);
    },
  );

  await t.test(
    "a concurrent history batch and live check converge across the UTC week boundary",
    async () => {
      const who = await actor();
      const atBoundary = Date.UTC(2026, 0, 5);
      let now = atBoundary - 1;
      const service = createLearningService(
        db,
        learningKeys("xp-test", "xp-test:" + "b".repeat(64)),
        {
          clock: () => now,
          xpActivation: atBoundary - 3600_000,
        },
      );
      const request = (data) => ({ auth: who.user.identity, data });
      // The first checkpoint page must contain historic work while the live course is graded.
      await seedVerifiedHistory(fixture, who.user, who.generation, "calculator-design-v2", {
        "invoice-action": {},
      });
      await service.enroll(request({ generation: who.generation, courseReleaseId: cash }));
      async function submit(activityId, answer) {
        const { attemptToken } = await service.begin(
          request({
            generation: who.generation,
            courseReleaseId: cash,
            activityId,
            activityVersionId: activityId + "-v1",
            lessonRevisionId: "calculate-expense-v2",
          }),
        );
        return service.submit(request({ attemptToken, answer }));
      }
      await submit("basket-total", "product");
      now = atBoundary;
      await Promise.all([
        service.reconcileXp(request({ generation: who.generation })),
        submit("ticket-output", "42000"),
      ]);
      const summary = await service.getXp(request({ generation: who.generation }));
      assert.equal(summary.lifetimeXp, 335);
      const byWeek = Object.fromEntries(
        (await weeks(who)).docs.map((row) => [row.id, row.get("xp")]),
      );
      assert.deepEqual(byWeek, { "2026-W01": 15, "2026-W02": 135 });
      const persisted = (await events(who)).docs.map((row) => row.data());
      assert.equal(persisted.filter((row) => row.historical).length, 4);
      assert.equal(persisted.filter((row) => row.weekId === null).length, 4);
    },
  );

  await t.test(
    "XP methods reject alternate owners and unauthenticated requests, and Rules deny private XP paths",
    async () => {
      status(
        await invokeLearning("getLearningXpSummary", { generation: a.generation }),
        "UNAUTHENTICATED",
      );
      status(
        await invokeLearning("getLearningXpSummary", { generation: a.generation }, b.user),
        "FAILED_PRECONDITION",
      );
      for (const key of [
        "uid",
        "xp",
        "difficulty",
        "completed",
        "perfect",
        "at",
        "release",
        "activity",
      ]) {
        status(
          await invokeLearning(
            "reconcileLearningXp",
            {
              generation: a.generation,
              [key]: "forged",
            },
            a.user,
          ),
          "INVALID_ARGUMENT",
        );
      }
      const ruleEnv = await initializeTestEnvironment({
        projectId: "demo-peerswap-chat-ui",
        firestore: {
          host: "127.0.0.1",
          port: 8187,
          rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8"),
        },
      });
      try {
        const stored = (await events(a)).docs[0];
        const week = (await weeks(a)).docs[0];
        const paths = [
          stored.ref.path,
          week.ref.path,
          join(a.user.uid, "summary/current"),
          join(a.user.uid, "private/reconciliation"),
        ];
        const owner = ruleEnv.authenticatedContext(a.user.uid).firestore();
        for (const path of paths) {
          await assertFails(getDocFromServer(doc(owner, path)));
          await assertFails(setDoc(doc(owner, path), { xp: 999 }));
          await assertFails(updateDoc(doc(owner, path), { xp: 999 }));
          await assertFails(deleteDoc(doc(owner, path)));
          await assertFails(
            getDocFromServer(doc(ruleEnv.authenticatedContext(b.user.uid).firestore(), path)),
          );
        }
        await assertFails(setDoc(doc(owner, join(a.user.uid, "events/forged")), { xp: 999 }));
      } finally {
        await ruleEnv.cleanup();
      }
    },
  );

  await t.test("turning XP off keeps existing ledger and verified progress intact", async () => {
    const disabled = createLearningService(db, learningKeys("xp-off", "xp-off:" + "c".repeat(64)));
    const request = (data) => ({ auth: b.user.identity, data });
    const existing = (await events(b)).docs.map((row) => row.data());
    const progress = db.doc(`profiles/${b.user.uid}/learning_enrollments/calculator-design-v2`);
    assert.equal((await progress.get()).get("status"), "completed");
    assert.throws(() => disabled.getXp(request({ generation: b.generation })), {
      details: { reason: "xp_disabled" },
    });
    assert.throws(() => disabled.reconcileXp(request({ generation: b.generation })), {
      details: { reason: "xp_disabled" },
    });
    const { attemptToken } = await disabled.begin(
      request({
        generation: b.generation,
        courseReleaseId: "calculator-design-v2",
        activityId: "invoice-action",
        activityVersionId: "invoice-action-v1",
        lessonRevisionId: "primary-action-v2",
      }),
    );
    const receipt = await disabled.submit(
      request({ attemptToken, answer: ["near-input", "visible-label"] }),
    );
    assert.equal(receipt.outcome, "passed");
    assert.equal(receipt.xp, undefined);
    assert.equal((await progress.get()).get("status"), "completed");
    assert.deepEqual(
      (await events(b)).docs.map((row) => row.data()),
      existing,
    );
  });

  await t.test(
    "owner repair rebuilds the summary from the ledger, and erasure fences concurrent grading",
    async () => {
      const ref = db.doc(join(a.user.uid, "summary/current"));
      await ref.update({ xp: 2 });
      const repair = await call("repairLearningXpSummary", { generation: a.generation }, a.user);
      assert.deepEqual(repair, { lifetimeXp: 145, eventCount: 4 });
      const pending = await begin(a.generation, cash, "budget-inputs", a.user);
      await Promise.all([
        invokeLearning(
          "submitVerifiedLearningAttempt",
          {
            attemptToken: pending.attemptToken,
            answer: ["unit-price", "quantity"],
          },
          a.user,
        ),
        invokeLearning("requestLearningErase", { generation: a.generation }, a.user),
      ]);
      for (let count = 0; count < 7; count++) {
        const out = await call("requestLearningErase", { generation: a.generation }, a.user);
        if (out.state === "complete") break;
      }
      assert.equal((await ref.get()).exists, false);
      assert.equal((await events(a)).empty, true);
      assert.equal((await weeks(a)).empty, true);
      assert.equal((await db.collection(join(a.user.uid, "private")).get()).empty, true);
      status(
        await invokeLearning("reconcileLearningXp", { generation: a.generation }, a.user),
        "FAILED_PRECONDITION",
      );
      assert.equal((await read(b)).lifetimeXp, 185);
    },
  );
});
