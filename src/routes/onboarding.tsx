import { OfferedLevels } from "@/components/OfferedLevels";
import type { Proficiency } from "@/lib/discovery";
import { useTranslation } from "@/lib/i18n";
import { withDeadline } from "@/lib/async-deadline";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { doc, updateDoc } from "firebase/firestore";
import {
  Check,
  Search,
  Plus,
  X,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  GraduationCap,
} from "lucide-react";
import { AppShell } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/lib/firebase";
import { useAuth, useRequireAuth } from "@/lib/auth";
import { fetchProfile } from "@/lib/peerswap";
import { normalizeSkill, normalizeSkills, SKILL_OPTIONS, MAX_SKILLS } from "@/lib/skills";
import { takeLearnIntent } from "@/lib/learn-intent";
import { signupIntentKey } from "@/lib/profile-provisioning";

export const Route = createFileRoute("/onboarding")({
  head: () => ({ meta: [{ title: "Ko‘nikmalaringizni tanlang — PeerSwap" }] }),
  component: OnboardingPage,
});
function OnboardingPage() {
  const { user, loading } = useRequireAuth();
  const { onboardingStatus, profileIssue, retryProfile } = useAuth();
  const navigate = useNavigate();
  const cache = useQueryClient();
  const profile = useQuery({
    queryKey: ["onboarding-profile", user?.uid],
    queryFn: () => fetchProfile(user!.uid),
    enabled: !!user && !loading && !profileIssue,
  });
  const { t } = useTranslation();
  const [levels, setLevels] = useState<Record<string, Proficiency>>({});
  const [languages, setLanguages] = useState("");
  const [step, setStep] = useState(0);
  const [teach, setTeach] = useState<string[]>([]);
  const [learn, setLearn] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [readyUid, setReadyUid] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  async function recoverProfile() {
    await retryProfile();
    await cache.invalidateQueries({ queryKey: ["onboarding-profile", user?.uid] });
  }
  useEffect(() => {
    if (!user || !profile.data || readyUid === user.uid) return;
    let draft: { teach?: string[]; learn?: string[]; step?: number; search?: string } = {};
    try {
      draft = JSON.parse(localStorage.getItem(`peerswap:onboarding-draft:${user.uid}`) || "{}");
    } catch {
      /* Server data remains available. */
    }
    try {
      setTeach(normalizeSkills(draft.teach ?? profile.data.teach));
      const intent = !draft.learn && profile.data.learn.length === 0 ? takeLearnIntent() : null;
      setLearn(normalizeSkills(draft.learn ?? (intent ? [intent] : profile.data.learn)));
      setStep(draft.step === 1 ? 1 : 0);
      setSearch(typeof draft.search === "string" ? draft.search.slice(0, 80) : "");
    } catch {
      setTeach(profile.data.teach);
      setLearn(profile.data.learn);
    }
    setLevels(profile.data.offeredLevels ?? {});
    setLanguages((profile.data.spokenLanguages ?? []).join(", "));
    setReadyUid(user.uid);
  }, [user, profile.data, readyUid]);
  useEffect(() => {
    if (!user || readyUid !== user.uid) return;
    try {
      localStorage.setItem(
        `peerswap:onboarding-draft:${user.uid}`,
        JSON.stringify({ teach, learn, step, search }),
      );
    } catch {
      /* Step saves also persist to the server. */
    }
  }, [user, readyUid, teach, learn, step, search]);
  useEffect(() => {
    if (user && !loading && !profileIssue && onboardingStatus !== "pending")
      void navigate({ to: "/dashboard" });
  }, [user, loading, profileIssue, onboardingStatus, navigate]);
  const selected = step === 0 ? teach : learn;
  const setSelected = step === 0 ? setTeach : setLearn;
  function toggle(skill: string) {
    setError("");
    if (selected.includes(skill)) {
      setSelected(selected.filter((s) => s !== skill));
      return;
    }
    try {
      setSelected(normalizeSkills([...selected, skill]));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ko‘nikmani qo‘shib bo‘lmadi.");
    }
  }
  async function save(status: "pending" | "completed" | "skipped") {
    if (!user || busy) return;
    setBusy(true);
    setError("");
    try {
      if (!navigator.onLine) throw new Error("offline");
      const offered = normalizeSkills(teach),
        wanted = normalizeSkills(learn);
      await withDeadline(
        updateDoc(doc(db, "profiles", user.uid), {
          teach: offered,
          learn: wanted,
          offeredLevels: Object.fromEntries(
            Object.entries(levels).filter(([skill]) => offered.includes(skill)),
          ),
          spokenLanguages: languages
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 20),
          onboarding_status: status,
          updated_at: new Date().toISOString(),
        }),
      );
      if (status === "pending") {
        setStep(1);
        setSearch("");
        requestAnimationFrame(() => heading.current?.focus());
      } else {
        await retryProfile();
        await cache.invalidateQueries({ queryKey: ["profiles"] });
        await cache.invalidateQueries({ queryKey: ["profile", user.uid] });
        try {
          localStorage.removeItem(`peerswap:onboarding-draft:${user.uid}`);
          localStorage.removeItem(signupIntentKey(user.uid));
        } catch {
          /* Optional client cache. */
        }
        await navigate({ to: "/dashboard" });
      }
    } catch {
      setError(
        "Ko‘nikmalar saqlanmadi. Tanlovlaringiz saqlanib turibdi — aloqani tekshirib, qayta urinib ko‘ring.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (!user) return null;
  if (profileIssue)
    return (
      <AppShell>
        <section className="surface-card mx-auto max-w-xl p-8">
          <h1 className="text-2xl font-semibold">Hisobingiz yaratildi</h1>
          <p className="mt-3 text-muted-foreground">
            Profilni tayyorlashda uzilish bo‘ldi. Hisobni qaytadan yaratish shart emas — shu yerdan
            davom eting.
          </p>
          <Button className="mt-6" onClick={() => void recoverProfile()} loading={loading}>
            Profilni qayta tayyorlash
          </Button>
        </section>
      </AppShell>
    );
  if (profile.isError || (profile.isSuccess && !profile.data))
    return (
      <AppShell>
        <div role="alert">
          So‘rovnomani yuklab bo‘lmadi.{" "}
          <Button onClick={() => void recoverProfile()} loading={loading}>
            Qayta urinish
          </Button>
        </div>
      </AppShell>
    );
  if (loading || profile.isPending || readyUid !== user.uid)
    return (
      <AppShell>
        <div className="mx-auto max-w-3xl space-y-4" aria-label="So‘rovnoma yuklanmoqda">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-64 w-full" />
        </div>
      </AppShell>
    );
  return (
    <AppShell>
      <div className="peer-onboarding mx-auto max-w-3xl">
        <p className="text-sm text-muted-foreground">
          PeerSwap’ga xush kelibsiz. Sizga mos insonlarni topishdan boshlaymiz.
        </p>
        <ol className="peer-onboarding-progress" aria-label="So‘rovnoma bosqichlari">
          {["O‘rgata olaman", "O‘rganmoqchiman"].map((label, index) => (
            <li key={label} aria-current={step === index ? "step" : undefined}>
              <span>{step > index ? <Check size={16} aria-hidden="true" /> : index + 1}</span>
              {label}
            </li>
          ))}
        </ol>
        <section
          className="surface-card peer-questionnaire p-6 sm:p-9"
          key={step}
          aria-labelledby="onboarding-heading"
        >
          <div className="peer-question-icon">
            {step === 0 ? <GraduationCap aria-hidden="true" /> : <BookOpen aria-hidden="true" />}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">{step + 1} / 2 bosqich</p>
          <h1
            id="onboarding-heading"
            ref={heading}
            tabIndex={-1}
            className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            {step === 0
              ? "Qaysi ko‘nikmalaringizni boshqalarga o‘rgata olasiz?"
              : "Nimalarni o‘rganmoqchisiz?"}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {step === 0
              ? "Yaxshi biladigan va boshqalar bilan bo‘lishmoqchi bo‘lgan ko‘nikmalaringizni tanlang."
              : "Qiziqishlaringizni belgilang — sizga mos o‘rganish hamkorlarini topishga yordam beramiz."}
          </p>
          <section className="my-5 space-y-4">
            <OfferedLevels skills={teach} value={levels} onChange={setLevels} disabled={busy} />
            <label className="block space-y-2">
              <span>{t("mvp.language")}</span>
              <Input
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                disabled={busy}
              />
            </label>
          </section>
          <form
            className="mt-7 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              try {
                const skill = normalizeSkill(search);
                if (!selected.includes(skill)) toggle(skill);
                setSearch("");
              } catch (e) {
                setError(e instanceof Error ? e.message : "Ko‘nikmani tekshiring.");
              }
            }}
          >
            <label className="relative flex-1">
              <span className="sr-only">Ko‘nikma qidirish yoki yozish</span>
              <Search
                size={17}
                className="absolute left-3 top-3 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                className="h-11 pl-10"
                value={search}
                maxLength={80}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Masalan: React, Figma yoki ingliz tili"
                disabled={busy}
              />
            </label>
            <Button
              type="submit"
              variant="secondary"
              className="h-11"
              disabled={busy || !search.trim()}
              aria-label="Yangi ko‘nikma qo‘shish"
            >
              <Plus size={18} />
            </Button>
          </form>
          <div className="peer-skill-options mt-4" role="group" aria-label="Mavjud ko‘nikmalar">
            {SKILL_OPTIONS.filter((s) =>
              s.toLocaleLowerCase("uz").includes(search.trim().toLocaleLowerCase("uz")),
            ).map((skill) => (
              <button
                className="peer-skill-option"
                type="button"
                key={skill}
                aria-pressed={selected.includes(skill)}
                onClick={() => toggle(skill)}
                disabled={busy || (!selected.includes(skill) && selected.length >= MAX_SKILLS)}
              >
                {selected.includes(skill) && <Check size={14} aria-hidden="true" />}
                {skill}
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Topilmadimi? Nomini yozib, yonidagi + tugmasi orqali qo‘shing.
          </p>
          <div className="mt-6 border-t border-border pt-5">
            <p className="text-xs font-medium text-muted-foreground" aria-live="polite">
              Tanlanganlar: {selected.length} / {MAX_SKILLS}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {selected.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  className="peer-selected-skill"
                  onClick={() => toggle(skill)}
                  disabled={busy}
                  aria-label={`${skill} ko‘nikmasini olib tashlash`}
                >
                  {skill}
                  <X size={13} aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          <div className="peer-onboarding-actions mt-8">
            {step === 1 && (
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => {
                  setStep(0);
                  setSearch("");
                  requestAnimationFrame(() => heading.current?.focus());
                }}
              >
                <ArrowLeft size={16} />
                Orqaga
              </Button>
            )}
            <Button
              type="button"
              loading={busy}
              onClick={() => void save(step === 0 ? "pending" : "completed")}
            >
              {step === 0 ? "Davom etish" : "Saqlash va boshlash"}
              <ArrowRight size={16} />
            </Button>
          </div>
          <button
            type="button"
            className="peer-onboarding-skip"
            disabled={busy}
            onClick={() => void save("skipped")}
          >
            Hozircha o‘tkazib yuborish
          </button>
        </section>
      </div>
    </AppShell>
  );
}
