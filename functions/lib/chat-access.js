"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eligibleChatProfile = exports.isChatUid = exports.unavailable = void 0;
exports.assertClassOnlyContact = assertClassOnlyContact;
exports.conversationRefs = conversationRefs;
exports.prefetchedReader = prefetchedReader;
exports.assertClassOnlyPeer = assertClassOnlyPeer;
exports.authorizeConversation = authorizeConversation;
const https_1 = require("firebase-functions/v2/https");
const chat_keys_1 = require("./chat-keys");
const unavailable = () => new https_1.HttpsError("failed-precondition", "Bu amal hozir mumkin emas.");
exports.unavailable = unavailable;
const isChatUid = (value) => typeof value === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(value);
exports.isChatUid = isChatUid;
const eligibleChatProfile = (profile, uid) => profile?.id === uid && profile.is_active === true && profile.is_demo !== true;
exports.eligibleChatProfile = eligibleChatProfile;
/**
 * Classroom class-only mode: a protected student may only be in contact with the teachers
 * listed in their backend-only `classroom_guard/{uid}`. Both directions are checked.
 */
async function assertClassOnlyContact(db, tx, people) {
    for (const [uid, profile] of people) {
        if (profile?.class_only !== true)
            continue;
        const other = people.find(([peer]) => peer !== uid)?.[0];
        const guard = (await tx.get(db.doc(`classroom_guard/${uid}`))).data();
        const allowed = guard?.allowed;
        if (!other || !Array.isArray(allowed) || !allowed.includes(other))
            throw (0, exports.unavailable)();
    }
}
/**
 * The documents authorizeConversation will read, best effort, so a caller can fetch them in one
 * round trip with its own. Malformed conversations get none and fail in the real check.
 */
function conversationRefs(db, conversation, c, actor) {
    const members = c?.participantIds;
    if (!Array.isArray(members) ||
        members.length !== 2 ||
        !members.every(exports.isChatUid) ||
        !members.includes(actor) ||
        typeof c?.originRequestId !== "string" ||
        !/^req_[a-f0-9]{64}$/.test(c.originRequestId))
        return [];
    const peer = members.find((uid) => uid !== actor) ?? actor;
    return [
        db.doc(`chat_pairs/${(0, chat_keys_1.chatPairKey)(actor, peer)}`),
        db.doc(`chat_requests/${c.originRequestId}`),
        ...members.map((uid) => db.doc(`profiles/${uid}`)),
        conversation.collection("messages").doc(`intro_${c.originRequestId}`),
    ];
}
/** Serves documents this transaction already read; anything else is read through. */
function prefetchedReader(tx, refs, snapshots) {
    const cache = new Map(refs.map((ref, i) => [ref.path, snapshots[i]]));
    const getAll = async (...wanted) => {
        const missing = [
            ...new Map(wanted.filter((r) => !cache.has(r.path)).map((r) => [r.path, r])).values(),
        ];
        if (missing.length)
            (await tx.getAll(...missing)).forEach((snap, i) => cache.set(missing[i].path, snap));
        return wanted.map((ref) => cache.get(ref.path));
    };
    return { get: async (ref) => (await getAll(ref))[0], getAll };
}
/** The same check for an existing conversation (send and read), from the two profiles. */
async function assertClassOnlyPeer(db, tx, actor, peer) {
    const [self, other] = await tx.getAll(db.doc(`profiles/${actor}`), db.doc(`profiles/${peer}`));
    await assertClassOnlyContact(db, tx, [
        [actor, self.data()],
        [peer, other.data()],
    ]);
}
async function authorizeConversation(db, tx, conversation, actor) {
    const conversationId = conversation.id;
    const messages = conversation.collection("messages");
    const owner = db.doc(`profiles/${actor}`);
    const c = (await tx.get(conversation)).data();
    const members = c?.participantIds;
    if (!c ||
        c.consent !== "accepted" ||
        !Array.isArray(members) ||
        members.length !== 2 ||
        !members.includes(actor) ||
        members[0] === members[1] ||
        !members.every(exports.isChatUid) ||
        !Number.isSafeInteger(c.lastSequence) ||
        c.lastSequence < 1 ||
        typeof c.originRequestId !== "string" ||
        !/^req_[a-f0-9]{64}$/.test(c.originRequestId))
        throw (0, exports.unavailable)();
    const peer = members.find((uid) => uid !== actor);
    const key = (0, chat_keys_1.chatPairKey)(actor, peer);
    if (conversationId !== `dm_${key}` || c.pairKey !== key)
        throw (0, exports.unavailable)();
    const [pairDoc, grantDoc, self, other, introDoc] = await tx.getAll(db.doc(`chat_pairs/${key}`), db.doc(`chat_requests/${c.originRequestId}`), owner, db.doc(`profiles/${peer}`), messages.doc(`intro_${c.originRequestId}`));
    const pair = pairDoc.data(), grant = grantDoc.data(), intro = introDoc.data();
    if (!pair ||
        !grant ||
        pair.conversationId !== conversationId ||
        pair.pendingRequestId !== null ||
        JSON.stringify(pair.participantIds) !== JSON.stringify([actor, peer].sort()) ||
        JSON.stringify(members) !== JSON.stringify(pair.participantIds) ||
        !Array.isArray(pair.blockedBy) ||
        pair.blockedBy.length !== 0 ||
        grant.status !== "accepted" ||
        grant.pairKey !== key ||
        grant.conversationId !== conversationId ||
        grant.generation !== pair.generation ||
        grant.senderId === grant.recipientId ||
        !members.includes(grant.senderId) ||
        !members.includes(grant.recipientId) ||
        intro?.sequence !== 1 ||
        intro.originRequestId !== c.originRequestId ||
        intro.senderId !== grant.senderId ||
        intro.text !== grant.introduction ||
        [self, other].some((p) => !(0, exports.eligibleChatProfile)(p.data(), p.id)))
        throw (0, exports.unavailable)();
    return { c, members: members, peer };
}
//# sourceMappingURL=chat-access.js.map