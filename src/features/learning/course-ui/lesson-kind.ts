import type { CourseLesson } from "../content/course/types";

/**
 * What a lesson node mainly asks of the learner. Derived only from authored content, so any
 * course using the shared course model gets the same icons without extra metadata.
 */
export type LessonKind = "project" | "debug" | "order" | "code" | "practice" | "theory";

export function lessonKind(lesson: CourseLesson): LessonKind {
  if (lesson.project || lesson.id === "py-project") return "project";
  if (lesson.debug) return "debug";
  if (lesson.ordering) return "order";
  if (lesson.challenge) return "code";
  if (lesson.practice) return "practice";
  return "theory";
}

/**
 * Journey node states. `recommended` = every prerequisite practised; never implies mastery.
 * `practiced` is device-local formative practice (Python); `verified` is a server-verified
 * assessment from the course's existing progress source (SQL and other published courses).
 */
export type NodeState =
  "practiced" | "verified" | "current" | "recommended" | "available" | "locked";

export function nodeState(
  lesson: CourseLesson,
  practiced: ReadonlySet<string>,
  current: string,
  locked: (id: string) => boolean,
): NodeState {
  if (practiced.has(lesson.id)) return "practiced";
  if (locked(lesson.id)) return "locked";
  if (lesson.id === current) return "current";
  if (lesson.requires?.length && lesson.requires.every((id) => practiced.has(id)))
    return "recommended";
  return "available";
}
