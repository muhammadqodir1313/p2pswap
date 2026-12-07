"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gemKey = exports.lessonKey = exports.planOf = exports.gemsUnavailable = exports.gemPolicy = void 0;
exports.tashkentMonth = tashkentMonth;
exports.tashkentDay = tashkentDay;
exports.practiceDays = practiceDays;
exports.streakMilestones = streakMilestones;
exports.currentStreak = currentStreak;
exports.exchangeCost = exchangeCost;
exports.lessonsToReward = lessonsToReward;
exports.createGemService = createGemService;
const node_crypto_1 = require("node:crypto");
const firestore_1 = require("firebase-admin/firestore");
const environment_1 = require("./environment");
const service_1 = require("./service");
const v2_pilot_1 = require("./v2-pilot");
// Learning gems (docs/learning-economy/ADR.md). Gems are not XP: they never touch XP
// Policy 2. The only path to PeerPoints is the capped, one-way exchange below.
exports.gemPolicy = {
    earn: { lesson: 10, dailyGoal: 5, streak7: 20 },
    spend: { hint: 5, retry: 10, streakFreeze: 30 },
    gemsPerPoint: 100,
    monthlyPointCap: { free: 2, pro: 5 },
};
const maxBalance = 1_000_000;
const safeAmount = (value) => Number.isSafeInteger(value) && value >= 0 && value <= maxBalance;
const gemsUnavailable = (reason = "gems") => (0, environment_1.learningError)("failed-precondition", reason);
exports.gemsUnavailable = gemsUnavailable;
/** Calendar month in Asia/Tashkent (UTC+05:00, no daylight saving), e.g. "2026-12". */
function tashkentMonth(at) {
    const local = new Date(at + 5 * 60 * 60 * 1000);
    return local.getUTCFullYear() + "-" + String(local.getUTCMonth() + 1).padStart(2, "0");
}
/** Calendar day in Asia/Tashkent, e.g. "2026-12-04". The day ends at 00:00 Tashkent time. */
function tashkentDay(at) {
    return new Date(at + 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
const dayNumber = (day) => Date.parse(day + "T00:00:00Z") / 86_400_000;
/**
 * Practice days: the Tashkent days on which the server verified at least one pilot lesson.
 * Only server-recorded mastery counts (founder option 1); device-only practice never does.
 */
function practiceDays(progress) {
    if (!progress || typeof progress !== "object")
        return [];
    const known = new Set(v2_pilot_1.pilot.lessons.map(({ id }) => id));
    const days = new Set();
    for (const [id, entry] of Object.entries(progress))
        if (known.has(id) && typeof entry?.masteryAt === "number" && Number.isFinite(entry.masteryAt))
            days.add(tashkentDay(entry.masteryAt));
    return [...days].sort();
}
/** Last day of every completed 7-day run (days 7, 14, ... of consecutive practice). */
function streakMilestones(days) {
    const ends = [];
    let run = 0;
    days.forEach((day, index) => {
        const previous = days[index - 1];
        run = previous !== undefined && dayNumber(day) - dayNumber(previous) === 1 ? run + 1 : 1;
        if (run % 7 === 0)
            ends.push(day);
    });
    return ends;
}
/** Consecutive practice days ending today or yesterday (a streak survives until the day ends). */
function currentStreak(days, now) {
    const today = dayNumber(tashkentDay(now));
    let last = days.length - 1;
    const end = days[last];
    if (end === undefined || today - dayNumber(end) > 1)
        return 0;
    let run = 1;
    while (last > 0 && dayNumber(days[last]) - dayNumber(days[last - 1]) === 1) {
        run++;
        last--;
    }
    return run;
}
/** Free and premium both count as Free here; only "pro" gets the higher cap. */
const planOf = (value) => (value === "pro" ? "pro" : "free");
exports.planOf = planOf;
/** Validates a gem -> PeerPoints exchange. Returns the gem cost or throws. */
function exchangeCost(points, balance, usedThisMonth, plan) {
    if (!Number.isSafeInteger(points) || points < 1)
        throw (0, exports.gemsUnavailable)("amount");
    const cost = points * exports.gemPolicy.gemsPerPoint;
    if (usedThisMonth + points > exports.gemPolicy.monthlyPointCap[plan])
        throw (0, environment_1.learningError)("resource-exhausted", "monthly_cap");
    if (cost > balance)
        throw (0, environment_1.learningError)("failed-precondition", "insufficient_gems");
    return cost;
}
/** Lessons on the verified V2 pilot whose mastery the server recorded and that have no gem award yet. */
function lessonsToReward(progress, rewarded) {
    if (!progress || typeof progress !== "object")
        return [];
    const known = new Set(v2_pilot_1.pilot.lessons.map(({ id }) => id));
    return Object.entries(progress)
        .filter(([id, entry]) => known.has(id) && typeof entry?.masteryAt === "number" && !rewarded.has((0, exports.lessonKey)(id)))
        .map(([id]) => id)
        .sort();
}
const lessonKey = (lessonId) => (0, exports.gemKey)("lesson", v2_pilot_1.pilot.id + "/" + lessonId);
exports.lessonKey = lessonKey;
const gemKey = (kind, id) => (0, node_crypto_1.createHash)("sha256")
    .update(JSON.stringify(["learning-gems", kind, id]))
    .digest("hex");
exports.gemKey = gemKey;
function gemRefs(refs) {
    const { profile } = refs;
    return {
        summary: profile.collection("learning_gem_summary").doc("current"),
        events: profile.collection("learning_gem_events"),
        months: profile.collection("learning_gem_exchange"),
        enrollment: profile.collection("learning_v2_enrollments").doc(v2_pilot_1.pilot.id),
    };
}
function balanceOf(data) {
    if (!data)
        return { gems: 0, sequence: 0 };
    if (!safeAmount(data.gems) || !safeAmount(data.sequence))
        throw (0, exports.gemsUnavailable)();
    return { gems: data.gems, sequence: data.sequence };
}
function createGemService(db, clock = Date.now) {
    function enabled() {
        // Gems stay emulator-only until production gets its own decision (docs/learning-economy/ADR.md).
        if (process.env.PEERSWAP_LEARNING_GEMS !== "true" || environment_1.learningTargetLoaded !== "emulator")
            throw (0, exports.gemsUnavailable)("gems_disabled");
    }
    async function get(uid) {
        enabled();
        const refs = (0, service_1.learningRefs)(db, uid);
        return db.runTransaction(async (tx) => {
            await (0, service_1.readAccess)(tx, refs, uid);
            const gems = gemRefs(refs);
            const month = tashkentMonth(clock());
            const [summary, used, profile] = await tx.getAll(gems.summary, gems.months.doc(month), refs.profile);
            const plan = (0, exports.planOf)(profile.get("plan"));
            const usedPoints = used.exists ? used.get("points") : 0;
            if (!safeAmount(usedPoints))
                throw (0, exports.gemsUnavailable)();
            const enrollment = await tx.get(gems.enrollment);
            const days = practiceDays(enrollment.get("progress"));
            const now = clock();
            return {
                streak: currentStreak(days, now),
                dailyGoalMet: days.includes(tashkentDay(now)),
                gems: balanceOf(summary.data()).gems,
                month,
                exchangedPoints: usedPoints,
                monthlyPointCap: exports.gemPolicy.monthlyPointCap[plan],
                gemsPerPoint: exports.gemPolicy.gemsPerPoint,
            };
        });
    }
    /** Awards +10 gems once per lesson whose mastery the server already verified. */
    async function claim(uid) {
        enabled();
        const refs = (0, service_1.learningRefs)(db, uid);
        return db.runTransaction(async (tx) => {
            await (0, service_1.readAccess)(tx, refs, uid);
            const gems = gemRefs(refs);
            const enrollment = await tx.get(gems.enrollment);
            const progress = enrollment.get("progress");
            const candidates = lessonsToReward(progress, new Set());
            const days = practiceDays(progress);
            const milestones = streakMilestones(days);
            const [summary, ...events] = await tx.getAll(gems.summary, ...candidates.map((id) => gems.events.doc((0, exports.lessonKey)(id))), ...days.map((day) => gems.events.doc((0, exports.gemKey)("dailyGoal", day))), ...milestones.map((day) => gems.events.doc((0, exports.gemKey)("streak7", day))));
            const fresh = candidates.filter((_, index) => !events[index]?.exists);
            const freshDays = days.filter((_, index) => !events[candidates.length + index]?.exists);
            const freshStreaks = milestones.filter((_, index) => !events[candidates.length + days.length + index]?.exists);
            let { gems: balance, sequence } = balanceOf(summary.data());
            const now = clock();
            for (const lessonId of fresh) {
                sequence++;
                balance += exports.gemPolicy.earn.lesson;
                tx.create(gems.events.doc((0, exports.lessonKey)(lessonId)), {
                    kind: "earn",
                    source: "lesson",
                    release: v2_pilot_1.pilot.id,
                    lessonId,
                    amount: exports.gemPolicy.earn.lesson,
                    sequence,
                    at: firestore_1.Timestamp.fromMillis(now),
                });
            }
            for (const [source, list, amount] of [
                ["dailyGoal", freshDays, exports.gemPolicy.earn.dailyGoal],
                ["streak7", freshStreaks, exports.gemPolicy.earn.streak7],
            ]) {
                for (const day of list) {
                    sequence++;
                    balance += amount;
                    tx.create(gems.events.doc((0, exports.gemKey)(source, day)), {
                        kind: "earn",
                        source,
                        release: v2_pilot_1.pilot.id,
                        day,
                        amount,
                        sequence,
                        at: firestore_1.Timestamp.fromMillis(now),
                    });
                }
            }
            const earned = fresh.length * exports.gemPolicy.earn.lesson +
                freshDays.length * exports.gemPolicy.earn.dailyGoal +
                freshStreaks.length * exports.gemPolicy.earn.streak7;
            if (earned) {
                if (!safeAmount(balance))
                    throw (0, exports.gemsUnavailable)();
                tx.set(gems.summary, { gems: balance, sequence });
            }
            return { earned, gems: balance };
        });
    }
    /** Debits gems for a hint, retry or streak freeze. The caller delivers the item. */
    async function spend(uid, kind, requestId) {
        enabled();
        if (typeof kind !== "string" || !Object.prototype.hasOwnProperty.call(exports.gemPolicy.spend, kind))
            throw (0, exports.gemsUnavailable)("kind");
        if (typeof requestId !== "string" || !/^[a-zA-Z0-9_-]{8,64}$/.test(requestId))
            throw (0, exports.gemsUnavailable)("request");
        const cost = exports.gemPolicy.spend[kind];
        const refs = (0, service_1.learningRefs)(db, uid);
        return db.runTransaction(async (tx) => {
            await (0, service_1.readAccess)(tx, refs, uid);
            const gems = gemRefs(refs);
            const eventRef = gems.events.doc((0, exports.gemKey)("spend", requestId));
            const [summary, prior] = await tx.getAll(gems.summary, eventRef);
            const state = balanceOf(summary.data());
            if (prior.exists)
                return { spent: 0, gems: state.gems, replayed: true };
            if (cost > state.gems)
                throw (0, environment_1.learningError)("failed-precondition", "insufficient_gems");
            const sequence = state.sequence + 1;
            const balance = state.gems - cost;
            tx.create(eventRef, {
                kind: "spend",
                source: kind,
                amount: -cost,
                sequence,
                at: firestore_1.Timestamp.fromMillis(clock()),
            });
            tx.set(gems.summary, { gems: balance, sequence });
            return { spent: cost, gems: balance, replayed: false };
        });
    }
    /** One-way gems -> PeerPoints, capped per Tashkent calendar month by plan. */
    async function exchange(uid, points, requestId) {
        enabled();
        if (typeof requestId !== "string" || !/^[a-zA-Z0-9_-]{8,64}$/.test(requestId))
            throw (0, exports.gemsUnavailable)("request");
        const refs = (0, service_1.learningRefs)(db, uid);
        return db.runTransaction(async (tx) => {
            await (0, service_1.readAccess)(tx, refs, uid);
            const gems = gemRefs(refs);
            const now = clock();
            const month = tashkentMonth(now);
            const eventRef = gems.events.doc((0, exports.gemKey)("exchange", requestId));
            const [summary, used, profile, prior] = await tx.getAll(gems.summary, gems.months.doc(month), refs.profile, eventRef);
            const state = balanceOf(summary.data());
            if (prior.exists)
                return { points: 0, gems: state.gems, replayed: true };
            const usedPoints = used.exists ? used.get("points") : 0;
            const coins = profile.get("peercoins");
            if (!safeAmount(usedPoints) || !safeAmount(coins))
                throw (0, exports.gemsUnavailable)();
            const plan = (0, exports.planOf)(profile.get("plan"));
            const cost = exchangeCost(points, state.gems, usedPoints, plan);
            const sequence = state.sequence + 1;
            const balance = state.gems - cost;
            tx.create(eventRef, {
                kind: "exchange",
                source: "peerpoints",
                amount: -cost,
                points,
                month,
                plan,
                sequence,
                at: firestore_1.Timestamp.fromMillis(now),
            });
            tx.set(gems.summary, { gems: balance, sequence });
            tx.set(gems.months.doc(month), { points: usedPoints + points, plan });
            tx.update(refs.profile, { peercoins: coins + points });
            return { points, gems: balance, peercoins: coins + points, replayed: false };
        });
    }
    return { get, claim, spend, exchange };
}
//# sourceMappingURL=gems.js.map