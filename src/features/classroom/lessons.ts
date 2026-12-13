import { catalog, contentCopy } from "@/features/learning/content/catalog";
import { courseLessons } from "@/features/learning/content/schema";
import { verifiedRelease } from "@/features/learning/persistence/publication";

export type AssignableLesson = { lessonId: string; lessonRevision: string; title: string };
export type AssignableCourse = {
  releaseId: string;
  courseId: string;
  title: string;
  lessons: AssignableLesson[];
};

/**
 * Lessons a teacher can assign: published course releases whose lessons have a server-verified
 * check. The server validates the same pair against its registry, so this list is only a picker.
 */
export const assignableCourses: AssignableCourse[] = (catalog.success ? catalog.data.courses : [])
  .filter((course) => course.status === "published")
  .flatMap((course) => {
    const verified = verifiedRelease(course.releaseId);
    if (!verified) return [];
    const checked = new Set(
      verified.activities
        .filter((activity) => activity.required)
        .map((activity) => activity.lessonRevision),
    );
    const lessons = courseLessons(course)
      .filter((lesson) => checked.has(lesson.revisionId))
      .map((lesson) => ({
        lessonId: lesson.id,
        lessonRevision: lesson.revisionId,
        title: contentCopy(lesson.title, "uz"),
      }));
    return lessons.length
      ? [
          {
            releaseId: course.releaseId,
            courseId: course.courseId,
            title: contentCopy(course.title, "uz"),
            lessons,
          },
        ]
      : [];
  });

export function lessonTitle(releaseId: string, lessonId: string) {
  const course = assignableCourses.find((item) => item.releaseId === releaseId);
  const lesson = course?.lessons.find((item) => item.lessonId === lessonId);
  return { course: course?.title ?? "", lesson: lesson?.title ?? "" };
}
