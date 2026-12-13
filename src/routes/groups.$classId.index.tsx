import { createFileRoute } from "@tanstack/react-router";
import { GroupPage } from "@/features/classroom/GroupPage";
import { groupTabs as tabs, type GroupTab } from "@/features/classroom/tabs";

export const Route = createFileRoute("/groups/$classId/")({
  validateSearch: (input: Record<string, unknown>): { tab?: GroupTab } =>
    tabs.includes(input["tab"] as GroupTab) ? { tab: input["tab"] as GroupTab } : {},
  component: GroupRoute,
});

function GroupRoute() {
  const { classId } = Route.useParams();
  const { tab } = Route.useSearch();
  return <GroupPage key={classId} classId={classId} tab={tab} />;
}
