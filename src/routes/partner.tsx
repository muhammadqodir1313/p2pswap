import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppLoading, AppShell } from "@/components/AppHeader";
import { ChatEntry } from "@/components/chat/directory";
import { Button } from "@/components/ui/button";
import { useRequireAuth } from "@/lib/auth";
import { chatWorkspaceEnabled } from "@/lib/firebase";
import { publicPartner, ownBlockedPeers } from "@/lib/directory-data";
import { useTranslation, spokenLanguageLabel } from "@/lib/i18n";
import { readLearningPeerSearch } from "@/lib/learning-peer-skill";
import { ArrowLeft, GraduationCap, BookOpen, Languages } from "lucide-react";
export const Route = createFileRoute("/partner")({
  validateSearch: (raw: Record<string, unknown>) => ({
    user: typeof raw["user"] === "string" ? raw["user"] : "",
    ...readLearningPeerSearch(raw),
  }),
  component: PartnerPage,
});
function PartnerPage() {
  const { user, loading } = useRequireAuth();
  const { t } = useTranslation();
  const { user: selected, skill, from } = Route.useSearch();
  const profile = useQuery({
    queryKey: ["public-partner", user?.uid, selected],
    queryFn: () => publicPartner(selected),
    enabled: !!user,
  });
  const blocks = useQuery({
    queryKey: ["directory-blocks", user?.uid],
    queryFn: () => ownBlockedPeers(user!.uid),
    enabled: !!user,
  });
  if (loading || profile.isPending || blocks.isPending) return <AppLoading />;
  if (!user) return null;
  const p = profile.data;
  if (profile.error || blocks.error)
    return (
      <AppShell>
        <p role="alert">{t("mvp.network")}</p>
        <Button
          onClick={() => {
            void profile.refetch();
            void blocks.refetch();
          }}
        >
          {t("mvp.retry")}
        </Button>
      </AppShell>
    );
  if (!p || !p.is_active || p.is_demo || blocks.data?.has(p.id))
    return (
      <AppShell>
        <p>{t("mvp.partnerUnavailable")}</p>
        <Link to="/matches">{t("mvp.discover")}</Link>
      </AppShell>
    );
  return (
    <AppShell>
      <Link
        to="/matches"
        className="ui-back-link"
        search={skill ? (from ? { skill, from } : { skill }) : {}}
      >
        <ArrowLeft size={16} aria-hidden />
        {t("mvp.back")}
      </Link>
      <article className="surface-card ui-partner-profile mx-auto mt-6 max-w-3xl space-y-6 p-6 sm:p-10">
        <header className="ui-partner-identity">
          <div
            className="flex size-16 items-center justify-center rounded-full bg-secondary text-xl"
            aria-hidden
          >
            {p.first_name.slice(0, 1)}
            {p.last_name.slice(0, 1)}
          </div>
          <h1 className="break-words text-3xl font-semibold">
            {p.first_name} {p.last_name}
          </h1>
        </header>
        {p.bio && <p className="whitespace-pre-wrap break-words text-muted-foreground">{p.bio}</p>}
        <section className="ui-profile-section">
          <h2 className="mb-3 font-semibold">
            <GraduationCap size={20} aria-hidden />
            {t("mvp.offered")}
          </h2>
          <ul className="space-y-2">
            {p.teach.map((s) => (
              <li key={s} className="ui-skill-chip">
                {s} · {t(`mvp.${p.offeredLevels[s] ?? "unknown"}`)}
              </li>
            ))}
          </ul>
        </section>
        <section className="ui-profile-section">
          <h2 className="font-semibold">
            <BookOpen size={20} aria-hidden />
            {t("mvp.wanted")}
          </h2>
          <p>{p.learn.join(", ") || t("mvp.unknown")}</p>
        </section>
        <section className="ui-profile-section">
          <h2 className="font-semibold">
            <Languages size={20} aria-hidden />
            {t("mvp.language")}
          </h2>
          <p>{p.spokenLanguages.map(spokenLanguageLabel).join(", ") || t("mvp.unknown")}</p>
        </section>
        {p.id === user.uid ? (
          <Link to="/profile">{t("mvp.editProfile")}</Link>
        ) : chatWorkspaceEnabled ? (
          <ChatEntry profile={p} learningSkill={skill} />
        ) : (
          <p role="status">{t("mvp.chatUnavailable")}</p>
        )}
      </article>
    </AppShell>
  );
}
