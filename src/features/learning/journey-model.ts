import type { CourseRelease, LessonReference } from "./content/schema.ts";
import { lessonProgress, nextRequired, verifiedRelease } from "./persistence/publication.ts";

export type JourneyCourseProgress = {
  publication: "published" | "archived" | "withdrawn" | null | undefined;
  state: "loading" | "unavailable" | "known";
  enrollment?:
    { status: "active" | "completed"; verifiedActivityIds: readonly string[] } | null | undefined;
};

export type JourneyTarget = {
  course: CourseRelease;
  lesson: LessonReference;
  activityId?: string;
  action: "start" | "resume" | "review" | "open";
};

export const journeyNodeKey = (course: CourseRelease, lesson: LessonReference) =>
  `${course.releaseId}:${lesson.id}`;

export function journeyModules(course: CourseRelease) {
  const modules: {
    key: string;
    title: CourseRelease["title"];
    lessons: LessonReference[];
  }[] = [];
  let ungrouped: LessonReference[] | undefined;
  for (const node of course.outline) {
    if (node.type === "lesson") {
      if (!ungrouped) {
        ungrouped = [];
        modules.push({ key: "lesson:" + node.id, title: course.title, lessons: ungrouped });
      }
      ungrouped.push(node);
    } else {
      ungrouped = undefined;
      modules.push({
        key: "module:" + node.id,
        title: node.title,
        lessons: node.children.flatMap((child) =>
          child.type === "chapter" ? child.children : [child],
        ),
      });
    }
  }
  return modules;
}

// Repeats a shallow S-curve independently of module length or discipline.
export const journeyLane = (index: number) => [0, 1, 0, -1][index % 4] ?? 0;

export function deriveJourney(
  courses: readonly CourseRelease[],
  progress: readonly JourneyCourseProgress[],
) {
  const courseRows = courses.map((course, index) => {
    const source = progress[index];
    const activities = verifiedRelease(course.releaseId)?.activities ?? [];
    const required = new Set(
      activities.filter((item) => item.required).map((item) => item.lessonId),
    );
    const known = source?.state === "known";
    const passed = known ? (source.enrollment?.verifiedActivityIds ?? []) : [];
    const { completed } = lessonProgress(course.releaseId, passed);
    const open = source?.publication !== "withdrawn";
    const next =
      open && known && source.publication === "published"
        ? nextRequired(course.releaseId, passed)
        : undefined;
    const modules = journeyModules(course).map((module) => {
      const relevant = module.lessons.filter((lesson) => required.has(lesson.id));
      const verified = relevant.filter((lesson) => completed.has(lesson.id)).length;
      return {
        ...module,
        required: relevant.length,
        verified: known ? verified : null,
        complete: known && relevant.length > 0 && verified === relevant.length,
        nodes: module.lessons.map(
          (lesson) =>
            ({
              lesson,
              state: !open
                ? "unavailable"
                : completed.has(lesson.id)
                  ? "verified"
                  : !known && required.has(lesson.id)
                    ? "unknown"
                    : "available",
              activityId: activities.find((item) => item.lessonId === lesson.id && item.required)
                ?.id,
            }) as const,
        ),
      };
    });
    const nextLesson = modules
      .flatMap((module) => module.lessons)
      .find(({ id }) => id === next?.lessonId);
    const recommended: JourneyTarget | undefined =
      next && nextLesson
        ? {
            course,
            lesson: nextLesson,
            activityId: next.id,
            action: source?.enrollment ? "resume" : "start",
          }
        : undefined;
    return {
      course,
      source,
      required: required.size,
      completed: completed.size,
      modules,
      open,
      recommended,
    };
  });
  const required = courseRows.reduce((total, row) => total + row.required, 0);
  const verified = courseRows.reduce((total, row) => total + row.completed, 0);
  const known = courseRows.every((row) => !row.required || row.source?.state === "known");
  const state = !known
    ? courseRows.some((row) => row.required && row.source?.state === "unavailable")
      ? "unavailable"
      : "loading"
    : required > 0 && verified === required
      ? "completed"
      : courseRows.some((row) => row.source?.enrollment)
        ? "active"
        : "notStarted";
  const recommended = known
    ? (courseRows.find((row) => row.recommended?.action === "resume")?.recommended ??
      courseRows.find((row) => row.recommended)?.recommended)
    : undefined;
  const firstOpen = courseRows.find((row) => row.open && row.modules.length);
  const firstNode = firstOpen?.modules[0]?.nodes[0];
  const primary: JourneyTarget | undefined =
    recommended ??
    (firstOpen && firstNode
      ? {
          course: firstOpen.course,
          lesson: firstNode.lesson,
          ...((state === "completed" || firstNode.state === "verified") && firstNode.activityId
            ? { activityId: firstNode.activityId }
            : {}),
          action: state === "completed" || firstNode.state === "verified" ? "review" : "open",
        }
      : undefined);
  return { courseRows, required, verified: known ? verified : null, state, primary, recommended };
}
