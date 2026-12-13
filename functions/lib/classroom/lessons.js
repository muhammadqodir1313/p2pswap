"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formativeCourse = void 0;
exports.resolveLessonRef = resolveLessonRef;
exports.lessonRefOf = lessonRefOf;
exports.readLessonProgress = readLessonProgress;
const firestore_1 = require("firebase-admin/firestore");
const publication_1 = require("../learning/publication");
const policy_1 = require("./policy");
/** Validates a teacher's pick against the server registry. */
function resolveLessonRef(raw) {
    if (typeof raw !== "object" || raw === null || Array.isArray(raw))
        throw (0, policy_1.invalid)("learning");
    const data = raw;
    const { releaseId, lessonId, lessonRevision } = data;
    if (typeof releaseId !== "string" ||
        typeof lessonId !== "string" ||
        typeof lessonRevision !== "string" ||
        ![releaseId, lessonId, lessonRevision].every((value) => publication_1.idPattern.test(value)))
        throw (0, policy_1.invalid)("learning");
    const release = publication_1.registry.get(releaseId);
    if (!release)
        throw (0, policy_1.invalid)("learning");
    const activityIds = release.activities
        .filter((activity) => activity.required && activity.lessonRevision === lessonRevision)
        .map((activity) => activity.id);
    if (activityIds.length === 0)
        throw (0, policy_1.invalid)("learning");
    return { releaseId, courseId: release.courseId, lessonId, lessonRevision, activityIds };
}
/** Python checks are verified questions; code itself is never graded, so the teacher view is formative. */
const formativeCourse = (courseId) => courseId.startsWith("python");
exports.formativeCourse = formativeCourse;
function lessonRefOf(data) {
    const ref = data?.learning;
    return ref && Array.isArray(ref.activityIds) ? ref : null;
}
const notStarted = (total) => ({
    state: "not_started",
    verified: 0,
    total,
});
/**
 * Reads the assigned lesson's state for each student. An enrollment counts only if it belongs to
 * the student's current Learning generation and the pinned release digest, the same checks the
 * Learning service applies; anything else (erased, closed, stale) reads as not started.
 */
async function readLessonProgress(db, ref, uids) {
    const out = new Map();
    const release = publication_1.registry.get(ref.releaseId);
    const total = ref.activityIds.length;
    if (!release || uids.length === 0) {
        for (const uid of uids)
            out.set(uid, notStarted(total));
        return out;
    }
    const docs = await db.getAll(...uids.flatMap((uid) => [
        db.collection("learning_lifecycle").doc(uid),
        db.collection("profiles").doc(uid).collection("learning_enrollments").doc(ref.releaseId),
    ]));
    uids.forEach((uid, i) => {
        const lifecycle = docs[i * 2]?.data();
        const enrollment = docs[i * 2 + 1]?.data();
        const generation = lifecycle?.generation;
        if (lifecycle?.schemaVersion !== 1 ||
            lifecycle.state !== "active" ||
            typeof generation !== "string" ||
            !publication_1.opaquePattern.test(generation) ||
            !enrollment ||
            enrollment.schemaVersion !== 1 ||
            enrollment.generation !== generation ||
            enrollment.courseReleaseId !== release.id ||
            enrollment.manifestDigest !== release.digest ||
            !(enrollment.enrolledAt instanceof firestore_1.Timestamp) ||
            !Array.isArray(enrollment.verifiedActivityIds)) {
            out.set(uid, notStarted(total));
            return;
        }
        const verifiedIds = new Set(enrollment.verifiedActivityIds);
        const verified = ref.activityIds.filter((id) => verifiedIds.has(id)).length;
        out.set(uid, {
            state: verified >= total ? "completed" : "in_progress",
            verified,
            total,
        });
    });
    return out;
}
//# sourceMappingURL=lessons.js.map