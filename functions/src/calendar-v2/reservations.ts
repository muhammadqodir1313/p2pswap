import { type Firestore, type Transaction } from "firebase-admin/firestore";
import { hash } from "../chat-keys";
import { PATHS, POLICY, type Reservation, type ReservationDay, type WritePlan } from "./contracts";
import type { Context } from "./access";
import { fail, identifier, interval, milliseconds, positive } from "./validation";

const DAY = 86_400_000;
export function reservationKey(r: Reservation): string {
  return hash([r.uid, r.resourceType, r.resourceId, r.generation]);
}
export function reservationDays(r: Reservation): string[] {
  validate(r);
  const from = Math.floor(milliseconds(r.startsAt) / DAY) * DAY;
  const until = milliseconds(r.endsAt) + POLICY.bufferMs;
  const days: string[] = [];
  for (let day = from; day < until; day += DAY) days.push(new Date(day).toISOString().slice(0, 10));
  if (days.length > 2) fail("invalid-reservation-range");
  return days;
}
function validate(r: Reservation) {
  if (!r || typeof r !== "object") fail("invalid-reservation");
  identifier(r.uid);
  identifier(r.resourceId);
  interval(r);
  positive(r.generation);
  positive(r.revision);
  positive(r.scheduleRevision);
  if (!["slot", "booking"].includes(r.resourceType)) fail("invalid-reservation");
}
function identical(a: Reservation, b: Reservation) {
  return (
    reservationKey(a) === reservationKey(b) &&
    a.revision === b.revision &&
    a.scheduleRevision === b.scheduleRevision &&
    milliseconds(a.startsAt) === milliseconds(b.startsAt) &&
    milliseconds(a.endsAt) === milliseconds(b.endsAt)
  );
}
export function overlaps(a: Reservation, b: Reservation) {
  return (
    milliseconds(a.startsAt) < milliseconds(b.endsAt) + POLICY.bufferMs &&
    milliseconds(a.endsAt) + POLICY.bufferMs > milliseconds(b.startsAt)
  );
}
/** Both participants and every old/new UTC day must be included in ONE plan.
 * Published teaching availability already reserves its teacher. Booking upgrades
 * that reservation via an exact release/acquire, rather than reserving it twice.
 */
export async function prepareReservations(
  tx: Transaction,
  db: Firestore,
  ctx: Context,
  release: Reservation[],
  acquire: Reservation[],
): Promise<WritePlan> {
  const touched = new Map<string, { uid: string; day: string }>();
  for (const items of [release, acquire]) {
    items.forEach(validate);
    if (items.length > 4 || new Set(items.map(reservationKey)).size !== items.length)
      fail("invalid-reservation-batch");
    for (const r of items)
      for (const day of reservationDays(r)) touched.set(hash([r.uid, day]), { uid: r.uid, day });
  }
  for (const r of acquire) if (milliseconds(r.startsAt) <= ctx.now) fail("past-reservation");
  // A replacement cannot rewind revisions or pretend to belong to another generation.
  for (const r of acquire) {
    const old = release.find((v) => reservationKey(v) === reservationKey(r));
    if (old && (r.revision <= old.revision || r.scheduleRevision < old.scheduleRevision))
      fail("stale-reservation");
  }
  const refs = [...touched.keys()].sort().map((id) => db.collection(PATHS.reservations).doc(id));
  if (!refs.length) return () => {};
  const snapshots = await tx.getAll(...refs);
  const updates: { ref: (typeof refs)[number]; data: ReservationDay }[] = [];
  for (const snap of snapshots) {
    const target = touched.get(snap.id)!;
    const data = snap.data() as ReservationDay | undefined;
    if (
      data &&
      (data.schemaVersion !== 2 ||
        data.uid !== target.uid ||
        data.day !== target.day ||
        !Array.isArray(data.entries) ||
        data.entries.length > 128 ||
        !Number.isSafeInteger(data.revision) ||
        data.revision < 1 ||
        data.revision >= Number.MAX_SAFE_INTEGER)
    )
      fail("invalid-reservation-day");
    const entries = data?.entries ?? [];
    for (const e of entries)
      if (e.uid !== target.uid || !reservationDays(e).includes(target.day))
        fail("invalid-reservation-day");
    if (new Set(entries.map(reservationKey)).size !== entries.length)
      fail("invalid-reservation-day");
    if (entries.some((entry, i) => entries.slice(i + 1).some((other) => overlaps(entry, other))))
      fail("invalid-reservation-day");
    const remove = release.filter(
      (r) => r.uid === target.uid && reservationDays(r).includes(target.day),
    );
    for (const r of remove) if (!entries.some((e) => identical(e, r))) fail("stale-reservation");
    const next = entries.filter(
      (e) => !remove.some((r) => reservationKey(r) === reservationKey(e)),
    );
    for (const r of acquire.filter(
      (r) => r.uid === target.uid && reservationDays(r).includes(target.day),
    )) {
      if (next.some((e) => overlaps(e, r))) fail("schedule-conflict");
      next.push(r);
    }
    if (next.length > 128) fail("reservation-capacity", "resource-exhausted");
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
    for (const { ref, data } of updates) tx.set(ref, data);
  };
}
