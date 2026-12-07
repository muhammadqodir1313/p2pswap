import { Moon, Sun, ChevronRight } from "lucide-react";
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
  const { t, interfaceLanguage, setLanguage } = useTranslation();
  const active = resolveAppNavigation(location.pathname, location.search) ?? "home";
  return (
    <header className="workspace-toolbar">
      <div className="workspace-breadcrumb">
        <span>PeerSwap</span>
        <ChevronRight size={14} aria-hidden />
        <strong>{t(`redesign.nav.${active}`)}</strong>
      </div>
      <div className="workspace-preferences">
        <label className="workspace-language">
          <span className="sr-only">{t("redesign.language")}</span>
          <select
            value={interfaceLanguage}
            onChange={(e) => setLanguage(e.target.value === "en" ? "en" : "uz")}
          >
            <option value="uz">O‘zbekcha</option>
            <option value="en">English</option>
          </select>
        </label>
        <button
          type="button"
          className="workspace-theme"
          aria-label={t(dark ? "redesign.lightTheme" : "redesign.darkTheme")}
          aria-pressed={dark}
          onClick={toggleTheme}
        >
          {/* HTML wrapper: its settle runs on the compositor (an SVG target would not). The key
              remounts it on each toggle so the settle replays. */}
          <span className="workspace-theme-icon" key={dark ? "sun" : "moon"} aria-hidden>
            {dark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
          </span>
        </button>
      </div>
    </header>
  );
}
