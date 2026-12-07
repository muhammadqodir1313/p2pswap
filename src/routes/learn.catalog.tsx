import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { LearningCatalog } from "@/features/learning/LearningCatalog";
import { readCatalogFilters } from "@/features/learning/content/catalog";
import { learningProductionBuild, learningV2Enabled } from "@/features/learning/preview";
import { AppLoading } from "@/components/AppHeader";

const CatalogV2 =
  (import.meta.env.DEV || learningProductionBuild) && learningV2Enabled
    ? lazy(() =>
        import("@/features/learning/v2/LearningV2").then((module) => ({
          default: module.CatalogV2,
        })),
      )
    : null;

export const Route = createFileRoute("/learn/catalog")({
  validateSearch: (raw: Record<string, unknown>) => ({
    ...readCatalogFilters(raw),
    ...(raw["legacy"] === true ? { legacy: true as const } : {}),
  }),
  component: CatalogRoute,
});

function CatalogRoute() {
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  if (CatalogV2 && !filters.legacy)
    return (
      <Suspense fallback={<AppLoading />}>
        <CatalogV2 />
      </Suspense>
    );
  return (
    <LearningCatalog
      filters={filters}
      update={(search) =>
        void navigate({
          search: { ...search, ...(filters.legacy ? { legacy: true as const } : {}) },
        })
      }
    />
  );
}
