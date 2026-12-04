import { type DocumentData, type Transaction, Timestamp } from "firebase-admin/firestore";
import { learningError } from "./environment";
import type { LearningRefs } from "./service";
import {
  rewardAmount,
  xpAmount,
  xpPolicy,
  xpWeek,
  type Reward,
  type RewardKind,
} from "./xp-policy";

export const xpFence = () => learningError("failed-precondition", "xp_generation");
export const xpSchema = 1;
export type Award = {
  policyVersion: number;
  earned: number;
  lifetimeXp: number;
  rewards: Reward[];
};

export function xpRefs(refs: LearningRefs) {
  return {
    events: refs.profile.collection("learning_xp_events"),
    summary: refs.profile.collection("learning_xp_summary").doc("current"),
    weeks: refs.profile.collection("learning_xp_weeks"),
    state: refs.profile.collection("learning_xp_private").doc("reconciliation"),
    repair: refs.profile.collection("learning_xp_private").doc("repair"),
  };
}

export function readXpAggregate(data: DocumentData | undefined, generation: string) {
  if (!data) return { xp: 0, count: 0 };
  if (
    data.schemaVersion !== xpSchema ||
    data.generation !== generation ||
    !xpAmount(data.xp) ||
    !xpAmount(data.count)
  )
    throw xpFence();
  return { xp: data.xp, count: data.count };
}

function increment(current: ReturnType<typeof readXpAggregate>, rewards: Reward[]) {
  const xp = rewards.reduce((sum, reward) => sum + reward.total, current.xp);
  const count = current.count + rewards.length;
  if (!xpAmount(xp) || !xpAmount(count)) throw xpFence();
  return { xp, count };
}

type Source = {
  release: string;
  course: string;
  lesson?: string;
  module?: string;
  activity?: string;
};
export type Candidate = {
  reward: Reward;
  source: Source;
  subject: string;
  at: number | null;
  historical: boolean;
};

export function xpCandidate(
  kind: RewardKind,
  source: Source,
  subject: string,
  at: number | null,
  historical: boolean,
  perfect = false,
  difficulty?: string,
): Candidate {
  return {
    reward: rewardAmount(xpPolicy.version, kind, source.course, subject, perfect, difficulty),
    source,
    subject,
    at,
    historical,
  };
}

export async function awardLearningXp(
  tx: Transaction,
  refs: LearningRefs,
  generation: string,
  candidates: Candidate[],
  now: number,
): Promise<Award | undefined> {
  const store = xpRefs(refs);
  const distinct = [...new Map(candidates.map((entry) => [entry.reward.id, entry])).values()];
  if (!distinct.length) return;
  const ledger = await tx.getAll(...distinct.map((entry) => store.events.doc(entry.reward.id)));
  const awarded = distinct.filter((_entry, index) => {
    const data = ledger[index].data();
    if (data && (data.schemaVersion !== xpSchema || data.generation !== generation))
      throw xpFence();
    return !data;
  });
  if (!awarded.length) return;
  const weeks = new Map<string, { week: ReturnType<typeof xpWeek>; rewards: Reward[] }>();
  const weekFor = ({ historical, at }: Candidate) =>
    !historical && at !== null ? xpWeek(at) : null;
  for (const candidate of awarded) {
    const week = weekFor(candidate);
    if (!week) continue;
    const group = weeks.get(week.id) ?? { week, rewards: [] };
    group.rewards.push(candidate.reward);
    weeks.set(week.id, group);
  }
  const [summary, ...weekDocs] = await tx.getAll(
    store.summary,
    ...[...weeks.keys()].map((id) => store.weeks.doc(id)),
  );
  const rewards = awarded.map(({ reward }) => reward);
  const balance = increment(readXpAggregate(summary.data(), generation), rewards);
  const timestamp = Timestamp.fromMillis(now);
  const common = { schemaVersion: xpSchema, generation, policyVersion: xpPolicy.version };
  for (const candidate of awarded) {
    tx.create(store.events.doc(candidate.reward.id), {
      ...common,
      ...candidate.reward,
      ...candidate.source,
      subject: candidate.subject,
      achievedAt: candidate.at === null ? null : Timestamp.fromMillis(candidate.at),
      weekId: weekFor(candidate)?.id ?? null,
      awardedAt: timestamp,
      historical: candidate.historical,
    });
  }
  tx.set(store.summary, { ...common, ...balance, updatedAt: timestamp, lastAwardAt: timestamp });
  [...weeks.values()].forEach(({ week, rewards }, index) => {
    const weekly = increment(readXpAggregate(weekDocs[index].data(), generation), rewards);
    tx.set(weekDocs[index].ref, {
      ...common,
      ...weekly,
      weekId: week.id,
      start: Timestamp.fromMillis(week.start),
      end: Timestamp.fromMillis(week.end),
      updatedAt: timestamp,
    });
  });
  return {
    policyVersion: xpPolicy.version,
    earned: rewards.reduce((sum, reward) => sum + reward.total, 0),
    lifetimeXp: balance.xp,
    rewards,
  };
}
