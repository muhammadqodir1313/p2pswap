import { createHash, createHmac } from "node:crypto";
import { type DocumentData, type Firestore, Timestamp } from "firebase-admin/firestore";
import type { CallableRequest } from "firebase-functions/v2/https";
import { learningKeys, safeMacEqual } from "./attempt-token";
import { learningBinding, learningError } from "./environment";
import { idPattern, opaquePattern } from "./publication";
import { actorOf, learningRefs, opaqueId, readAccessWith, type Reader } from "./service";
import { pilot, pilotRubrics } from "./v2-pilot";
import { awardXpV2, xpV2Docs, xpV2Of } from "./xp-v2";

type Request = Pick<CallableRequest, "auth" | "data">;
type Keys = ReturnType<typeof learningKeys>;
type Purpose = "knowledge" | "independent" | "transfer";
type Criterion = { id: string; critical: boolean; points: number };
type Activity = {
  id: string;
  revision: string;
  lessonId: string;
  kind: "choice" | "fields";
  purpose: Purpose;
  familyId: string;
  verifierVersion: string;
  criteria: readonly Criterion[];
  options?: readonly { id: string }[];
  fields?: readonly { id: string; options: readonly { id: string }[] }[];
};
type Lesson = {
  id: string;
  revision: string;
  competencyId: string;
  activityIds: readonly string[];
};
type Rubric = {
  revision: string;
  verifierVersion: string;
  answers: Readonly<Record<string, string>>;
};
const activities = new Map<string, Activity>(
  pilot.activities.map((activity) => [activity.id, activity]),
);
const lessons = new Map<string, Lesson>(pilot.lessons.map((lesson) => [lesson.id, lesson]));
const competencies = new Map(
  pilot.competencies.map((competency) => [competency.id as string, competency]),
);
const rubrics: Readonly<Record<string, Rubric>> = pilotRubrics;

type Progress = {
  viewed?: boolean;
  guided?: boolean;
  attempted?: boolean;
  masteryAt?: number;
  latestFailed?: boolean;
  evidence?: Record<string, Verdict>;
};
type Verdict = {
  passed: boolean;
  criteria: Record<string, boolean>;
};
type Enrollment = { progress: Record<string, Progress> };
type Ticket = {
  binding: string;
  owner: string;
  generation: string;
  rewardEpoch: string;
  release: string;
  digest: string;
  enrollment: string;
  lesson: string;
  activity: string;
  activityRevision: string;
  competency: string;
  purpose: Purpose;
  family: string;
  verifier: string;
  nonce: string;
  expiresAt: number;
};
type Acknowledgement = {
  outcome: "passed" | "retry";
  criteria: Record<string, boolean>;
  lessonId: string;
  mastered: boolean;
  masteryEarned: boolean;
  xp?: { earned: number; lifetimeXp: number };
  replayed: boolean;
};
const attemptMs = 5 * 60_000;
const retryRetentionMs = 24 * 60 * 60_000;
const invalid = () => learningError("invalid-argument", "input");
const unavailable = (reason: string) => learningError("failed-precondition", reason);

function requestFields(value: unknown, fields: readonly string[]) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw invalid();
  if (Buffer.byteLength(JSON.stringify(value), "utf8") > 6_144) throw invalid();
  const row = value as Record<string, unknown>;
  if (
    Object.keys(row).length !== fields.length ||
    !fields.every((name) => Object.prototype.hasOwnProperty.call(row, name))
  )
    throw invalid();
  return row;
}

function getId(value: unknown, pattern = idPattern) {
  if (typeof value !== "string" || !pattern.test(value)) throw invalid();
  return value;
}

function signed(macDomain: string, value: string, key: Buffer) {
  return createHmac("sha256", key).update(macDomain).update("\0").update(value).digest("hex");
}

function seal(ticket: Ticket, keys: Keys) {
  const body = Buffer.from(JSON.stringify(ticket)).toString("base64url");
  const prefix = keys.active + "." + body;
  return prefix + "." + signed("peerswap-learning-v2-attempt", prefix, keys.keys.get(keys.active)!);
}

