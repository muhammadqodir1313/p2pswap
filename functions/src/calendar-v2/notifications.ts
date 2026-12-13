import type { Firestore, Transaction } from "firebase-admin/firestore";
import { hash } from "../chat-keys";
import {
  PATHS,
  EVENT_TYPES,
  type Booking,
  type CalendarNotice,
  type EventType,
  type OutboxEvent,
  type WritePlan,
} from "./contracts";
import { participant, type Context } from "./access";
import { fail, identifier, milliseconds, positive } from "./validation";
import { requireFoundationEnvironment, type FoundationOptions } from "./transactions";
import { Timestamp } from "firebase-admin/firestore";

function recipients(booking: Booking, actor: string | null, eventType: EventType) {
  if (eventType === "lessonReminder") {
    if (actor !== null) fail("invalid-event");
    return [...booking.participantIds];
  }
  if (!actor) return fail("invalid-event");
  participant(booking, actor, booking.generation, booking.scheduleRevision);
  if (eventType === "bookingCreated" && actor !== booking.learnerId) fail("invalid-event");
  return booking.participantIds.filter((uid) => uid !== actor);
}
export function outboxIntent(
  ctx: Context,
  bookingId: string,
  booking: Booking,
  eventType: Exclude<EventType, "lessonReminder">,
  relatedProposalId: string | null = null,
): OutboxEvent {
  identifier(bookingId);
  participant(booking, ctx.uid, booking.generation, booking.scheduleRevision);
  if (!EVENT_TYPES.includes(eventType)) fail("invalid-event");
  if (eventType.startsWith("reschedule") && !relatedProposalId) fail("missing-proposal");
  if (relatedProposalId) identifier(relatedProposalId);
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
export function eventKey(event: OutboxEvent) {
  return hash([
    event.bookingId,
    event.generation,
    event.scheduleRevision,
    event.eventType,
    event.relatedProposalId,
    event.actorId,
    event.scheduledFor?.toMillis() ?? null,
  ]);
}
export async function prepareOutbox(
  tx: Transaction,
  db: Firestore,
  event: OutboxEvent,
): Promise<WritePlan> {
  const ref = db.collection(PATHS.outbox).doc(eventKey(event));
  const snap = await tx.get(ref);
  if (snap.exists) {
    const old = snap.data() as OutboxEvent;
    if (
      eventKey(old) !== ref.id ||
      JSON.stringify(old.recipientIds) !== JSON.stringify(event.recipientIds)
    )
      fail("invalid-event-state");
    return () => {};
  }
  return () => tx.create(ref, event);
}
export async function prepareNoticeRead(
  tx: Transaction,
  db: Firestore,
  ctx: Context,
  noticeId: string,
): Promise<WritePlan> {
  identifier(noticeId);
  const ref = db.collection(PATHS.notices(ctx.uid)).doc(noticeId);
  const snap = await tx.get(ref);
  if (
    !snap.exists ||
    snap.get("schemaVersion") !== 2 ||
    snap.get("source") !== "calendar-v2" ||
    snap.get("recipientId") !== ctx.uid
  )
    fail("notice-unavailable", "permission-denied");
  const readAt = snap.get("readAt");
  if (readAt !== null) {
    milliseconds(readAt);
    return () => {};
  }
  return () => tx.update(ref, { readAt: ctx.at });
}
/** Explicitly invoked emulator worker, no trigger/scheduler/onCall registration. */
export async function processOutbox(
  db: Firestore,
  eventId: string,
  options: FoundationOptions = {},
) {
  requireFoundationEnvironment(db, options.env);
  identifier(eventId);
  return db.runTransaction(async (tx) => {
    const at = Timestamp.fromMillis((options.clock ?? Date.now)());
    const ref = db.collection(PATHS.outbox).doc(eventId);
    const snap = await tx.get(ref);
    if (!snap.exists) fail("event-unavailable");
    const event = snap.data() as OutboxEvent;
    if (
      event.schemaVersion !== 2 ||
      !EVENT_TYPES.includes(event.eventType) ||
      eventKey(event) !== eventId ||
      !["pending", "processed", "suppressed"].includes(event.state)
    )
      fail("invalid-event");
    identifier(event.bookingId);
    positive(event.generation);
    positive(event.scheduleRevision);
    milliseconds(event.createdAt);
    const booking = (await tx.get(db.collection(PATHS.bookings).doc(event.bookingId))).data() as
      Booking | undefined;
    if (!booking) fail("booking-unavailable");
    participant(booking, booking.teacherId, booking.generation);
    const expected = recipients(booking, event.actorId, event.eventType);
    if (JSON.stringify(expected) !== JSON.stringify(event.recipientIds))
      fail("invalid-event-recipient");
    if (event.state !== "pending") return { state: event.state };
    let obsolete =
      booking.generation !== event.generation ||
      booking.scheduleRevision !== event.scheduleRevision;
    if (event.eventType === "lessonReminder") {
      const start = milliseconds(booking.startsAt);
      obsolete ||=
        booking.state !== "booked" ||
        event.scheduledFor?.toMillis() !== start ||
        at.toMillis() < start - 900_000 ||
        at.toMillis() >= start;
    }
    if (event.eventType.startsWith("reschedule")) {
      if (!event.relatedProposalId) fail("missing-proposal");
      const p = (
        await tx.get(db.collection(PATHS.proposals).doc(identifier(event.relatedProposalId)))
      ).data();
      if (
        !p ||
        p.bookingId !== event.bookingId ||
        p.generation !== event.generation ||
        (event.eventType === "rescheduleProposed" ? p.proposerId : p.recipientId) !== event.actorId
      )
        fail("invalid-proposal-event");
      const expectedState =
        event.eventType === "rescheduleProposed"
          ? "pending"
          : event.eventType === "rescheduleAccepted"
            ? "accepted"
            : "rejected";
      obsolete ||=
        p.state !== expectedState ||
        (expectedState === "pending" && milliseconds(p.expiresAt) <= at.toMillis());
    }
    if (event.eventType === "completionRequested")
      obsolete ||= booking.confirmedBy.includes(expected[0]);
    if (event.eventType !== "bookingCancelled") obsolete ||= booking.state === "cancelled";
    const notices = event.recipientIds.map((uid) =>
      db.collection(PATHS.notices(identifier(uid))).doc(`cv2_${eventId}`),
    );
    const prior = await tx.getAll(...notices);
    for (const previous of prior)
      if (
        previous.exists &&
        (previous.get("eventId") !== eventId ||
          previous.get("source") !== "calendar-v2" ||
          previous.get("recipientId") !== previous.ref.parent.parent?.id)
      )
        fail("invalid-notice-state");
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
          } satisfies CalendarNotice);
        }
    const state = obsolete ? "suppressed" : "processed";
    tx.update(ref, { state, processedAt: at });
    return { state };
  });
}
