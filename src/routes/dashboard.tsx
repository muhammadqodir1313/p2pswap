import { PersonalDashboard } from "@/components/PersonalDashboard";
import { productMode } from "@/lib/product-mode";
import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { SkillTags } from "@/components/SkillTags";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Coins, GraduationCap, Lightbulb, CheckCircle2, ArrowUpRight, X } from "lucide-react";

import { AppShell, AppLoading } from "@/components/AppHeader";
import { DashboardAgenda } from "@/components/DashboardAgenda";
import { MatchCard } from "@/components/MatchCard";
import { UserDashboardSwapsAndSkills } from "@/components/UserDashboardSwapsAndSkills";
import { Button } from "@/components/ui/button";
import { useAuth, useRequireAuth } from "@/lib/auth";
import { fetchMySessions, fetchProfiles, fetchWeeklyPoints, rankMatches } from "@/lib/peerswap";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Bosh sahifa — PeerSwap" },
      {
        name: "description",
        content: "Ko‘nikmalaringiz, hamkorlar va bilim almashish uchun keyingi qadamlar.",
      },
      { property: "og:title", content: "Bosh sahifa — PeerSwap" },
      {
        property: "og:description",
        content: "Ko‘nikmalaringiz, hamkorlar va bilim almashish uchun keyingi qadamlar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (productMode.chatFirst ? <PersonalDashboard /> : <DashboardPage />),
});

