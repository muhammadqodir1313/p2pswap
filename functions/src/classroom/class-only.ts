import { type Firestore, Timestamp } from "firebase-admin/firestore";
import { classId as parseClassId, classroomError } from "./policy";

/**
 * Class-only mode (phase 6, founder decision 7 December 2026): a group's owner can switch it on,
 * and then every active student of that group is
 * - hidden from Discover: `profiles/{uid}.class_only` is true, and Firestore Rules refuse that
 *   profile to anyone who is not the student or one of their class-only teachers;
 * - reachable in chat only by the teachers (owner and active co-teachers) of their class-only
 *   groups, and only after the student accepts.
 *
 * The truth is `classroom_guard/{uid}` (backend only): the class-only groups and the teachers
 * allowed to see and message the student. It is recomputed from the memberships, never patched,
 * so every hook just calls `syncStudent` or `syncGroup` after its own transaction.
 */

type Data = Record<string, unknown>;
const shielding = new Set(["active", "archived", "frozen"]);
const maxGroups = 30;

export function guardRef(db: Firestore, uid: string) {
  return db.collection("classroom_guard").doc(uid);
}

/** What the guard should be for one student, read from their memberships. */
async function desired(db: Firestore, uid: string) {
  const index = await db
    .collection("profiles")
    .doc(uid)
    .collection("classroom_index")
    .where("role", "==", "student")
    .limit(maxGroups * 4)
    .get();
  const classIds: string[] = [];
  const allowed = new Set<string>();
  for (const entry of index.docs) {
    if (classIds.length >= maxGroups) break;
    const room = db.collection("classrooms").doc(entry.id);
    const [roomSnap, memberSnap] = await db.getAll(room, room.collection("members").doc(uid));
    if (
      !roomSnap.exists ||
      roomSnap.get("settings.classOnlyMode") !== true ||
      !shielding.has(roomSnap.get("state") as string) ||
      memberSnap.get("role") !== "student" ||
      memberSnap.get("state") !== "active"
    )
      continue;
    classIds.push(entry.id);
    allowed.add(roomSnap.get("ownerUid") as string);
    const coteachers = await room
      .collection("members")
      .where("role", "==", "coteacher")
      .where("state", "==", "active")
      .limit(10)
      .get();
    for (const doc of coteachers.docs) allowed.add(doc.id);
  }
  allowed.delete(uid);
  return { classIds: classIds.sort(), allowed: [...allowed].sort() };
}

/** Recomputes one student's guard and the `class_only` mirror on their profile. */
export async function syncStudent(db: Firestore, uid: string, now = Date.now()) {
  const next = await desired(db, uid);
  const profile = db.collection("profiles").doc(uid);
  const guard = guardRef(db, uid);
  const at = Timestamp.fromMillis(now);
  await db.runTransaction(async (tx) => {
    const [profileSnap, guardSnap] = await tx.getAll(profile, guard);
    const on = next.classIds.length > 0;
    if (on)
      tx.set(guard, {
        schemaVersion: 1,
        classIds: next.classIds,
        allowed: next.allowed,
        since: guardSnap.get("since") ?? at,
        updatedAt: at,
      });
    else if (guardSnap.exists) tx.delete(guard);
    // The profile may not exist for a synthetic account; Classroom never creates profiles.
    if (profileSnap.exists && profileSnap.get("class_only") !== on)
      tx.update(profile, { class_only: on });
  });
  return { uid, classOnly: next.classIds.length > 0 };
}

/** Recomputes every student of a group (at most 260 members), for example after a toggle. */
export async function syncGroup(db: Firestore, classId: string, now = Date.now()) {
  const students = await db
    .collection("classrooms")
    .doc(classId)
    .collection("members")
    .where("role", "==", "student")
    .limit(260)
    .get();
  for (const doc of students.docs) await syncStudent(db, doc.id, now);
  return students.size;
}

/** Re-syncs a group's students only when the group is in class-only mode (the cheap case). */
export async function syncIfShielded(db: Firestore, raw: unknown, now = Date.now()) {
  const id = (raw as Data | null)?.classId;
  if (typeof id !== "string" || !/^[a-f0-9]{32}$/.test(id)) return 0;
  const room = await db.collection("classrooms").doc(id).get();
  if (room.get("settings.classOnlyMode") !== true) return 0;
  return syncGroup(db, id, now);
}

/** Owner only: switches class-only mode for the group, then re-syncs its students. */
export async function setClassOnly(db: Firestore, uid: string, raw: unknown, now = Date.now()) {
  const data = (raw ?? {}) as Data;
  const classId = parseClassId(data.classId);
  if (typeof data.enabled !== "boolean") throw classroomError("invalid-argument", "enabled");
  const enabled = data.enabled;
  const room = db.collection("classrooms").doc(classId);
  await db.runTransaction(async (tx) => {
    const [roomSnap, member] = await tx.getAll(room, room.collection("members").doc(uid));
    if (!roomSnap.exists || !member.exists || member.get("state") !== "active")
      throw classroomError("not-found", "classroom");
    if (member.get("role") !== "owner") throw classroomError("permission-denied", "role");
    if (roomSnap.get("state") !== "active")
      throw classroomError("failed-precondition", "class_state");
    if (roomSnap.get("settings.classOnlyMode") === enabled) return;
    const at = Timestamp.fromMillis(now);
    tx.update(room, { "settings.classOnlyMode": enabled, updatedAt: at });
    tx.create(room.collection("audit").doc(), {
      schemaVersion: 1,
      at,
      type: enabled ? "class_only_on" : "class_only_off",
      actorUid: uid,
    });
  });
  const students = await syncGroup(db, classId, now);
  return { classId, classOnlyMode: enabled, students };
}

/** Removes a purged group's trace: re-sync the students it had (the members are gone by then). */
export async function syncUids(db: Firestore, uids: Iterable<string>, now = Date.now()) {
  for (const uid of new Set(uids)) await syncStudent(db, uid, now);
}
