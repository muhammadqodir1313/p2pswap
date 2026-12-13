import { createFileRoute } from "@tanstack/react-router";
import { JoinGroup } from "@/features/classroom/JoinGroup";

export const Route = createFileRoute("/groups/join")({
  validateSearch: (input: Record<string, unknown>) =>
    typeof input["code"] === "string" && /^[A-Za-z0-9 -]{1,16}$/.test(input["code"])
      ? { code: input["code"] }
      : {},
  component: JoinRoute,
});

function JoinRoute() {
  const { code } = Route.useSearch();
  return <JoinGroup initialCode={code ?? ""} />;
}
