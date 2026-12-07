"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.similarityPolicy = void 0;
exports.shingles = shingles;
exports.jaccard = jaccard;
exports.similarPairs = similarPairs;
exports.checkSimilarity = checkSimilarity;
const policy_1 = require("./policy");
/**
 * Similarity hints (phase 7, founder decision 7 December 2026): for one practical task, the
 * teacher sees pairs of students whose latest turned-in text and code are near-identical. It is a
 * hint for a conversation, never a grade, penalty or record: nothing is stored, and students are
 * not told. Files and links are not compared; renamed variables or reordered code lower the score.
 */
exports.similarityPolicy = { k: 5, minShingles: 8, threshold: 0.6, maxPairs: 20 };
const maxChars = 20_000;
const maxStudents = 260;
/** Overlapping runs of k tokens (words, numbers or single symbols), case and spacing ignored. */
function shingles(input, k = exports.similarityPolicy.k) {
    const tokens = input
        .slice(0, maxChars)
        .normalize("NFKC")
        .toLowerCase()
        .match(/[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu) ?? [];
    const out = new Set();
    for (let i = 0; i + k <= tokens.length; i++)
        out.add(tokens.slice(i, i + k).join(" "));
    return out;
}
function jaccard(a, b) {
    const [small, large] = a.size < b.size ? [a, b] : [b, a];
    let both = 0;
    for (const item of small)
        if (large.has(item))
            both++;
    const union = a.size + b.size - both;
    return union ? both / union : 0;
}
/** Pairs at or above the threshold, highest first; too-short work is skipped, not compared. */
function similarPairs(items) {
    const sets = items
        .map((item) => ({ uid: item.uid, set: shingles(item.text) }))
        .filter((item) => item.set.size >= exports.similarityPolicy.minShingles);
    const pairs = [];
    for (let i = 0; i < sets.length; i++)
        for (let j = i + 1; j < sets.length; j++) {
            const score = jaccard(sets[i].set, sets[j].set);
            if (score >= exports.similarityPolicy.threshold)
                pairs.push({ a: sets[i].uid, b: sets[j].uid, score: Math.round(score * 100) / 100 });
        }
    pairs.sort((x, y) => y.score - x.score);
    return { compared: sets.length, pairs: pairs.slice(0, exports.similarityPolicy.maxPairs) };
}
/** Teacher only: hints for one practical task's latest turned-in versions. */
async function checkSimilarity(db, uid, raw) {
    const data = (raw ?? {});
    const id = (0, policy_1.classId)(data.classId);
    if (typeof data.assignmentId !== "string" || !/^[a-f0-9]{32}$/.test(data.assignmentId))
        throw (0, policy_1.invalid)("assignmentId");
    const aid = data.assignmentId;
    const room = db.collection("classrooms").doc(id);
    const [roomSnap, member, assignment] = await db.getAll(room, room.collection("members").doc(uid), room.collection("assignments").doc(aid));
    if (!roomSnap.exists || roomSnap.get("state") === "deleting" || member.get("state") !== "active")
        throw (0, policy_1.classroomError)("not-found", "classroom");
    if (!["owner", "coteacher"].includes(member.get("role")))
        throw (0, policy_1.classroomError)("permission-denied", "role");
    if (!assignment.exists || assignment.get("state") === "deleted")
        throw (0, policy_1.classroomError)("not-found", "assignment");
    if (assignment.get("kind") === "learning_lesson")
        throw (0, policy_1.classroomError)("failed-precondition", "kind");
    const subs = (await room.collection("submissions").where("assignmentId", "==", aid).limit(maxStudents).get()).docs.filter((doc) => doc.get("state") !== "draft" && doc.get("version") >= 1);
    const refs = subs.flatMap((doc) => [
        doc.ref.collection("versions").doc(String(doc.get("version"))),
        room.collection("members").doc(doc.get("studentUid")),
    ]);
    const snaps = refs.length ? await db.getAll(...refs) : [];
    const names = new Map();
    const items = subs.flatMap((doc, i) => {
        const version = snaps[i * 2];
        const student = doc.get("studentUid");
        names.set(student, snaps[i * 2 + 1]?.get("displayName") ?? "");
        if (!version?.exists)
            return [];
        const text = [version.get("text"), version.get("code")]
            .filter((part) => typeof part === "string")
            .join("\n");
        return [{ uid: student, text }];
    });
    const { compared, pairs } = similarPairs(items);
    const who = (student) => ({ uid: student, displayName: names.get(student) ?? "" });
    return {
        classId: id,
        assignmentId: aid,
        turnedIn: items.length,
        compared,
        pairs: pairs.map((pair) => ({ a: who(pair.a), b: who(pair.b), score: pair.score })),
    };
}
//# sourceMappingURL=similarity.js.map