"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ageInYear = exports.tashkentYear = exports.classIdPattern = exports.uidPattern = exports.requestIdPattern = exports.planOf = exports.invalid = exports.memberActions = exports.joinPolicies = exports.levels = exports.classroomPolicy = void 0;
exports.classroomError = classroomError;
exports.limitsFor = limitsFor;
exports.generateCode = generateCode;
exports.normalizeCode = normalizeCode;
exports.hasControl = hasControl;
exports.text = text;
exports.optionalText = optionalText;
exports.oneOf = oneOf;
exports.requestId = requestId;
exports.classId = classId;
exports.uid = uid;
exports.birthYear = birthYear;
exports.memberTransition = memberTransition;
exports.countDelta = countDelta;
exports.joinState = joinState;
exports.consumeWindow = consumeWindow;
const node_crypto_1 = require("node:crypto");
const https_1 = require("firebase-functions/v2/https");
// Classroom ("Guruh") policy: pure rules shared by the service and tests.
// Spec: docs/classroom/SPEC.md, decisions D1–D5 in docs/classroom/DECISIONS.md.
exports.classroomPolicy = {
    limits: {
        free: { groups: 2, students: 40 },
        pro: { groups: 20, students: 150 },
    },
    hardStudentCeiling: 250,
    minStudentAge: 16,
    minTeacherAge: 18,
    codeLength: 8,
    codeAlphabet: "ABCDEFGHJKMNPQRSTUVWXYZ23456789",
    previewFailuresPerHour: 10,
    createsPerDay: 5,
    listPage: 50,
};
exports.levels = ["beginner", "intermediate", "advanced", "university"];
exports.joinPolicies = ["open", "approval", "closed"];
exports.memberActions = [
    "approve",
    "reject",
    "remove",
    "restore",
    "rename",
];
function classroomError(code, reason) {
    return new https_1.HttpsError(code, "Guruh so‘rovini bajarib bo‘lmadi.", { reason });
}
const invalid = (reason = "input") => classroomError("invalid-argument", reason);
exports.invalid = invalid;
const planOf = (value) => (value === "pro" ? "pro" : "free");
exports.planOf = planOf;
function limitsFor(plan) {
    const limits = exports.classroomPolicy.limits[(0, exports.planOf)(plan)];
    return {
        maxGroups: limits.groups,
        maxStudents: Math.min(limits.students, exports.classroomPolicy.hardStudentCeiling),
    };
}
/** Uniform 8-character code from an alphabet without 0/O, 1/I/L. */
function generateCode(pick = node_crypto_1.randomInt) {
    const { codeAlphabet, codeLength } = exports.classroomPolicy;
    let code = "";
    for (let i = 0; i < codeLength; i++)
        code += codeAlphabet[pick(codeAlphabet.length)];
    return code;
}
/** Accepts what a student types: lower case, spaces and dashes are tolerated. */
function normalizeCode(raw) {
    if (typeof raw !== "string" || raw.length > 32)
        return null;
    const code = raw.replace(/[\s-]/g, "").toUpperCase();
    const { codeAlphabet, codeLength } = exports.classroomPolicy;
    if (code.length !== codeLength)
        return null;
    for (const char of code)
        if (!codeAlphabet.includes(char))
            return null;
    return code;
}
/** True when the text holds a control character (tab, CR and LF are allowed when multiline). */
function hasControl(value, multiline = false) {
    for (const char of value) {
        const code = char.charCodeAt(0);
        if (multiline && (code === 9 || code === 10 || code === 13))
            continue;
        if (code < 32 || code === 127)
            return true;
    }
    return false;
}
/** Trimmed single-line text within bounds, or throws invalid(field). */
function text(raw, field, min, max) {
    if (typeof raw !== "string")
        throw (0, exports.invalid)(field);
    const value = raw.trim().replace(/\s+/g, " ");
    if (value.length < min || value.length > max || hasControl(value))
        throw (0, exports.invalid)(field);
    return value;
}
function optionalText(raw, field, max) {
    if (raw === undefined || raw === null || raw === "")
        return "";
    if (typeof raw !== "string" || raw.length > max * 2)
        throw (0, exports.invalid)(field);
    const value = raw.trim();
    if (value.length > max || hasControl(value, true))
        throw (0, exports.invalid)(field);
    return value;
}
function oneOf(raw, allowed, field) {
    if (typeof raw !== "string" || !allowed.includes(raw))
        throw (0, exports.invalid)(field);
    return raw;
}
exports.requestIdPattern = /^[a-zA-Z0-9_-]{8,64}$/;
exports.uidPattern = /^[a-zA-Z0-9_-]{1,128}$/;
exports.classIdPattern = /^[a-f0-9]{32}$/;
function requestId(raw) {
    if (typeof raw !== "string" || !exports.requestIdPattern.test(raw))
        throw (0, exports.invalid)("requestId");
    return raw;
}
function classId(raw) {
    if (typeof raw !== "string" || !exports.classIdPattern.test(raw))
        throw (0, exports.invalid)("classId");
    return raw;
}
function uid(raw) {
    if (typeof raw !== "string" || !exports.uidPattern.test(raw))
        throw (0, exports.invalid)("uid");
    return raw;
}
/** Year in Asia/Tashkent (UTC+05:00). */
const tashkentYear = (at) => new Date(at + 5 * 3_600_000).getUTCFullYear();
exports.tashkentYear = tashkentYear;
/**
 * D4: self-declared birth year. The age is the year difference, so a learner who turns 16 later
 * this calendar year is admitted (documented in docs/classroom/KNOWN_LIMITATIONS.md).
 */
