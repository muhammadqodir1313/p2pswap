"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.confirmCalendarAttendance = confirmCalendarAttendance;
const https_1 = require("firebase-functions/v2/https");
/** Uses existing slot flags and a deterministic entry in the existing settlement ledger. */
async function confirmCalendarAttendance(request, db) {
    if (!request.auth)
        throw new https_1.HttpsError("unauthenticated", "Tizimga kirishingiz lozim.");
    const callerUid = request.auth.uid;
    const { sessionId } = request.data || {};
    if (typeof sessionId !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(sessionId)) {
        throw new https_1.HttpsError("invalid-argument", "Noto‘g‘ri sessionId.");
    }
    const slotRef = db.collection("calendar_slots").doc(sessionId);
    const ledgerRef = db.collection("point_transactions").doc(`calendar_${sessionId}`);
    return db.runTransaction(async (transaction) => {
        const slotSnap = await transaction.get(slotRef);
        if (!slotSnap.exists)
            throw new https_1.HttpsError("not-found", "Slot topilmadi.");
        const slot = slotSnap.data() || {};
        const isOwner = slot.owner_id === callerUid;
        const isPartner = slot.partner_id === callerUid;
        if (!isOwner && !isPartner) {
            throw new https_1.HttpsError("permission-denied", "Siz ushbu dars ishtirokchisi emassiz.");
        }
        const ledgerSnap = await transaction.get(ledgerRef);
        if (ledgerSnap.exists) {
            return { success: true, bothConfirmed: true, settled: true, alreadyCompleted: true };
        }
        if (slot.status === "completed") {
            // Historical client-completed slots have no trusted settlement marker. Never charge retroactively.
            throw new https_1.HttpsError("failed-precondition", "Eski yakunlangan slot administrator tekshiruvini talab qiladi.");
        }
        if (!["requested", "confirmed", "in_progress"].includes(slot.status)) {
            throw new https_1.HttpsError("failed-precondition", "Slot faol holatda emas.");
        }
        if (typeof slot.owner_id !== "string" ||
            !slot.owner_id ||
            typeof slot.partner_id !== "string" ||
            !slot.partner_id ||
            slot.owner_id === slot.partner_id ||
            !["teach", "learn"].includes(slot.kind) ||
            slot.peerpoint_cost !== 1) {
            throw new https_1.HttpsError("failed-precondition", "Slot ishtirokchilari yoki PeerPoint narxi noto‘g‘ri.");
        }
        const ownerDone = isOwner || slot.owner_done === true;
        const partnerDone = isPartner || slot.partner_done === true;
        if (!ownerDone || !partnerDone) {
            transaction.update(slotRef, isOwner ? { owner_done: true } : { partner_done: true });
            return { success: true, bothConfirmed: false, settled: false, alreadyCompleted: false };
        }
        const learnerId = slot.kind === "teach" ? slot.partner_id : slot.owner_id;
        const teacherId = slot.kind === "teach" ? slot.owner_id : slot.partner_id;
        const learnerRef = db.collection("profiles").doc(learnerId);
        const teacherRef = db.collection("profiles").doc(teacherId);
        const [learner, teacher] = await Promise.all([
            transaction.get(learnerRef),
            transaction.get(teacherRef),
        ]);
        if (!learner.exists || !teacher.exists) {
            throw new https_1.HttpsError("not-found", "Ishtirokchi profili topilmadi.");
        }
        const learnerCoins = learner.data()?.peercoins;
        const teacherCoins = teacher.data()?.peercoins;
        if (!Number.isFinite(learnerCoins) || learnerCoins < 1 || !Number.isFinite(teacherCoins)) {
            throw new https_1.HttpsError("failed-precondition", "PeerPoint balansi yetarli emas yoki noto‘g‘ri.");
        }
        const nowIso = new Date().toISOString();
        transaction.update(learnerRef, { peercoins: learnerCoins - 1, updated_at: nowIso });
        transaction.update(teacherRef, { peercoins: teacherCoins + 1, updated_at: nowIso });
        transaction.update(slotRef, { status: "completed", owner_done: true, partner_done: true });
        transaction.set(ledgerRef, {
            id: ledgerRef.id,
            session_id: sessionId,
            learner_id: learnerId,
            teacher_id: teacherId,
            points: 1,
            initiated_by: callerUid,
            type: "calendar_session",
            created_at: nowIso,
        });
        return { success: true, bothConfirmed: true, settled: true, alreadyCompleted: false };
    });
}
//# sourceMappingURL=calendar.js.map