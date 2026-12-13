"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.learningErase = learningErase;
const firestore_1 = require("firebase-admin/firestore");
const environment_1 = require("./environment");
const publication_1 = require("./publication");
const xp_ledger_1 = require("./xp-ledger");
const xp_v2_1 = require("./xp-v2");
const batchSize = 20;
const batchesPerCall = 5;
const retryMs = 24 * 60 * 60_000;
async function learningErase(options) {
    const { db, refs, generation, authSeconds, readAccess, newId, clock } = options;
    const race = () => (0, environment_1.learningError)("failed-precondition", "generation");
    const assertFresh = () => {
        const age = clock() - authSeconds * 1000;
        if (!Number.isSafeInteger(authSeconds) || age < 0 || age >= publication_1.learningPolicy.recentAuthMs)
            throw (0, environment_1.learningError)("failed-precondition", "fresh_auth");
    };
    const state = await db.runTransaction(async (tx) => {
        const fence = await readAccess(tx);
        assertFresh();
        if (!fence || fence.state === "accountClosed")
            throw race();
        const prior = fence.lastErase;
        if (prior?.generation === generation &&
            prior.replayUntil instanceof firestore_1.Timestamp &&
            prior.replayUntil.toMillis() > clock())
            return { state: "complete", jobId: prior.jobId };
        if (fence.generation !== generation)
            throw race();
        if (fence.state === "erasing" && publication_1.opaquePattern.test(fence.jobId))
            return { state: "erasing", jobId: fence.jobId };
        if (fence.state !== "active")
            throw race();
        const now = firestore_1.Timestamp.fromMillis(clock());
        const jobId = newId();
        tx.update(refs.lifecycle, {
            state: "erasing",
            jobId,
            scope: "learning",
            startedAt: now,
            updatedAt: now,
        });
        return { state: "erasing", jobId };
    });
    if (state.state === "complete")
        return state;
    for (let batch = 0; batch < batchesPerCall; batch++) {
        options.beforeBatch?.();
        const complete = await db.runTransaction(async (tx) => {
            const fence = await readAccess(tx);
            if (fence?.lastErase?.jobId === state.jobId)
                return true;
            if (fence?.state !== "erasing" ||
                fence.generation !== generation ||
                fence.jobId !== state.jobId)
                throw race();
            const parents = await tx.get(refs.enrollments.limit(1));
            const parent = parents.docs[0];
            // Retained release IDs also cover a known results collection with a missing parent.
            const targets = new Map([...publication_1.registry.keys()].map((id) => [id, refs.enrollments.doc(id)]));
            if (parent)
                targets.set(parent.id, parent.ref);
            for (const target of targets.values()) {
                const results = await tx.get(target.collection("results").limit(batchSize));
                if (!results.empty) {
                    for (const doc of results.docs)
                        tx.delete(doc.ref);
                    return false;
                }
            }
            if (parent) {
                tx.delete(parent.ref);
                return false;
            }
            const xp = (0, xp_ledger_1.xpRefs)(refs);
            const v2 = (0, xp_v2_1.xpV2Refs)(refs);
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
                    for (const doc of page.docs)
                        tx.delete(doc.ref);
                    return false;
                }
            }
            const epoch = await (0, xp_v2_1.readRewardEpoch)(tx, refs);
            const now = clock();
            const nextGeneration = newId();
            if (epoch && !epoch.ready)
                tx.set(v2.epoch, { epoch: epoch.epoch, state: "ready", generation: nextGeneration });
            tx.set(refs.lifecycle, {
                schemaVersion: 1,
                state: "active",
                generation: nextGeneration,
                updatedAt: firestore_1.Timestamp.fromMillis(now),
                lastErase: {
                    generation,
                    jobId: state.jobId,
                    completedAt: firestore_1.Timestamp.fromMillis(now),
                    replayUntil: firestore_1.Timestamp.fromMillis(now + retryMs),
                },
            });
            return true;
        });
        if (complete)
            return { ...state, state: "complete" };
    }
    return state;
}
//# sourceMappingURL=erase.js.map