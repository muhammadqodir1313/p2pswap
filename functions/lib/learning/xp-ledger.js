"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.xpSchema = exports.xpFence = void 0;
exports.xpRefs = xpRefs;
exports.readXpAggregate = readXpAggregate;
exports.xpCandidate = xpCandidate;
exports.awardLearningXp = awardLearningXp;
const firestore_1 = require("firebase-admin/firestore");
const environment_1 = require("./environment");
const xp_policy_1 = require("./xp-policy");
const xpFence = () => (0, environment_1.learningError)("failed-precondition", "xp_generation");
exports.xpFence = xpFence;
exports.xpSchema = 1;
function xpRefs(refs) {
    return {
        events: refs.profile.collection("learning_xp_events"),
        summary: refs.profile.collection("learning_xp_summary").doc("current"),
        weeks: refs.profile.collection("learning_xp_weeks"),
        state: refs.profile.collection("learning_xp_private").doc("reconciliation"),
        repair: refs.profile.collection("learning_xp_private").doc("repair"),
    };
}
function readXpAggregate(data, generation) {
    if (!data)
        return { xp: 0, count: 0 };
    if (data.schemaVersion !== exports.xpSchema ||
        data.generation !== generation ||
        !(0, xp_policy_1.xpAmount)(data.xp) ||
        !(0, xp_policy_1.xpAmount)(data.count))
        throw (0, exports.xpFence)();
    return { xp: data.xp, count: data.count };
}
function increment(current, rewards) {
    const xp = rewards.reduce((sum, reward) => sum + reward.total, current.xp);
    const count = current.count + rewards.length;
    if (!(0, xp_policy_1.xpAmount)(xp) || !(0, xp_policy_1.xpAmount)(count))
        throw (0, exports.xpFence)();
    return { xp, count };
}
function xpCandidate(kind, source, subject, at, historical, perfect = false, difficulty) {
    return {
        reward: (0, xp_policy_1.rewardAmount)(xp_policy_1.xpPolicy.version, kind, source.course, subject, perfect, difficulty),
        source,
        subject,
        at,
        historical,
    };
}
async function awardLearningXp(tx, refs, generation, candidates, now) {
    const store = xpRefs(refs);
    const distinct = [...new Map(candidates.map((entry) => [entry.reward.id, entry])).values()];
    if (!distinct.length)
        return;
    const ledger = await tx.getAll(...distinct.map((entry) => store.events.doc(entry.reward.id)));
    const awarded = distinct.filter((_entry, index) => {
        const data = ledger[index].data();
        if (data && (data.schemaVersion !== exports.xpSchema || data.generation !== generation))
            throw (0, exports.xpFence)();
        return !data;
    });
    if (!awarded.length)
        return;
    const weeks = new Map();
    const weekFor = ({ historical, at }) => !historical && at !== null ? (0, xp_policy_1.xpWeek)(at) : null;
    for (const candidate of awarded) {
        const week = weekFor(candidate);
        if (!week)
            continue;
        const group = weeks.get(week.id) ?? { week, rewards: [] };
        group.rewards.push(candidate.reward);
        weeks.set(week.id, group);
    }
    const [summary, ...weekDocs] = await tx.getAll(store.summary, ...[...weeks.keys()].map((id) => store.weeks.doc(id)));
    const rewards = awarded.map(({ reward }) => reward);
    const balance = increment(readXpAggregate(summary.data(), generation), rewards);
    const timestamp = firestore_1.Timestamp.fromMillis(now);
    const common = { schemaVersion: exports.xpSchema, generation, policyVersion: xp_policy_1.xpPolicy.version };
    for (const candidate of awarded) {
        tx.create(store.events.doc(candidate.reward.id), {
            ...common,
            ...candidate.reward,
            ...candidate.source,
            subject: candidate.subject,
            achievedAt: candidate.at === null ? null : firestore_1.Timestamp.fromMillis(candidate.at),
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
            start: firestore_1.Timestamp.fromMillis(week.start),
            end: firestore_1.Timestamp.fromMillis(week.end),
            updatedAt: timestamp,
        });
    });
    return {
        policyVersion: xp_policy_1.xpPolicy.version,
        earned: rewards.reduce((sum, reward) => sum + reward.total, 0),
        lifetimeXp: balance.xp,
        rewards,
    };
}
//# sourceMappingURL=xp-ledger.js.map