"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.proposalExpiry = void 0;
exports.fail = fail;
exports.identifier = identifier;
exports.positive = positive;
exports.record = record;
exports.instant = instant;
exports.milliseconds = milliseconds;
exports.interval = interval;
exports.withinHorizon = withinHorizon;
exports.beforeCutoff = beforeCutoff;
exports.requestInput = requestInput;
const firestore_1 = require("firebase-admin/firestore");
const https_1 = require("firebase-functions/v2/https");
const contracts_1 = require("./contracts");
function fail(reason, code = "failed-precondition") {
    throw new https_1.HttpsError(code, "Kalendar amali hozir bajarilmadi.", { reason });
}
function identifier(value) {
    if (typeof value !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(value))
        return fail("invalid-id", "invalid-argument");
    return value;
}
function positive(value) {
    if (!Number.isSafeInteger(value) || value < 1)
        return fail("invalid-revision", "invalid-argument");
    return value;
}
function record(raw, required, optional = []) {
    if (!raw ||
        typeof raw !== "object" ||
        Array.isArray(raw) ||
        Object.getPrototypeOf(raw) !== Object.prototype)
        return fail("invalid-input", "invalid-argument");
    const v = raw;
    if (required.some((k) => !(k in v)) ||
        Object.keys(v).some((k) => ![...required, ...optional].includes(k)))
        return fail("invalid-fields", "invalid-argument");
    return v;
}
function instant(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value))
        return fail("invalid-time", "invalid-argument");
    const ms = Date.parse(value);
    if (!Number.isSafeInteger(ms) || new Date(ms).toISOString() !== value)
        return fail("invalid-time", "invalid-argument");
    try {
        return firestore_1.Timestamp.fromMillis(ms);
    }
    catch {
        return fail("invalid-time", "invalid-argument");
    }
}
function milliseconds(value) {
    if (!(value instanceof firestore_1.Timestamp))
        return fail("invalid-stored-time");
    const ms = value.toMillis();
    // Minute-aligned input and millisecond server clocks never require sub-ms precision.
    if (!Number.isSafeInteger(ms))
        return fail("invalid-stored-time");
    return ms;
}
function interval(value) {
    const start = milliseconds(value.startsAt), end = milliseconds(value.endsAt);
    if ((end - start) % 60_000 !== 0 || end - start < 900_000 || end - start > 7_200_000)
        fail("invalid-duration", "invalid-argument");
}
function withinHorizon(value, now) {
    interval(value);
    if (milliseconds(value.startsAt) <= now || milliseconds(value.endsAt) > now + contracts_1.POLICY.horizonMs)
        fail("outside-horizon");
}
function beforeCutoff(start, now) {
    if (milliseconds(start) - now < contracts_1.POLICY.cutoffMs)
        fail("cutoff");
}
const proposalExpiry = (now, originalStart) => firestore_1.Timestamp.fromMillis(Math.min(now + contracts_1.POLICY.proposalMs, milliseconds(originalStart)));
exports.proposalExpiry = proposalExpiry;
function requestInput(operation, raw) {
    const envelope = record(raw, ["clientRequestId", "input"]);
    if (typeof envelope.clientRequestId !== "string" ||
        !/^[A-Za-z0-9_-]{16,80}$/.test(envelope.clientRequestId))
        fail("invalid-request-id", "invalid-argument");
    const shapes = {
        createSlot: ["skill", "startsAt", "endsAt", "description"],
        book: ["slotId", "generation", "revision"],
        cancel: ["bookingId", "generation"],
        propose: ["bookingId", "generation", "scheduleRevision", "startsAt", "endsAt"],
        accept: ["bookingId", "generation", "scheduleRevision", "proposalId"],
        reject: ["bookingId", "generation", "scheduleRevision", "proposalId"],
        confirm: ["bookingId", "generation", "scheduleRevision"],
        noShow: ["bookingId", "generation", "scheduleRevision"],
        markRead: ["notificationId"],
    };
    if (!Object.prototype.hasOwnProperty.call(shapes, operation))
        return fail("invalid-operation", "invalid-argument");
    const data = record(envelope.input, shapes[operation]);
    const input = {};
    for (const key of shapes[operation]) {
        const value = data[key];
        if (key.endsWith("Id"))
            input[key] = identifier(value);
        else if (["generation", "revision", "scheduleRevision"].includes(key))
            input[key] = positive(value);
        else if (key === "startsAt" || key === "endsAt") {
            instant(value);
            input[key] = value;
        }
        else {
            if (typeof value !== "string" ||
                value.length > (key === "skill" ? 80 : 280) ||
                (key === "skill" && !value.trim()))
                fail("invalid-text", "invalid-argument");
            input[key] = value;
        }
    }
    return { clientRequestId: envelope.clientRequestId, input };
}
//# sourceMappingURL=validation.js.map