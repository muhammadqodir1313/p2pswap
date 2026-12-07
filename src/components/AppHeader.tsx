import { WorkspaceToolbar } from "./workspace/WorkspaceToolbar";
import { usePageEntrance } from "./workspace/WorkspaceMotion";
import { useWorkspaceTheme } from "./workspace/useWorkspaceTheme";
import "./workspace/workspace.css";
import "./workspace/interactive-motion.css";
import "./workspace/route-transitions.css";
import { mvpNavigation, activeMvpItem, productMode } from "@/lib/product-mode";
import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Repeat2, Search, MessagesSquare, Bell, UserRound } from "lucide-react";

import { chatWorkspaceEnabled } from "@/lib/firebase";
import { ChatDirectory } from "./chat/directory";
import { useLocation } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useTranslation } from "@/lib/i18n";
import "./app-theme.css";
import "./ui-refinement.css";
import { Skeleton } from "./ui/skeleton";
import { EnvironmentNotice } from "./EnvironmentNotice";
import { AppNavigation, AppBrand } from "./AppNavigation";
import { conversationLocation } from "@/lib/app-navigation";
import "./app-navigation.css";
const navIcons = {
  discover: Search,
  chats: MessagesSquare,
  notifications: Bell,
  profile: UserRound,
};

export function AppHeader() {
  const { signOut, isAdmin, loading } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const location = useLocation();
  const active = activeMvpItem(location.pathname, location.search["tab"]);
  const links = mvpNavigation.map((item) => ({
    ...item,
    id: item.label,
    label: t("mvp." + item.label),
  }));

  return (
    <header className="peer-app-header sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
      <a className="ui-skip" href="#app-main">
        {t("ui1.skip")}
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
        <Link to="/dashboard" className="flex items-center gap-2 font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand-gradient text-primary-foreground">
            <Repeat2 className="size-4" />
          </span>
          <span className="text-lg tracking-tight">PeerSwap</span>
        </Link>

        <nav className="flex flex-1 flex-wrap items-center gap-1 text-sm">
          {links.map((link) => {
            const Icon = navIcons[link.id];
            return (
              <Link
                key={link.label}
                to={link.to}
                search={
                  "search" in link ? link.search : link.id === "chats" ? { tab: undefined } : {}
                }
                activeOptions={{ exact: true, includeSearch: true, explicitUndefined: true }}
                className={
                  "rounded-md px-3 py-1.5 motion-nav hover:bg-secondary hover:text-foreground " +
                  (active === link.id
                    ? "bg-primary/10 text-primary-ink ring-1 ring-primary/30"
                    : "text-muted-foreground")
                }
                aria-current={active === link.id ? "page" : undefined}
              >
                <Icon aria-hidden size={16} />
                <span>{link.label}</span>
              </Link>
            );
          })}
          {isAdmin && !productMode.chatFirst && (
            <Link
              to="/admin"
              className="rounded-md px-3 py-1.5 text-foreground font-medium motion-nav hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-primary/10 text-primary-ink ring-1 ring-primary/30" }}
            >
              {t("nav.admin", "Admin")}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-xs h-8"
            disabled={loading}
            onClick={async () => {
              await signOut();
              navigate({ to: "/" });
            }}
          >
            <LogOut className="size-3.5 mr-1" />
            {t("nav.logout", "Chiqish")}
          </Button>
        </div>
      </div>
    </header>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const { dark, toggleTheme } = useWorkspaceTheme();
  const { user, loading, onboardingStatus, profileIssue } = useAuth();
  const location = useLocation();
  const path = location.pathname;
  const entrance = usePageEntrance(path + (location.search["tab"] ?? ""));
  const adaptive =
    productMode.chatFirst &&
    !!user &&
    path !== "/onboarding" &&
    onboardingStatus !== "pending" &&
    !profileIssue;
  const conversation =
    adaptive && !loading && chatWorkspaceEnabled && conversationLocation(path, location.search);
  const directory =
    chatWorkspaceEnabled && user && ["/chats", "/matches", "/dashboard", "/partner"].includes(path);
  return (
    <div
      data-workspace={adaptive ? true : undefined}
      data-conversation={conversation || undefined}
      data-peer-theme={dark ? "app-dark" : "app-light"}
      className={
        "peer-app min-h-screen" +
        (adaptive ? " peer-app--adaptive" : path === "/onboarding" ? " peer-app--focused" : "") +
        (productMode.chatFirst &&
        ["/dashboard", "/matches", "/partner", "/profile", "/chats", "/onboarding"].includes(path)
          ? " peer-app--mvp"
          : "")
      }
    >
      {productMode.chatFirst ? (
        <>
          <a className="ui-skip" href="#app-main">
            {t("ui1.skip")}
          </a>
          {adaptive ? (
            <AppNavigation chatAvailable={chatWorkspaceEnabled} dark={dark} />
          ) : (
            <header className="peer-simple-header">
              <AppBrand focused />
              {!user && <Link to="/login">Kirish</Link>}
            </header>
          )}
        </>
      ) : (
        <AppHeader />
      )}
      {adaptive && <WorkspaceToolbar dark={dark} toggleTheme={toggleTheme} />}
      <main id="app-main" tabIndex={-1} className="motion-page mx-auto w-full max-w-6xl px-4 py-8">
        <div className="workspace-page" ref={entrance}>
          {path !== "/chats" && <EnvironmentNotice />}
          {directory ? (
            <ChatDirectory key={user.uid} uid={user.uid}>
              {children}
            </ChatDirectory>
          ) : (
            children
          )}
        </div>
      </main>
    </div>
  );
}

export function AppLoading() {
  return (
    <AppShell>
      <div role="status" aria-label="Sahifa yuklanmoqda" className="space-y-6">
        <Skeleton className="h-10 w-2/3 max-w-lg" />
        <Skeleton className="h-32 w-full" />
        <div className="grid gap-5 md:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
        <span className="sr-only">Sahifa yuklanmoqda…</span>
      </div>
    </AppShell>
  );
}
