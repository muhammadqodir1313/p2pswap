import { createHash } from "node:crypto";
import {
  type DocumentData,
  type DocumentSnapshot,
  type Transaction,
  Timestamp,
} from "firebase-admin/firestore";
import { learningError } from "./environment";
import type { LearningRefs } from "./service";
import { xpAmount, xpWeek } from "./xp-policy";

export const policy2Amounts = {
  independent: 3,
  transfer: 2,
  module: 5,
  course: 10,
  project: 10,
} as const;

type Evidence = {
  kind: keyof typeof policy2Amounts;
  identity: string;
  family: string;
  receipt: string;
  release: string;
  at: number;
};

export const xpV2Unavailable = () => learningError("failed-precondition", "xp_epoch");
const identity = /^[a-zA-Z0-9_-]{1,128}$/;
export const validRewardEpoch = (value: unknown): value is string =>
  typeof value === "string" && /^[a-f0-9]{32}$/.test(value);

export function xpV2Refs(refs: LearningRefs) {
  const { profile } = refs;
  return {
    epoch: profile.firestore.collection("learning_xp_epochs").doc(profile.id),
    events: profile.collection("learning_xp_v2_events"),
    summary: profile.collection("learning_xp_v2_summary").doc("current"),
    weeks: profile.collection("learning_xp_v2_weeks"),
    repair: profile.collection("learning_xp_v2_repair"),
    private: profile.collection("learning_xp_v2_private"),
  };
}

export async function readRewardEpoch(tx: Transaction, refs: LearningRefs) {
  return rewardEpochOf((await tx.get(xpV2Refs(refs).epoch)).data());
}

function rewardEpochOf(state: DocumentData | undefined) {
  if (!state) return null;
  if (!validRewardEpoch(state.epoch) || !["resetting", "ready"].includes(state.state))
    throw xpV2Unavailable();
  return { epoch: state.epoch, ready: state.state === "ready" };
}

function projection(data: DocumentData | undefined, epoch: string, generation: string) {
  if (!data) return 0;
  if (
    data.epoch !== epoch ||
    data.generation !== generation ||
    data.policy !== 2 ||
    !xpAmount(data.xp)
  )
    throw xpV2Unavailable();
  return data.xp as number;
}

/** The documents `xpV2Of` needs, for the caller to read together with its own. */
export function xpV2Docs(refs: LearningRefs) {
  const xp = xpV2Refs(refs);
  return [xp.epoch, xp.summary, xp.weeks.doc(xpWeek(Date.now()).id)];
}

export function xpV2Of([epoch, summary, week]: DocumentSnapshot[], generation: string) {
  const state = rewardEpochOf(epoch.data());
  if (!state?.ready) return { epoch: null, lifetimeXp: null, weeklyXp: null };
  return {
    epoch: state.epoch,
    lifetimeXp: projection(summary.data(), state.epoch, generation),
    weeklyXp: projection(week.data(), state.epoch, generation),
  };
}

export const rewardKeyV2 = (kind: string, id: string) =>
  createHash("sha256")
    .update(JSON.stringify(["learning-xp-v2", kind, id]))
    .digest("hex");

export async function awardXpV2(
  tx: Transaction,
  refs: LearningRefs,
  generation: string,
  input: Evidence[],
) {
  if (!input.length || input.length > 5) throw xpV2Unavailable();
  const state = await readRewardEpoch(tx, refs);
  if (!state?.ready) throw xpV2Unavailable();
  const first = input[0];
  const week = xpWeek(first.at);
  const xp = xpV2Refs(refs);
  const weekRef = xp.weeks.doc(week.id);
  const headRef = xp.private.doc("head");
  const ids = input.map(({ kind, identity: id }) => rewardKeyV2(kind, id));
  const byEvidence = input.map(({ family, kind, identity: id }) =>
    xp.private.doc(
      rewardKeyV2(
        "family",
        kind === "independent" || kind === "transfer" ? id + "/" + family : family,
      ),
    ),
  );
  const byReceipt = input.map(({ receipt }) => xp.private.doc(rewardKeyV2("receipt", receipt)));
  if (
    new Set(ids).size !== ids.length ||
    new Set(byEvidence.map(({ id }) => id)).size !== input.length ||
    new Set(byReceipt.map(({ id }) => id)).size !== input.length ||
    input.some(
      (entry) =>
        entry.at !== first.at ||
        !policy2Amounts[entry.kind] ||
        ![entry.identity, entry.family, entry.receipt, entry.release].every((item) =>
          identity.test(item),
        ),
    )
  )
    throw xpV2Unavailable();
  const [summary, currentWeek, head, ...events] = await tx.getAll(
    xp.summary,
    weekRef,
    headRef,
    ...ids.map((id) => xp.events.doc(id)),
    ...byEvidence,
    ...byReceipt,
  );
  let sequence = head.exists ? head.get("sequence") : 0;
  if (
    !xpAmount(sequence) ||
    (head.exists && (head.get("epoch") !== state.epoch || head.get("generation") !== generation))
  )
    throw xpV2Unavailable();
  const common = { epoch: state.epoch, generation, policy: 2 };
  const lifetime = projection(summary.data(), state.epoch, generation);
  const weekTotal = projection(currentWeek.data(), state.epoch, generation);
  let earned = 0;
  for (const [index, entry] of input.entries()) {
    if (
      events[index].exists ||
      events[input.length + index].exists ||
      events[2 * input.length + index].exists
    )
      continue;
    const amount = policy2Amounts[entry.kind];
    sequence++;
    earned += amount;
    tx.create(events[index].ref, {
      ...common,
      ...entry,
      owner: refs.profile.id,
      amount,
      sequence,
      week: week.id,
      achievedAt: Timestamp.fromMillis(entry.at),
    });
    tx.create(byEvidence[index], { ...common, reward: events[index].id });
    tx.create(byReceipt[index], { ...common, reward: events[index].id });
  }
  if (earned) {
    if (![lifetime + earned, weekTotal + earned, sequence].every(xpAmount)) throw xpV2Unavailable();
    tx.set(headRef, { ...common, sequence });
    tx.set(xp.summary, { ...common, xp: lifetime + earned });
    tx.set(weekRef, { ...common, xp: weekTotal + earned, start: week.start, end: week.end });
  }
  return { earned, lifetimeXp: lifetime + earned };
}
