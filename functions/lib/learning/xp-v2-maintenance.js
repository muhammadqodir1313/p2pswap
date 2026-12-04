"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetSyntheticXp = resetSyntheticXp;
exports.repairXpV2Page = repairXpV2Page;
const node_crypto_1 = require("node:crypto");
const service_1 = require("./service");
const xp_ledger_1 = require("./xp-ledger");
const xp_policy_1 = require("./xp-policy");
const xp_v2_1 = require("./xp-v2");
function legacyXpCollections(refs) {
    const prior = (0, xp_ledger_1.xpRefs)(refs);
    return [prior.events, prior.summary.parent, prior.weeks, prior.state.parent];
}
// Internal only. The disposable launcher supplies an independently verified synthetic owner.
async function resetSyntheticXp(db, uid, execute) {
    const refs = (0, service_1.learningRefs)(db, uid);
    const xp = (0, xp_v2_1.xpV2Refs)(refs);
    const targets = legacyXpCollections(refs);
    if (!execute) {
        const counts = await Promise.all(targets.map(async (target) => [target.id, (await target.count().get()).data().count]));
        return { status: "dry-run", counts: Object.fromEntries(counts) };
    }
    const fence = await db.runTransaction(async (tx) => {
        const owner = await (0, service_1.readAccess)(tx, refs, uid);
        const existing = await (0, xp_v2_1.readRewardEpoch)(tx, refs);
        const persisted = (await tx.get(xp.epoch)).data();
        if (owner?.state !== "active")
            throw (0, xp_v2_1.xpV2Unavailable)();
        if (existing?.ready)
            return null;
        if (existing && persisted?.resetGeneration !== owner.generation)
            throw (0, xp_v2_1.xpV2Unavailable)();
        const epoch = existing?.epoch ?? (0, node_crypto_1.randomBytes)(16).toString("hex");
        if (!existing)
            tx.create(xp.epoch, { epoch, state: "resetting", resetGeneration: owner.generation });
        return { epoch, generation: owner.generation };
    });
    if (!fence)
        return { status: "ready" };
    // One page per collection per call. The same epoch remains fenced across restarts.
    return db.runTransaction(async (tx) => {
        const owner = await (0, service_1.readAccess)(tx, refs, uid);
        const state = await (0, xp_v2_1.readRewardEpoch)(tx, refs);
        if (owner?.state !== "active" ||
            owner.generation !== fence.generation ||
            state?.epoch !== fence.epoch)
            throw (0, xp_v2_1.xpV2Unavailable)();
        if (state.ready)
            return { status: "ready" };
        const pages = await Promise.all(targets.map((target) => tx.get(target.limit(51))));
        for (const page of pages) {
            for (const entry of page.docs.slice(0, 50))
                tx.delete(entry.ref);
        }
        if (pages.some((page) => page.size > 50))
            return { status: "resetting" };
        tx.create(xp.summary, { ...fence, policy: 2, xp: 0 });
        tx.set(xp.epoch, { ...fence, state: "ready" });
        return { status: "ready" };
    });
}
async function repairXpV2Page(db, uid, generation, target = "lifetime") {
    if (target !== "lifetime" && !/^\d{4}-W(?:0[1-9]|[1-4]\d|5[0-3])$/.test(target))
        throw (0, xp_v2_1.xpV2Unavailable)();
    const refs = (0, service_1.learningRefs)(db, uid);
    const xp = (0, xp_v2_1.xpV2Refs)(refs);
    const job = xp.repair.doc(target);
    return db.runTransaction(async (tx) => {
        const owner = await (0, service_1.readAccess)(tx, refs, uid);
        const state = await (0, xp_v2_1.readRewardEpoch)(tx, refs);
        const [head, checkpoint] = await tx.getAll(xp.private.doc("head"), job);
        if (owner?.state !== "active" || owner.generation !== generation || !state?.ready)
            throw (0, xp_v2_1.xpV2Unavailable)();
        const last = head.exists ? head.get("sequence") : 0;
        const prior = checkpoint.data();
        const cursor = prior?.cursor ?? 0;
        let total = prior?.total ?? 0;
        if (![cursor, total, last].every(xp_policy_1.xpAmount) ||
            cursor > last ||
            (prior && (prior.epoch !== state.epoch || prior.generation !== generation)) ||
            (head.exists && (head.get("epoch") !== state.epoch || head.get("generation") !== generation)))
            throw (0, xp_v2_1.xpV2Unavailable)();
        const page = await tx.get(xp.events.orderBy("sequence").startAfter(cursor).limit(100));
        let next = cursor;
        for (const record of page.docs) {
            const event = record.data();
            if (event.sequence !== ++next ||
                event.epoch !== state.epoch ||
                event.generation !== generation ||
                event.policy !== 2 ||
                ![2, 3, 5, 10].includes(event.amount))
                throw (0, xp_v2_1.xpV2Unavailable)();
            if (target === "lifetime" || event.week === target)
                total += event.amount;
        }
        if (!(0, xp_policy_1.xpAmount)(total) || next > last || (page.size < 100 && next !== last))
            throw (0, xp_v2_1.xpV2Unavailable)();
        const ownership = { epoch: state.epoch, generation, policy: 2 };
        if (next < last) {
            tx.set(job, { ...ownership, cursor: next, total });
            return { done: false, scanned: next };
        }
        // A simultaneous award changes the head, retrying this transaction before publication.
        tx.set(target === "lifetime" ? xp.summary : xp.weeks.doc(target), {
            ...ownership,
            xp: total,
        }, { merge: true });
        tx.delete(job);
        return { done: true, scanned: next, xp: total };
    });
}
//# sourceMappingURL=xp-v2-maintenance.js.map