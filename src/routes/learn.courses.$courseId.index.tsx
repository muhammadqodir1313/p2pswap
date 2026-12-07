import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { pinnedReleaseSearch } from "@/features/learning/content/catalog";
import { LearningCourse } from "@/features/learning/LearningCourse";
import {
  learningProductionBuild,
  learningV2Enabled,
  learningV2RefinementEnabled,
} from "@/features/learning/preview";
import { pythonStudyCourse } from "@/features/learning/v2/python-study-id";
import { AppLoading } from "@/components/AppHeader";

const CourseV2 =
  (import.meta.env.DEV || learningProductionBuild) && learningV2Enabled
    ? lazy(() =>
        import("@/features/learning/v2/LearningV2").then((module) => ({
          default: module.CourseV2,
        })),
      )
    : null;
const PythonStudy =
  import.meta.env.DEV && learningV2RefinementEnabled
    ? lazy(() => import("@/features/learning/v2/PythonStudy"))
    : null;

export const Route = createFileRoute("/learn/courses/$courseId/")({
  validateSearch: pinnedReleaseSearch,
  component: CourseRoute,
});

function CourseRoute() {
  const { courseId } = Route.useParams();
  const { release } = Route.useSearch();
  if (PythonStudy && courseId === pythonStudyCourse && !release)
    return (
      <Suspense fallback={<AppLoading />}>
        <PythonStudy />
      </Suspense>
    );
  if (
    CourseV2 &&
    courseId === "web-layout-v2-pilot" &&
    (!release || release === "web-layout-v2-pilot-r1")
  )
    return (
      <Suspense fallback={<AppLoading />}>
        <CourseV2 />
      </Suspense>
    );
  return <LearningCourse courseId={courseId} releaseId={release} />;
}
