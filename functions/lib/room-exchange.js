"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assertRoomIdentity = assertRoomIdentity;
exports.roomExchange = roomExchange;
const node_crypto_1 = require("node:crypto");
const https_1 = require("firebase-functions/v2/https");
const chat_keys_1 = require("./chat-keys");
const validId = (v) => typeof v === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(v);
const denied = () => new https_1.HttpsError("permission-denied", "Xonaga kirish mumkin emas.");
const invalid = () => new https_1.HttpsError("invalid-argument", "Signal ma’lumotlari noto‘g‘ri.");
// onCall owns token verification. Verify the project and lifetime of its decoded
// identity before using the local pilot, including in permissive emulator mode.
function assertRoomIdentity(uid, claims, project, now = Date.now()) {
    if (!project ||
        !validId(uid) ||
        claims.sub !== uid ||
        claims.aud !== project ||
        claims.iss !== "https://securetoken.google.com/" + project ||
        !Number.isSafeInteger(claims.exp) ||
        claims.exp <= Math.floor(now / 1000)) {
        throw new https_1.HttpsError("unauthenticated", "Qayta tizimga kiring.");
    }
}
// One complete ICE-gathered offer and answer per generation. No trickle, arbitrary
// events, media bytes, or streaming listener. WebRTC still parses the full SDP.
function validateSdp(value) {
    if (typeof value !== "string" || Buffer.byteLength(value) > 32768)
        throw invalid();
    const lines = value.trimEnd().split(/\r?\n/);
    if (lines.length > 384 ||
        lines[0] !== "v=0" ||
        lines.some((l) => !/^[a-z]=[\x20-\x7e]{1,2048}$/.test(l)) ||
        !lines.some((l) => /^m=(audio|video) \d+ [^ ]+ .+/.test(l)) ||
        lines.some((l) => l.startsWith("m=") && !/^m=(audio|video) /.test(l)) ||
        !lines.some((l) => /^a=fingerprint:sha-256 ([0-9A-F]{2}:){31}[0-9A-F]{2}$/i.test(l)) ||
        !lines.some((l) => /^a=ice-ufrag:[A-Za-z0-9+/]{4,256}$/.test(l)) ||
        !lines.some((l) => /^a=ice-pwd:[A-Za-z0-9+/]{22,256}$/.test(l)))
        throw invalid();
    const candidates = lines.filter((l) => l.startsWith("a=candidate:"));
    if (candidates.length > 32 ||
        candidates.some((l) => !/^a=candidate:[\w+/.-]+ [12] (udp|tcp) \d{1,10} [\w:.-]+ \d{1,5} typ (host|srflx|prflx|relay)( .+)?$/i.test(l)))
        throw invalid();
    return value;
}
async function roomExchange(db, actor, input, clock = Date.now, tokenExpiresAt = Infinity) {
    if (!input || typeof input !== "object" || Array.isArray(input))
        throw invalid();
    const data = input;
    const { group, sessionId, operation } = data;
    // Existing Phase 3E clients speak v1 implicitly. Version is never an access grant.
    const versioned = Object.prototype.hasOwnProperty.call(data, "protocolVersion");
    if (versioned && data.protocolVersion !== 1)
        throw new https_1.HttpsError("failed-precondition", "Xona uchun sahifani yangilang.");
    if ((group !== "calendar_slots" && group !== "swap_sessions") ||
        !validId(sessionId) ||
        typeof operation !== "string" ||
        !["join", "read", "publish"].includes(operation))
        throw invalid();
    const fields = [
        "group",
        "sessionId",
        "operation",
        ...(versioned ? ["protocolVersion"] : []),
        ...(operation === "join" ? [] : ["generation"]),
        ...(operation === "publish" ? ["sdp"] : []),
    ];
    if (Object.keys(data).length !== fields.length ||
        !fields.every((k) => Object.prototype.hasOwnProperty.call(data, k)) ||
        (operation !== "join" && !validId(data.generation)))
        throw invalid();
    const sdp = operation === "publish" ? validateSdp(data.sdp) : undefined;
    const parent = db.collection(group).doc(sessionId);
    const room = db.collection("room_exchanges").doc((0, chat_keys_1.hash)([group, sessionId]));
    return db.runTransaction(async (tx) => {
        const session = await tx.get(parent);
        const swap = group === "swap_sessions";
        const owner = session.get(swap ? "requester_id" : "owner_id"), partner = session.get("partner_id");
        if (!validId(owner) ||
            !validId(partner) ||
            owner === partner ||
            ![owner, partner].includes(actor) ||
            !(swap ? ["accepted"] : ["confirmed", "in_progress"]).includes(session.get("status")))
            throw denied();
        const members = [owner, partner].sort();
        const [first, second, pair, left, right, current] = await tx.getAll(db.doc("profiles/" + owner), db.doc("profiles/" + partner), db.doc("chat_pairs/" + (0, chat_keys_1.chatPairKey)(owner, partner)), db.doc(`profiles/${owner}/chat_blocks/${partner}`), db.doc(`profiles/${partner}/chat_blocks/${owner}`), room);
        if ((!pair.exists && (left.exists || right.exists)) ||
            [first, second].some((p) => p.get("id") !== p.id || p.get("is_active") !== true || p.get("is_demo") === true) ||
            (pair.exists &&
                (JSON.stringify(pair.get("participantIds")) !== JSON.stringify(members) ||
                    JSON.stringify(pair.get("blockedBy")) !== "[]")) ||
            (left.exists && (left.get("blocked") !== false || left.get("peerUid") !== partner)) ||
            (right.exists && (right.get("blocked") !== false || right.get("peerUid") !== owner)))
            throw denied();
        // Include nanoseconds so adjacent commits cannot share an authorization version.
        const epoch = (0, chat_keys_1.hash)([session, first, second, pair, left, right].map((p) => p.updateTime ? [p.updateTime.seconds, p.updateTime.nanoseconds] : null));
        const now = clock();
        // The callable entry check may precede a contended transaction retry.
        if (now >= tokenExpiresAt)
            throw new https_1.HttpsError("unauthenticated", "Qayta tizimga kiring.");
        let expires = now + 60000;
        if (session.get("no_show") === true || session.get("flagged_for_admin") === true)
            throw denied();
        if (!swap) {
            const start = Date.parse(session.get("starts_at")), end = Date.parse(session.get("ends_at"));
            if (!Number.isFinite(start) || !Number.isFinite(end) || now < start || now >= end)
                throw denied();
            expires = Math.min(expires, end);
        }
        const state = current.data();
        if (operation === "join") {
            if (state && state.epoch === epoch && state.expires > now)
                return { generation: state.generation, expires: state.expires };
            const generation = (0, node_crypto_1.randomUUID)();
            tx.set(room, { epoch, generation, expires });
            return { generation, expires };
        }
        if (!state ||
            state.epoch !== epoch ||
            state.generation !== data.generation ||
            state.expires <= now)
            throw denied();
        const own = actor === owner ? "offer" : "answer", other = actor === owner ? "answer" : "offer";
        if (operation === "read")
            return { type: other, sdp: state[other] ?? null };
        if ((own === "answer" && !state.offer) || (state[own] !== undefined && state[own] !== sdp))
            throw denied();
        if (!state[own])
            tx.update(room, { [own]: sdp });
        return { accepted: true };
    });
}
//# sourceMappingURL=room-exchange.js.map