function birthYear(raw, now) {
    const year = (0, exports.tashkentYear)(now);
    if (!Number.isSafeInteger(raw) || raw < year - 120 || raw > year)
        throw (0, exports.invalid)("birthYear");
    return raw;
}
const ageInYear = (born, now) => (0, exports.tashkentYear)(now) - born;
exports.ageInYear = ageInYear;
/** Who may run which roster action, from which member state. */
function memberTransition(action, actorRole, target) {
    if (target.role !== "student")
        throw classroomError("permission-denied", "target_role");
    if (actorRole === "student")
        throw classroomError("permission-denied", "role");
    // Co-teachers may only decide on pending students (spec §3).
    if (actorRole === "coteacher" && action !== "approve" && action !== "reject")
        throw classroomError("permission-denied", "role");
    const from = target.state;
    const to = {
        approve: [["pending"], "active"],
        reject: [["pending"], "removed"],
        remove: [["active"], "removed"],
        restore: [["removed"], "active"],
        rename: [["pending", "active"], from],
    };
    const rule = to[action];
    if (!rule || !rule[0].includes(from))
        throw classroomError("failed-precondition", "member_state");
    return rule[1];
}
/** Counter deltas for a member state change, so `counts` stays exact in one transaction. */
function countDelta(from, to) {
    const delta = { students: 0, pending: 0 };
    if (from === "active")
        delta.students--;
    if (from === "pending")
        delta.pending--;
    if (to === "active")
        delta.students++;
    if (to === "pending")
        delta.pending++;
    return delta;
}
/** Joining: who may (re)join, and into which state. */
function joinState(policy, existing) {
    if (existing === "active" || existing === "pending")
        return "already";
    if (existing === "removed")
        throw classroomError("permission-denied", "removed");
    if (policy === "closed")
        throw classroomError("failed-precondition", "join_closed");
    return policy === "approval" ? "pending" : "active";
}
/** A rolling fixed-window counter: returns the next window state or throws when exhausted. */
function consumeWindow(current, now, windowMs, max) {
    const start = typeof current?.windowStart === "number" && now - current.windowStart < windowMs
        ? current.windowStart
        : now;
    const count = start === current?.windowStart && Number.isSafeInteger(current?.count)
        ? current.count
        : 0;
    if (count >= max)
        throw classroomError("resource-exhausted", "rate_limit");
    return { windowStart: start, count: count + 1 };
}
//# sourceMappingURL=policy.js.map