import { OfferedLevels } from "@/components/OfferedLevels";
import type { Proficiency } from "@/lib/discovery";
import { spokenLanguageLabel } from "@/lib/i18n";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useState } from "react";
import { toast } from "sonner";
import { doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import {
  Languages,
  Plus,
  X,
  UserRound,
  FileText,
  GraduationCap,
  Layers,
  Pencil,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import "@/components/profile-hero.css";

import { AppShell, AppLoading } from "@/components/AppHeader";
import { normalizeSkills } from "@/lib/skills";
import { withDeadline } from "@/lib/async-deadline";
import { SkillTags } from "@/components/SkillTags";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { useAuth, useRequireAuth } from "@/lib/auth";
import { useTranslation, POPULAR_SPOKEN_LANGUAGES } from "@/lib/i18n";
import { fetchProfile, type SkillKind } from "@/lib/peerswap";
import {
  learningJourneyBuild,
  learningV2Enabled,
  learningXpEnabled,
} from "@/features/learning/preview";
import { AccountDeletion } from "@/features/account/AccountDeletion";

const ProfileLearningXp =
  import.meta.env.DEV && learningV2Enabled
    ? lazy(() =>
        import("@/features/learning/v2/ProfileXpV2").then(({ ProfileXpV2 }) => ({
          default: ProfileXpV2,
        })),
      )
    : import.meta.env.DEV && learningXpEnabled
      ? lazy(() =>
          import("@/features/learning/xp/LearningXp").then(({ ProfileLearningXp }) => ({
            default: ProfileLearningXp,
          })),
        )
      : null;

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Mening profilim — PeerSwap" },
      { name: "description", content: "PeerSwap profilingiz va ko‘nikmalaringizni tahrirlang." },
      { property: "og:title", content: "Mening profilim — PeerSwap" },
      {
        property: "og:description",
        content: "PeerSwap profilingiz va ko‘nikmalaringizni tahrirlang.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = useRequireAuth();
  const { loading } = useAuth();
  const { t } = useTranslation();

  const profileQuery = useQuery({
    queryKey: ["profile", user?.uid],
    queryFn: () => fetchProfile(user!.uid),
    enabled: !!user,
  });

  const [firstNameDraft, setFirstName] = useState<string>();
  const [lastNameDraft, setLastName] = useState<string>();
  const [bioDraft, setBio] = useState<string>();
  const [teachInput, setTeachInput] = useState("");
  const [tab, setTab] = useState<"info" | "skills" | "account">("info");
  const [learnInput, setLearnInput] = useState("");
  const [spokenLangInput, setSpokenLangInput] = useState("");
  const [learningLangInput, setLearningLangInput] = useState("");
  const [saving, setSaving] = useState(false);

  const profile = profileQuery.data;
  const [levelsDraft, setLevels] = useState<Record<string, Proficiency>>();
  const levels = levelsDraft ?? profile?.offeredLevels ?? {};
  const firstName = firstNameDraft ?? profile?.first_name ?? "";
  const lastName = lastNameDraft ?? profile?.last_name ?? "";
  const bio = bioDraft ?? profile?.bio ?? "";

  useEffect(() => {
    setFirstName(undefined);
    setLastName(undefined);
    setBio(undefined);
    setLevels(undefined);
  }, [user?.uid]);

  if (loading) return <AppLoading />;
  if (!user) return null;

  async function addSkill(kind: SkillKind, value: string) {
    const skill = value.trim();
    if (!skill) return;
    const docPath = `profiles/${user!.uid}`;
    try {
      const field = kind === "teach" ? "teach" : "learn";
      await updateDoc(doc(db, "profiles", user!.uid), {
        [field]: normalizeSkills([
          ...(field === "teach" ? (profile?.teach ?? []) : (profile?.learn ?? [])),
          skill,
        ]),
      });
      if (kind === "teach") setTeachInput("");
      else setLearnInput("");
      profileQuery.refetch();
      toast.success(t("redesign.copy.c0"));
    } catch (err) {
      toast.error(t("redesign.copy.c2"));
    }
  }

  async function removeSkill(kind: SkillKind, skill: string) {
    const docPath = `profiles/${user!.uid}`;
    try {
      const field = kind === "teach" ? "teach" : "learn";
      await updateDoc(doc(db, "profiles", user!.uid), {
        [field]: arrayRemove(skill),
        ...(kind === "teach"
          ? {
              offeredLevels: Object.fromEntries(
                Object.entries(profile?.offeredLevels ?? {}).filter(([key]) => key !== skill),
              ),
            }
          : {}),
      });
      profileQuery.refetch();
      toast.success(t("redesign.copy.c1"));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    }
  }

  async function addLanguage(kind: "spoken" | "learning", langName: string) {
    const lang = langName.trim();
    if (!lang) return;
    const docPath = `profiles/${user!.uid}`;
    try {
      const field = kind === "spoken" ? "spokenLanguages" : "learningLanguages";
      await updateDoc(doc(db, "profiles", user!.uid), {
        [field]: arrayUnion(lang),
      });
      if (kind === "spoken") setSpokenLangInput("");
      else setLearningLangInput("");
      profileQuery.refetch();
      toast.success(t("common.save", "Saqlandi"));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    }
  }

  async function removeLanguage(kind: "spoken" | "learning", lang: string) {
    const docPath = `profiles/${user!.uid}`;
    try {
      const field = kind === "spoken" ? "spokenLanguages" : "learningLanguages";
      await updateDoc(doc(db, "profiles", user!.uid), {
        [field]: arrayRemove(lang),
      });
      profileQuery.refetch();
      toast.success(t("common.save", "Saqlandi"));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    }
  }

  async function togglePopularLanguage(kind: "spoken" | "learning", lang: string) {
    const current =
      (kind === "spoken"
        ? (profile?.spokenLanguages ?? ["O'zbekcha"])
        : (profile?.learningLanguages ?? [])) || [];
    if (current.includes(lang)) {
      await removeLanguage(kind, lang);
    } else {
      await addLanguage(kind, lang);
    }
  }

  async function save() {
    if (saving || !profile) return;
    setSaving(true);
    try {
      if (!navigator.onLine) throw new Error("offline");
      await withDeadline(
        updateDoc(doc(db, "profiles", user!.uid), {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          bio: bio.trim(),
          offeredLevels: Object.fromEntries(
            Object.entries(levels).filter(([skill]) => profile.teach.includes(skill)),
          ),
          updated_at: new Date().toISOString(),
        }),
      );
      toast.success(t("redesign.copy.c3"));
      profileQuery.refetch();
    } catch (error) {
      console.warn(
        "Profilni saqlab bo‘lmadi:",
        error instanceof Error ? error.message : "noma’lum xato",
      );
      toast.error(t("redesign.copy.c4"));
    } finally {
      setSaving(false);
    }
  }

  const spokenLangs =
    profile?.spokenLanguages && profile.spokenLanguages.length > 0
      ? profile.spokenLanguages
      : ["O'zbekcha"];
  const learningLangs = profile?.learningLanguages || [];

  const profileTabs = [
    ["info", t("profile.personalInfo", "Shaxsiy ma’lumotlar"), UserRound],
    ["skills", t("profileHero.skills"), Star],
    ["account", t("profileHero.account"), ShieldCheck],
  ] as const;
  const openDetails = () => {
    setTab("info");
    requestAnimationFrame(() =>
      document.getElementById("profile-details")?.scrollIntoView({ behavior: "smooth" }),
    );
  };

  return (
    <AppShell>
      <div className="workspace-profile">
        {ProfileLearningXp && (
          <Suspense fallback={null}>
            <ProfileLearningXp />
          </Suspense>
        )}
        <section className="surface-card peer-profile-header ui-profile-header profile-hero">
          <svg
            className="profile-hero-shapes"
            viewBox="0 0 1200 300"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <linearGradient id="profile-wave" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0" stopColor="#3f5410" />
                <stop offset="0.5" stopColor="#9fd124" />
                <stop offset="1" stopColor="#d6ff4a" />
              </linearGradient>
            </defs>
            <path d="M930 300C1030 286 1110 236 1200 170V300Z" fill="url(#profile-wave)" />
            <path
              d="M860 300C990 290 1090 220 1200 120"
              fill="none"
              stroke="#c6f432"
              strokeOpacity="0.55"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <div className="peer-profile-avatar" aria-hidden="true">
            {(
              (profile?.first_name?.[0] ?? user.displayName?.[0] ?? "P") +
              (profile?.last_name?.[0] ?? "")
            ).toLocaleUpperCase("uz")}
          </div>
          <div className="profile-hero-main">
            <h1>
              {[profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
                user.displayName ||
                t("redesign.profileEmpty")}
            </h1>
            <p className="profile-hero-chip">
              <GraduationCap size={18} aria-hidden="true" />
              {t("profileHero.member")}
            </p>
            <p className="profile-hero-bio">{profile?.bio || t("redesign.profileNudgeBody")}</p>
          </div>
          <ul className="profile-stats" aria-label={t("profileHero.stats")}>
            <li>
              <span aria-hidden="true">
                <Layers />
              </span>
              <strong>{profile?.peercoins ?? 0}</strong>
              <small>PeerPoints</small>
            </li>
            <li>
              <span aria-hidden="true">
                <Star />
              </span>
              <strong>{profile?.teach?.length ?? 0}</strong>
              <small>{t("profileHero.teach")}</small>
            </li>
            <li>
              <span aria-hidden="true">
                <Users />
              </span>
              <strong>{profile?.learn?.length ?? 0}</strong>
              <small>{t("profileHero.learn")}</small>
            </li>
          </ul>
          <div className="profile-hero-actions">
            <Button onClick={openDetails}>
              <Pencil size={16} aria-hidden="true" />
              {t("profileHero.edit")}
            </Button>
            {learningJourneyBuild && (
              <Button asChild variant="outline">
                <Link to="/learn/resume">
                  <FileText size={16} />
                  {t("resume.open")}
                </Link>
              </Button>
            )}
          </div>
        </section>
        <div className="profile-tabs" role="tablist" aria-label={t("profileHero.sections")}>
          {profileTabs.map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              role="tab"
              id={"profile-tab-" + key}
              aria-selected={tab === key}
              aria-controls={"profile-panel-" + key}
              onClick={() => setTab(key)}
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <div
          className="profile-panel"
          role="tabpanel"
          id={"profile-panel-" + tab}
          aria-labelledby={"profile-tab-" + tab}
        >
          {tab === "info" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <section
                id="profile-details"
                className="surface-card p-6 rounded-xl border border-border"
              >
                <h2 className="font-semibold text-lg">
                  {t("profile.personalInfo", "Shaxsiy ma’lumotlar")}
                </h2>
                <div className="mt-4 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="first">{t("profile.firstName", "Ism")}</Label>
                      <Input
                        id="first"
                        maxLength={200}
                        disabled={saving}
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder={t("profile.firstNamePlaceholder")}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="last">{t("profile.lastName", "Familiya")}</Label>
                      <Input
                        id="last"
                        maxLength={200}
                        disabled={saving}
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder={t("profile.lastNamePlaceholder")}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">{t("profile.bio", "O‘zingiz haqingizda")}</Label>
                    <Textarea
                      id="bio"
                      maxLength={2000}
                      disabled={saving}
                      rows={4}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder={t(
                        "profile.bioPlaceholder",
                        "Tajribangiz, maqsadlaringiz va qiziqishlaringiz haqida qisqacha…",
                      )}
                    />
                  </div>

                  <Button
                    onClick={save}
                    loading={saving}
                    disabled={saving || !profile}
                    className="w-full sm:w-auto"
                  >
                    {saving
                      ? t("common.saving", "Saqlanmoqda…")
                      : t("profile.saveChanges", "O‘zgarishlarni saqlash")}
                  </Button>
                </div>
              </section>
              <section className="surface-card p-6 rounded-xl border border-border space-y-5">
                <div className="flex items-center gap-2 border-b border-border pb-3">
                  <Languages className="size-5 text-muted-foreground" />
                  <div>
                    <h2 className="font-semibold text-lg">
                      {t("profile.spokenLanguages", "Muloqot tillari")}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {t(
                        "profile.spokenSubtitle",
                        "Dars o‘tish va muloqot uchun qaysi tillarni yaxshi bilasiz?",
                      )}
                    </p>
                  </div>
                </div>

                {/* Current Spoken Languages Tags */}
                <div>
                  <div className="flex flex-wrap gap-2">
                    {spokenLangs.map((lang) => (
                      <span
                        key={spokenLanguageLabel(lang)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium bg-secondary/10 text-muted-foreground border border-border/20"
                      >
                        <span>🗣️ {spokenLanguageLabel(lang)}</span>
                        <button
                          type="button"
                          onClick={() => removeLanguage("spoken", lang)}
                          className="inline-flex size-8 shrink-0 items-center justify-center rounded hover:text-destructive transition-colors"
                          aria-label={`${spokenLanguageLabel(lang)} — ${t("redesign.removeLanguage")}`}
                        >
                          <X className="size-3" />
                        </button>
                      </span>
                    ))}
                  </div>

                  {/* Popular quick-select */}
                  <div className="mt-3">
                    <p className="text-[11px] text-muted-foreground mb-1.5 font-medium">
                      {t("redesign.copy.c5")}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {POPULAR_SPOKEN_LANGUAGES.slice(0, 8).map((lang) => {
                        const isSelected = spokenLangs.includes(lang);
                        return (
                          <button
                            key={spokenLanguageLabel(lang)}
                            type="button"
                            onClick={() => togglePopularLanguage("spoken", lang)}
                            aria-pressed={isSelected}
                            className={`min-h-10 text-xs px-3 py-2 rounded border transition-colors ${
                              isSelected
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-secondary text-muted-foreground border-border hover:border-border/50"
                            }`}
                          >
                            {isSelected ? "✓ " : "+ "}
                            {spokenLanguageLabel(lang)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addLanguage("spoken", spokenLangInput);
                    }}
                    className="mt-3 flex gap-2"
                  >
                    <Input
                      aria-label={t("redesign.copy.c7")}
                      placeholder={t("profile.langPlaceholder", "Boshqa til yozing…")}
                      value={spokenLangInput}
                      onChange={(e) => setSpokenLangInput(e.target.value)}
                      className="text-xs h-9"
                    />
                    <Button type="submit" variant="secondary" size="sm" className="h-9">
                      <Plus className="size-3.5 mr-1" />
                      {t("common.add", "Qo‘shish")}
                    </Button>
                  </form>
                </div>

                {/* Learning / Practicing Languages */}
                <div className="pt-3 border-t border-border">
                  <h3 className="font-medium text-sm text-foreground">
                    {t("profile.learningLanguages", "O‘rganilayotgan tillar")}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5 mb-2.5">
                    {t(
                      "profile.learningSubtitle",
                      "Qaysi tillarni native sohiblar bilan mashq qilmoqchisiz?",
                    )}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {learningLangs.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic">
                        {t("redesign.copy.c6")}
                      </p>
                    ) : (
                      learningLangs.map((lang) => (
                        <span
                          key={spokenLanguageLabel(lang)}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium bg-secondary text-foreground border border-border"
                        >
                          <span>🎯 {spokenLanguageLabel(lang)}</span>
                          <button
                            type="button"
                            onClick={() => removeLanguage("learning", lang)}
                            aria-label={`${spokenLanguageLabel(lang)} — ${t("redesign.removeLearning")}`}
                            className="inline-flex size-8 shrink-0 items-center justify-center rounded hover:text-destructive transition-colors"
                          >
                            <X className="size-3" />
                          </button>
                        </span>
                      ))
                    )}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addLanguage("learning", learningLangInput);
                    }}
                    className="mt-3 flex gap-2"
                  >
                    <Input
                      aria-label="O‘rganilayotgan tilni qo‘shish"
                      placeholder={t("profile.langPlaceholder", "O‘rganilayotgan tilni kiriting…")}
                      value={learningLangInput}
                      onChange={(e) => setLearningLangInput(e.target.value)}
                      className="text-xs h-9"
                    />
                    <Button type="submit" variant="secondary" size="sm" className="h-9">
                      <Plus className="size-3.5 mr-1" />
                      {t("common.add", "Qo‘shish")}
                    </Button>
                  </form>
                </div>
              </section>
            </div>
          )}
          {tab === "skills" && (
            <div className="space-y-6">
              <section className="surface-card space-y-4 p-6">
                <OfferedLevels
                  skills={profile?.teach ?? []}
                  value={levels}
                  onChange={setLevels}
                  disabled={saving}
                />
                <Button loading={saving} onClick={save}>
                  {t("mvp.saveLevels")}
                </Button>
              </section>
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="surface-card p-6 rounded-xl border border-border">
                  <h2 className="font-semibold text-lg">
                    {t("profile.teachSkills", "O‘rgata olaman")}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t(
                      "profile.teachSubtitle",
                      "Boshqalarga o‘rgatishga tayyor bo‘lgan bilim va tajribalaringiz.",
                    )}
                  </p>
                  <div className="mt-3">
                    <SkillTags
                      skills={profile?.teach ?? []}
                      ready={!profileQuery.isPending}
                      tone="teach"
                      onRemove={(s) => removeSkill("teach", s)}
                    />
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addSkill("teach", teachInput);
                    }}
                    className="mt-4 flex gap-2"
                  >
                    <Input
                      placeholder={t(
                        "profile.skillPlaceholder",
                        "Masalan: Python, Figma, Ingliz tili…",
                      )}
                      value={teachInput}
                      onChange={(e) => setTeachInput(e.target.value)}
                    />
                    <Button type="submit" variant="secondary">
                      {t("common.add", "Qo‘shish")}
                    </Button>
                  </form>
                </div>
                <div className="surface-card p-6 rounded-xl border border-border">
                  <h2 className="font-semibold text-lg">
                    {t("profile.learnSkills", "O‘rganmoqchiman")}
                  </h2>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t(
                      "profile.learnSubtitle",
                      "Qaysi soha yoki vositalarni o‘rganishni istaysiz?",
                    )}
                  </p>
                  <div className="mt-3">
                    <SkillTags
                      skills={profile?.learn ?? []}
                      ready={!profileQuery.isPending}
                      tone="learn"
                      onRemove={(s) => removeSkill("learn", s)}
                    />
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addSkill("learn", learnInput);
                    }}
                    className="mt-4 flex gap-2"
                  >
                    <Input
                      placeholder={t("redesign.copy.c9")}
                      value={learnInput}
                      onChange={(e) => setLearnInput(e.target.value)}
                    />
                    <Button type="submit" variant="secondary">
                      {t("common.add", "Qo‘shish")}
                    </Button>
                  </form>
                </div>
              </div>
            </div>
          )}
          {tab === "account" && <AccountDeletion />}
        </div>
      </div>
    </AppShell>
  );
}
