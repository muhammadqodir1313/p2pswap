"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attendancePolicy = exports.attendanceStatuses = void 0;
exports.attendanceDate = attendanceDate;
exports.parseMarks = parseMarks;
exports.saveAttendance = saveAttendance;
exports.listAttendance = listAttendance;
const firestore_1 = require("firebase-admin/firestore");
const policy_1 = require("./policy");
exports.attendanceStatuses = ["present", "late", "absent", "excused"];
exports.attendancePolicy = { listDays: 30, pastDays: 366, note: 120, maxMarks: 260 };
const dayMs = 86_400_000;
const tashkentDay = (at) => new Date(at + 5 * 3_600_000).toISOString().slice(0, 10);
/** A real calendar date, YYYY-MM-DD, not after today in Tashkent and at most a year back. */
function attendanceDate(raw, now) {
    if (typeof raw !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw))
        throw (0, policy_1.invalid)("date");
    const at = Date.parse(raw + "T00:00:00Z");
    if (Number.isNaN(at) || new Date(at).toISOString().slice(0, 10) !== raw)
        throw (0, policy_1.invalid)("date");
    const today = Date.parse(tashkentDay(now) + "T00:00:00Z");
    if (at > today || at < today - exports.attendancePolicy.pastDays * dayMs)
        throw (0, policy_1.invalid)("date");
    return raw;
}
function parseMarks(raw) {
    if (typeof raw !== "object" || raw === null || Array.isArray(raw))
        throw (0, policy_1.invalid)("marks");
    const entries = Object.entries(raw);
    if (entries.length > exports.attendancePolicy.maxMarks)
        throw (0, policy_1.invalid)("marks");
    return Object.fromEntries(entries.map(([key, value]) => [(0, policy_1.uid)(key), (0, policy_1.oneOf)(value, exports.attendanceStatuses, "marks")]));
}
const body = (raw) => {
    if (raw === undefined || raw === null)
        return {};
    if (typeof raw !== "object" || Array.isArray(raw))
        throw (0, policy_1.invalid)();
    return raw;
};
/** Teacher (owner or active co-teacher) of an active group: saves or clears one day. */
async function saveAttendance(db, uid, raw, now = Date.now()) {
    const data = body(raw);
    const id = (0, policy_1.classId)(data.classId);
    const date = attendanceDate(data.date, now);
    const note = (0, policy_1.optionalText)(data.note, "note", exports.attendancePolicy.note);
    const marks = parseMarks(data.marks ?? {});
    const room = db.collection("classrooms").doc(id);
    const day = room.collection("attendance").doc(date);
    await db.runTransaction(async (tx) => {
        const [roomSnap, member] = await tx.getAll(room, room.collection("members").doc(uid));
        if (!roomSnap.exists ||
            roomSnap.get("state") === "deleting" ||
            member.get("state") !== "active")
            throw (0, policy_1.classroomError)("not-found", "classroom");
        if (!["owner", "coteacher"].includes(member.get("role")))
            throw (0, policy_1.classroomError)("permission-denied", "role");
        if (roomSnap.get("state") !== "active")
            throw (0, policy_1.classroomError)("failed-precondition", "class_state");
        const students = Object.keys(marks);
        const snaps = students.length
            ? await tx.getAll(...students.map((s) => room.collection("members").doc(s)))
            : [];
        for (const snap of snaps)
            if (snap.get("role") !== "student" || snap.get("state") !== "active")
                throw (0, policy_1.invalid)("student");
        const at = firestore_1.Timestamp.fromMillis(now);
        if (students.length)
            tx.set(day, { schemaVersion: 1, date, note, marks, updatedAt: at, updatedBy: uid });
        else
            tx.delete(day);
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
async function listAttendance(db, uid, raw) {
    const id = (0, policy_1.classId)(body(raw).classId);
    const room = db.collection("classrooms").doc(id);
    const [roomSnap, member] = await db.getAll(room, room.collection("members").doc(uid));
    if (!roomSnap.exists || roomSnap.get("state") === "deleting" || member.get("state") !== "active")
        throw (0, policy_1.classroomError)("not-found", "classroom");
    const teacher = ["owner", "coteacher"].includes(member.get("role"));
    const days = await room
        .collection("attendance")
        .orderBy("date", "desc")
        .limit(exports.attendancePolicy.listDays)
        .get();
    const marksOf = (doc) => doc.get("marks") ?? {};
    if (!teacher)
        return {
            role: "student",
            days: days.docs.map((doc) => ({
                date: doc.id,
                note: doc.get("note") ?? "",
                status: marksOf(doc)[uid] ?? null,
            })),
        };
    const roster = await room
        .collection("members")
        .where("role", "==", "student")
        .where("state", "==", "active")
        .limit(exports.attendancePolicy.maxMarks)
        .get();
    return {
        role: "teacher",
        roster: roster.docs
            .map((doc) => ({ uid: doc.id, displayName: doc.get("displayName") ?? "" }))
            .sort((a, b) => a.displayName.localeCompare(b.displayName)),
        days: days.docs.map((doc) => ({
            date: doc.id,
            note: doc.get("note") ?? "",
            marks: marksOf(doc),
        })),
    };
}
//# sourceMappingURL=attendance.js.map