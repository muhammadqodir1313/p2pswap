import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppLoading, AppShell } from "@/components/AppHeader";
import { classroomEnabled } from "@/features/classroom/api";
import { useAuth, useRequireAuth } from "@/lib/auth";

export const Route = createFileRoute("/groups")({
  ssr: false,
  beforeLoad: () => {
    if (!classroomEnabled) throw redirect({ to: "/dashboard", replace: true });
  },
  head: () => ({
    meta: [{ title: "Guruhlar — PeerSwap" }, { name: "robots", content: "noindex" }],
  }),
  component: GroupsLayout,
});

function GroupsLayout() {
  const { user, loading } = useRequireAuth();
  const { onboardingStatus, profileIssue } = useAuth();
  if (loading || !user || onboardingStatus === "pending" || profileIssue) return <AppLoading />;
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
