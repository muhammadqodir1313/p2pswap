"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.xpAmount = exports.xpPolicy = void 0;
exports.rewardId = rewardId;
exports.rewardAmount = rewardAmount;
exports.xpWeek = xpWeek;
const node_crypto_1 = require("node:crypto");
exports.xpPolicy = {
    version: 1,
    activation: "local-xp-v1",
    clock: "UTC",
    assessment: 10,
    perfect: 5,
    lesson: 20,
    difficulty: { beginner: 0, intermediate: 10, advanced: 20 },
    module: 50,
    course: 100,
    maxEvent: 100,
    maxBalance: 1_000_000_000,
};
const xpAmount = (value) => typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= exports.xpPolicy.maxBalance;
exports.xpAmount = xpAmount;
const identity = /^[a-zA-Z0-9_-]{1,128}$/;
function rewardId(kind, course, subject) {
    if (!["assessment", "lesson", "module", "course"].includes(kind) ||
        !identity.test(course) ||
        !identity.test(subject))
        throw new Error("Invalid Learning XP identity");
    return (0, node_crypto_1.createHash)("sha256")
        .update(JSON.stringify(["peerswap-learning-xp", kind, course, subject]))
        .digest("hex");
}
function rewardAmount(version, kind, course, subject, firstCorrect, difficulty) {
    if (version !== exports.xpPolicy.version)
        throw new Error("Unknown Learning XP policy");
    const id = rewardId(kind, course, subject);
    const base = exports.xpPolicy[kind];
    const perfect = kind === "assessment" && firstCorrect ? exports.xpPolicy.perfect : 0;
    const bonus = kind === "lesson" &&
        difficulty &&
        Object.prototype.hasOwnProperty.call(exports.xpPolicy.difficulty, difficulty)
        ? exports.xpPolicy.difficulty[difficulty]
        : 0;
    const total = base + perfect + bonus;
    if (!(0, exports.xpAmount)(total) || total > exports.xpPolicy.maxEvent)
        throw new Error("Invalid Learning XP value");
    return { id, kind, base, perfect, difficulty: bonus, total };
}
const day = 86_400_000;
function xpWeek(at) {
    const calendar = new Date(at);
    if (!Number.isSafeInteger(at) || !Number.isFinite(calendar.getTime()))
        throw new Error("Invalid XP time");
    const offset = (calendar.getUTCDay() + 6) % 7;
    const start = Math.floor(at / day) * day - offset * day;
    const thursday = new Date(start + 3 * day);
    const year = thursday.getUTCFullYear();
    const iso = Math.ceil(((thursday.getTime() - Date.UTC(year, 0, 1)) / day + 1) / 7);
    return { id: `${year}-W${String(iso).padStart(2, "0")}`, start, end: start + 7 * day };
}
//# sourceMappingURL=xp-policy.js.map