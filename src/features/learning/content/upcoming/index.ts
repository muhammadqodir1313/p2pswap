import { gitCourse } from "./git.ts";
import { javascriptCourse } from "./javascript.ts";

/** Course skeletons proposed in docs/learning-courses-and-mechanics/COURSE_PLAN.md, in order. */
export const upcomingCourses = [javascriptCourse, gitCourse].sort((a, b) => a.order - b.order);

export type { UpcomingCourse, UpcomingSample } from "./types.ts";
export { checkSample, courseMinutes, lessonCount } from "./types.ts";
