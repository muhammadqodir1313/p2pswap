import { type DocumentData, type Firestore, Timestamp } from "firebase-admin/firestore";
import { idPattern, opaquePattern, registry } from "../learning/publication";
import { invalid } from "./policy";

// Classroom phase 3: the bridge to Learning. A "learning_lesson" assignment pins one lesson of a
// server-registered course release. Progress is read from the student's existing verified
// enrollment, and only the assigned lesson's activities are returned. XP, gems, mastery, attempts
// and answers are never read or written here.

export type LessonRef = {
  releaseId: string;
  courseId: string;
  lessonId: string;
  lessonRevision: string;
  activityIds: string[];
};

export type LessonProgress = {
  state: "not_started" | "in_progress" | "completed";
  verified: number;
  total: number;
};

/** Validates a teacher's pick against the server registry. */
export function resolveLessonRef(raw: unknown): LessonRef {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) throw invalid("learning");
  const data = raw as Record<string, unknown>;
  const { releaseId, lessonId, lessonRevision } = data;
  if (
    typeof releaseId !== "string" ||
    typeof lessonId !== "string" ||
    typeof lessonRevision !== "string" ||
    ![releaseId, lessonId, lessonRevision].every((value) => idPattern.test(value))
  )
    throw invalid("learning");
  const release = registry.get(releaseId);
  if (!release) throw invalid("learning");
  const activityIds = release.activities
    .filter((activity) => activity.required && activity.lessonRevision === lessonRevision)
    .map((activity) => activity.id);
  if (activityIds.length === 0) throw invalid("learning");
  return { releaseId, courseId: release.courseId, lessonId, lessonRevision, activityIds };
}

/** Python checks are verified questions; code itself is never graded, so the teacher view is formative. */
export const formativeCourse = (courseId: string) => courseId.startsWith("python");

export function lessonRefOf(data: DocumentData | undefined): LessonRef | null {
  const ref = data?.learning as LessonRef | undefined;
  return ref && Array.isArray(ref.activityIds) ? ref : null;
}

const notStarted = (total: number): LessonProgress => ({
  state: "not_started",
  verified: 0,
  total,
});

/**
 * Reads the assigned lesson's state for each student. An enrollment counts only if it belongs to
 * the student's current Learning generation and the pinned release digest, the same checks the
 * Learning service applies; anything else (erased, closed, stale) reads as not started.
 */
export async function readLessonProgress(
  db: Firestore,
  ref: LessonRef,
  uids: readonly string[],
): Promise<Map<string, LessonProgress>> {
  const out = new Map<string, LessonProgress>();
  const release = registry.get(ref.releaseId);
  const total = ref.activityIds.length;
  if (!release || uids.length === 0) {
    for (const uid of uids) out.set(uid, notStarted(total));
    return out;
  }
  const docs = await db.getAll(
    ...uids.flatMap((uid) => [
      db.collection("learning_lifecycle").doc(uid),
      db.collection("profiles").doc(uid).collection("learning_enrollments").doc(ref.releaseId),
    ]),
  );
  uids.forEach((uid, i) => {
    const lifecycle = docs[i * 2]?.data();
    const enrollment = docs[i * 2 + 1]?.data();
    const generation = lifecycle?.generation;
    if (
      lifecycle?.schemaVersion !== 1 ||
      lifecycle.state !== "active" ||
      typeof generation !== "string" ||
      !opaquePattern.test(generation) ||
      !enrollment ||
      enrollment.schemaVersion !== 1 ||
      enrollment.generation !== generation ||
      enrollment.courseReleaseId !== release.id ||
      enrollment.manifestDigest !== release.digest ||
      !(enrollment.enrolledAt instanceof Timestamp) ||
      !Array.isArray(enrollment.verifiedActivityIds)
    ) {
      out.set(uid, notStarted(total));
      return;
    }
    const verifiedIds = new Set(enrollment.verifiedActivityIds as unknown[]);
    const verified = ref.activityIds.filter((id) => verifiedIds.has(id)).length;
    out.set(uid, {
      state: verified >= total ? "completed" : "in_progress",
      verified,
      total,
    });
  });
  return out;
}
