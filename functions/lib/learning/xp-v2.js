"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rewardKeyV2 = exports.validRewardEpoch = exports.xpV2Unavailable = exports.policy2Amounts = void 0;
exports.xpV2Refs = xpV2Refs;
exports.readRewardEpoch = readRewardEpoch;
exports.xpV2Docs = xpV2Docs;
exports.xpV2Of = xpV2Of;
exports.awardXpV2 = awardXpV2;
const node_crypto_1 = require("node:crypto");
const firestore_1 = require("firebase-admin/firestore");
const environment_1 = require("./environment");
const xp_policy_1 = require("./xp-policy");
exports.policy2Amounts = {
    independent: 3,
    transfer: 2,
    module: 5,
    course: 10,
    project: 10,
};
const xpV2Unavailable = () => (0, environment_1.learningError)("failed-precondition", "xp_epoch");
exports.xpV2Unavailable = xpV2Unavailable;
const identity = /^[a-zA-Z0-9_-]{1,128}$/;
const validRewardEpoch = (value) => typeof value === "string" && /^[a-f0-9]{32}$/.test(value);
exports.validRewardEpoch = validRewardEpoch;
function xpV2Refs(refs) {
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
async function readRewardEpoch(tx, refs) {
    return rewardEpochOf((await tx.get(xpV2Refs(refs).epoch)).data());
}
function rewardEpochOf(state) {
    if (!state)
        return null;
    if (!(0, exports.validRewardEpoch)(state.epoch) || !["resetting", "ready"].includes(state.state))
        throw (0, exports.xpV2Unavailable)();
    return { epoch: state.epoch, ready: state.state === "ready" };
}
function projection(data, epoch, generation) {
    if (!data)
        return 0;
    if (data.epoch !== epoch ||
        data.generation !== generation ||
        data.policy !== 2 ||
        !(0, xp_policy_1.xpAmount)(data.xp))
        throw (0, exports.xpV2Unavailable)();
    return data.xp;
}
/** The documents `xpV2Of` needs, for the caller to read together with its own. */
function xpV2Docs(refs) {
    const xp = xpV2Refs(refs);
    return [xp.epoch, xp.summary, xp.weeks.doc((0, xp_policy_1.xpWeek)(Date.now()).id)];
}
function xpV2Of([epoch, summary, week], generation) {
    const state = rewardEpochOf(epoch.data());
    if (!state?.ready)
        return { epoch: null, lifetimeXp: null, weeklyXp: null };
    return {
        epoch: state.epoch,
        lifetimeXp: projection(summary.data(), state.epoch, generation),
        weeklyXp: projection(week.data(), state.epoch, generation),
    };
}
const rewardKeyV2 = (kind, id) => (0, node_crypto_1.createHash)("sha256")
    .update(JSON.stringify(["learning-xp-v2", kind, id]))
    .digest("hex");
exports.rewardKeyV2 = rewardKeyV2;
async function awardXpV2(tx, refs, generation, input) {
    if (!input.length || input.length > 5)
        throw (0, exports.xpV2Unavailable)();
    const state = await readRewardEpoch(tx, refs);
    if (!state?.ready)
        throw (0, exports.xpV2Unavailable)();
    const first = input[0];
    const week = (0, xp_policy_1.xpWeek)(first.at);
    const xp = xpV2Refs(refs);
    const weekRef = xp.weeks.doc(week.id);
    const headRef = xp.private.doc("head");
    const ids = input.map(({ kind, identity: id }) => (0, exports.rewardKeyV2)(kind, id));
    const byEvidence = input.map(({ family, kind, identity: id }) => xp.private.doc((0, exports.rewardKeyV2)("family", kind === "independent" || kind === "transfer" ? id + "/" + family : family)));
    const byReceipt = input.map(({ receipt }) => xp.private.doc((0, exports.rewardKeyV2)("receipt", receipt)));
    if (new Set(ids).size !== ids.length ||
        new Set(byEvidence.map(({ id }) => id)).size !== input.length ||
        new Set(byReceipt.map(({ id }) => id)).size !== input.length ||
        input.some((entry) => entry.at !== first.at ||
            !exports.policy2Amounts[entry.kind] ||
            ![entry.identity, entry.family, entry.receipt, entry.release].every((item) => identity.test(item))))
        throw (0, exports.xpV2Unavailable)();
    const [summary, currentWeek, head, ...events] = await tx.getAll(xp.summary, weekRef, headRef, ...ids.map((id) => xp.events.doc(id)), ...byEvidence, ...byReceipt);
    let sequence = head.exists ? head.get("sequence") : 0;
    if (!(0, xp_policy_1.xpAmount)(sequence) ||
        (head.exists && (head.get("epoch") !== state.epoch || head.get("generation") !== generation)))
        throw (0, exports.xpV2Unavailable)();
    const common = { epoch: state.epoch, generation, policy: 2 };
    const lifetime = projection(summary.data(), state.epoch, generation);
    const weekTotal = projection(currentWeek.data(), state.epoch, generation);
    let earned = 0;
    for (const [index, entry] of input.entries()) {
        if (events[index].exists ||
            events[input.length + index].exists ||
            events[2 * input.length + index].exists)
            continue;
        const amount = exports.policy2Amounts[entry.kind];
        sequence++;
        earned += amount;
        tx.create(events[index].ref, {
            ...common,
            ...entry,
            owner: refs.profile.id,
            amount,
            sequence,
            week: week.id,
            achievedAt: firestore_1.Timestamp.fromMillis(entry.at),
        });
        tx.create(byEvidence[index], { ...common, reward: events[index].id });
        tx.create(byReceipt[index], { ...common, reward: events[index].id });
    }
    if (earned) {
        if (![lifetime + earned, weekTotal + earned, sequence].every(xp_policy_1.xpAmount))
            throw (0, exports.xpV2Unavailable)();
        tx.set(headRef, { ...common, sequence });
        tx.set(xp.summary, { ...common, xp: lifetime + earned });
        tx.set(weekRef, { ...common, xp: weekTotal + earned, start: week.start, end: week.end });
    }
    return { earned, lifetimeXp: lifetime + earned };
}
//# sourceMappingURL=xp-v2.js.map