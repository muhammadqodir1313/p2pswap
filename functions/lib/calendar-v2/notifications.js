"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.outboxIntent = outboxIntent;
exports.eventKey = eventKey;
exports.prepareOutbox = prepareOutbox;
exports.prepareNoticeRead = prepareNoticeRead;
exports.processOutbox = processOutbox;
const chat_keys_1 = require("../chat-keys");
const contracts_1 = require("./contracts");
const access_1 = require("./access");
const validation_1 = require("./validation");
const transactions_1 = require("./transactions");
const firestore_1 = require("firebase-admin/firestore");
function recipients(booking, actor, eventType) {
    if (eventType === "lessonReminder") {
        if (actor !== null)
            (0, validation_1.fail)("invalid-event");
        return [...booking.participantIds];
    }
    if (!actor)
        return (0, validation_1.fail)("invalid-event");
    (0, access_1.participant)(booking, actor, booking.generation, booking.scheduleRevision);
    if (eventType === "bookingCreated" && actor !== booking.learnerId)
        (0, validation_1.fail)("invalid-event");
    return booking.participantIds.filter((uid) => uid !== actor);
}
function outboxIntent(ctx, bookingId, booking, eventType, relatedProposalId = null) {
    (0, validation_1.identifier)(bookingId);
    (0, access_1.participant)(booking, ctx.uid, booking.generation, booking.scheduleRevision);
    if (!contracts_1.EVENT_TYPES.includes(eventType))
        (0, validation_1.fail)("invalid-event");
    if (eventType.startsWith("reschedule") && !relatedProposalId)
        (0, validation_1.fail)("missing-proposal");
    if (relatedProposalId)
        (0, validation_1.identifier)(relatedProposalId);
    return {
        schemaVersion: 2,
        eventType,
        bookingId,
        generation: booking.generation,
        scheduleRevision: booking.scheduleRevision,
        actorId: ctx.uid,
        recipientIds: recipients(booking, ctx.uid, eventType),
        relatedProposalId,
        scheduledFor: null,
        createdAt: ctx.at,
        state: "pending",
    };
}
function eventKey(event) {
    return (0, chat_keys_1.hash)([
        event.bookingId,
        event.generation,
        event.scheduleRevision,
        event.eventType,
        event.relatedProposalId,
        event.actorId,
        event.scheduledFor?.toMillis() ?? null,
    ]);
}
async function prepareOutbox(tx, db, event) {
    const ref = db.collection(contracts_1.PATHS.outbox).doc(eventKey(event));
    const snap = await tx.get(ref);
    if (snap.exists) {
        const old = snap.data();
        if (eventKey(old) !== ref.id ||
            JSON.stringify(old.recipientIds) !== JSON.stringify(event.recipientIds))
            (0, validation_1.fail)("invalid-event-state");
        return () => { };
    }
    return () => tx.create(ref, event);
}
async function prepareNoticeRead(tx, db, ctx, noticeId) {
    (0, validation_1.identifier)(noticeId);
    const ref = db.collection(contracts_1.PATHS.notices(ctx.uid)).doc(noticeId);
    const snap = await tx.get(ref);
    if (!snap.exists ||
        snap.get("schemaVersion") !== 2 ||
        snap.get("source") !== "calendar-v2" ||
        snap.get("recipientId") !== ctx.uid)
        (0, validation_1.fail)("notice-unavailable", "permission-denied");
    const readAt = snap.get("readAt");
    if (readAt !== null) {
        (0, validation_1.milliseconds)(readAt);
        return () => { };
    }
    return () => tx.update(ref, { readAt: ctx.at });
}
/** Explicitly invoked emulator worker, no trigger/scheduler/onCall registration. */
async function processOutbox(db, eventId, options = {}) {
    (0, transactions_1.requireFoundationEnvironment)(db, options.env);
    (0, validation_1.identifier)(eventId);
    return db.runTransaction(async (tx) => {
        const at = firestore_1.Timestamp.fromMillis((options.clock ?? Date.now)());
        const ref = db.collection(contracts_1.PATHS.outbox).doc(eventId);
        const snap = await tx.get(ref);
        if (!snap.exists)
            (0, validation_1.fail)("event-unavailable");
        const event = snap.data();
        if (event.schemaVersion !== 2 ||
            !contracts_1.EVENT_TYPES.includes(event.eventType) ||
            eventKey(event) !== eventId ||
            !["pending", "processed", "suppressed"].includes(event.state))
            (0, validation_1.fail)("invalid-event");
        (0, validation_1.identifier)(event.bookingId);
        (0, validation_1.positive)(event.generation);
        (0, validation_1.positive)(event.scheduleRevision);
        (0, validation_1.milliseconds)(event.createdAt);
        const booking = (await tx.get(db.collection(contracts_1.PATHS.bookings).doc(event.bookingId))).data();
        if (!booking)
            (0, validation_1.fail)("booking-unavailable");
        (0, access_1.participant)(booking, booking.teacherId, booking.generation);
        const expected = recipients(booking, event.actorId, event.eventType);
        if (JSON.stringify(expected) !== JSON.stringify(event.recipientIds))
            (0, validation_1.fail)("invalid-event-recipient");
        if (event.state !== "pending")
            return { state: event.state };
        let obsolete = booking.generation !== event.generation ||
            booking.scheduleRevision !== event.scheduleRevision;
        if (event.eventType === "lessonReminder") {
            const start = (0, validation_1.milliseconds)(booking.startsAt);
            obsolete ||=
                booking.state !== "booked" ||
                    event.scheduledFor?.toMillis() !== start ||
                    at.toMillis() < start - 900_000 ||
                    at.toMillis() >= start;
        }
        if (event.eventType.startsWith("reschedule")) {
            if (!event.relatedProposalId)
                (0, validation_1.fail)("missing-proposal");
            const p = (await tx.get(db.collection(contracts_1.PATHS.proposals).doc((0, validation_1.identifier)(event.relatedProposalId)))).data();
            if (!p ||
                p.bookingId !== event.bookingId ||
                p.generation !== event.generation ||
                (event.eventType === "rescheduleProposed" ? p.proposerId : p.recipientId) !== event.actorId)
                (0, validation_1.fail)("invalid-proposal-event");
            const expectedState = event.eventType === "rescheduleProposed"
                ? "pending"
                : event.eventType === "rescheduleAccepted"
                    ? "accepted"
                    : "rejected";
            obsolete ||=
                p.state !== expectedState ||
                    (expectedState === "pending" && (0, validation_1.milliseconds)(p.expiresAt) <= at.toMillis());
        }
        if (event.eventType === "completionRequested")
            obsolete ||= booking.confirmedBy.includes(expected[0]);
        if (event.eventType !== "bookingCancelled")
            obsolete ||= booking.state === "cancelled";
        const notices = event.recipientIds.map((uid) => db.collection(contracts_1.PATHS.notices((0, validation_1.identifier)(uid))).doc(`cv2_${eventId}`));
        const prior = await tx.getAll(...notices);
        for (const previous of prior)
            if (previous.exists &&
                (previous.get("eventId") !== eventId ||
                    previous.get("source") !== "calendar-v2" ||
                    previous.get("recipientId") !== previous.ref.parent.parent?.id))
                (0, validation_1.fail)("invalid-notice-state");
        if (!obsolete)
            for (let i = 0; i < notices.length; i++)
                if (!prior[i].exists) {
                    tx.create(notices[i], {
                        schemaVersion: 2,
                        source: "calendar-v2",
                        recipientId: event.recipientIds[i],
                        eventId,
                        eventType: event.eventType,
                        bookingId: event.bookingId,
                        generation: event.generation,
                        scheduleRevision: event.scheduleRevision,
                        createdAt: event.createdAt,
                        readAt: null,
                        scheduledFor: event.scheduledFor,
                    });
                }
        const state = obsolete ? "suppressed" : "processed";
        tx.update(ref, { state, processedAt: at });
        return { state };
    });
}
//# sourceMappingURL=notifications.js.map