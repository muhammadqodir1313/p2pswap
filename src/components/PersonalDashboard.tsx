import {
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Languages,
  UserRound,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { LearningProgressHome } from "@/features/learning/persistence/ProgressPanels";
import { LearningPersistence } from "@/features/learning/persistence/session";
import { learningPreviewEnabled } from "@/features/learning/preview";
import { useAuth, useRequireAuth } from "@/lib/auth";
import { directoryPage, ownBlockedPeers } from "@/lib/directory-data";
import { filterDirectory, type DirectoryProfile } from "@/lib/discovery";
import { spokenLanguageLabel, useTranslation } from "@/lib/i18n";
import { fetchProfile } from "@/lib/peerswap";
import { AppLoading, AppShell } from "./AppHeader";
import { DashboardActivity } from "./DashboardActivity";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import "./workspace/exchange-dashboard.css";

export function PersonalDashboard() {
  const { user, loading } = useRequireAuth();
  const { onboardingStatus, profileIssue } = useAuth();
  if (!user || loading || onboardingStatus === "pending" || profileIssue) return <AppLoading />;
  return (
    <AppShell>
      <DashboardContent key={user.uid} uid={user.uid} />
    </AppShell>
  );
}

function DashboardContent({ uid }: { uid: string }) {
  const { t } = useTranslation();
  const profile = useQuery({ queryKey: ["profile", uid], queryFn: () => fetchProfile(uid) });
  const people = useQuery({
    queryKey: ["dashboard-directory", uid],
    queryFn: () => directoryPage(),
  });
  const blocks = useQuery({
    queryKey: ["directory-blocks", uid],
    queryFn: () => ownBlockedPeers(uid),
  });
  const rows =
    people.data && blocks.data && !people.isError && !blocks.isError
      ? filterDirectory(people.data.rows, uid, blocks.data, {
          skill: "",
          language: "",
          level: "",
        }).slice(0, 3)
      : [];
  const directoryError = people.isError || blocks.isError;
  const directoryLoading = people.isPending || blocks.isPending;
  const retryBlocks = () => void blocks.refetch();
  const basicProfile = !profile.isError ? profile.data : undefined;
  const name = typeof basicProfile?.first_name === "string" ? basicProfile.first_name.trim() : "";
  const profileReady =
    typeof basicProfile?.bio === "string" &&
    Boolean(basicProfile.bio.trim() && basicProfile.teach.length && basicProfile.learn.length);

  return (
    <div className="workspace-dashboard exchange-dashboard">
      <header className="exchange-hero">
        <div className="exchange-hero-copy">
          {name && (
            <p className="exchange-greeting">
              {t("redesign.hello")}, {name}
            </p>
          )}
          <h1>{t("exchangeHome.headline")}</h1>
          <p>{t("exchangeHome.intro")}</p>
          <Button asChild className="exchange-cta">
            <Link to="/matches">
              {t("redesign.find")}
              <ArrowUpRight aria-hidden />
            </Link>
          </Button>
        </div>
        <div className="exchange-hero-mark" aria-hidden="true">
          <span />
          <span />
          <ArrowLeftRight size={54} strokeWidth={1.2} />
        </div>
      </header>

      <DashboardActivity
        uid={uid}
        blocked={blocks.isError ? undefined : blocks.data}
        loadingBlocks={blocks.isPending}
        errorBlocks={blocks.isError}
        retryBlocks={retryBlocks}
        stage="received"
      />

      <section aria-labelledby="home-people" className="exchange-directory">
        <div className="exchange-section-head">
          <div>
            <h2 id="home-people">{t("exchangeHome.people")}</h2>
            <p>{t("exchangeHome.peopleScope")}</p>
          </div>
          <Link to="/matches" className="exchange-link">
            {t("redesign.allPeople")} <ArrowUpRight size={16} aria-hidden />
          </Link>
        </div>
        {directoryError ? (
          <div className="exchange-state" role="alert">
            <p>{t("redesign.peopleError")}</p>
            <Button
              variant="outline"
              onClick={() => {
                void people.refetch();
                retryBlocks();
              }}
            >
              {t("mvp.retry")}
            </Button>
          </div>
        ) : directoryLoading ? (
          <div role="status" className="exchange-peer-grid">
            <span className="sr-only">{t("exchangeHome.loading")}</span>
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="exchange-peer-skeleton" aria-hidden />
            ))}
          </div>
        ) : rows.length ? (
          <div className="exchange-peer-grid">
            {rows.map((peer) => (
              <DashboardPeer key={peer.id} peer={peer} />
            ))}
          </div>
        ) : (
          <p className="exchange-state">{t("exchangeHome.peopleEmpty")}</p>
        )}
      </section>

      <DashboardActivity uid={uid} stage="sent" />

      <div className="exchange-support">
        {learningPreviewEnabled && (
          <section className="exchange-support-panel" aria-labelledby="home-learning">
            <BookOpen size={21} aria-hidden />
            <div>
              <h2 id="home-learning">{t("redesign.nav.learn")}</h2>
              <p>{t("exchangeHome.learningBody")}</p>
              <Link to="/learn" className="exchange-link">
                {t("exchangeHome.openLearning")} <ArrowRight size={16} aria-hidden />
              </Link>
              <LearningPersistence>
                <LearningProgressHome compact />
              </LearningPersistence>
            </div>
          </section>
        )}
        <section className="exchange-support-panel" aria-labelledby="home-profile">
          <UserRound size={21} aria-hidden />
          <div>
            <h2 id="home-profile">{t("exchangeHome.skillProfile")}</h2>
            {profile.isError ? (
              <div role="alert" className="exchange-inline-state">
                <p>{t("redesign.profileError")}</p>
                <Button variant="outline" onClick={() => void profile.refetch()}>
                  {t("mvp.retry")}
                </Button>
              </div>
            ) : profile.isPending ? (
              <div role="status">
                <span className="sr-only">{t("exchangeHome.loading")}</span>
                <Skeleton className="h-4 w-3/4" aria-hidden />
              </div>
            ) : !basicProfile ? (
              <p>{t("exchangeHome.profileUnavailable")}</p>
            ) : (
              <p>
                {t(profileReady ? "exchangeHome.profileReady" : "exchangeHome.profileIncomplete")}
              </p>
            )}
            <Link to="/profile" className="exchange-link">
              {t("redesign.manageProfile")} <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

