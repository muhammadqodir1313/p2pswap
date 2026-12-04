"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireFoundationEnvironment = requireFoundationEnvironment;
exports.prepareRateLimit = prepareRateLimit;
exports.prepareOpenSlots = prepareOpenSlots;
exports.runFoundationTransaction = runFoundationTransaction;
const firestore_1 = require("firebase-admin/firestore");
const chat_keys_1 = require("../chat-keys");
const access_1 = require("./access");
const contracts_1 = require("./contracts");
const validation_1 = require("./validation");
function requireFoundationEnvironment(db, env = process.env) {
    const expectedDatabase = env.FIRESTORE_DATABASE_ID ?? "(default)";
    if (env.CALENDAR_V2_FOUNDATION_EMULATOR_ENABLED !== "true" ||
        !/^demo-peerswap-calendar-v2-[a-z0-9-]+$/.test(env.GCLOUD_PROJECT ?? "") ||
        !/^(127\.0\.0\.1|localhost):\d+$/.test(env.FIRESTORE_EMULATOR_HOST ?? "") ||
        db.projectId !== env.GCLOUD_PROJECT ||
        !/^(\(default\)|[a-z][a-z0-9-]{3,62})$/.test(expectedDatabase) ||
        db.databaseId !== expectedDatabase)
        (0, validation_1.fail)("calendar-foundation-closed");
}
const limited = new Set(["book", "cancel", "propose", "accept", "reject"]);
async function prepareRateLimit(tx, db, ctx, operation) {
    if (!limited.has(operation))
        return () => { };
    const ref = db.collection(contracts_1.PATHS.limits(ctx.uid)).doc("mutations");
    const snap = await tx.get(ref);
    const times = snap.exists ? snap.get("times") : [];
    if (!Array.isArray(times) ||
        times.length > contracts_1.POLICY.mutationsPerMinute ||
        times.some((t) => !Number.isSafeInteger(t) || t < 0 || t > ctx.now) ||
        (snap.exists && (snap.get("schemaVersion") !== 2 || snap.get("uid") !== ctx.uid)))
        (0, validation_1.fail)("invalid-rate-state");
    const recent = times.filter((t) => t > ctx.now - 60_000);
    if (recent.length >= contracts_1.POLICY.mutationsPerMinute)
        (0, validation_1.fail)("mutation-rate-limit", "resource-exhausted");
    return () => tx.set(ref, { schemaVersion: 2, uid: ctx.uid, times: [...recent, ctx.now], updatedAt: ctx.at });
}
/** Authoritative index document, not a query/count vulnerable to competing creations. */
async function prepareOpenSlots(tx, db, ctx, remove, add) {
    const ref = db.collection(contracts_1.PATHS.limits(ctx.uid)).doc("open_slots");
    const snap = await tx.get(ref);
    const raw = snap.exists ? snap.get("entries") : [];
    if (!Array.isArray(raw) ||
        raw.length > contracts_1.POLICY.openSlots ||
        (snap.exists && (snap.get("uid") !== ctx.uid || snap.get("schemaVersion") !== 2)))
        (0, validation_1.fail)("invalid-slot-limit-state");
    const entries = raw;
    for (const e of entries) {
        (0, validation_1.identifier)(e.slotId);
        (0, validation_1.interval)(e);
    }
    if (new Set(entries.map((e) => e.slotId)).size !== entries.length ||
        new Set(remove).size !== remove.length ||
        new Set(add.map((e) => e.slotId)).size !== add.length)
        (0, validation_1.fail)("duplicate-slot-limit-state");
    remove.forEach(validation_1.identifier);
    for (const e of add) {
        (0, validation_1.identifier)(e.slotId);
        (0, validation_1.withinHorizon)(e, ctx.now);
    }
    const next = entries.filter((e) => (0, validation_1.milliseconds)(e.startsAt) > ctx.now && !remove.includes(e.slotId));
    if (add.some((e) => next.some((v) => v.slotId === e.slotId)))
        (0, validation_1.fail)("duplicate-slot");
    next.push(...add);
    if (next.length > contracts_1.POLICY.openSlots)
        (0, validation_1.fail)("open-slot-limit", "resource-exhausted");
    return () => tx.set(ref, { schemaVersion: 2, uid: ctx.uid, entries: next, updatedAt: ctx.at });
}
function jsonResult(value, depth = 0) {
    if (depth > 8)
        (0, validation_1.fail)("invalid-result");
    if (value === null || typeof value === "string" || typeof value === "boolean")
        return;
    if (typeof value === "number" && Number.isFinite(value))
        return;
    if (Array.isArray(value)) {
        value.forEach((v) => jsonResult(v, depth + 1));
        return;
    }
    if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
        Object.values(value).forEach((v) => jsonResult(v, depth + 1));
        return;
    }
    (0, validation_1.fail)("invalid-result");
}
/** Trusted, emulator-only transaction harness. NOT an onCall export or booking workflow.
 * Prepare must only read and return write plans. Effects occur after all reads.
 * request.auth must come from onCall verification in any future production wrapper.
 */
