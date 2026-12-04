import assert from "node:assert/strict";
import { registry } from "../functions/lib/learning/publication.js";
import { invokeLearning } from "./learning-emulator-fixture.mjs";

export async function call(method, data, actor) {
  const response = await invokeLearning(method, data, actor);
  assert.ok("result" in response, JSON.stringify(response.error));
  return response.result;
}

export const enrollmentPath = (uid, release) => `profiles/${uid}/learning_enrollments/${release}`;

export function begin(generation, releaseId, activityId, actor) {
  const release = registry.get(releaseId);
  const activity = release.activities.find(({ id }) => id === activityId);
  return call(
    "beginVerifiedLearningAttempt",
    {
      generation,
      courseReleaseId: releaseId,
      activityId,
      activityVersionId: activity.version,
      lessonRevisionId: activity.lessonRevision,
    },
    actor,
  );
}

export async function gradeLearning(generation, releaseId, activityId, answer, actor) {
  const { attemptToken } = await begin(generation, releaseId, activityId, actor);
  return call("submitVerifiedLearningAttempt", { attemptToken, answer }, actor);
}

export async function seedVerifiedHistory(
  fixture,
  learner,
  generation,
  releaseId,
  rows,
  options = {},
) {
  const { db, Timestamp } = fixture;
  const release = registry.get(releaseId);
  const verified = release.required.filter((id) => Object.hasOwn(rows, id));
  const batch = db.batch();
  const ref = db.doc(enrollmentPath(learner.uid, releaseId));
  const time = options.at ?? Date.UTC(2024, 0, 3);
  const stamp = Timestamp.fromMillis(time);
  const complete = verified.length === release.required.length;
  batch.set(ref, {
    schemaVersion: 1,
    generation,
    courseId: release.courseId,
    courseReleaseId: release.id,
    manifestDigest: release.digest,
    status: complete ? "completed" : "active",
    verifiedActivityIds: verified,
    enrolledAt: stamp,
    updatedAt: stamp,
    completedAt: complete && !options.missingCompletionTimestamp ? stamp : null,
  });
  for (const [id, options] of Object.entries(rows)) {
    const activity = release.activities.find((item) => item.id === id);
    assert.ok(activity);
    batch.set(ref.collection("results").doc(id), {
      schemaVersion: 1,
      generation,
      activityId: id,
      activityVersionId: activity.version,
      evaluatorVersionId: activity.evaluator,
      lessonRevisionId: activity.lessonRevision,
      attemptCount: options.attempts ?? 1,
      bestOutcome: "passed",
      latestOutcome: options.latestOutcome ?? "passed",
      lastVerifiedAt: stamp,
      firstPassedAt: options.missingTimestamp ? null : stamp,
    });
  }
  await batch.commit();
  return ref;
}
