import { i18n } from "@/lib/i18n";
import {
  collection,
  doc,
  documentId,
  getDocFromServer,
  getDocsFromServer,
  limit,
  orderBy,
  query,
  startAfter,
  Timestamp,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { getFunctions, httpsCallable } from "firebase/functions";
import { z } from "zod";
import {
  app,
  auth,
  db,
  emulatorSettings,
  firebaseTarget,
  firestoreEmulatorEndpoint,
  functionsUrl,
} from "@/lib/firebase";
import { learningPreviewEnabled, learningProductionBuild } from "../preview";
import { productionTarget, stagingTarget, verifiedBinding } from "./binding";

export const persistenceRequested =
  learningPreviewEnabled && import.meta.env["VITE_LEARNING_PERSISTENCE"] === "true";

const identifier = z.string().regex(/^[a-zA-Z0-9_-]{1,128}$/);
const generation = z.string().regex(/^[a-f0-9]{32}$/);
const timestamp = z.instanceof(Timestamp);
const outcome = z.enum(["passed", "retry"]);
const releaseStatus = z.enum(["published", "archived", "withdrawn"]).nullable();
const session = z.discriminatedUnion("state", [
  z.strictObject({
    state: z.literal("active"),
    generation,
    releases: z.record(identifier, releaseStatus),
    attemptsPerActivity: z.number().int().positive(),
  }),
  z.strictObject({ state: z.literal("erasing"), generation }),
]);
const enrollment = z.strictObject({
  schemaVersion: z.literal(1),
  generation,
  courseId: identifier,
  courseReleaseId: identifier,
  manifestDigest: z.string().regex(/^[a-f0-9]{64}$/),
  status: z.enum(["active", "completed"]),
  verifiedActivityIds: z.array(identifier).max(64),
  enrolledAt: timestamp,
  updatedAt: timestamp,
  completedAt: timestamp.nullable(),
});
const activityResult = z.strictObject({
  schemaVersion: z.literal(1),
  generation,
  activityId: identifier,
  activityVersionId: identifier,
  evaluatorVersionId: identifier,
  lessonRevisionId: identifier,
  attemptCount: z.number().int().positive(),
  latestOutcome: outcome,
  bestOutcome: outcome,
  firstPassedAt: timestamp.nullable(),
  lastVerifiedAt: timestamp,
});
const xpInteger = z.number().int().min(0).max(1_000_000_000);
const xpReward = z
  .strictObject({
    id: z.string().regex(/^[a-f0-9]{64}$/),
    kind: z.enum(["assessment", "lesson", "module", "course"]),
    base: xpInteger.max(100),
    perfect: xpInteger.max(100),
    difficulty: xpInteger.max(100),
    total: xpInteger.max(100),
  })
  .refine(({ base, perfect, difficulty, total }) => base + perfect + difficulty === total);
const xpAward = z
  .strictObject({
    policyVersion: z.literal(1),
    earned: xpInteger.max(400),
    lifetimeXp: xpInteger,
    rewards: z.array(xpReward).min(1).max(4),
  })
  .refine(
    ({ rewards, earned, lifetimeXp }) =>
      rewards.reduce((sum, reward) => sum + reward.total, 0) === earned &&
      lifetimeXp >= earned &&
      new Set(rewards.map(({ id }) => id)).size === rewards.length,
  );
const xpProgress = z.strictObject({
  reconciled: z.boolean(),
  processed: xpInteger,
  skipped: xpInteger,
});
const xpBalance = xpProgress.extend({
  lifetimeXp: xpInteger,
  eventCount: xpInteger,
  policyVersion: z.literal(1),
});
const ack = z.strictObject({
  attemptId: z.string().regex(/^[a-f0-9]{64}$/),
  outcome,
  feedbackKey: z.enum(["verified_pass", "verified_retry"]),
  attemptNumber: z.number().int().positive(),
  firstPassedAt: z.number().int().nullable(),
  completedAt: z.number().int().nullable(),
  xp: xpAward.optional(),
});
const ticket = z.strictObject({ attemptToken: z.string().max(2048), expiresAt: z.number().int() });
const erase = z.strictObject({ state: z.enum(["erasing", "complete"]), jobId: generation });

export type Enrollment = z.infer<typeof enrollment>;
export type VerifiedAck = z.infer<typeof ack>;
export type LearningXpAward = z.infer<typeof xpAward>;
export type LearningSession = z.infer<typeof session>;

type Cursor = { scope: string; snapshot: QueryDocumentSnapshot };
const pageSize = 20;

export function learningApi() {
  if (typeof window === "undefined" || auth.app !== app || db.app !== app) return null;
  const binding = verifiedBinding(
    persistenceRequested,
    window.location.hostname,
    emulatorSettings,
    app,
    auth.emulatorConfig,
    firestoreEmulatorEndpoint,
    learningProductionBuild,
    firebaseTarget === "staging" ? stagingTarget : productionTarget,
    functionsUrl,
  );
  if (!binding) return null;
  const functions = getFunctions(app, binding.endpoint);
  async function call<T>(name: string, data: unknown, schema: z.ZodType<T>) {
    const result = await httpsCallable(functions, name, { timeout: 15_000 })(data);
    return schema.parse(result.data);
  }
  const enrollments = (uid: string) => collection(db, "profiles", uid, "learning_enrollments");
  function parseEnrollment(snapshot: QueryDocumentSnapshot, expected: string) {
    const data = enrollment.parse(snapshot.data());
    if (data.generation !== expected || snapshot.id !== data.courseReleaseId)
      throw new Error("scope");
    return data;
  }
  return {
    key: binding.cacheKey,
    call,
    session: () => call("getLearningSession", {}, session),
    enroll: (current: string, courseReleaseId: string) =>
      call(
        "enrollLearningCourse",
        { generation: current, courseReleaseId },
        z.strictObject({ courseReleaseId: identifier, enrolledAt: z.number().int() }),
      ),
    begin: (data: {
      generation: string;
      courseReleaseId: string;
      activityId: string;
      activityVersionId: string;
      lessonRevisionId: string;
    }) => call("beginVerifiedLearningAttempt", data, ticket),
    submit: (attemptToken: string, answer: string | string[]) =>
      call("submitVerifiedLearningAttempt", { attemptToken, answer }, ack),
    xp: (current: string) => call("getLearningXpSummary", { generation: current }, xpBalance),
    reconcileXp: (current: string) =>
      call("reconcileLearningXp", { generation: current }, xpProgress),
    erase: (current: string) => call("requestLearningErase", { generation: current }, erase),
    async course(uid: string, current: string, release: string) {
      const snapshot = await getDocFromServer(doc(enrollments(uid), release));
      return snapshot.exists() ? parseEnrollment(snapshot, current) : null;
    },
    async list(uid: string, current: string, cursor?: Cursor) {
      const scope = `${binding.cacheKey}:${uid}:${current}`;
      if (cursor && cursor.scope !== scope) throw new Error("scope");
      const snapshots = await getDocsFromServer(
        query(
          enrollments(uid),
          orderBy("updatedAt", "desc"),
          orderBy(documentId(), "desc"),
          ...(cursor ? [startAfter(cursor.snapshot)] : []),
          limit(pageSize),
        ),
      );
      const last = snapshots.docs.at(-1);
      return {
        rows: snapshots.docs.map((snapshot) => parseEnrollment(snapshot, current)),
        next: snapshots.size === pageSize && last ? { scope, snapshot: last } : undefined,
      };
    },
    async result(uid: string, current: string, release: string, activity: string) {
      const snapshot = await getDocFromServer(doc(enrollments(uid), release, "results", activity));
      if (!snapshot.exists()) return null;
      const data = activityResult.parse(snapshot.data());
      if (data.generation !== current || data.activityId !== activity) throw new Error("scope");
      return data;
    },
  };
}

export type LearningApi = NonNullable<ReturnType<typeof learningApi>>;

export function persistenceError(error: unknown) {
  const issue = error as { code?: string; details?: { reason?: string } } | null;
  switch (issue?.details?.reason) {
    case "attempt_expired":
      return i18n.t("learning.progress.attempt_expired");
    case "quota":
      return i18n.t("learning.progress.quota");
    case "answer":
      return i18n.t("learning.progress.answer");
    case "fresh_auth":
      return i18n.t("learning.progress.fresh_auth");
    case "release":
      return i18n.t("learning.progress.release");
    case "generation":
      return i18n.t("learning.progress.generation");
    case "eligibility":
      return i18n.t("learning.progress.eligibility");
    default:
      return i18n.t("learning.progress.fallback");
  }
}
