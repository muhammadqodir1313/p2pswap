import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { assertFails, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { deleteDoc, doc, getDocFromServer, setDoc } from "firebase/firestore";
import { actorOf } from "../functions/lib/learning/service.js";
import { learningKeys } from "../functions/lib/learning/attempt-token.js";
import { pilot, pilotRubrics } from "../functions/lib/learning/v2-pilot.js";
import { createLearningV2Service, rubricPass } from "../functions/lib/learning/v2-service.js";
import { invokeLearning, learningFixture } from "./learning-emulator-fixture.mjs";

const exact = (kind, lesson) => {
  const activity = pilot.activities.find(
    (item) => item.purpose === kind && item.lessonId === lesson.id,
  );
  assert.ok(activity, kind);
  return activity;
};
const answerFor = (activity) => {
  const { answers } = pilotRubrics[activity.id];
  return activity.kind === "choice" ? answers[activity.criteria[0].id] : answers;
};
const wrongFieldAnswer = (activity) => {
  const expected = answerFor(activity);
  const critical = activity.criteria.find((criterion) => criterion.critical);
  const field = activity.fields.find(({ id }) => id === critical.id);
  const option = field.options.find(({ id }) => id !== expected[critical.id]);
  return { ...expected, [critical.id]: option.id };
};
const fail = (reply, status) => assert.equal(reply.error?.status, status, JSON.stringify(reply));
const call = async (method, data, user) => {
  const reply = await invokeLearning(method, data, user);
  assert.ok(reply.result, JSON.stringify(reply));
  return reply.result;
};

test("rubric arithmetic requires critical criteria and applies an exact 80% threshold", () => {
  const critical = { id: "boundary", critical: true, points: 1 };
  const first = { id: "main", critical: false, points: 4 };
  const second = { id: "detail", critical: false, points: 1 };
  assert.equal(rubricPass([critical], { boundary: true }), true);
  assert.equal(rubricPass([critical], { boundary: false }), false);
  assert.equal(
    rubricPass([critical, first, second], { boundary: true, main: true, detail: false }),
    true,
  );
  assert.equal(
    rubricPass([critical, first, second], { boundary: true, main: true, detail: true }),
    true,
  );
  assert.equal(
    rubricPass([critical, first, second], { boundary: false, main: true, detail: true }),
    false,
  );
  assert.equal(
    rubricPass([critical, first, second], { boundary: true, main: false, detail: true }),
    false,
  );
});

test("V2 signed work proves independent mastery and rewards exactly once", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const { db } = fixture;
  await db
    .doc("learning_v2_releases/" + pilot.id)
    .set({ schemaVersion: 2, digest: pilot.digest, status: "published" });
  const user = await fixture.learner({ xpV2: true });
  const other = await fixture.learner({ xpV2: true });
  const { generation } = await call("getLearningSession", {}, user);
  const { generation: otherGeneration } = await call("getLearningSession", {}, other);
  const [foundation, flex] = pilot.lessons;
  const snapshot = () => call("getLearningV2", { generation }, user);
  const issue = (activity) =>
    call("beginLearningV2", { generation, activityId: activity.id }, user);
  const submit = (attemptToken, answer) => call("submitLearningV2", { attemptToken, answer }, user);
  const grade = async (activity) => {
    const { attemptToken } = await issue(activity);
    return submit(attemptToken, answerFor(activity));
  };
  fail(await invokeLearning("getLearningV2", { generation }, undefined), "UNAUTHENTICATED");
  assert.equal((await snapshot()).enrolled, false);
  assert.equal((await call("enrollLearningV2", { generation }, user)).enrolled, true);
  fail(
    await invokeLearning("beginLearningV2", { generation, activityId: flex.activityIds[0] }, user),
    "FAILED_PRECONDITION",
  );
  const mark = (action) =>
    call("markLearningV2", { generation, lessonId: foundation.id, action }, user);
  assert.equal((await mark("viewed")).lessonStates[foundation.id].state, "viewed");
  assert.equal((await mark("guided")).lessonStates[foundation.id].state, "guided");
  const selected = exact("knowledge", foundation);
  const cancelled = (await issue(selected)).attemptToken;
  assert.equal((await call("cancelLearningV2", { attemptToken: cancelled }, user)).cancelled, true);
  fail(
    await invokeLearning(
      "submitLearningV2",
      { attemptToken: cancelled, answer: answerFor(selected) },
      user,
    ),
    "FAILED_PRECONDITION",
  );
  for (const activity of pilot.activities.filter(
    (item) => item.purpose === "knowledge" && item.lessonId === foundation.id,
  )) {
    const ack = await grade(activity);
    assert.equal(ack.outcome, "passed");
    assert.equal(ack.mastered, false);
    assert.equal(ack.xp, undefined);
  }
  const independent = exact("independent", foundation);
  const transfer = exact("transfer", foundation);
  const { attemptToken } = await issue(independent);
  const answer = answerFor(independent);
  fail(
    await invokeLearning("submitLearningV2", { attemptToken, answer }, other),
    "PERMISSION_DENIED",
  );
  fail(
    await invokeLearning("submitLearningV2", { attemptToken, answer, xp: 999 }, user),
    "INVALID_ARGUMENT",
  );
  const pair = await Promise.all([submit(attemptToken, answer), submit(attemptToken, answer)]);
  assert.deepEqual(pair.map((ack) => ack.replayed).sort(), [false, true]);
  assert.equal(pair[0].xp.earned, 3);
  assert.equal(pair[0].mastered, false);
  const incorrect = wrongFieldAnswer(independent);
  fail(
    await invokeLearning("submitLearningV2", { attemptToken, answer: incorrect }, user),
    "ALREADY_EXISTS",
  );
  const rejected = await submit((await issue(transfer)).attemptToken, wrongFieldAnswer(transfer));
  assert.equal(rejected.outcome, "retry");
  assert.equal(rejected.xp, undefined);
  assert.equal((await snapshot()).lessonStates[foundation.id].state, "remediation");
  const final = await grade(transfer);
  assert.equal(final.mastered, true);
  assert.equal(final.masteryEarned, true);
  assert.equal(final.xp.earned, 2);
  const repeated = await grade(independent);
  assert.equal(repeated.xp, undefined);
  assert.equal(repeated.masteryEarned, false);
  assert.equal((await snapshot()).xp.lifetimeXp, 5);
  assert.equal((await snapshot()).xp.weeklyXp, 5);
  assert.equal((await snapshot()).lessonStates[foundation.id].state, "mastered");
  assert.equal(
    (await call("getLearningV2", { generation: otherGeneration }, other)).xp.lifetimeXp,
    0,
  );
  assert.equal((await db.collection(`profiles/${user.uid}/learning_xp_v2_events`).get()).size, 2);
  assert.ok((await issue(exact("knowledge", flex))).attemptToken);

  const peerIssue = await call("enrollLearningV2", { generation: otherGeneration }, other);
  assert.equal(peerIssue.enrolled, true);
  const peerTransfer = await call(
    "beginLearningV2",
    { generation: otherGeneration, activityId: transfer.id },
    other,
  );
  const premature = await call(
    "submitLearningV2",
    { attemptToken: peerTransfer.attemptToken, answer: answerFor(transfer) },
    other,
  );
  assert.equal(premature.mastered, false);
  fail(
    await invokeLearning(
      "beginLearningV2",
      { generation: otherGeneration, activityId: flex.activityIds[0] },
      other,
    ),
    "FAILED_PRECONDITION",
  );

  const rules = await initializeTestEnvironment({
    projectId: "demo-peerswap-chat-ui",
    firestore: {
      host: "127.0.0.1",
      port: 8187,
      rules: await readFile("firestore.rules", "utf8"),
    },
  });
  t.after(() => rules.cleanup());
  for (const session of [
    rules.authenticatedContext(user.uid, { learningPilot: true }),
    rules.authenticatedContext(other.uid, { learningPilot: true }),
    rules.unauthenticatedContext(),
  ]) {
    const client = session.firestore();
    const enrollmentDoc = doc(client, `profiles/${user.uid}/learning_v2_enrollments/${pilot.id}`);
    const attemptDoc = doc(client, `profiles/${user.uid}/learning_v2_attempts/forged`);
    const releaseDoc = doc(client, "learning_v2_releases/" + pilot.id);
    await assertFails(getDocFromServer(enrollmentDoc));
    await assertFails(setDoc(enrollmentDoc, { schemaVersion: 2 }));
    await assertFails(deleteDoc(enrollmentDoc));
    await assertFails(setDoc(attemptDoc, { status: "complete" }));
    await assertFails(setDoc(releaseDoc, { status: "published" }));
  }
});

