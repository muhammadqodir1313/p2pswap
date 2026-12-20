import { Moon, Sun } from "lucide-react";
import { useLocation } from "@tanstack/react-router";
import { useTranslation } from "@/lib/i18n";
import { resolveAppNavigation } from "@/lib/app-navigation";

export function WorkspaceToolbar({
  dark,
  toggleTheme,
}: {
  dark: boolean;
  toggleTheme: () => void;
}) {
  const location = useLocation();
  const { t } = useTranslation();
  const active = resolveAppNavigation(location.pathname, location.search) ?? "home";
  const label = t(dark ? "redesign.dayTheme" : "redesign.nightTheme");
  return (
    <header className="workspace-toolbar">
      <div className="workspace-breadcrumb">
        <span>PeerSwap</span>
        <span aria-hidden>/</span>
        <strong>{t(`redesign.nav.${active}`)}</strong>
      </div>
      <div className="workspace-preferences">
        <button
          type="button"
          className="workspace-theme"
          aria-label={`${label} (${t(dark ? "redesign.lightTheme" : "redesign.darkTheme")})`}
          aria-pressed={dark}
          onClick={toggleTheme}
        >
          {/* HTML wrapper: its settle runs on the compositor (an SVG target would not). The key
              remounts it on each toggle so the settle replays. */}
          <span className="workspace-theme-icon" key={dark ? "sun" : "moon"} aria-hidden>
            {dark ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
          </span>
          <span className="workspace-theme-label" aria-hidden>
            {label}
          </span>
        </button>
      </div>
    </header>
  );
}