function unseal(value: unknown, uid: string, keys: Keys) {
  if (typeof value !== "string" || value.length > 3_072) throw invalid();
  const match = /^([\w-]{1,24})\.([\w-]+)\.([a-f0-9]{64})$/.exec(value);
  if (!match) throw invalid();
  const [, kid, body, signature] = match;
  const key = keys.keys.get(kid);
  if (
    !key ||
    !safeMacEqual(signature, signed("peerswap-learning-v2-attempt", kid + "." + body, key))
  )
    throw invalid();
  const ticket = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Ticket;
  if (ticket.owner !== uid) throw learningError("permission-denied", "identity");
  if (ticket.binding !== learningBinding) throw invalid();
  return { token: value, ticket, key };
}

function lookup(activityId: string) {
  const activity = activities.get(activityId);
  const lesson = activity && lessons.get(activity.lessonId);
  const competency = lesson && competencies.get(lesson.competencyId);
  if (!activity || !lesson || !competency || !lesson.activityIds.includes(activity.id))
    throw unavailable("release");
  return { activity, lesson, competency };
}

export function rubricPass(
  criteria: readonly Criterion[],
  attained: Readonly<Record<string, boolean>>,
) {
  let available = 0;
  let earned = 0;
  for (const criterion of criteria) {
    if (criterion.critical) {
      if (!attained[criterion.id]) return false;
      continue;
    }
    available += criterion.points;
    if (attained[criterion.id]) earned += criterion.points;
  }
  return earned * 5 >= available * 4;
}

function evaluate(activity: Activity, value: unknown) {
  const rubric = rubrics[activity.id];
  if (
    !rubric ||
    rubric.revision !== activity.revision ||
    rubric.verifierVersion !== activity.verifierVersion
  )
    throw unavailable("verifier");
  const ids = activity.criteria.map(({ id }) => id);
  if (
    activity.kind === "choice" &&
    (ids.length !== 1 ||
      typeof value !== "string" ||
      !activity.options?.some(({ id }) => id === value))
  )
    throw invalid();
  const fields = activity.kind === "choice" ? { [ids[0]]: value } : requestFields(value, ids);
  const canonical = ids.map((id) => {
    const submitted = fields[id];
    if (typeof submitted !== "string" || Buffer.byteLength(submitted, "utf8") > 200)
      throw invalid();
    if (
      activity.kind === "fields" &&
      !activity.fields
        ?.find((field) => field.id === id)
        ?.options.some((option) => option.id === submitted)
    )
      throw invalid();
    if (typeof rubric.answers[id] !== "string") throw unavailable("verifier");
    return [id, submitted.normalize("NFC").trim()] as const;
  });
  const criteria = Object.fromEntries(
    canonical.map(([id, submitted]) => [id, rubric.answers[id] === submitted]),
  );
  return { canonical, criteria, passed: rubricPass(activity.criteria, criteria) };
}

function projection(lesson: Lesson, progress: Progress = {}) {
  const passed = lesson.activityIds.filter((id) => progress.evidence?.[id]?.passed);
  const qualifies = (purpose: Purpose) =>
    passed.some((id) => activities.get(id)?.purpose === purpose);
  const criteria = Object.fromEntries(
    lesson.activityIds.flatMap((id) =>
      Object.entries(progress.evidence?.[id]?.criteria ?? {}).map(([criterion, passed]) => [
        id + ":" + criterion,
        passed,
      ]),
    ),
  );
  const mastered = progress.masteryAt !== undefined;
  const state = mastered
    ? "mastered"
    : progress.latestFailed
      ? "remediation"
      : qualifies("transfer")
        ? "transfer"
        : qualifies("independent")
          ? "independent"
          : qualifies("knowledge")
            ? "knowledge"
            : progress.guided
              ? "guided"
              : progress.attempted
                ? "attempted"
                : progress.viewed
                  ? "viewed"
                  : "not-started";
  return { state, passed, criteria, mastered };
}

