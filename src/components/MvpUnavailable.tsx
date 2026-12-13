import { Link } from "@tanstack/react-router";
import { AppShell } from "./AppHeader";
import { useTranslation } from "@/lib/i18n";
export function MvpUnavailable() {
  const { t } = useTranslation();
  return (
    <AppShell>
      <section className="surface-card mx-auto max-w-xl space-y-4 p-8">
        <h1 className="text-2xl font-semibold">{t("mvp.unavailable")}</h1>
        <p>{t("mvp.legacyUnavailable")}</p>
        <Link to="/matches" className="underline">
          {t("mvp.discover")}
        </Link>
      </section>
    </AppShell>
  );
}
