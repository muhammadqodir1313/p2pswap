import { randomBytes } from "node:crypto";
import {
  FieldValue,
  type DocumentData,
  type DocumentReference,
  type DocumentSnapshot,
  type Firestore,
  type Transaction,
  Timestamp,
} from "firebase-admin/firestore";
import type { CallableRequest } from "firebase-functions/v2/https";
import {
  answerMac,
  learningKeys,
  readAttempt,
  receiptId,
  requireLiveAttempt,
  safeMacEqual,
  signAttempt,
} from "./attempt-token";
import { learningError, learningProject } from "./environment";
import {
  advanceProgress,
  canonicalAnswer,
  dayMs,
  grade,
  idPattern,
  learningPolicy,
  opaquePattern,
  registry,
  type Release,
  type ReleaseStatus,
} from "./publication";
import { learningErase } from "./erase";
import { liveXp, reconcileXp, repairXpSummary, xpSnapshot } from "./xp-learning";
import type { Award } from "./xp-ledger";
import { readRewardEpoch } from "./xp-v2";

type Identity = NonNullable<CallableRequest["auth"]>;
type Request = Pick<CallableRequest, "auth" | "data">;
type Keys = ReturnType<typeof learningKeys>;

const invalid = (reason = "input") => learningError("invalid-argument", reason);
const denied = () => learningError("permission-denied", "eligibility");
const closed = () => learningError("failed-precondition", "generation");
const unavailable = () => learningError("failed-precondition", "release");
const capped = () => learningError("resource-exhausted", "quota");
export const opaqueId = () => randomBytes(16).toString("hex");

/** `requirePilot` is false only for Classroom (CLAIMS_PLAN.md option 3). */
export function actorOf(auth: Request["auth"], requirePilot = true): Identity {
  if (!auth) throw learningError("unauthenticated", "identity");
  const token = auth.token;
  if (
    !idPattern.test(auth.uid) ||
    token.sub !== auth.uid ||
    token.aud !== learningProject ||
    token.iss !== `https://securetoken.google.com/${learningProject}` ||
    (requirePilot && token.learningPilot !== true) ||
    !token.firebase ||
    !["password", "google.com", "custom"].includes(token.firebase.sign_in_provider) ||
    "tenant" in token.firebase
  )
    throw denied();
  return auth;
}

export function eligibleProfile(data: DocumentData | undefined, uid: string) {
  return (
    data?.id === uid &&
    data.is_active === true &&
    data.is_demo !== true &&
    [undefined, "completed", "skipped"].includes(data.onboarding_status)
  );
}

function input(raw: unknown, fields: readonly string[]): Record<string, unknown> {
  if (
    !raw ||
    typeof raw !== "object" ||
    Array.isArray(raw) ||
    Object.keys(raw).length !== fields.length ||
    !fields.every((key) => Object.prototype.hasOwnProperty.call(raw, key)) ||
    Buffer.byteLength(JSON.stringify(raw), "utf8") > 4096
  )
    throw invalid();
  return raw as Record<string, unknown>;
}

function id(raw: unknown, pattern = idPattern): string {
  if (typeof raw !== "string" || !pattern.test(raw)) throw invalid();
  return raw;
}

function releaseFor(raw: unknown) {
  const release = registry.get(id(raw));
  if (!release) throw unavailable();
  return release;
}

function publicationState(release: Release, data: DocumentData | undefined): ReleaseStatus | null {
  if (data?.schemaVersion !== 1 || data.manifestDigest !== release.digest) return null;
  const status = data.status;
  return status === "published" || status === "archived" || status === "withdrawn" ? status : null;
}

function requireEnrollment(release: Release, generation: string, data: DocumentData | undefined) {
  if (
    !data ||
    data.schemaVersion !== 1 ||
    data.generation !== generation ||
    data.courseId !== release.courseId ||
    data.courseReleaseId !== release.id ||
    data.manifestDigest !== release.digest ||
    !(data.enrolledAt instanceof Timestamp) ||
    (data.completedAt !== null && !(data.completedAt instanceof Timestamp)) ||
    !Array.isArray(data.verifiedActivityIds) ||
    JSON.stringify(data.verifiedActivityIds) !==
      JSON.stringify(
        release.required.filter((activityId) => data.verifiedActivityIds.includes(activityId)),
      )
  )
    throw learningError("failed-precondition", "enrollment");
  return data as {
    completedAt: Timestamp | null;
    enrolledAt: Timestamp;
    verifiedActivityIds: string[];
  };
}

