import { type Firestore, Timestamp } from "firebase-admin/firestore";
import {
  classId as parseClassId,
  classroomError,
  invalid,
  oneOf,
  optionalText,
  uid as parseUid,
} from "./policy";

/**
 * Attendance (phase 7, founder decision 7 December 2026), inside the group only: a teacher marks
 * each active student for a lesson day. It does not read or write Calendar data, and it never
 * feeds XP, gems, PeerPoints, mastery or profiles.
 *
 * One document per day: `classrooms/{id}/attendance/{YYYY-MM-DD}` (backend only, like the rest of
 * the group). Saving replaces the day's marks; saving no marks deletes the day.
 */

type Data = Record<string, unknown>;
export const attendanceStatuses = ["present", "late", "absent", "excused"] as const;
export type AttendanceStatus = (typeof attendanceStatuses)[number];
export const attendancePolicy = { listDays: 30, pastDays: 366, note: 120, maxMarks: 260 };

const dayMs = 86_400_000;
const tashkentDay = (at: number) => new Date(at + 5 * 3_600_000).toISOString().slice(0, 10);

/** A real calendar date, YYYY-MM-DD, not after today in Tashkent and at most a year back. */
export function attendanceDate(raw: unknown, now: number) {
  if (typeof raw !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) throw invalid("date");
  const at = Date.parse(raw + "T00:00:00Z");
  if (Number.isNaN(at) || new Date(at).toISOString().slice(0, 10) !== raw) throw invalid("date");
  const today = Date.parse(tashkentDay(now) + "T00:00:00Z");
  if (at > today || at < today - attendancePolicy.pastDays * dayMs) throw invalid("date");
  return raw;
}

export function parseMarks(raw: unknown) {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) throw invalid("marks");
  const entries = Object.entries(raw as Data);
  if (entries.length > attendancePolicy.maxMarks) throw invalid("marks");
  return Object.fromEntries(
    entries.map(([key, value]) => [parseUid(key), oneOf(value, attendanceStatuses, "marks")]),
  ) as Record<string, AttendanceStatus>;
}

const body = (raw: unknown): Data => {
  if (raw === undefined || raw === null) return {};
  if (typeof raw !== "object" || Array.isArray(raw)) throw invalid();
  return raw as Data;
};

/** Teacher (owner or active co-teacher) of an active group: saves or clears one day. */
export async function saveAttendance(db: Firestore, uid: string, raw: unknown, now = Date.now()) {
  const data = body(raw);
  const id = parseClassId(data.classId);
  const date = attendanceDate(data.date, now);
  const note = optionalText(data.note, "note", attendancePolicy.note);
  const marks = parseMarks(data.marks ?? {});
  const room = db.collection("classrooms").doc(id);
  const day = room.collection("attendance").doc(date);
  await db.runTransaction(async (tx) => {
    const [roomSnap, member] = await tx.getAll(room, room.collection("members").doc(uid));
    if (
      !roomSnap.exists ||
      roomSnap.get("state") === "deleting" ||
      member.get("state") !== "active"
    )
      throw classroomError("not-found", "classroom");
    if (!["owner", "coteacher"].includes(member.get("role") as string))
      throw classroomError("permission-denied", "role");
    if (roomSnap.get("state") !== "active")
      throw classroomError("failed-precondition", "class_state");
    const students = Object.keys(marks);
    const snaps = students.length
      ? await tx.getAll(...students.map((s) => room.collection("members").doc(s)))
      : [];
    for (const snap of snaps)
      if (snap.get("role") !== "student" || snap.get("state") !== "active")
        throw invalid("student");
    const at = Timestamp.fromMillis(now);
    if (students.length)
      tx.set(day, { schemaVersion: 1, date, note, marks, updatedAt: at, updatedBy: uid });
    else tx.delete(day);
    tx.create(room.collection("audit").doc(), {
      schemaVersion: 1,
      at,
      type: students.length ? "attendance_saved" : "attendance_cleared",
      actorUid: uid,
      date,
    });
  });
  return { classId: id, date, marked: Object.keys(marks).length };
}

/** Latest 30 days. Teachers get every mark and the active roster; a student only their own. */
export async function listAttendance(db: Firestore, uid: string, raw: unknown) {
  const id = parseClassId(body(raw).classId);
  const room = db.collection("classrooms").doc(id);
  const [roomSnap, member] = await db.getAll(room, room.collection("members").doc(uid));
  if (!roomSnap.exists || roomSnap.get("state") === "deleting" || member.get("state") !== "active")
    throw classroomError("not-found", "classroom");
  const teacher = ["owner", "coteacher"].includes(member.get("role") as string);
  const days = await room
    .collection("attendance")
    .orderBy("date", "desc")
    .limit(attendancePolicy.listDays)
    .get();
  const marksOf = (doc: (typeof days.docs)[number]) =>
    (doc.get("marks") as Record<string, AttendanceStatus> | undefined) ?? {};
  if (!teacher)
    return {
      role: "student" as const,
      days: days.docs.map((doc) => ({
        date: doc.id,
        note: (doc.get("note") as string) ?? "",
        status: marksOf(doc)[uid] ?? null,
      })),
    };
  const roster = await room
    .collection("members")
    .where("role", "==", "student")
    .where("state", "==", "active")
    .limit(attendancePolicy.maxMarks)
    .get();
  return {
    role: "teacher" as const,
    roster: roster.docs
      .map((doc) => ({ uid: doc.id, displayName: (doc.get("displayName") as string) ?? "" }))
      .sort((a, b) => a.displayName.localeCompare(b.displayName)),
    days: days.docs.map((doc) => ({
      date: doc.id,
      note: (doc.get("note") as string) ?? "",
      marks: marksOf(doc),
    })),
  };
}
