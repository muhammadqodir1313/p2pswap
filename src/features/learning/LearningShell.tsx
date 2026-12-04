import { Outlet, useMatch } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { AppLoading, AppShell } from "@/components/AppHeader";
import { useAuth, useRequireAuth } from "@/lib/auth";
import { useWorkspaceTheme } from "@/components/workspace/useWorkspaceTheme";
import { LearningPersistence } from "./persistence/session";
import { learningV2Enabled, learningWorkspaceEnabled, learningXpEnabled } from "./preview";
import "./learning.css";
import { learningRebuildEnabled } from "./preview";
import { pythonStudyCourse } from "./v2/python-study-id";

const LearningXp =
  import.meta.env.DEV && learningXpEnabled ? lazy(() => import("./xp/LearningXp")) : null;

export function LearningShell() {
  const { user, loading } = useRequireAuth();
  const { onboardingStatus, profileIssue } = useAuth();
  const { dark } = useWorkspaceTheme();
  const lesson = useMatch({
    from: "/learn/courses/$courseId/lessons/$lessonId",
    shouldThrow: false,
  });

  if (loading || !user || onboardingStatus === "pending" || profileIssue) {
    return <AppLoading />;
  }

  return (
    <LearningPersistence>
      {lesson &&
      (learningWorkspaceEnabled ||
        (learningV2Enabled && lesson.params.courseId === "web-layout-v2-pilot") ||
        (learningRebuildEnabled &&
          lesson.params.courseId === pythonStudyCourse &&
          !lesson.search.release)) ? (
        <main
          id="app-main"
          tabIndex={-1}
          className="peer-app immersive-shell"
          data-peer-theme={dark ? "app-dark" : "app-light"}
        >
          <Outlet />
        </main>
      ) : (
        <AppShell>
          <div className="learning">
            {LearningXp && (
              <Suspense fallback={null}>
                <LearningXp placement="learning" />
              </Suspense>
            )}
            <Outlet />
          </div>
        </AppShell>
      )}
    </LearningPersistence>
  );
}