test("era, expiry and release pins constrain historical and pending attempts", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const { db } = fixture;
  const pin = db.doc("learning_v2_releases/" + pilot.id);
  await pin.set({ schemaVersion: 2, digest: pilot.digest, status: "published" });
  const user = await fixture.learner({ xpV2: true });
  assert.equal(actorOf(user.identity).uid, user.uid);
  const { generation } = await call("getLearningSession", {}, user);
  const lesson = pilot.lessons[0];
  const activity = exact("knowledge", lesson);
  await call("enrollLearningV2", { generation }, user);
  let now = Date.now();
  const service = createLearningV2Service(
    db,
    learningKeys("test", "test:" + "a".repeat(64)),
    () => now,
  );
  const req = (data) => ({ auth: user.identity, data });
  const first = await service.begin(req({ generation, activityId: activity.id }));
  const second = await service.begin(req({ generation, activityId: activity.id }));
  const completed = await service.submit(
    req({ attemptToken: first.attemptToken, answer: answerFor(activity) }),
  );
  assert.equal(completed.outcome, "passed");
  now = second.expiresAt;
  await assert.rejects(
    service.submit(req({ attemptToken: second.attemptToken, answer: answerFor(activity) })),
    { details: { reason: "attempt_expired" } },
  );
  assert.equal(
    (await service.submit(req({ attemptToken: first.attemptToken, answer: answerFor(activity) })))
      .replayed,
    true,
  );
  const lifecycle = db.doc("learning_lifecycle/" + user.uid);
  await lifecycle.update({ state: "erasing" });
  await assert.rejects(
    service.submit(req({ attemptToken: first.attemptToken, answer: answerFor(activity) })),
    { details: { reason: "generation" } },
  );
  await lifecycle.update({ state: "active" });
  await db.doc("learning_xp_epochs/" + user.uid).update({ state: "resetting" });
  await assert.rejects(
    service.submit(req({ attemptToken: first.attemptToken, answer: answerFor(activity) })),
    { details: { reason: "reward_epoch" } },
  );
  await pin.update({ status: "withdrawn" });
  try {
    await assert.rejects(service.get(req({ generation })), { details: { reason: "release" } });
  } finally {
    await pin.update({ status: "published" });
  }
});
