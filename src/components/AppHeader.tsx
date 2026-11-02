import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Repeat2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useTranslation } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export function AppHeader() {
  const { signOut, isAdmin } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const links = [
    { to: "/dashboard", label: t("nav.dashboard", "Bosh sahifa") },
    { to: "/matches", label: t("nav.matches", "Hamkor topish") },
    { to: "/calendar", label: t("nav.calendar", "Kalendar") },
    { to: "/sessions", label: t("nav.sessions", "Mashg‘ulotlarim") },
    { to: "/profile", label: t("nav.profile", "Profil") },
    { to: "/subscription", label: t("nav.subscription", "Tariflar") },
  ] as const;

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3">
        <Link to="/dashboard" className="flex items-center gap-2 font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand-gradient text-primary-foreground">
            <Repeat2 className="size-4" />
          </span>
          <span className="text-lg tracking-tight">PeerSwap</span>
        </Link>

        <nav className="flex flex-1 flex-wrap items-center gap-1 text-sm">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground" }}
            >
              {link.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              className="rounded-md px-3 py-1.5 text-accent font-medium transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "bg-secondary text-accent" }}
            >
              {t("nav.admin", "Admin")}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Button
            variant="ghost"
            size="sm"
            className="text-xs h-8"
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
  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