function DashboardPage() {
  const { user } = useRequireAuth();
  const [promptDismissed, setPromptDismissed] = useState(false);
  const { loading } = useAuth();

  const userId = user?.uid ?? "";

  const profilesQuery = useQuery({
    queryKey: ["profiles"],
    queryFn: fetchProfiles,
    enabled: !!user,
  });
  const sessionsQuery = useQuery({
    queryKey: ["sessions", userId],
    queryFn: () => fetchMySessions(userId),
    enabled: !!user,
  });
  const pointsQuery = useQuery({
    queryKey: ["weekly-points", userId],
    queryFn: () => fetchWeeklyPoints(userId),
    enabled: !!user,
  });

  if (loading) return <AppLoading />;
  if (!user) return null;

  const profiles = profilesQuery.data ?? [];
  const me = profiles.find((p) => p.id === userId);
  const sessions = sessionsQuery.data ?? [];
  const completed = sessions.filter((s) => s.status === "completed").length;
  const matches = me ? rankMatches(me, profiles).slice(0, 5) : [];
  const requestedIds = new Set(
    sessions.map((s) => (s.requester_id === userId ? s.partner_id : s.requester_id)),
  );
  const points = pointsQuery.data;
  const isUnlimited = points?.allowance == null && points != null;
  const remaining = points?.remaining ?? null;
  const allowance = points?.allowance ?? 3;
  const plan = points?.plan ?? "free";
  const days = points?.daysUntilReset ?? 7;

  function refreshAfterRequest() {
    void sessionsQuery.refetch();
    void pointsQuery.refetch();
  }

  return (
    <AppShell>
      {me?.onboarding_status === "skipped" &&
        !me.onboarding_prompt_dismissed &&
        !promptDismissed && (
          <div className="peer-completion-prompt">
            <p>
              Ko‘nikmalaringizni qo‘shsangiz, mos hamkorni topish osonlashadi.{" "}
              <Link to="/profile" className="font-semibold underline">
                Profilni to‘ldirish
              </Link>
            </p>
            <button
              aria-label="Profil eslatmasini yopish"
              type="button"
              className="p-2"
              onClick={async () => {
                try {
                  await updateDoc(doc(db, "profiles", userId), {
                    onboarding_prompt_dismissed: true,
                  });
                  setPromptDismissed(true);
                } catch {
                  /* Keep the prompt available for retry. */
                }
              }}
            >
              <X size={18} />
            </button>
          </div>
        )}
      <section className="peer-welcome">
        <div>
          <p className="mb-3 text-sm font-medium text-muted-foreground">
            Birgalikda o‘rganish uchun yangi imkoniyat
          </p>
          <h1 className="font-semibold">
            Salom, {me?.first_name || user.displayName?.split(" ")[0] || "do‘stim"}!
          </h1>
          <p className="mt-4 max-w-lg text-muted-foreground leading-relaxed">
            Bilganingizni ulashing, yangi ko‘nikma o‘rganing. Bugun sizga mos hamkor bilan
            tanishing.
          </p>
          <div className="peer-welcome-actions">
            <Button asChild>
              <Link to="/matches">
                Hamkor topish
                <ArrowUpRight size={16} />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/profile">Ko‘nikmalarimni tahrirlash</Link>
            </Button>
          </div>
        </div>
        <div className="peer-skill-summary">
          <div>
            <h2>
              <GraduationCap size={18} />
              O‘rgata olaman
            </h2>
            {profilesQuery.isPending ? (
              <Skeleton className="h-8 w-full" />
            ) : (
              <SkillTags skills={me?.teach ?? []} tone="teach" />
            )}
          </div>
          <div>
            <h2>
              <Lightbulb size={18} />
              O‘rganmoqchiman
            </h2>
            {profilesQuery.isPending ? (
              <Skeleton className="h-8 w-full" />
            ) : (
              <SkillTags skills={me?.learn ?? []} tone="learn" />
            )}
          </div>
        </div>
      </section>
      <div className="surface-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Coins size={22} />
          <div>
            <p className="text-sm font-semibold">
              Haftalik PeerPointlar ·{" "}
              {plan === "pro" ? "Pro" : plan === "premium" ? "Premium" : "Bepul"} tarif
            </p>
            {pointsQuery.isPending ? (
              <Skeleton className="h-5 w-40 mt-2" />
            ) : (
              <p className="text-sm text-muted-foreground">
                {pointsQuery.isError
                  ? "Ma’lumot yuklanmadi"
                  : isUnlimited
                    ? "Cheksiz PeerPoint"
                    : remaining === null
                      ? "Ma’lumot mavjud emas"
                      : remaining +
                        " / " +
                        allowance +
                        " PeerPoint · " +
                        days +
                        " kundan keyin yangilanadi"}
              </p>
            )}
          </div>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/subscription">Tariflarni ko‘rish</Link>
        </Button>
      </div>

      <div className="mt-8">
        <UserDashboardSwapsAndSkills
          user={{ id: userId, email: user.email || "" }}
          myProfile={me}
          allProfiles={profiles}
          sessions={sessions}
          onRefresh={() => {
            void profilesQuery.refetch();
            void sessionsQuery.refetch();
            void pointsQuery.refetch();
          }}
        />
      </div>

      <DashboardAgenda userId={userId} profiles={profiles} />

      <div className="mt-10 flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-tight">Sizga mos hamkorlar</h2>
        <Button asChild variant="outline" size="sm">
          <Link to="/matches">Hamkor topish</Link>
        </Button>
      </div>

      {profilesQuery.isLoading ? (
        <p className="mt-4 text-sm text-muted-foreground">Mos hamkorlar yuklanmoqda…</p>
      ) : matches.length === 0 ? (
        <div className="surface-card mt-4 p-6 text-sm text-muted-foreground">
          {me?.teach.length && me?.learn.length ? (
            <>
              Hozircha ko‘nikmalaringizga mos hamkor topilmadi.{" "}
              <Link to="/matches" className="text-primary-ink hover:underline">
                Barcha hamkorlarni ko‘ring
              </Link>{" "}
              yoki keyinroq qaytib tekshiring.
            </>
          ) : (
            <>
              Mos hamkorlarni ko‘rish uchun o‘rgata oladigan va o‘rganmoqchi bo‘lgan
              ko‘nikmalaringizni{" "}
              <Link to="/profile" className="text-primary-ink hover:underline">
                profilingizga
              </Link>{" "}
              qo‘shing.
            </>
          )}
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {matches.map((m) => (
            <MatchCard
              key={m.profile.id}
              profile={m.profile}
              match={m.match}
              meId={userId}
              alreadyRequested={requestedIds.has(m.profile.id)}
              pointsLeft={isUnlimited ? null : (remaining ?? 0)}
              onRequested={() => sessionsQuery.refetch()}
            />
          ))}
        </div>
      )}
    </AppShell>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
}) {
  return (
    <div className="surface-card p-5">
      <Icon className="size-5 text-foreground" />
      <p className="mt-3 text-3xl font-bold">{value}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
