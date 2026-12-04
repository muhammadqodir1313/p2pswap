"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activityLimits = exports.activityRegion = exports.activityProject = void 0;
exports.activityEnvironment = activityEnvironment;
exports.validateActivityInput = validateActivityInput;
exports.isUnreadChatNotice = isUnreadChatNotice;
exports.readActivityCounts = readActivityCounts;
exports.admitActivityRead = admitActivityRead;
const firestore_1 = require("firebase-admin/firestore");
const https_1 = require("firebase-functions/v2/https");
const chat_access_1 = require("./chat-access");
const chat_keys_1 = require("./chat-keys");
const chat_read_1 = require("./chat-read");
const chat_text_1 = require("./chat-text");
exports.activityProject = "demo-peerswap-chat-activity";
exports.activityRegion = "us-central1";
const PAGE_SIZE = 32;
const LOOKUP_BATCH = 96;
exports.activityLimits = { requests: 512, conversations: 900, notifications: 384 };
function activityEnvironment(env, configuredProject, requestHost) {
    return (env.ACTIVITY_COUNTERS_EMULATOR_ENABLED === "true" &&
        env.FUNCTIONS_EMULATOR === "true" &&
        env.FIREBASE_EMULATOR_HUB === "127.0.0.1:4400" &&
        env.GCLOUD_PROJECT === exports.activityProject &&
        (!env.GOOGLE_CLOUD_PROJECT || env.GOOGLE_CLOUD_PROJECT === exports.activityProject) &&
        !env.GOOGLE_APPLICATION_CREDENTIALS &&
        configuredProject === exports.activityProject &&
        env.FIRESTORE_DATABASE_ID === "(default)" &&
        env.FIRESTORE_EMULATOR_HOST === "127.0.0.1:8187" &&
        env.FIREBASE_AUTH_EMULATOR_HOST === "127.0.0.1:9197" &&
        (!env.FUNCTION_REGION || env.FUNCTION_REGION === exports.activityRegion) &&
        requestHost === "127.0.0.1:5187");
}
function validateActivityInput(input) {
    if (!input || Object.getPrototypeOf(input) !== Object.prototype || Object.keys(input).length) {
        throw new https_1.HttpsError("invalid-argument", "Expected an empty activity request.");
    }
}
class MetricUnavailable extends Error {
}
const inconsistent = () => {
    throw new MetricUnavailable("inconsistent-data");
};
/** One tracker shared across the transaction, with an independent budget per metric. */
class SnapshotReader {
    constructor(tx, deadline, now) {
        this.tx = tx;
        this.deadline = deadline;
        this.now = now;
        this.cache = new Map();
        this.remaining = 1;
        this.spent = 0;
    }
    get readTime() {
        if (!this.timestamp)
            throw new Error("Missing Firestore snapshot read time.");
        return this.timestamp;
    }
    startMetric(budget) {
        this.remaining = budget;
        this.spent = 0;
    }
    check(count) {
        if (this.now() >= this.deadline)
            throw new MetricUnavailable("deadline");
        if (count > this.remaining)
            throw new MetricUnavailable("read-budget");
    }
    observe(readTime, reads) {
        this.remaining -= reads;
        this.spent += reads;
        if (this.timestamp && !this.timestamp.isEqual(readTime)) {
            throw new Error("Firestore returned different read times in one activity snapshot.");
        }
        this.timestamp = readTime;
        this.check(0);
    }
    async get(ref) {
        const [result] = await this.getAll(ref);
        return result;
    }
    async getAll(...refs) {
        this.check(0);
        const missing = new Map(refs.filter((ref) => !this.cache.has(ref.path)).map((ref) => [ref.path, ref]));
        const reads = [...missing.values()];
        this.check(reads.length);
        for (let i = 0; i < reads.length; i += LOOKUP_BATCH) {
            const rows = await this.tx.getAll(...reads.slice(i, i + LOOKUP_BATCH));
            for (const row of rows) {
                this.observe(row.readTime, 1);
                this.cache.set(row.ref.path, row);
            }
        }
        return refs.map((ref) => this.cache.get(ref.path));
    }
    async scan(source, countPage) {
        const ordered = source.orderBy(firestore_1.FieldPath.documentId());
        let cursor;
        let count = 0;
        for (;;) {
            this.check(1);
            const limit = Math.min(PAGE_SIZE, this.remaining);
            const page = await this.tx.get((cursor ? ordered.startAfter(cursor) : ordered).limit(limit));
            this.observe(page.readTime, Math.max(1, page.size));
            for (const row of page.docs)
                this.cache.set(row.ref.path, row);
            count += await countPage(page.docs);
            if (page.size < limit)
                return count;
            cursor = page.docs[page.size - 1];
        }
    }
}
function relationships(db, uid, peer) {
    const key = (0, chat_keys_1.chatPairKey)(uid, peer);
    return {
        key,
        participants: [uid, peer].sort(),
        refs: [
            db.doc(`profiles/${peer}`),
            db.doc(`chat_pairs/${key}`),
            db.doc(`profiles/${uid}/chat_blocks/${peer}`),
            db.doc(`profiles/${peer}/chat_blocks/${uid}`),
        ],
    };
}
function usablePair(data, participants) {
    if (!data ||
        JSON.stringify(data.participantIds) !== JSON.stringify(participants) ||
        !Array.isArray(data.blockedBy) ||
        new Set(data.blockedBy).size !== data.blockedBy.length ||
        !data.blockedBy.every((uid) => participants.includes(uid)) ||
        !Number.isSafeInteger(data.generation) ||
        data.generation < 1)
        inconsistent();
}
function blocked(pair, ownerBlock, peerBlock, uid, peer) {
    for (const [actor, target, row] of [
        [uid, peer, ownerBlock],
        [peer, uid, peerBlock],
    ]) {
        const projectedPeer = row.get("peerUid");
        if (row.exists &&
            ((projectedPeer !== undefined && projectedPeer !== target) ||
                row.get("blocked") !== pair.blockedBy.includes(actor)))
            inconsistent();
    }
    return pair.blockedBy.length > 0;
}
async function countRequests(db, reader, uid) {
    const requests = db
        .collection("chat_requests")
        .where("recipientId", "==", uid)
        .where("status", "==", "pending");
    return reader.scan(requests, async (rows) => {
        const entries = rows
            .map((row) => {
            const peer = row.get("senderId");
            if (peer === uid)
                return null;
            if (!(0, chat_access_1.isChatUid)(peer) || !/^req_[a-f0-9]{64}$/.test(row.id))
                return inconsistent();
            const relation = relationships(db, uid, peer);
            return { row, peer, ...relation };
        })
            .filter((entry) => entry !== null);
        await reader.getAll(...entries.flatMap((entry) => entry.refs));
        const ready = [];
        for (const { row, peer, key, participants, refs } of entries) {
            const [profile, pairDoc, ownerBlock, peerBlock] = await reader.getAll(...refs);
            if (!(0, chat_access_1.eligibleChatProfile)(profile.data(), peer))
                continue;
            const pair = pairDoc.data();
            usablePair(pair, participants);
            if (blocked(pair, ownerBlock, peerBlock, uid, peer))
                continue;
            if (pair.pendingRequestId !== row.id || pair.generation !== row.get("generation"))
                continue;
            if (row.get("pairKey") !== key)
                inconsistent();
            if (row.get("conversationId") || pair.conversationId)
                continue;
            try {
                (0, chat_text_1.normalizeChatIntroduction)(row.get("introduction"));
            }
            catch {
                inconsistent();
            }
            const conversation = db.doc(`private_conversations/dm_${key}`);
            ready.push([
                db.doc(`profiles/${uid}/notifications/incoming_${row.id}`),
                conversation,
                conversation.collection("messages").doc(`intro_${row.id}`),
            ]);
        }
        await reader.getAll(...ready.flat());
        let count = 0;
        for (const refs of ready) {
            const [notice, conversation, introduction] = await reader.getAll(...refs);
            if (conversation.exists || introduction.exists)
                continue;
            if (!notice.exists ||
                notice.get("kind") !== "chat_request" ||
                notice.get("requestId") !== notice.id.slice("incoming_".length))
                inconsistent();
            count++;
        }
        return count;
    });
}
async function countConversations(db, reader, uid) {
    const parents = db
        .collection("private_conversations")
        .where("participantIds", "array-contains", uid)
        .where("consent", "==", "accepted");
    return reader.scan(parents, async (rows) => {
        const entries = rows.map((row) => {
            const members = row.get("participantIds");
            if (!Array.isArray(members) || members.length !== 2 || !members.every(chat_access_1.isChatUid)) {
                return inconsistent();
            }
            const peer = members.find((member) => member !== uid);
            if (!(0, chat_access_1.isChatUid)(peer))
                return inconsistent();
            return { row, peer, members, ...relationships(db, uid, peer) };
        });
        await reader.getAll(...entries.flatMap((entry) => entry.refs));
        const eligible = [];
        const candidates = [];
        for (const { row, peer, members, participants, key, refs } of entries) {
            const [profile, pairDoc, ownerBlock, peerBlock] = await reader.getAll(...refs);
            if (!(0, chat_access_1.eligibleChatProfile)(profile.data(), peer))
                continue;
            const pair = pairDoc.data();
            usablePair(pair, participants);
            if (blocked(pair, ownerBlock, peerBlock, uid, peer))
                continue;
            const requestId = row.get("originRequestId");
            if (row.id !== `dm_${key}` ||
                typeof requestId !== "string" ||
                !/^req_[a-f0-9]{64}$/.test(requestId))
                inconsistent();
            candidates.push(db.doc(`chat_requests/${requestId}`), row.ref.collection("messages").doc(`intro_${requestId}`), ...members.map((member) => db.doc(`profiles/${member}/chat_inbox/${row.id}`)));
            const state = row.get("readState");
            if (Array.isArray(state?.readSequence) && state.readSequence.length === 2) {
                const positions = new Set([state.through, ...state.readSequence]);
                for (const sequence of positions) {
                    if (Number.isSafeInteger(sequence) && sequence > 0) {
                        candidates.push(row.ref.collection("read_positions").doc(String(sequence)));
                    }
                }
            }
            eligible.push(row);
        }
        await reader.getAll(...candidates);
        let count = 0;
        for (const row of eligible) {
            try {
                const { c, members } = await (0, chat_access_1.authorizeConversation)(db, reader, row.ref, uid);
                const state = await (0, chat_read_1.requireReadyState)(db, reader, row.ref, c, members);
                const i = members.indexOf(uid);
                if (state.incoming[i] > state.read[i])
                    count++;
            }
            catch (error) {
                if (error instanceof https_1.HttpsError && error.code === "failed-precondition")
                    inconsistent();
                throw error;
            }
        }
        return count;
    });
}
function isUnreadChatNotice(id, data) {
    if (["calendar-v2", "calendar-preview", "learning"].includes(data.source))
        return false;
    if (!(0, chat_access_1.isChatUid)(id) ||
        typeof data.kind !== "string" ||
        !data.kind.trim() ||
        !(data.createdAt instanceof firestore_1.Timestamp) ||
        (data.readAt !== undefined && data.readAt !== null && !(data.readAt instanceof firestore_1.Timestamp)))
        return inconsistent();
    return data.readAt == null;
}
async function readActivityCounts(db, uid, options = {}) {
    if (!(0, chat_access_1.isChatUid)(uid))
        throw new https_1.HttpsError("unauthenticated", "Invalid activity subject.");
    const now = options.now ?? (() => performance.now());
    const deadline = now() + (options.deadlineMs ?? 3_500);
    const measurements = {};
    const result = await db.runTransaction(async (tx) => {
        const reader = new SnapshotReader(tx, deadline, now);
        const actor = await reader.get(db.doc(`profiles/${uid}`));
        if (!(0, chat_access_1.eligibleChatProfile)(actor.data(), uid)) {
            throw new https_1.HttpsError("permission-denied", "Activity is unavailable for this account.");
        }
        const asOfMs = Math.floor(reader.readTime.toMillis());
        await options.afterSubjectRead?.();
        async function measure(key, count) {
            reader.startMetric(exports.activityLimits[key]);
            try {
                const total = await count();
                measurements[key] = { reads: reader.spent };
                return { state: "ready", count: total };
            }
            catch (error) {
                if (!(error instanceof MetricUnavailable))
                    throw error;
                measurements[key] = { reads: reader.spent, reason: error.message };
                return { state: "unavailable" };
            }
        }
        return {
            schemaVersion: 1,
            subjectUid: uid,
            asOfMs,
            actionableIncomingRequests: await measure("requests", () => countRequests(db, reader, uid)),
            unreadConversations: await measure("conversations", () => countConversations(db, reader, uid)),
            unreadNotifications: await measure("notifications", () => reader.scan(db.collection(`profiles/${uid}/notifications`), async (rows) => rows.filter((row) => isUnreadChatNotice(row.id, row.data())).length)),
        };
    }, { readOnly: true });
    options.onMeasure?.(measurements);
    return result;
}
const admissions = new Map();
let active = 0;
/** Instance-local limits complement the per-call Firestore budget. No persistent writes. */
async function admitActivityRead(uid, work) {
    const now = Date.now();
    for (const [key, entry] of admissions)
        if (entry.until <= now)
            admissions.delete(key);
    const entry = admissions.get(uid) ?? { until: now + 10_000, calls: 0 };
    if (active >= 4 || entry.calls >= 6 || (!admissions.has(uid) && admissions.size >= 512)) {
        throw new https_1.HttpsError("resource-exhausted", "Activity refresh limit reached.");
    }
    entry.calls++;
    admissions.set(uid, entry);
    active++;
    try {
        return await work();
    }
    finally {
        active--;
    }
}
//# sourceMappingURL=activity-counts.js.map