import { createFileRoute, redirect } from "@tanstack/react-router";
import { LearningHome } from "@/features/learning/LearningCatalog";
import { learningV2Enabled } from "@/features/learning/preview";

export const Route = createFileRoute("/learn/")({
  validateSearch: (raw: Record<string, unknown>) => ({
    ...(raw["legacy"] === true ? { legacy: true as const } : {}),
  }),
  beforeLoad: ({ search }) => {
    if (learningV2Enabled && !search.legacy) throw redirect({ to: "/learn/catalog" });
  },
  component: LearningHome,
});
