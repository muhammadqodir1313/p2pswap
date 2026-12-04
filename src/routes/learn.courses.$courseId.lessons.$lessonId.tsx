import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { pinnedReleaseSearch } from "@/features/learning/content/catalog";
import { LearningLesson } from "@/features/learning/LearningLesson";
import { learningV2Enabled, learningV2RefinementEnabled } from "@/features/learning/preview";
import { pythonStudyCourse } from "@/features/learning/v2/python-study-id";
import { AppLoading } from "@/components/AppHeader";

const WorkspaceV2 =
  import.meta.env.DEV && learningV2Enabled
    ? lazy(() =>
        import("@/features/learning/v2/WorkspaceV2").then((module) => ({
          default: module.WorkspaceV2,
        })),
      )
    : null;
const PythonStudy =
  import.meta.env.DEV && learningV2RefinementEnabled
    ? lazy(() => import("@/features/learning/v2/PythonStudy"))
    : null;

export const Route = createFileRoute("/learn/courses/$courseId/lessons/$lessonId")({
  validateSearch: (input: Record<string, unknown>) => ({
    ...pinnedReleaseSearch(input),
    ...(import.meta.env.DEV && input["edition"] === "web-layout-study-r2"
      ? { edition: "web-layout-study-r2" as const }
      : {}),
    ...(typeof input["section"] === "string" && /^[a-z0-9-]{1,64}$/.test(input["section"])
      ? { section: input["section"] }
      : {}),
  }),
  component: LessonRoute,
});

function LessonRoute() {
  const params = Route.useParams();
  const { release, edition, section } = Route.useSearch();
  if (PythonStudy && params.courseId === pythonStudyCourse && !release)
    return (
      <Suspense fallback={<AppLoading />}>
        <PythonStudy lessonId={params.lessonId} />
      </Suspense>
    );
  if (
    WorkspaceV2 &&
    params.courseId === "web-layout-v2-pilot" &&
    (!release || release === "web-layout-v2-pilot-r1")
  )
    return (
      <Suspense fallback={<AppLoading />}>
        <WorkspaceV2 lessonId={params.lessonId} edition={edition} section={section} />
      </Suspense>
    );
  return <LearningLesson {...params} releaseId={release} />;
}
