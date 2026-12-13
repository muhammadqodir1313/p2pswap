"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reservationKey = reservationKey;
exports.reservationDays = reservationDays;
exports.overlaps = overlaps;
exports.prepareReservations = prepareReservations;
const chat_keys_1 = require("../chat-keys");
const contracts_1 = require("./contracts");
const validation_1 = require("./validation");
const DAY = 86_400_000;
function reservationKey(r) {
    return (0, chat_keys_1.hash)([r.uid, r.resourceType, r.resourceId, r.generation]);
}
function reservationDays(r) {
    validate(r);
    const from = Math.floor((0, validation_1.milliseconds)(r.startsAt) / DAY) * DAY;
    const until = (0, validation_1.milliseconds)(r.endsAt) + contracts_1.POLICY.bufferMs;
    const days = [];
    for (let day = from; day < until; day += DAY)
        days.push(new Date(day).toISOString().slice(0, 10));
    if (days.length > 2)
        (0, validation_1.fail)("invalid-reservation-range");
    return days;
}
function validate(r) {
    if (!r || typeof r !== "object")
        (0, validation_1.fail)("invalid-reservation");
    (0, validation_1.identifier)(r.uid);
    (0, validation_1.identifier)(r.resourceId);
    (0, validation_1.interval)(r);
    (0, validation_1.positive)(r.generation);
    (0, validation_1.positive)(r.revision);
    (0, validation_1.positive)(r.scheduleRevision);
    if (!["slot", "booking"].includes(r.resourceType))
        (0, validation_1.fail)("invalid-reservation");
}
function identical(a, b) {
    return (reservationKey(a) === reservationKey(b) &&
        a.revision === b.revision &&
        a.scheduleRevision === b.scheduleRevision &&
        (0, validation_1.milliseconds)(a.startsAt) === (0, validation_1.milliseconds)(b.startsAt) &&
        (0, validation_1.milliseconds)(a.endsAt) === (0, validation_1.milliseconds)(b.endsAt));
}
function overlaps(a, b) {
    return ((0, validation_1.milliseconds)(a.startsAt) < (0, validation_1.milliseconds)(b.endsAt) + contracts_1.POLICY.bufferMs &&
        (0, validation_1.milliseconds)(a.endsAt) + contracts_1.POLICY.bufferMs > (0, validation_1.milliseconds)(b.startsAt));
}
/** Both participants and every old/new UTC day must be included in ONE plan.
 * Published teaching availability already reserves its teacher. Booking upgrades
 * that reservation via an exact release/acquire, rather than reserving it twice.
 */
async function prepareReservations(tx, db, ctx, release, acquire) {
    const touched = new Map();
    for (const items of [release, acquire]) {
        items.forEach(validate);
        if (items.length > 4 || new Set(items.map(reservationKey)).size !== items.length)
            (0, validation_1.fail)("invalid-reservation-batch");
        for (const r of items)
            for (const day of reservationDays(r))
                touched.set((0, chat_keys_1.hash)([r.uid, day]), { uid: r.uid, day });
    }
    for (const r of acquire)
        if ((0, validation_1.milliseconds)(r.startsAt) <= ctx.now)
            (0, validation_1.fail)("past-reservation");
    // A replacement cannot rewind revisions or pretend to belong to another generation.
    for (const r of acquire) {
        const old = release.find((v) => reservationKey(v) === reservationKey(r));
        if (old && (r.revision <= old.revision || r.scheduleRevision < old.scheduleRevision))
            (0, validation_1.fail)("stale-reservation");
    }
    const refs = [...touched.keys()].sort().map((id) => db.collection(contracts_1.PATHS.reservations).doc(id));
    if (!refs.length)
        return () => { };
    const snapshots = await tx.getAll(...refs);
    const updates = [];
    for (const snap of snapshots) {
        const target = touched.get(snap.id);
        const data = snap.data();
        if (data &&
            (data.schemaVersion !== 2 ||
                data.uid !== target.uid ||
                data.day !== target.day ||
                !Array.isArray(data.entries) ||
                data.entries.length > 128 ||
                !Number.isSafeInteger(data.revision) ||
                data.revision < 1 ||
                data.revision >= Number.MAX_SAFE_INTEGER))
            (0, validation_1.fail)("invalid-reservation-day");
        const entries = data?.entries ?? [];
        for (const e of entries)
            if (e.uid !== target.uid || !reservationDays(e).includes(target.day))
                (0, validation_1.fail)("invalid-reservation-day");
        if (new Set(entries.map(reservationKey)).size !== entries.length)
            (0, validation_1.fail)("invalid-reservation-day");
        if (entries.some((entry, i) => entries.slice(i + 1).some((other) => overlaps(entry, other))))
            (0, validation_1.fail)("invalid-reservation-day");
        const remove = release.filter((r) => r.uid === target.uid && reservationDays(r).includes(target.day));
        for (const r of remove)
            if (!entries.some((e) => identical(e, r)))
                (0, validation_1.fail)("stale-reservation");
        const next = entries.filter((e) => !remove.some((r) => reservationKey(r) === reservationKey(e)));
        for (const r of acquire.filter((r) => r.uid === target.uid && reservationDays(r).includes(target.day))) {
            if (next.some((e) => overlaps(e, r)))
                (0, validation_1.fail)("schedule-conflict");
            next.push(r);
        }
        if (next.length > 128)
            (0, validation_1.fail)("reservation-capacity", "resource-exhausted");
        updates.push({
            ref: snap.ref,
            data: {
                schemaVersion: 2,
                uid: target.uid,
                day: target.day,
                revision: (data?.revision ?? 0) + 1,
                entries: next,
                updatedAt: ctx.at,
            },
        });
    }
    return () => {
        for (const { ref, data } of updates)
            tx.set(ref, data);
    };
}
//# sourceMappingURL=reservations.js.map