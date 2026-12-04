import type { Timestamp } from "firebase-admin/firestore";

export const VERSION = 2 as const;
export const PATHS = {
  slots: "calendar_v2_slots",
  discovery: "calendar_v2_discovery",
  bookings: "calendar_v2_bookings",
  proposals: "calendar_v2_proposals",
  confirmations: "calendar_v2_confirmations",
  reports: "calendar_v2_no_show_reports",
  reservations: "calendar_v2_reservations",
  outbox: "calendar_v2_outbox",
  reminders: "calendar_v2_reminder_jobs",
  notices: (uid: string) => `profiles/${uid}/calendar_v2_notifications`,
  receipts: (uid: string) => `profiles/${uid}/calendar_v2_operations`,
  limits: (uid: string) => `profiles/${uid}/calendar_v2_limits`,
} as const;
export const POLICY = Object.freeze({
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
export type Versioned = { schemaVersion: 2; createdAt: Timestamp; updatedAt: Timestamp };
export type Interval = { startsAt: Timestamp; endsAt: Timestamp };
export type Participants = { teacherId: string; learnerId: string; participantIds: string[] };
export type Slot = Versioned &
  Interval & {
    teacherId: string;
    skill: string;
    description: string;
    capacity: 1;
    state: "open" | "booked" | "archived";
    generation: number;
    revision: number;
    scheduleRevision: number;
    currentBookingId: string | null;
  };
// Explicit allowlist projection: never spread a canonical record/profile into discovery.
export type Discovery = Versioned &
  Interval & {
    slotId: string;
    teacherId: string;
    teacherName: string;
    skill: string;
    languages: string[];
    description: string;
    state: "open";
    generation: number;
    revision: number;
    scheduleRevision: number;
  };
export type Booking = Versioned &
  Interval &
  Participants & {
    slotId: string;
    generation: number;
    revision: number;
    scheduleRevision: number;
    state: "booked" | "completed" | "cancelled";
    confirmedBy: string[];
    reportedBy: string[];
    pendingProposalId: string | null;
    cancelledAt?: Timestamp;
    cancelledBy?: string;
    completedAt?: Timestamp;
    archivedAt?: Timestamp;
    retentionHold?: boolean;
  };
export type Proposal = Versioned &
  Participants & {
    bookingId: string;
    generation: number;
    revision: number;
    scheduleRevision: number;
    proposerId: string;
    recipientId: string;
    originalStart: Timestamp;
    originalEnd: Timestamp;
    proposedStart: Timestamp;
    proposedEnd: Timestamp;
    expiresAt: Timestamp;
    state: "pending" | "accepted" | "rejected" | "expired";
    resolvedAt?: Timestamp;
  };
export type Confirmation = Participants & {
  schemaVersion: 2;
  bookingId: string;
  generation: number;
  scheduleRevision: number;
  participantId: string;
  confirmedAt: Timestamp;
};
export type NoShowReport = Participants & {
  schemaVersion: 2;
  bookingId: string;
  generation: number;
  scheduleRevision: number;
  reporterId: string;
  reportedId: string;
  createdAt: Timestamp;
};
export type Reservation = Interval & {
  uid: string;
  resourceType: "slot" | "booking";
  resourceId: string;
  generation: number;
  revision: number;
  scheduleRevision: number;
};
export type ReservationDay = {
  schemaVersion: 2;
  uid: string;
  day: string;
  revision: number;
  entries: Reservation[];
  updatedAt: Timestamp;
};
export const EVENT_TYPES = [
  "bookingCreated",
  "bookingCancelled",
  "rescheduleProposed",
  "rescheduleAccepted",
  "rescheduleRejected",
  "completionRequested",
  "noShowReported",
  "lessonReminder",
] as const;
export type EventType = (typeof EVENT_TYPES)[number];
export type OutboxEvent = {
  schemaVersion: 2;
  eventType: EventType;
  bookingId: string;
  generation: number;
  scheduleRevision: number;
  actorId: string | null;
  recipientIds: string[];
  relatedProposalId: string | null;
  scheduledFor: Timestamp | null;
  createdAt: Timestamp;
  state: "pending" | "processed" | "suppressed";
  processedAt?: Timestamp;
};
export type CalendarNotice = {
  schemaVersion: 2;
  source: "calendar-v2";
  recipientId: string;
  eventId: string;
  eventType: EventType;
  bookingId: string;
  generation: number;
  scheduleRevision: number;
  createdAt: Timestamp;
  readAt: Timestamp | null;
  scheduledFor: Timestamp | null;
};
export type ReminderJob = {
  schemaVersion: 2;
  bookingId: string;
  generation: number;
  scheduleRevision: number;
  dueAt: Timestamp;
  startsAt: Timestamp;
  state: "pending" | "processed" | "suppressed";
  createdAt: Timestamp;
  processedAt?: Timestamp;
};
export type Operation =
  | "createSlot"
  | "book"
  | "cancel"
  | "propose"
  | "accept"
  | "reject"
  | "confirm"
  | "noShow"
  | "markRead";
export type Receipt = {
  schemaVersion: 2;
  uid: string;
  operation: Operation;
  payloadHash: string;
  result: Record<string, unknown>;
  createdAt: Timestamp;
};
// Foundation stages reads first. Only the coordinator applies writes after all reads.
export type WritePlan = () => void;
