"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.answerMac = exports.receiptId = void 0;
exports.learningKeys = learningKeys;
exports.safeMacEqual = safeMacEqual;
exports.signAttempt = signAttempt;
exports.readAttempt = readAttempt;
exports.requireLiveAttempt = requireLiveAttempt;
const node_crypto_1 = require("node:crypto");
const environment_1 = require("./environment");
const publication_1 = require("./publication");
function learningKeys(active, entries) {
    const unavailable = () => (0, environment_1.learningError)("failed-precondition", "keys");
    if (!active || !entries || entries.length > 512)
        throw unavailable();
    const keys = new Map();
    for (const entry of entries.split(",")) {
        const parts = entry.split(":");
        const [kid, key] = parts;
        if (parts.length !== 2 ||
            !/^[a-zA-Z0-9_-]{1,24}$/.test(kid) ||
            !/^[a-f0-9]{64}$/.test(key) ||
            keys.has(kid))
            throw unavailable();
        keys.set(kid, Buffer.from(key, "hex"));
    }
    if (!keys.has(active))
        throw unavailable();
    return { active, keys };
}
const mac = (key, domain, value) => (0, node_crypto_1.createHmac)("sha256", key).update(domain).update("\0").update(value).digest("hex");
function safeMacEqual(left, right) {
    return (typeof left === "string" &&
        /^[a-f0-9]{64}$/.test(left) &&
        (0, node_crypto_1.timingSafeEqual)(Buffer.from(left, "hex"), Buffer.from(right, "hex")));
}
function signAttempt(issued, ring) {
    const ticket = { ...issued, binding: environment_1.learningBinding, policy: publication_1.learningPolicy.version };
    const body = Buffer.from(JSON.stringify(ticket)).toString("base64url");
    const signed = `${ring.active}.${body}`;
    return `${signed}.${mac(ring.keys.get(ring.active), "attempt-v1", signed)}`;
}
function readAttempt(token, uid, now, ring) {
    const invalid = () => (0, environment_1.learningError)("invalid-argument", "attempt");
    if (typeof token !== "string" || token.length > 2_048)
        throw invalid();
    const match = /^([\w-]{1,24})\.([\w-]+)\.([a-f0-9]{64})$/.exec(token);
    if (!match)
        throw invalid();
    const [, kid, body, signature] = match;
    const key = ring.keys.get(kid);
    if (!key || !safeMacEqual(signature, mac(key, "attempt-v1", `${kid}.${body}`)))
        throw invalid();
    const ticket = JSON.parse(Buffer.from(body, "base64url").toString());
    if (ticket.binding !== environment_1.learningBinding || ticket.policy !== publication_1.learningPolicy.version)
        throw invalid();
    if (ticket.uid !== uid)
        throw (0, environment_1.learningError)("permission-denied", "identity");
    requireLiveAttempt(ticket.until, now);
    return { ticket, kid, key };
}
function requireLiveAttempt(until, now) {
    if (!Number.isSafeInteger(until) || until <= now)
        throw (0, environment_1.learningError)("failed-precondition", "attempt_expired");
}
const receiptId = (ticket) => (0, node_crypto_1.createHash)("sha256")
    .update(JSON.stringify([ticket.generation, ticket.nonce]))
    .digest("hex");
exports.receiptId = receiptId;
const answerMac = (token, answer, key) => mac(key, "answer-v1", JSON.stringify([token, answer]));
exports.answerMac = answerMac;
//# sourceMappingURL=attempt-token.js.map