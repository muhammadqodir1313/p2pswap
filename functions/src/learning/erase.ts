import { type Firestore, type Transaction, Timestamp } from "firebase-admin/firestore";
import { learningError } from "./environment";
import { learningPolicy, opaquePattern, registry } from "./publication";
import type { LearningRefs, readAccess } from "./service";
import { xpRefs } from "./xp-ledger";
import { readRewardEpoch, xpV2Refs } from "./xp-v2";

const batchSize = 20;
const batchesPerCall = 5;
const retryMs = 24 * 60 * 60_000;

type Options = {
  db: Firestore;
  refs: LearningRefs;
  generation: string;
  authSeconds: number;
  readAccess: (tx: Transaction) => ReturnType<typeof readAccess>;
  newId: () => string;
  clock: () => number;
  beforeBatch: (() => void) | undefined;
};

export async function learningErase(options: Options) {
  const { db, refs, generation, authSeconds, readAccess, newId, clock } = options;
  const race = () => learningError("failed-precondition", "generation");
  const assertFresh = () => {
    const age = clock() - authSeconds * 1000;
    if (!Number.isSafeInteger(authSeconds) || age < 0 || age >= learningPolicy.recentAuthMs)
      throw learningError("failed-precondition", "fresh_auth");
  };
  const state = await db.runTransaction(async (tx) => {
    const fence = await readAccess(tx);
    assertFresh();
    if (!fence || fence.state === "accountClosed") throw race();
    const prior = fence.lastErase;
    if (
      prior?.generation === generation &&
      prior.replayUntil instanceof Timestamp &&
      prior.replayUntil.toMillis() > clock()
    )
      return { state: "complete", jobId: prior.jobId as string } as const;
    if (fence.generation !== generation) throw race();
    if (fence.state === "erasing" && opaquePattern.test(fence.jobId))
      return { state: "erasing", jobId: fence.jobId as string } as const;
    if (fence.state !== "active") throw race();
    const now = Timestamp.fromMillis(clock());
    const jobId = newId();
    tx.update(refs.lifecycle, {
      state: "erasing",
      jobId,
      scope: "learning",
      startedAt: now,
      updatedAt: now,
    });
    return { state: "erasing", jobId } as const;
  });
  if (state.state === "complete") return state;

  for (let batch = 0; batch < batchesPerCall; batch++) {
    options.beforeBatch?.();
    const complete = await db.runTransaction(async (tx) => {
      const fence = await readAccess(tx);
      if (fence?.lastErase?.jobId === state.jobId) return true;
      if (
        fence?.state !== "erasing" ||
        fence.generation !== generation ||
        fence.jobId !== state.jobId
      )
        throw race();

      const parents = await tx.get(refs.enrollments.limit(1));
      const parent = parents.docs[0];
      // Retained release IDs also cover a known results collection with a missing parent.
      const targets = new Map([...registry.keys()].map((id) => [id, refs.enrollments.doc(id)]));
      if (parent) targets.set(parent.id, parent.ref);
      for (const target of targets.values()) {
        const results = await tx.get(target.collection("results").limit(batchSize));
        if (!results.empty) {
          for (const doc of results.docs) tx.delete(doc.ref);
          return false;
        }
      }
      if (parent) {
        tx.delete(parent.ref);
        return false;
      }
      const xp = xpRefs(refs);
      const v2 = xpV2Refs(refs);
      for (const collection of [
        refs.attempts,
        refs.limits,
        xp.events,
        xp.weeks,
        xp.summary.parent,
        xp.state.parent,
        v2.events,
        v2.weeks,
        v2.summary.parent,
        v2.private,
        v2.repair,
        refs.profile.collection("learning_v2_enrollments"),
        refs.profile.collection("learning_v2_attempts"),
        refs.profile.collection("learning_v2_limits"),
        refs.profile.collection("learning_ctf_solves"),
        refs.profile.collection("learning_ctf_limits"),
      ]) {
        const page = await tx.get(collection.limit(batchSize));
        if (!page.empty) {
          for (const doc of page.docs) tx.delete(doc.ref);
          return false;
        }
      }
      const epoch = await readRewardEpoch(tx, refs);
      const now = clock();
      const nextGeneration = newId();
      if (epoch && !epoch.ready)
        tx.set(v2.epoch, { epoch: epoch.epoch, state: "ready", generation: nextGeneration });
      tx.set(refs.lifecycle, {
        schemaVersion: 1,
        state: "active",
        generation: nextGeneration,
        updatedAt: Timestamp.fromMillis(now),
        lastErase: {
          generation,
          jobId: state.jobId,
          completedAt: Timestamp.fromMillis(now),
          replayUntil: Timestamp.fromMillis(now + retryMs),
        },
      });
      return true;
    });
    if (complete) return { ...state, state: "complete" } as const;
  }
  return state;
}