function prerequisites(lesson: Lesson, enrollment: Enrollment) {
  const competency = competencies.get(lesson.competencyId);
  if (!competency) throw unavailable("release");
  for (const required of competency.requires) {
    const prerequisite = [...lessons.values()].find((item) => item.competencyId === required);
    if (!prerequisite || enrollment.progress[prerequisite.id]?.masteryAt === undefined)
      throw unavailable("prerequisite");
  }
}

function masteredNow(lesson: Lesson, evidence: Record<string, Verdict>) {
  const pinned = lesson.activityIds.map((id) => activities.get(id)!);
  const independent = pinned.find((activity) => activity.purpose === "independent");
  const transfer = pinned.find((activity) => activity.purpose === "transfer");
  return (
    !!independent &&
    !!transfer &&
    independent.familyId !== transfer.familyId &&
    pinned.every(({ id }) => evidence[id]?.passed === true)
  );
}

export function createLearningV2Service(db: Firestore, keys: Keys, clock = Date.now) {
  function owner(request: Request) {
    const { uid } = actorOf(request.auth);
    const refs = learningRefs(db, uid);
    const enrollment = refs.profile.collection("learning_v2_enrollments").doc(pilot.id);
    const attempts = refs.profile.collection("learning_v2_attempts");
    const limits = refs.profile.collection("learning_v2_limits");
    const control = db.collection("learning_v2_releases").doc(pilot.id);
    return { uid, refs, enrollment, attempts, limits, control };
  }

  type Owner = ReturnType<typeof owner>;
  async function context(tx: Reader, current: Owner, generation: string) {
    const [access, [pin, stored, ...xpDocs]] = await readAccessWith(
      tx,
      current.refs,
      current.uid,
      current.control,
      current.enrollment,
      ...xpV2Docs(current.refs),
    );
    if (access?.state !== "active" || access.generation !== generation)
      throw unavailable("generation");
    const release = pin.data();
    if (
      release?.schemaVersion !== 2 ||
      release.digest !== pilot.digest ||
      release.status !== "published"
    )
      throw unavailable("release");
    const enrollment = stored.data();
    if (
      enrollment &&
      (enrollment.schemaVersion !== 2 ||
        enrollment.generation !== generation ||
        enrollment.digest !== pilot.digest ||
        typeof enrollment.progress !== "object" ||
        !enrollment.progress ||
        Array.isArray(enrollment.progress))
    )
      throw unavailable("enrollment");
    const xp = xpV2Of(xpDocs, generation);
    return { enrollment: enrollment as Enrollment | undefined, xp };
  }

  function view(enrollment: Enrollment | undefined, xp: ReturnType<typeof xpV2Of>) {
    return {
      enrolled: !!enrollment,
      lessonStates: Object.fromEntries(
        [...lessons.values()].map((lesson) => [
          lesson.id,
          projection(lesson, enrollment?.progress[lesson.id]),
        ]),
      ),
      xp,
    };
  }

  function assertReady(current: Awaited<ReturnType<typeof context>>) {
    if (!current.xp.epoch) throw unavailable("reward_epoch");
    if (!current.enrollment) throw unavailable("enrollment");
    return { enrollment: current.enrollment, epoch: current.xp.epoch };
  }

  function receiptKey(ticket: Ticket) {
    return createHash("sha256")
      .update(JSON.stringify([ticket.generation, ticket.rewardEpoch, ticket.nonce]))
      .digest("hex");
  }

  function proof(ticket: Ticket, current: Owner, epoch: string) {
    const found = lookup(ticket.activity);
    const { activity, lesson } = found;
    if (ticket.rewardEpoch !== epoch) throw unavailable("reward_epoch");
    if (
      ticket.release !== pilot.id ||
      ticket.digest !== pilot.digest ||
      ticket.enrollment !== current.enrollment.id ||
      ticket.lesson !== lesson.revision ||
      ticket.activityRevision !== activity.revision ||
      ticket.purpose !== activity.purpose ||
      ticket.family !== activity.familyId ||
      ticket.competency !== lesson.competencyId ||
      ticket.verifier !== activity.verifierVersion
    )
      throw unavailable("release");
    return found;
  }

  function validateLifetime(ticket: Ticket, now: number) {
    if (!Number.isSafeInteger(ticket.expiresAt) || ticket.expiresAt <= now)
      throw unavailable("attempt_expired");
  }

  function quota(
    data: DocumentData | undefined,
    generation: string,
    epoch: string,
    window: number,
    cap: number,
  ) {
    if (!data || data.generation !== generation || data.epoch !== epoch || data.window !== window)
      return 1;
    if (!Number.isSafeInteger(data.count) || data.count < 0 || data.count >= cap)
      throw learningError("resource-exhausted", "quota");
    return data.count + 1;
  }

  return {
    async get(request: Request) {
      const current = owner(request);
      const generation = getId(
        requestFields(request.data, ["generation"]).generation,
        opaquePattern,
      );
      // Nothing is written, and one getAll is already a consistent read: no transaction.
      const { enrollment, xp } = await context(db, current, generation);
      return view(enrollment, xp);
    },
    enroll(request: Request) {
      const current = owner(request);
      const generation = getId(
        requestFields(request.data, ["generation"]).generation,
        opaquePattern,
      );
      return db.runTransaction(async (tx) => {
        const { enrollment, xp } = await context(tx, current, generation);
        if (!xp.epoch) throw unavailable("reward_epoch");
        if (enrollment) return view(enrollment, xp);
        const created = { schemaVersion: 2, generation, digest: pilot.digest, progress: {} };
        tx.create(current.enrollment, created);
        return view(created, xp);
      });
    },
    mark(request: Request) {
      const current = owner(request);
      const input = requestFields(request.data, ["generation", "lessonId", "action"]);
      const generation = getId(input.generation, opaquePattern);
      const lesson = lessons.get(getId(input.lessonId));
      if (!lesson || (input.action !== "viewed" && input.action !== "guided")) throw invalid();
      const action = input.action;
      return db.runTransaction(async (tx) => {
        const state = await context(tx, current, generation);
        const { enrollment } = assertReady(state);
        prerequisites(lesson, enrollment);
        const progress = enrollment.progress[lesson.id] ?? {};
        if (!progress[action]) {
          enrollment.progress[lesson.id] = { ...progress, viewed: true, [action]: true };
          tx.update(current.enrollment, { progress: enrollment.progress });
        }
        return view(enrollment, state.xp);
      });
    },
    begin(request: Request) {
      const current = owner(request);
      const input = requestFields(request.data, ["generation", "activityId"]);
      const generation = getId(input.generation, opaquePattern);
      const { activity, lesson } = lookup(getId(input.activityId));
      return db.runTransaction(async (tx) => {
        const { enrollment, epoch } = assertReady(await context(tx, current, generation));
        prerequisites(lesson, enrollment);
        const now = clock();
        const window = Math.floor(now / 60_000);
        const counter = current.limits.doc("issue");
        const count = quota((await tx.get(counter)).data(), generation, epoch, window, 18);
        const old = await tx.get(
          current.attempts.where("retainUntil", "<=", Timestamp.fromMillis(now)).limit(10),
        );
        for (const doc of old.docs) tx.delete(doc.ref);
        tx.set(counter, { generation, epoch, window, count });
        const progress = enrollment.progress[lesson.id] ?? {};
        if (!progress.attempted) {
          enrollment.progress[lesson.id] = { ...progress, attempted: true };
          tx.update(current.enrollment, { progress: enrollment.progress });
        }
        const ticket = {
          binding: learningBinding,
          owner: current.uid,
          generation,
          rewardEpoch: epoch,
          release: pilot.id,
          digest: pilot.digest,
          enrollment: current.enrollment.id,
          lesson: lesson.revision,
          activity: activity.id,
          activityRevision: activity.revision,
          competency: lesson.competencyId,
          purpose: activity.purpose,
          family: activity.familyId,
          verifier: activity.verifierVersion,
          nonce: opaqueId(),
          expiresAt: now + attemptMs,
        };
        return { attemptToken: seal(ticket, keys), expiresAt: ticket.expiresAt };
      });
    },
    cancel(request: Request) {
      const current = owner(request);
      const { ticket } = unseal(
        requestFields(request.data, ["attemptToken"]).attemptToken,
        current.uid,
        keys,
      );
      return db.runTransaction(async (tx) => {
        const { epoch } = assertReady(await context(tx, current, ticket.generation));
        proof(ticket, current, epoch);
        const ref = current.attempts.doc(receiptKey(ticket));
        const receipt = (await tx.get(ref)).data();
        if (receipt) return { cancelled: receipt.status === "cancelled" };
        validateLifetime(ticket, clock());
        tx.create(ref, {
          status: "cancelled",
          retainUntil: Timestamp.fromMillis(ticket.expiresAt + retryRetentionMs),
        });
        return { cancelled: true };
      });
    },
    submit(request: Request) {
      const current = owner(request);
      const { attemptToken, answer } = requestFields(request.data, ["attemptToken", "answer"]);
      const { token, ticket, key } = unseal(attemptToken, current.uid, keys);
      return db.runTransaction(async (tx) => {
        const { enrollment, epoch } = assertReady(await context(tx, current, ticket.generation));
        const { activity, lesson } = proof(ticket, current, epoch);
        prerequisites(lesson, enrollment);
        const ref = current.attempts.doc(receiptKey(ticket));
        const receipt = (await tx.get(ref)).data();
        const now = clock();
        if (receipt?.status === "cancelled") throw unavailable("cancelled");
        if (!receipt) validateLifetime(ticket, now);
        else if (now >= ticket.expiresAt + retryRetentionMs) throw unavailable("attempt_expired");
        const verdict = evaluate(activity, answer);
        const mac = signed(
          "peerswap-learning-v2-response",
          JSON.stringify([token, verdict.canonical]),
          key,
        );
        if (receipt) {
          if (receipt.status !== "complete" || !safeMacEqual(receipt.answerMac, mac))
            throw learningError("already-exists", "replay");
          return { ...(receipt.ack as Acknowledgement), replayed: true };
        }
        const window = Math.floor(now / 60_000);
        const counter = current.limits.doc("submit");
        const count = quota((await tx.get(counter)).data(), ticket.generation, epoch, window, 12);
        const progress = enrollment.progress[lesson.id] ?? {};
        const evidence = { ...progress.evidence };
        const fresh = verdict.passed && !evidence[activity.id]?.passed;
        const criteria = verdict.criteria;
        if (!evidence[activity.id]?.passed)
          evidence[activity.id] = { passed: verdict.passed, criteria };
        const masteryEarned = progress.masteryAt === undefined && masteredNow(lesson, evidence);
        const hasMastery = progress.masteryAt !== undefined || masteryEarned;
        const next = { ...progress, evidence, latestFailed: !verdict.passed, attempted: true };
        if (masteryEarned) next.masteryAt = now;
        const xp =
          fresh && activity.purpose !== "knowledge"
            ? await awardXpV2(tx, current.refs, ticket.generation, [
                {
                  kind: activity.purpose,
                  identity: lesson.competencyId,
                  family: activity.familyId,
                  receipt: ref.id,
                  release: pilot.id,
                  at: now,
                },
              ])
            : undefined;
        const ack: Acknowledgement = {
          outcome: verdict.passed ? "passed" : "retry",
          criteria,
          lessonId: lesson.id,
          mastered: hasMastery,
          masteryEarned,
          ...(xp?.earned ? { xp } : {}),
          replayed: false,
        };
        tx.set(counter, { generation: ticket.generation, epoch, window, count });
        tx.create(ref, {
          status: "complete",
          answerMac: mac,
          ack,
          retainUntil: Timestamp.fromMillis(ticket.expiresAt + retryRetentionMs),
        });
        tx.update(current.enrollment, { progress: { ...enrollment.progress, [lesson.id]: next } });
        return ack;
      });
    },
  };
}
