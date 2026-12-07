import { createFileRoute } from "@tanstack/react-router";
import { GroupPage, type GroupTab } from "@/features/classroom/GroupPage";

const tabs: readonly GroupTab[] = ["tasks", "review", "students", "settings"];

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
