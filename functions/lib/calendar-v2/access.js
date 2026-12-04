"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.context = context;
exports.eligibleProfile = eligibleProfile;
exports.teachableSkill = teachableSkill;
exports.requireContact = requireContact;
exports.participant = participant;
exports.recipient = recipient;
exports.sanitizeDiscovery = sanitizeDiscovery;
const firestore_1 = require("firebase-admin/firestore");
const chat_keys_1 = require("../chat-keys");
const validation_1 = require("./validation");
function context(auth, clock = Date.now) {
    if (!auth)
        return (0, validation_1.fail)("authentication-required", "unauthenticated");
    const uid = (0, validation_1.identifier)(auth.uid), now = clock();
    if (!Number.isSafeInteger(now) || now < 0)
        return (0, validation_1.fail)("invalid-server-clock");
    return { uid, now, at: firestore_1.Timestamp.fromMillis(now) };
}
function eligibleProfile(data, uid, onboarding) {
    if (!data ||
        data.id !== uid ||
        data.is_active !== true ||
        data.is_demo === true ||
        (onboarding && data.onboarding_status !== "completed"))
        (0, validation_1.fail)("profile-ineligible", "permission-denied");
    return data;
}
function teachableSkill(profile, skill) {
    if (typeof skill !== "string" ||
        !skill.trim() ||
        skill.length > 80 ||
        !Array.isArray(profile.teach) ||
        !profile.teach.includes(skill))
        return (0, validation_1.fail)("skill-ineligible", "permission-denied");
    return skill;
}
/** This is used only for discovery/new booking, never to cancel an existing booking on block. */
async function requireContact(tx, db, a, b) {
    (0, validation_1.identifier)(a);
    (0, validation_1.identifier)(b);
    if (a === b)
        return;
    const pair = db.doc(`chat_pairs/${(0, chat_keys_1.chatPairKey)(a, b)}`);
    const [p, left, right] = await tx.getAll(pair, db.doc(`profiles/${a}/chat_blocks/${b}`), db.doc(`profiles/${b}/chat_blocks/${a}`));
    if (p.exists) {
        const data = p.data();
        if (JSON.stringify(data.participantIds) !== JSON.stringify([a, b].sort()) ||
            !Array.isArray(data.blockedBy) ||
            data.blockedBy.length)
            (0, validation_1.fail)("contact-unavailable", "permission-denied");
    }
    for (const [snap, peer] of [
        [left, b],
        [right, a],
    ])
        if (snap.exists && (snap.get("peerUid") !== peer || snap.get("blocked") !== false))
            (0, validation_1.fail)("contact-unavailable", "permission-denied");
}
function participant(booking, uid, generation, scheduleRevision) {
    (0, validation_1.identifier)(uid);
    if (booking.schemaVersion !== 2 ||
        booking.teacherId === booking.learnerId ||
        JSON.stringify(booking.participantIds) !==
            JSON.stringify([booking.teacherId, booking.learnerId].sort()) ||
        !booking.participantIds.includes(uid))
        (0, validation_1.fail)("booking-unavailable", "permission-denied");
    if (booking.generation !== (0, validation_1.positive)(generation) ||
        (scheduleRevision !== undefined && booking.scheduleRevision !== (0, validation_1.positive)(scheduleRevision)))
        (0, validation_1.fail)("stale-booking");
}
function recipient(proposal, uid) {
    if (proposal.recipientId !== uid)
        (0, validation_1.fail)("recipient-required", "permission-denied");
}
function sanitizeDiscovery(slotId, slot, profile) {
    (0, validation_1.identifier)(slotId);
    (0, validation_1.identifier)(slot.teacherId);
    eligibleProfile(profile, slot.teacherId, true);
    teachableSkill(profile, slot.skill);
    if (slot.schemaVersion !== 2 ||
        slot.state !== "open" ||
        slot.currentBookingId !== null ||
        slot.capacity !== 1)
        (0, validation_1.fail)("slot-unavailable");
    (0, validation_1.milliseconds)(slot.startsAt);
    (0, validation_1.milliseconds)(slot.endsAt);
    return {
        schemaVersion: 2,
        slotId,
        teacherId: slot.teacherId,
        teacherName: [profile.first_name, profile.last_name]
            .filter((v) => typeof v === "string")
            .join(" ")
            .slice(0, 160),
        skill: slot.skill,
        description: slot.description.slice(0, 280),
        languages: Array.isArray(profile.spokenLanguages)
            ? profile.spokenLanguages
                .filter((v) => typeof v === "string" && v.length <= 80)
                .slice(0, 30)
            : [],
        state: "open",
        startsAt: slot.startsAt,
        endsAt: slot.endsAt,
        generation: (0, validation_1.positive)(slot.generation),
        revision: (0, validation_1.positive)(slot.revision),
        scheduleRevision: (0, validation_1.positive)(slot.scheduleRevision),
        createdAt: slot.createdAt,
        updatedAt: slot.updatedAt,
    };
}
//# sourceMappingURL=access.js.map