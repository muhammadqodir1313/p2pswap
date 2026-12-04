export type CalendarView = "recommended" | "all" | "mine";
export type BookingParticipant = {
  id: string;
  name: string;
  teach: string[];
  learn: string[];
  bio?: string;
  languages?: string[];
};
export type TeachingSlot = {
  id: string;
  teacherId: string;
  skill: string;
  startsAt: string;
  endsAt: string;
  status: "open" | "booked";
  capacity: 1;
  version: number;
  description?: string;
  currentBookingId?: string | undefined;
};
export type LessonBooking = {
  id: string;
  slotId: string;
  generation: number;
  teacherId: string;
  learnerId: string;
  status: "booked" | "pending_confirmation" | "completed" | "cancelled";
  startsAt: string;
  endsAt: string;
  createdAt: string;
  cancelledAt?: string;
  cancelledBy?: string;
};
export type CalendarSnapshot = {
  viewer: BookingParticipant;
  people: BookingParticipant[];
  slots: TeachingSlot[];
  bookings: LessonBooking[];
  warning?: boolean;
  notifications?: CalendarNotification[];
  proposals?: RescheduleProposal[];
  confirmations?: CompletionConfirmation[];
  reports?: NoShowReport[];
};
export interface CalendarDataProvider {
  readonly now: string;
  load(signal?: AbortSignal): Promise<CalendarSnapshot>;
  createTeachingSlot(input: SlotDraft): Promise<TeachingSlot>;
  reset(): Promise<void>;
  lifecycle(command: LifecycleCommand): Promise<void>;
  markNotificationRead(id: string, recipientId: string): Promise<void>;
  bookSlot(slotId: string, version: number): Promise<LessonBooking>;
  cancelBooking(bookingId: string, generation: number): Promise<void>;
}

export type SlotDraft = {
  skill: string;
  date: string;
  time: string;
  duration: number;
  description: string;
};
export type CalendarFilters = {
  skill: string;
  search: string;
  date: string;
  duration: string;
  language: string;
};

export type MyRole = "all" | "teach" | "learn";
export type MockState = {
  notifications?: CalendarNotification[];
  proposals?: RescheduleProposal[];
  confirmations?: CompletionConfirmation[];
  reports?: NoShowReport[];
  slots: TeachingSlot[];
  bookings: LessonBooking[];
  slotStates: {
    id: string;
    version: number;
    status: "open" | "booked";
    currentBookingId?: string | undefined;
    startsAt: string;
    endsAt: string;
  }[];
};

export type RescheduleProposal = {
  id: string;
  bookingId: string;
  generation: number;
  proposerId: string;
  recipientId: string;
  originalStart: string;
  originalEnd: string;
  proposedStart: string;
  proposedEnd: string;
  createdAt: string;
  expiresAt: string;
  status: "pending" | "accepted" | "rejected" | "expired";
  resolvedAt?: string;
};
export type CompletionConfirmation = {
  bookingId: string;
  generation: number;
  participantId: string;
  confirmedAt: string;
  state: "confirmed";
};
export type NoShowReport = {
  id: string;
  bookingId: string;
  generation: number;
  reporterId: string;
  reportedId: string;
  createdAt: string;
  status: "reported";
};
export type LifecycleCommand = { bookingId: string; generation: number; actorId: string } & (
  | { action: "propose"; start: string; end: string }
  | { action: "accept" | "reject"; proposalId: string }
  | { action: "confirm" | "noShow" }
);

export type CalendarEventType =
  | "bookingCreated"
  | "bookingCancelled"
  | "rescheduleProposed"
  | "rescheduleAccepted"
  | "rescheduleRejected"
  | "completionRequested"
  | "noShowReported"
  | "lessonReminder";
export type CalendarNotification = {
  id: string;
  recipientId: string;
  category: "booking" | "cancellation" | "rescheduling" | "completion" | "noShow" | "reminder";
  eventType: CalendarEventType;
  bookingId: string;
  bookingGeneration: number;
  slotId: string;
  relatedProposalId?: string;
  createdAt: string;
  readAt?: string;
  scheduledFor?: string;
  deduplicationKey: string;
  source: "calendar-v2-mock";
};
