"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.guardRef = guardRef;
exports.syncStudent = syncStudent;
exports.syncGroup = syncGroup;
exports.syncIfShielded = syncIfShielded;
exports.setClassOnly = setClassOnly;
exports.syncUids = syncUids;
const firestore_1 = require("firebase-admin/firestore");
const policy_1 = require("./policy");
const shielding = new Set(["active", "archived", "frozen"]);
const maxGroups = 30;
function guardRef(db, uid) {
    return db.collection("classroom_guard").doc(uid);
}
/** What the guard should be for one student, read from their memberships. */
async function desired(db, uid) {
    const index = await db
        .collection("profiles")
        .doc(uid)
        .collection("classroom_index")
        .where("role", "==", "student")
        .limit(maxGroups * 4)
        .get();
    const classIds = [];
    const allowed = new Set();
    for (const entry of index.docs) {
        if (classIds.length >= maxGroups)
            break;
        const room = db.collection("classrooms").doc(entry.id);
        const [roomSnap, memberSnap] = await db.getAll(room, room.collection("members").doc(uid));
        if (!roomSnap.exists ||
            roomSnap.get("settings.classOnlyMode") !== true ||
            !shielding.has(roomSnap.get("state")) ||
            memberSnap.get("role") !== "student" ||
            memberSnap.get("state") !== "active")
            continue;
        classIds.push(entry.id);
        allowed.add(roomSnap.get("ownerUid"));
        const coteachers = await room
            .collection("members")
            .where("role", "==", "coteacher")
            .where("state", "==", "active")
            .limit(10)
            .get();
        for (const doc of coteachers.docs)
            allowed.add(doc.id);
    }
    allowed.delete(uid);
    return { classIds: classIds.sort(), allowed: [...allowed].sort() };
}
/** Recomputes one student's guard and the `class_only` mirror on their profile. */
async function syncStudent(db, uid, now = Date.now()) {
    const next = await desired(db, uid);
    const profile = db.collection("profiles").doc(uid);
    const guard = guardRef(db, uid);
    const at = firestore_1.Timestamp.fromMillis(now);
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
        else if (guardSnap.exists)
            tx.delete(guard);
        // The profile may not exist for a synthetic account; Classroom never creates profiles.
        if (profileSnap.exists && profileSnap.get("class_only") !== on)
            tx.update(profile, { class_only: on });
    });
    return { uid, classOnly: next.classIds.length > 0 };
}
/** Recomputes every student of a group (at most 260 members), for example after a toggle. */
async function syncGroup(db, classId, now = Date.now()) {
    const students = await db
        .collection("classrooms")
        .doc(classId)
        .collection("members")
        .where("role", "==", "student")
        .limit(260)
        .get();
    for (const doc of students.docs)
        await syncStudent(db, doc.id, now);
    return students.size;
}
/** Re-syncs a group's students only when the group is in class-only mode (the cheap case). */
async function syncIfShielded(db, raw, now = Date.now()) {
    const id = raw?.classId;
    if (typeof id !== "string" || !/^[a-f0-9]{32}$/.test(id))
        return 0;
    const room = await db.collection("classrooms").doc(id).get();
    if (room.get("settings.classOnlyMode") !== true)
        return 0;
    return syncGroup(db, id, now);
}
/** Owner only: switches class-only mode for the group, then re-syncs its students. */
async function setClassOnly(db, uid, raw, now = Date.now()) {
    const data = (raw ?? {});
    const classId = (0, policy_1.classId)(data.classId);
    if (typeof data.enabled !== "boolean")
        throw (0, policy_1.classroomError)("invalid-argument", "enabled");
    const enabled = data.enabled;
    const room = db.collection("classrooms").doc(classId);
    await db.runTransaction(async (tx) => {
        const [roomSnap, member] = await tx.getAll(room, room.collection("members").doc(uid));
        if (!roomSnap.exists || !member.exists || member.get("state") !== "active")
            throw (0, policy_1.classroomError)("not-found", "classroom");
        if (member.get("role") !== "owner")
            throw (0, policy_1.classroomError)("permission-denied", "role");
        if (roomSnap.get("state") !== "active")
            throw (0, policy_1.classroomError)("failed-precondition", "class_state");
        if (roomSnap.get("settings.classOnlyMode") === enabled)
            return;
        const at = firestore_1.Timestamp.fromMillis(now);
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
async function syncUids(db, uids, now = Date.now()) {
    for (const uid of new Set(uids))
        await syncStudent(db, uid, now);
}
//# sourceMappingURL=class-only.js.map