export function learningRefs(db: Firestore, uid: string) {
  const profile = db.collection("profiles").doc(uid);
  return {
    profile,
    lifecycle: db.collection("learning_lifecycle").doc(uid),
    enrollments: profile.collection("learning_enrollments"),
    attempts: profile.collection("learning_attempts"),
    limits: profile.collection("learning_limits"),
    releases: db.collection("learning_releases"),
  };
}

export type LearningRefs = ReturnType<typeof learningRefs>;
type Access = Awaited<ReturnType<typeof readAccess>>;

export async function readAccess(tx: Transaction, refs: LearningRefs, uid: string) {
  return (await readAccessWith(tx, refs, uid))[0];
}

/** A transaction, or the database itself when nothing is written afterwards. */
export type Reader = { getAll(...refs: DocumentReference[]): Promise<DocumentSnapshot[]> };

/** readAccess plus more documents in the same round trip (the host is far from Firestore). */
export async function readAccessWith(
  tx: Reader,
  refs: LearningRefs,
  uid: string,
  ...more: DocumentReference[]
) {
  const [profile, lifecycle, ...rest] = await tx.getAll(refs.profile, refs.lifecycle, ...more);
  return [accessOf(profile, lifecycle, uid), rest] as const;
}

function accessOf(profile: DocumentSnapshot, lifecycle: DocumentSnapshot, uid: string) {
  if (!eligibleProfile(profile.data(), uid)) throw denied();
  if (!lifecycle.exists) return null;
  const state = lifecycle.data()!;
  if (
    state.schemaVersion !== 1 ||
    typeof state.generation !== "string" ||
    !opaquePattern.test(state.generation)
  )
    throw closed();
  return state as DocumentData & {
    generation: string;
    state: "active" | "erasing" | "accountClosed";
  };
}

function active(access: Access, generation: string) {
  if (access?.state !== "active" || access.generation !== generation) throw closed();
}

function countFor(data: DocumentData | undefined, generation: string, windowStart?: number) {
  if (!data) return 0;
  if (
    data.schemaVersion !== 1 ||
    data.generation !== generation ||
    !Number.isSafeInteger(data.count) ||
    data.count < 0 ||
    data.windowStart !== windowStart
  )
    throw closed();
  return data.count as number;
}

