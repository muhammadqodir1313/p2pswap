"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EVENT_TYPES = exports.POLICY = exports.PATHS = exports.VERSION = void 0;
exports.VERSION = 2;
exports.PATHS = {
    slots: "calendar_v2_slots",
    discovery: "calendar_v2_discovery",
    bookings: "calendar_v2_bookings",
    proposals: "calendar_v2_proposals",
    confirmations: "calendar_v2_confirmations",
    reports: "calendar_v2_no_show_reports",
    reservations: "calendar_v2_reservations",
    outbox: "calendar_v2_outbox",
    reminders: "calendar_v2_reminder_jobs",
    notices: (uid) => `profiles/${uid}/calendar_v2_notifications`,
    receipts: (uid) => `profiles/${uid}/calendar_v2_operations`,
    limits: (uid) => `profiles/${uid}/calendar_v2_limits`,
};
exports.POLICY = Object.freeze({
    bufferMs: 300_000,
    cutoffMs: 900_000,
    horizonMs: 7 * 86_400_000,
    proposalMs: 6 * 3_600_000,
    openSlots: 20,
    mutationsPerMinute: 10,
    reminderCadenceMinutes: 5,
    visibleHistoryDays: 90,
    retentionMonths: 12,
});
exports.EVENT_TYPES = [
    "bookingCreated",
    "bookingCancelled",
    "rescheduleProposed",
    "rescheduleAccepted",
    "rescheduleRejected",
    "completionRequested",
    "noShowReported",
    "lessonReminder",
];
//# sourceMappingURL=contracts.js.map