function DashboardPeer({ peer }: { peer: DirectoryProfile }) {
  const { t } = useTranslation();
  const name =
    [peer.first_name, peer.last_name].filter(Boolean).join(" ") || t("exchangeHome.peer");
  return (
    <article className="exchange-peer">
      <div className="exchange-peer-identity">
        <span className="exchange-initial" aria-hidden>
          {Array.from(name)[0]}
        </span>
        <h3>{name}</h3>
      </div>
      <dl>
        <div>
          <dt>{t("ui1.offeredLabel")}</dt>
          <dd>{peer.teach.slice(0, 2).join(" · ") || t("mvp.unknown")}</dd>
        </div>
        <div>
          <dt>{t("ui1.goalsLabel")}</dt>
          <dd>{peer.learn.slice(0, 2).join(" · ") || t("mvp.unknown")}</dd>
        </div>
      </dl>
      {peer.spokenLanguages.length > 0 && (
        <p className="exchange-peer-language">
          <Languages size={16} aria-hidden />
          {peer.spokenLanguages.slice(0, 2).map(spokenLanguageLabel).join(" · ")}
        </p>
      )}
      <Link to="/partner" search={{ user: peer.id }} className="exchange-link">
        {t("mvp.viewProfile")} <span className="sr-only">· {name}</span>
        <ArrowUpRight size={16} aria-hidden />
      </Link>
    </article>
  );
}
