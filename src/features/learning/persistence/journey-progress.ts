import { useQueries } from "@tanstack/react-query";
import type { CourseRelease } from "../content/schema";
import { deriveJourney } from "../journey-model";
import { verifiedRelease } from "./publication";
import { courseEnrollmentQuery, useLearningScope } from "./scope";

/**
 * Journey progress from the existing server-verified source: each course's enrollment and its
 * verified activities. Shared by the path Journey and the Crafted Journey pilot, so both show
 * the same states and the same Resume target.
 */
export function useJourneyProgress(courses: readonly CourseRelease[]) {
  const scope = useLearningScope();
  const active = scope?.session?.state === "active" && !scope.closing;
  const statuses = scope?.session?.state === "active" ? scope.session.releases : {};
  const enrollments = useQueries({
    queries: courses.map((course) => courseEnrollmentQuery(scope, course.releaseId)),
  });
  return deriveJourney(
    courses,
    courses.map((course, index) => {
      const row = enrollments[index];
      return {
        publication: statuses[course.releaseId],
        state: !verifiedRelease(course.releaseId)
          ? "known"
          : !scope ||
              scope.error ||
              scope?.closing ||
              scope?.session?.state === "erasing" ||
              row?.isError ||
              row?.isPaused
            ? "unavailable"
            : active && row?.isSuccess
              ? "known"
              : "loading",
        enrollment: active && row?.isSuccess ? row.data : undefined,
      };
    }),
  );
}
