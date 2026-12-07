import { PageHeading } from "./workspace/PageHeading";
import { RevealGroup } from "./workspace/WorkspaceReveal";
import { PersonRow } from "./PersonRow";
import "./discovery-layout.css";
import { ChatEntry } from "./chat/directory";
import { useState, type ReactNode } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { AppLoading, AppShell } from "./AppHeader";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useAuth, useRequireAuth } from "@/lib/auth";
import { directoryPage, ownBlockedPeers } from "@/lib/directory-data";
import { directoryError, filterDirectory, proficiencyLevels } from "@/lib/discovery";
import { useTranslation, POPULAR_SPOKEN_LANGUAGES, spokenLanguageLabel } from "@/lib/i18n";
import { Search, Languages, ArrowUpRight, SlidersHorizontal } from "lucide-react";
import { Skeleton } from "./ui/skeleton";
import {
  learningSkillAliases,
  type LearningOrigin,
  type LearningPeerSkill,
} from "@/lib/learning-peer-skill";
import { ExchangeEmptyMark } from "./ExchangeEmptyMark";
export function PartnerDiscovery({
  agenda,
  initialSkill = "",
  learningSkill,
  fromLearning,
}: {
  agenda?: ReactNode;
  initialSkill?: string;
  learningSkill?: LearningPeerSkill | undefined;
  fromLearning?: LearningOrigin | undefined;
}) {
  const { user, loading } = useRequireAuth();
  const { onboardingStatus, profileIssue } = useAuth();
  const { t } = useTranslation();
  const [edited, setFilters] = useState({
    preset: initialSkill,
    skill: initialSkill,
    language: "",
    level: "",
  });
  const filters = {
    ...edited,
    preset: initialSkill,
    skill: edited.preset === initialSkill ? edited.skill : initialSkill,
  };
  const relevantSkill = filters.skill === initialSkill ? learningSkill : undefined;
  const ready = !!user && !loading && onboardingStatus !== "pending" && !profileIssue;
  const pages = useInfiniteQuery({
    queryKey: ["directory", user?.uid],
    initialPageParam: undefined as Awaited<ReturnType<typeof directoryPage>>["cursor"],
    queryFn: ({ pageParam }) => directoryPage(pageParam),
    getNextPageParam: (last) => (last.more ? last.cursor : undefined),
    enabled: ready,
  });
  const blocks = useQuery({
    queryKey: ["directory-blocks", user?.uid],
    queryFn: () => ownBlockedPeers(user!.uid),
    enabled: ready,
  });
  if (!ready) return <AppLoading />;
  const rows = pages.data?.pages.flatMap((p) => p.rows) ?? [];
  const matches = filterDirectory(rows, user.uid, blocks.data ?? new Set(), {
    ...filters,
    aliases: learningSkillAliases(relevantSkill),
  });
  // Count only profiles the user could actually see (not self, blocked, inactive or demo).
  const available = filterDirectory(rows, user.uid, blocks.data ?? new Set(), {
    skill: "",
    language: "",
    level: "",
  }).length;
  const error = pages.error ?? blocks.error;
  return (
    <AppShell>
      {agenda}
      {fromLearning && (
        <Button className="mb-4" variant="outline" asChild>
          <Link to="/learn/paths/$pathId" params={{ pathId: fromLearning }} search={{}}>
            {t("learning.expansion.returnLearning")}
          </Link>
        </Button>
      )}
      <PageHeading
        eyebrow={t("ui1.discoveryEyebrow")}
        title={t("redesign.pickPartner")}
        description={t("redesign.discoverBody")}
      />
      <section
        aria-label={t("mvp.filters")}
        className="surface-card ui-filter-panel mb-6 grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4"
        data-filter-active={!!(filters.skill || filters.language || filters.level) || undefined}
      >
        <p className="ui-filter-caption">
          <SlidersHorizontal size={16} aria-hidden />
          {t("ui1.filterHint")}
        </p>
        <label className="space-y-2">
          <span>{t("mvp.skill")}</span>
          <div className="ui-search-field">
            <Search size={18} aria-hidden />
            <Input
              value={filters.skill}
              onChange={(e) => setFilters({ ...filters, skill: e.target.value })}
            />
          </div>
        </label>
        <label className="space-y-2">
          <span>{t("mvp.language")}</span>
          <select
            className="w-full rounded-md border border-border bg-background p-2"
            aria-label={t("mvp.language")}
            value={filters.language}
            data-selected={!!filters.language || undefined}
            onChange={(e) => setFilters({ ...filters, language: e.target.value })}
          >
            <option value="">{t("mvp.all")}</option>
            {POPULAR_SPOKEN_LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {spokenLanguageLabel(l)}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-2">
          <span>{t("mvp.proficiency")}</span>
          <select
            className="w-full rounded-md border border-border bg-background p-2"
            aria-label={t("mvp.proficiency")}
            value={filters.level}
            data-selected={!!filters.level || undefined}
            onChange={(e) => setFilters({ ...filters, level: e.target.value })}
          >
            <option value="">{t("mvp.all")}</option>
            {[...proficiencyLevels, "unknown"].map((l) => (
              <option value={l} key={l}>
                {t(`mvp.${l}`)}
              </option>
            ))}
          </select>
        </label>
        <Button
          variant="outline"
          className="self-end workspace-filter-clear"
          onClick={() => setFilters({ preset: initialSkill, skill: "", language: "", level: "" })}
        >
          {t("mvp.clear")}
        </Button>
      </section>
      {error ? (
        <div role="alert" className="surface-card space-y-4 p-6">
          <p>{t(`mvp.${directoryError((error as { code?: string }).code)}`)}</p>
          <Button
            onClick={() => {
              void pages.refetch();
              void blocks.refetch();
            }}
          >
            {t("mvp.retry")}
          </Button>
        </div>
      ) : pages.isPending || blocks.isPending ? (
        <div role="status">
          <span className="sr-only">{t("mvp.loading")}</span>
          <p aria-hidden className="mb-4 text-sm">
            &nbsp;
          </p>
          <div aria-hidden className="workspace-partner-grid">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-36 rounded-xl" />
            ))}
          </div>
        </div>
      ) : (
        <>
          <p role="status" className="mb-4 text-sm text-muted-foreground">
            {t("mvp.loadedScope").replace("{{count}}", String(available))}
          </p>
          {!matches.length && (
            <section className="surface-card ui-discovery-empty p-8">
              <ExchangeEmptyMark>{null}</ExchangeEmptyMark>
              <h2 className="text-xl font-semibold">
                {t(available ? "mvp.noMatches" : "mvp.empty")}
              </h2>
              <p className="mt-2 text-muted-foreground">{t("mvp.tryFilters")}</p>
            </section>
          )}
          <RevealGroup className="workspace-partner-grid">
            {matches.map((p) => (
              <PersonRow
                key={p.id}
                profile={p}
                learningSkill={relevantSkill}
                fromLearning={fromLearning}
                contact={<ChatEntry profile={p} learningSkill={relevantSkill} />}
              />
            ))}
          </RevealGroup>
          {pages.hasNextPage && (
            <Button
              className="mt-6"
              loading={pages.isFetchingNextPage}
              onClick={() => void pages.fetchNextPage()}
            >
              {t("mvp.loadMore")}
            </Button>
          )}
        </>
      )}
    </AppShell>
  );
}