async function runFoundationTransaction(db, request, operation, prepare, options = {}) {
    requireFoundationEnvironment(db, options.env);
    const actor = (0, access_1.context)(request.auth, options.clock);
    const parsed = (0, validation_1.requestInput)(operation, request.data);
    const payloadHash = (0, chat_keys_1.hash)([operation, parsed.input]);
    const ref = db
        .collection(contracts_1.PATHS.receipts(actor.uid))
        .doc((0, chat_keys_1.hash)([operation, parsed.clientRequestId]));
    return db.runTransaction(async (tx) => {
        const ctx = (0, access_1.context)(request.auth, options.clock);
        const [receipt, profile] = await tx.getAll(ref, db.doc(`profiles/${ctx.uid}`));
        const actorProfile = (0, access_1.eligibleProfile)(profile.data(), ctx.uid, operation === "createSlot" || operation === "book");
        if (receipt.exists) {
            const stored = receipt.data();
            if (stored.schemaVersion !== 2 ||
                stored.uid !== ctx.uid ||
                stored.operation !== operation ||
                stored.payloadHash !== payloadHash)
                (0, validation_1.fail)("request-id-reused", "invalid-argument");
            (0, validation_1.milliseconds)(stored.createdAt);
            if (!stored.result || typeof stored.result !== "object" || Array.isArray(stored.result))
                (0, validation_1.fail)("invalid-receipt");
            return stored.result;
        }
        if (operation === "createSlot")
            (0, access_1.teachableSkill)(actorProfile, parsed.input.skill);
        if (operation === "createSlot" || operation === "propose")
            (0, validation_1.withinHorizon)({
                startsAt: firestore_1.Timestamp.fromDate(new Date(parsed.input.startsAt)),
                endsAt: firestore_1.Timestamp.fromDate(new Date(parsed.input.endsAt)),
            }, ctx.now);
        const rate = await prepareRateLimit(tx, db, ctx, operation);
        const prepared = await prepare(tx, ctx, parsed.input);
        // Limit receipt size and require a plain JSON result (no undefined/NaN/functions).
        const result = (0, validation_1.record)(prepared.result, Object.keys(prepared.result));
        jsonResult(result);
        const serialized = JSON.stringify(result);
        if (serialized.length > 8192 || JSON.stringify(JSON.parse(serialized)) !== serialized)
            (0, validation_1.fail)("invalid-result");
        rate();
        for (const write of prepared.writes)
            write();
        tx.create(ref, {
            schemaVersion: 2,
            uid: ctx.uid,
            operation,
            payloadHash,
            result,
            createdAt: ctx.at,
        });
        return result;
    });
}
//# sourceMappingURL=transactions.js.map