export function createLearningService(
  db: Firestore,
  keys: Keys,
  options: { clock?: () => number; beforeEraseBatch?: () => void; xpActivation?: number } = {},
) {
  const clock = options.clock ?? Date.now;
  const identity = (request: Request) => {
    const actor = actorOf(request.auth);
    return { actor, refs: learningRefs(db, actor.uid) };
  };

  const getSession = async (request: Request) => {
    const { actor, refs } = identity(request);
    input(request.data, []);
    const releases = [...registry.values()];
    const releaseRefs = releases.map((release) => refs.releases.doc(release.id));
    const expiredBy = (now: Timestamp) =>
      [refs.attempts, refs.limits].map((collection) =>
        collection.where("expiresAt", "<=", now).limit(20),
      );
    const replayOver = (access: Access, now: Timestamp) =>
      access?.lastErase?.replayUntil instanceof Timestamp &&
      access.lastErase.replayUntil.toMillis() <= now.toMillis();
    const session = (generation: string, control: DocumentSnapshot[]) => ({
      state: "active",
      generation,
      releases: Object.fromEntries(
        releases.map((release, i) => [release.id, publicationState(release, control[i].data())]),
      ),
      attemptsPerActivity: learningPolicy.attemptsPerActivity,
    });

    // A returning learner with nothing to clean up needs no transaction: one parallel round trip.
    const seen = Timestamp.fromMillis(clock());
    const [[profile, lifecycle, ...seenControl], ...seenExpired] = await Promise.all([
      db.getAll(refs.profile, refs.lifecycle, ...releaseRefs),
      ...expiredBy(seen).map((query) => query.get()),
    ]);
    const seenAccess = accessOf(profile, lifecycle, actor.uid);
    if (seenAccess?.state === "erasing")
      return { state: "erasing", generation: seenAccess.generation };
    if (
      seenAccess?.state === "active" &&
      seenExpired.every((page) => page.empty) &&
      !replayOver(seenAccess, seen)
    )
      return session(seenAccess.generation, seenControl);

    return db.runTransaction(async (tx) => {
      const [access, control] = await readAccessWith(tx, refs, actor.uid, ...releaseRefs);
      if (access?.state === "erasing") return { state: "erasing", generation: access.generation };
      if (access && access.state !== "active") throw closed();
      const generation = access?.generation ?? opaqueId();
      const now = Timestamp.fromMillis(clock());
      if (access) {
        const expired = await Promise.all(expiredBy(now).map((query) => tx.get(query)));
        for (const page of expired) for (const doc of page.docs) tx.delete(doc.ref);
        if (replayOver(access, now)) {
          tx.update(refs.lifecycle, { lastErase: FieldValue.delete() });
        }
      } else {
        tx.create(refs.lifecycle, {
          schemaVersion: 1,
          state: "active",
          generation,
          updatedAt: now,
        });
      }
      return session(generation, control);
    });
  };

  const enroll = (request: Request) => {
    const { actor, refs } = identity(request);
    const data = input(request.data, ["generation", "courseReleaseId"]);
    const generation = id(data.generation, opaquePattern);
    const release = releaseFor(data.courseReleaseId);
    const target = refs.enrollments.doc(release.id);
    return db.runTransaction(async (tx) => {
      const [access, [enrolled, control]] = await readAccessWith(
        tx,
        refs,
        actor.uid,
        target,
        refs.releases.doc(release.id),
      );
      active(access, generation);
      if (enrolled.exists) {
        const current = requireEnrollment(release, generation, enrolled.data());
        return { courseReleaseId: release.id, enrolledAt: current.enrolledAt.toMillis() };
      }
      if (publicationState(release, control.data()) !== "published") throw unavailable();
      const now = Timestamp.fromMillis(clock());
      tx.create(target, {
        schemaVersion: 1,
        generation,
        courseId: release.courseId,
        courseReleaseId: release.id,
        manifestDigest: release.digest,
        status: "active",
        verifiedActivityIds: [],
        enrolledAt: now,
        updatedAt: now,
        completedAt: null,
      });
      return { courseReleaseId: release.id, enrolledAt: now.toMillis() };
    });
  };

  const begin = async (request: Request) => {
    const { actor, refs } = identity(request);
    const data = input(request.data, [
      "generation",
      "courseReleaseId",
      "activityId",
      "activityVersionId",
      "lessonRevisionId",
    ]);
    const generation = id(data.generation, opaquePattern);
    const release = releaseFor(data.courseReleaseId);
    const activity = release.activities.find((candidate) => candidate.id === data.activityId);
    if (
      !activity ||
      activity.version !== data.activityVersionId ||
      activity.lessonRevision !== data.lessonRevisionId
    )
      throw unavailable();
    const target = refs.enrollments.doc(release.id);
    const { until, nonce } = await db.runTransaction(async (tx) => {
      const now = clock();
      const minute = Math.floor(now / 60_000);
      const limiter = refs.limits.doc(`issue-${minute}`);
      const [access, [enrolled, control, issue]] = await readAccessWith(
        tx,
        refs,
        actor.uid,
        target,
        refs.releases.doc(release.id),
        limiter,
      );
      active(access, generation);
      requireEnrollment(release, generation, enrolled.data());
      const status = publicationState(release, control.data());
      if (status !== "published" && status !== "archived") throw unavailable();
      const used = countFor(issue.data(), generation, minute);
      if (used >= learningPolicy.issuesPerMinute) throw capped();
      tx.set(limiter, {
        schemaVersion: 1,
        generation,
        windowStart: minute,
        count: used + 1,
        expiresAt: Timestamp.fromMillis((minute + 1) * 60_000 + learningPolicy.cleanupGraceMs),
      });
      return { until: now + learningPolicy.tokenMs, nonce: opaqueId() };
    });
    return {
      attemptToken: signAttempt(
        {
          uid: actor.uid,
          generation,
          nonce,
          courseReleaseId: release.id,
          digest: release.digest,
          activityId: activity.id,
          activityVersionId: activity.version,
          lessonRevisionId: activity.lessonRevision,
          evaluatorVersionId: activity.evaluator,
          until,
        },
        keys,
      ),
      expiresAt: until,
    };
  };

  const submit = (request: Request) => {
    const { actor, refs } = identity(request);
    const raw = input(request.data, ["attemptToken", "answer"]);
    const { ticket, kid, key } = readAttempt(raw.attemptToken, actor.uid, clock(), keys);
    const release = releaseFor(ticket.courseReleaseId);
    const activity = release.activities.find((candidate) => candidate.id === ticket.activityId);
    if (
      release.digest !== ticket.digest ||
      !activity ||
      activity.version !== ticket.activityVersionId ||
      activity.lessonRevision !== ticket.lessonRevisionId ||
      activity.evaluator !== ticket.evaluatorVersionId
    )
      throw unavailable();
    const canonical = canonicalAnswer(activity, raw.answer);
    const payloadMac = answerMac(raw.attemptToken as string, canonical, key);
    const attemptId = receiptId(ticket);
    const receipt = refs.attempts.doc(attemptId);
    const target = refs.enrollments.doc(release.id);
    const result = target.collection("results").doc(activity.id);
    return db.runTransaction(async (tx) => {
      const generation = ticket.generation;
      const day = Math.floor(clock() / dayMs);
      const quota = refs.limits.doc(`submit-${day}`);
      const [access, [enrolled, control, prior, existing, quotaDoc]] = await readAccessWith(
        tx,
        refs,
        actor.uid,
        target,
        refs.releases.doc(release.id),
        receipt,
        result,
        quota,
      );
      active(access, generation);
      const enrollment = requireEnrollment(release, generation, enrolled.data());
      requireLiveAttempt(ticket.until, clock());
      if (prior.exists) {
        if (!safeMacEqual(prior.get("payloadMac"), payloadMac)) throw invalid("nonce_reuse");
        if (
          prior.get("schemaVersion") !== 1 ||
          prior.get("keyId") !== kid ||
          prior.get("generation") !== generation ||
          prior.get("courseReleaseId") !== release.id ||
          prior.get("activityVersionId") !== activity.version
        )
          throw closed();
        return readAcknowledgement(prior.get("ack"), attemptId);
      }
      const status = publicationState(release, control.data());
      if (status !== "published" && status !== "archived") throw unavailable();
      const now = clock();
      requireLiveAttempt(ticket.until, now);
      if (day !== Math.floor(now / dayMs)) throw learningError("aborted", "retry");
      const previous = existing.data();
      if (
        previous &&
        (previous.schemaVersion !== 1 ||
          previous.generation !== generation ||
          previous.activityVersionId !== activity.version ||
          previous.evaluatorVersionId !== activity.evaluator ||
          previous.lessonRevisionId !== activity.lessonRevision ||
          !Number.isSafeInteger(previous.attemptCount) ||
          previous.attemptCount < 1 ||
          (previous.firstPassedAt !== null && !(previous.firstPassedAt instanceof Timestamp)))
      )
        throw closed();
      const attemptNumber = (previous?.attemptCount ?? 0) + 1;
      const used = countFor(quotaDoc.data(), generation, day);
      if (
        attemptNumber > learningPolicy.attemptsPerActivity ||
        used >= learningPolicy.attemptsPerDay
      )
        throw capped();
      const graded = grade(activity, canonical);
      const at = Timestamp.fromMillis(now);
      const firstPassedAt: Timestamp | null =
        previous?.firstPassedAt ?? (graded.outcome === "passed" ? at : null);
      const progress = advanceProgress(
        release.required,
        enrollment.verifiedActivityIds,
        activity.id,
        graded.outcome === "passed",
      );
      const completedAt = enrollment.completedAt ?? (progress.complete ? at : null);
      const ack: AttemptAck = {
        attemptId,
        ...graded,
        attemptNumber,
        firstPassedAt: firstPassedAt?.toMillis() ?? null,
        completedAt: completedAt?.toMillis() ?? null,
      };
      const xp =
        graded.outcome === "passed" &&
        options.xpActivation !== undefined &&
        !(await readRewardEpoch(tx, refs))
          ? await liveXp(
              tx,
              refs,
              generation,
              release,
              activity,
              previous,
              enrollment.verifiedActivityIds,
              progress.verifiedActivityIds,
              enrollment.verifiedActivityIds.length < release.required.length && progress.complete,
              now,
              options.xpActivation,
            )
          : undefined;
      tx.create(receipt, {
        schemaVersion: 1,
        generation,
        courseReleaseId: release.id,
        activityVersionId: activity.version,
        payloadMac,
        keyId: kid,
        ack,
        createdAt: at,
        expiresAt: Timestamp.fromMillis(
          Math.max(now + learningPolicy.receiptMs, ticket.until + learningPolicy.cleanupGraceMs),
        ),
      });
      tx.set(quota, {
        schemaVersion: 1,
        generation,
        windowStart: day,
        count: used + 1,
        expiresAt: Timestamp.fromMillis((day + 1) * dayMs + learningPolicy.cleanupGraceMs),
      });
      tx.set(result, {
        schemaVersion: 1,
        generation,
        activityId: activity.id,
        activityVersionId: activity.version,
        evaluatorVersionId: activity.evaluator,
        lessonRevisionId: activity.lessonRevision,
        attemptCount: attemptNumber,
        latestOutcome: graded.outcome,
        bestOutcome: firstPassedAt ? "passed" : "retry",
        lastVerifiedAt: at,
        firstPassedAt,
      });
      tx.update(target, {
        verifiedActivityIds: progress.verifiedActivityIds,
        status: completedAt ? "completed" : "active",
        updatedAt: at,
        completedAt,
      });
      return xp ? { ...ack, xp } : ack;
    });
  };

  const erase = (request: Request) => {
    const { actor, refs } = identity(request);
    const { generation: raw } = input(request.data, ["generation"]);
    return learningErase({
      db,
      refs,
      generation: id(raw, opaquePattern),
      authSeconds: actor.token.auth_time,
      readAccess: (tx) => readAccess(tx, refs, actor.uid),
      newId: opaqueId,
      clock,
      beforeBatch: options.beforeEraseBatch,
    });
  };
  function xpOperation<T>(
    operation: (tx: Transaction, refs: LearningRefs, generation: string, now: number) => Promise<T>,
  ) {
    return (request: Request) => {
      const { actor, refs } = identity(request);
      const generation = id(input(request.data, ["generation"]).generation, opaquePattern);
      const now = clock();
      if (options.xpActivation === undefined || now < options.xpActivation)
        throw learningError("failed-precondition", "xp_disabled");
      return db.runTransaction(async (tx) => {
        active(await readAccess(tx, refs, actor.uid), generation);
        if (await readRewardEpoch(tx, refs))
          throw learningError("failed-precondition", "xp_disabled");
        return operation(tx, refs, generation, now);
      });
    };
  }
  return {
    getSession,
    enroll,
    begin,
    submit,
    erase,
    getXp: xpOperation(xpSnapshot),
    reconcileXp: xpOperation(reconcileXp),
    repairXp: xpOperation(repairXpSummary),
  };
}

type AttemptAck = ReturnType<typeof grade> & {
  attemptId: string;
  attemptNumber: number;
  firstPassedAt: number | null;
  completedAt: number | null;
  xp?: Award;
};

function readAcknowledgement(raw: DocumentData | undefined, attemptId: string): AttemptAck {
  if (
    !raw ||
    raw.attemptId !== attemptId ||
    !Number.isSafeInteger(raw.attemptNumber) ||
    raw.attemptNumber < 1 ||
    ![raw.firstPassedAt, raw.completedAt].every(
      (value) => value === null || Number.isSafeInteger(value),
    )
  )
    throw closed();
  const values = {
    attemptId,
    attemptNumber: raw.attemptNumber,
    firstPassedAt: raw.firstPassedAt,
    completedAt: raw.completedAt,
  };
  if (raw.outcome === "passed" && raw.feedbackKey === "verified_pass")
    return { ...values, outcome: "passed", feedbackKey: "verified_pass" };
  if (raw.outcome === "retry" && raw.feedbackKey === "verified_retry")
    return { ...values, outcome: "retry", feedbackKey: "verified_retry" };
  throw closed();
}
