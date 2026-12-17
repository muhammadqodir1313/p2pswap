import { BrandMark } from "@/components/BrandMark";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Coins,
  GraduationCap,
  Languages,
  MessagesSquare,
  Search,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useEffect, useRef, type CSSProperties } from "react";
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
import { useDirectory } from "./chat/data";
import { previewState } from "@/lib/dashboard-preview";
import { chatWorkspaceEnabled } from "@/lib/firebase";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import "./workspace/exchange-dashboard.css";
import "./workspace/dashboard-motion.css";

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
  const lastName = typeof basicProfile?.last_name === "string" ? basicProfile.last_name.trim() : "";
  const profileReady =
    typeof basicProfile?.bio === "string" &&
    Boolean(basicProfile.bio.trim() && basicProfile.teach.length && basicProfile.learn.length);
  // Profile readiness from real fields only: name, bio, skills offered, skills wanted.
  const checklist = basicProfile
    ? [
        { key: "name", done: !!name },
        { key: "bio", done: typeof basicProfile.bio === "string" && !!basicProfile.bio.trim() },
        { key: "teach", done: basicProfile.teach.length > 0 },
        { key: "learn", done: basicProfile.learn.length > 0 },
      ]
    : [];
  const readiness = checklist.length
    ? Math.round((checklist.filter(({ done }) => done).length / checklist.length) * 100)
    : 0;
  const order = (i: number) => ({ "--i": i }) as CSSProperties;
  // Start the entrance only once the first data has settled, so no section changes height and
  // pushes the others while they are moving.
  const activity = useDirectory();
  const lists = chatWorkspaceEnabled && activity?.uid === uid ? activity : undefined;
  const activityLoading = lists
    ? [lists.incoming, lists.outgoing, lists.chats].some((page) => previewState(page) === "loading")
    : false;
  const dashboardRef = useEntranceRelease(
    !profile.isPending && !directoryLoading && !activityLoading,
  );

  return (
    <div
      className="workspace-dashboard exchange-dashboard"
      data-dashboard-motion=""
      ref={dashboardRef}
    >
      <header className="exchange-hero" style={order(0)}>
        <div className="exchange-hero-copy">
          {name && (
            <p className="exchange-greeting">
              {t("redesign.hello")},{" "}
              <span className="exchange-greeting-name">
                {[name, lastName].filter(Boolean).join(" ")}
              </span>
            </p>
          )}
          <h1 className="exchange-title">
            <WordRise text={t("exchangeHome.headline")} />
          </h1>
          <p>{t("exchangeHome.intro")}</p>
          <Button asChild className="exchange-cta">
            <Link to="/matches">
              {t("redesign.find")}
              <ArrowUpRight aria-hidden />
            </Link>
          </Button>
          <nav className="exchange-quick" aria-label={t("exchangeHome.quickActions")}>
            <Link to="/chats">
              <MessagesSquare aria-hidden /> {t("redesign.nav.chats")}
            </Link>
            <Link to="/profile">
              <UserRound aria-hidden /> {t("redesign.nav.profile")}
            </Link>
            {learningPreviewEnabled && (
              <Link to="/learn">
                <BookOpen aria-hidden /> {t("redesign.nav.learn")}
              </Link>
            )}
          </nav>
        </div>
        <i className="exchange-hero-wash" aria-hidden="true" />
        <svg
          className="exchange-hero-shapes"
          viewBox="0 0 1400 500"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient id="exchange-wave" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#3f5410" />
              <stop offset="0.45" stopColor="#8fbf1c" />
              <stop offset="1" stopColor="#d6ff4a" />
            </linearGradient>
          </defs>
          <path d="M0 0H84C56 30 24 76 0 140Z" fill="#c6f432" />
          <path
            d="M930 500C1080 486 1200 430 1290 350C1340 306 1370 290 1400 284V500Z"
            fill="url(#exchange-wave)"
          />
          <path
            d="M930 500C1080 486 1200 430 1290 350C1340 306 1370 290 1400 284"
            fill="none"
            stroke="#eaff9e"
            strokeOpacity="0.6"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className="exchange-hero-mark" aria-hidden="true">
          <span />
          <span />
          <i className="exchange-orbit" />
          <i className="exchange-orbit" />
          <span className="exchange-hero-logo">
            <BrandMark size={56} />
          </span>
        </div>
      </header>

      {basicProfile && (
        <ul className="exchange-stats" aria-label={t("exchangeHome.snapshot")} style={order(1)}>
          <li>
            <Coins aria-hidden />
            <RollingNumber value={basicProfile.peercoins} />
            <span>PeerPoints</span>
          </li>
          <li>
            <GraduationCap aria-hidden />
            <RollingNumber value={basicProfile.teach.length} />
            <span>{t("exchangeHome.statTeach")}</span>
          </li>
          <li>
            <Search aria-hidden />
            <RollingNumber value={basicProfile.learn.length} />
            <span>{t("exchangeHome.statLearn")}</span>
          </li>
          <li>
            <Sparkles aria-hidden />
            <RollingNumber value={readiness} suffix="%" />
            <span>{t("exchangeHome.statReady")}</span>
          </li>
        </ul>
      )}

      <DashboardActivity
        uid={uid}
        blocked={blocks.isError ? undefined : blocks.data}
        loadingBlocks={blocks.isPending}
        errorBlocks={blocks.isError}
        retryBlocks={retryBlocks}
        stage="received"
      />

      <section aria-labelledby="home-people" className="exchange-directory" style={order(3)}>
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

      <div className="exchange-support" style={order(5)}>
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
              <>
                <p>
                  {t(profileReady ? "exchangeHome.profileReady" : "exchangeHome.profileIncomplete")}
                </p>
                <div className="exchange-readiness">
                  <span className="exchange-readiness-dial" aria-hidden="true">
                    <svg viewBox="0 0 36 36" aria-hidden="true">
                      <circle cx="18" cy="18" r="15.5" pathLength="100" />
                      <circle
                        cx="18"
                        cy="18"
                        r="15.5"
                        pathLength="100"
                        style={{ strokeDasharray: `${readiness} 100` }}
                      />
                    </svg>
                  </span>
                  <strong>{readiness}%</strong>
                  <ul>
                    {checklist.map(({ key, done }) => (
                      <li key={key} data-done={done ? "" : undefined}>
                        {done ? <Check aria-hidden /> : <span aria-hidden />}
                        {t("exchangeHome.check." + key)}
                        <span className="sr-only">
                          {" "}
                          · {t(done ? "exchangeHome.checkDone" : "exchangeHome.checkMissing")}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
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

/**
 * Holds the entrance until the first data has rendered and the browser has painted twice, so the
 * first frames are not lost to React work (that loss read as a stutter). The release writes the
 * attribute straight to the DOM: a React state change here would re-render the whole dashboard
 * on the very frame the motion starts. A fallback 1.5 s after mount releases it regardless, so
 * content can never stay hidden.
 */
function useEntranceRelease(settled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const mountedAt = useRef(0);
  useEffect(() => {
    const node = ref.current;
    if (!node || node.hasAttribute("data-dashboard-ready")) return;
    if (!mountedAt.current) mountedAt.current = performance.now();
    let frame = 0;
    const release = () => {
      window.clearTimeout(fallback);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => node.setAttribute("data-dashboard-ready", ""));
      });
    };
    const fallback = window.setTimeout(
      release,
      Math.max(0, 1500 - (performance.now() - mountedAt.current)),
    );
    if (settled) release();
    return () => {
      window.clearTimeout(fallback);
      cancelAnimationFrame(frame);
    };
  }, [settled]);
  return ref;
}

/** Headline words rise one after another; screen readers still read one plain heading. */
function WordRise({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((word, i) => (
        <span key={i} className="exchange-word" style={{ "--w": i } as CSSProperties}>
          {word}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

/**
 * A real figure that rolls into place digit by digit (odometer). The visible columns are
 * decorative; the plain value stays in the accessible name. Without motion the columns rest
 * on the final digit, so the number is always correct.
 */
function RollingNumber({ value, suffix = "" }: { value?: number | string; suffix?: string }) {
  // A missing figure stays blank, exactly as before; nothing is invented.
  if (value === undefined || value === null || value === "") return <strong />;
  const text = String(value) + suffix;
  const chars = Array.from(text);
  return (
    <strong className="exchange-roll">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="exchange-roll-digits">
        {chars.map((char, i) => {
          const digit = /\d/.test(char) ? Number(char) : null;
          if (digit === null) return <span key={i}>{char}</span>;
          return (
            <span
              key={i}
              className="exchange-roll-col"
              style={{ "--d": digit, "--c": chars.length - 1 - i } as CSSProperties}
            >
              <span className="exchange-roll-strip">
                {[...ROLL_STRIP].map((n, j) => (
                  <span key={j}>{n}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </strong>
  );
}
const ROLL_STRIP = "01234567890123456789";

function DashboardPeer({ peer }: { peer: DirectoryProfile }) {
  const { t } = useTranslation();
  const name =
    [peer.first_name, peer.last_name].filter(Boolean).join(" ") || t("exchangeHome.peer");
  return (
    <article className="exchange-peer">
      <div className="exchange-peer-identity">
        <span className="exchange-initial" data-tone={name.length % 4} aria-hidden>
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
