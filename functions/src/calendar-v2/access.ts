import {
  Timestamp,
  type Firestore,
  type Transaction,
  type DocumentData,
} from "firebase-admin/firestore";
import type { CallableRequest } from "firebase-functions/v2/https";
import { chatPairKey } from "../chat-keys";
import { fail, identifier, milliseconds, positive } from "./validation";
import type { Booking, Discovery, Slot } from "./contracts";

export function context(auth: CallableRequest["auth"], clock: () => number = Date.now) {
  if (!auth) return fail("authentication-required", "unauthenticated");
  const uid = identifier(auth.uid),
    now = clock();
  if (!Number.isSafeInteger(now) || now < 0) return fail("invalid-server-clock");
  return { uid, now, at: Timestamp.fromMillis(now) };
}
export type Context = ReturnType<typeof context>;
export function eligibleProfile(data: DocumentData | undefined, uid: string, onboarding: boolean) {
  if (
    !data ||
    data.id !== uid ||
    data.is_active !== true ||
    data.is_demo === true ||
    (onboarding && data.onboarding_status !== "completed")
  )
    fail("profile-ineligible", "permission-denied");
  return data!;
}
export function teachableSkill(profile: DocumentData, skill: unknown): string {
  if (
    typeof skill !== "string" ||
    !skill.trim() ||
    skill.length > 80 ||
    !Array.isArray(profile.teach) ||
    !profile.teach.includes(skill)
  )
    return fail("skill-ineligible", "permission-denied");
  return skill;
}
/** This is used only for discovery/new booking, never to cancel an existing booking on block. */
export async function requireContact(tx: Transaction, db: Firestore, a: string, b: string) {
  identifier(a);
  identifier(b);
  if (a === b) return;
  const pair = db.doc(`chat_pairs/${chatPairKey(a, b)}`);
  const [p, left, right] = await tx.getAll(
    pair,
    db.doc(`profiles/${a}/chat_blocks/${b}`),
    db.doc(`profiles/${b}/chat_blocks/${a}`),
  );
  if (p.exists) {
    const data = p.data()!;
    if (
      JSON.stringify(data.participantIds) !== JSON.stringify([a, b].sort()) ||
      !Array.isArray(data.blockedBy) ||
      data.blockedBy.length
    )
      fail("contact-unavailable", "permission-denied");
  }
  for (const [snap, peer] of [
    [left, b],
    [right, a],
  ] as const)
    if (snap.exists && (snap.get("peerUid") !== peer || snap.get("blocked") !== false))
      fail("contact-unavailable", "permission-denied");
}
export function participant(
  booking: Booking,
  uid: string,
  generation: number,
  scheduleRevision?: number,
) {
  identifier(uid);
  if (
    booking.schemaVersion !== 2 ||
    booking.teacherId === booking.learnerId ||
    JSON.stringify(booking.participantIds) !==
      JSON.stringify([booking.teacherId, booking.learnerId].sort()) ||
    !booking.participantIds.includes(uid)
  )
    fail("booking-unavailable", "permission-denied");
  if (
    booking.generation !== positive(generation) ||
    (scheduleRevision !== undefined && booking.scheduleRevision !== positive(scheduleRevision))
  )
    fail("stale-booking");
}
export function recipient(proposal: { recipientId: string }, uid: string) {
  if (proposal.recipientId !== uid) fail("recipient-required", "permission-denied");
}
export function sanitizeDiscovery(slotId: string, slot: Slot, profile: DocumentData): Discovery {
  identifier(slotId);
  identifier(slot.teacherId);
  eligibleProfile(profile, slot.teacherId, true);
  teachableSkill(profile, slot.skill);
  if (
    slot.schemaVersion !== 2 ||
    slot.state !== "open" ||
    slot.currentBookingId !== null ||
    slot.capacity !== 1
  )
    fail("slot-unavailable");
  milliseconds(slot.startsAt);
  milliseconds(slot.endsAt);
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
          .filter((v: unknown) => typeof v === "string" && v.length <= 80)
          .slice(0, 30)
      : [],
    state: "open",
    startsAt: slot.startsAt,
    endsAt: slot.endsAt,
    generation: positive(slot.generation),
    revision: positive(slot.revision),
    scheduleRevision: positive(slot.scheduleRevision),
    createdAt: slot.createdAt,
    updatedAt: slot.updatedAt,
  };
}
