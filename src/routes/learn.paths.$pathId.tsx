import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { pinnedReleaseSearch } from "@/features/learning/content/catalog";
import { LearningPath } from "@/features/learning/LearningCatalog";
import { learningRebuildEnabled, learningV2Enabled } from "@/features/learning/preview";
import { pythonStudyCourse } from "@/features/learning/v2/python-study-id";
import { AppLoading } from "@/components/AppHeader";

const JourneyV2 =
  import.meta.env.DEV && learningV2Enabled
    ? lazy(() =>
        import("@/features/learning/v2/LearningV2").then((module) => ({
          default: module.JourneyV2,
        })),
      )
    : null;
const PythonJourney =
  import.meta.env.DEV && learningRebuildEnabled
    ? lazy(() => import("@/features/learning/v2/PythonStudy"))
    : null;

export const Route = createFileRoute("/learn/paths/$pathId")({
  validateSearch: (search: Record<string, unknown>) => {
    const current = search["current"];
    return {
      ...pinnedReleaseSearch(search),
      ...(typeof current === "string" && /^[a-z0-9-]{1,64}:[a-z0-9-]{1,64}$/.test(current)
        ? { current }
        : {}),
    };
  },
  component: PathRoute,
});

function PathRoute() {
  const { release, current } = Route.useSearch();
  const { pathId } = Route.useParams();
  if (PythonJourney && pathId === pythonStudyCourse && !release)
    return (
      <Suspense fallback={<AppLoading />}>
        <PythonJourney journey />
      </Suspense>
    );
  if (JourneyV2 && pathId === "html-css" && (!release || release === "web-layout-v2-pilot-r1"))
    return (
      <Suspense fallback={<AppLoading />}>
        <JourneyV2 />
      </Suspense>
    );
  return <LearningPath pathId={pathId} releaseId={release} current={current} />;
}
