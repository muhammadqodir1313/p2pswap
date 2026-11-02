import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { doc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { Languages, Plus, X } from "lucide-react";

import { AppShell } from "@/components/AppHeader";
import { SkillTags } from "@/components/SkillTags";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { db, handleFirestoreError, OperationType } from "@/lib/firebase";
import { useAuth, useRequireAuth } from "@/lib/auth";
import { useTranslation, POPULAR_SPOKEN_LANGUAGES } from "@/lib/i18n";
import { fetchProfile, type SkillKind } from "@/lib/peerswap";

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

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [bio, setBio] = useState("");
  const [teachInput, setTeachInput] = useState("");
  const [learnInput, setLearnInput] = useState("");
  const [spokenLangInput, setSpokenLangInput] = useState("");
  const [learningLangInput, setLearningLangInput] = useState("");
  const [saving, setSaving] = useState(false);

  const profile = profileQuery.data;

  useEffect(() => {
    if (profile) {
      setFirstName(profile.first_name);
      setLastName(profile.last_name);
      setBio(profile.bio);
    }
  }, [profile]);

  if (loading || !user) return null;

  async function addSkill(kind: SkillKind, value: string) {
    const skill = value.trim();
    if (!skill) return;
    const docPath = `profiles/${user!.uid}`;
    try {
      const field = kind === "teach" ? "teach" : "learn";
      await updateDoc(doc(db, "profiles", user!.uid), {
        [field]: arrayUnion(skill),
      });
      if (kind === "teach") setTeachInput("");
      else setLearnInput("");
      profileQuery.refetch();
      toast.success("Ko‘nikma qo‘shildi");
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    }
  }

  async function removeSkill(kind: SkillKind, skill: string) {
    const docPath = `profiles/${user!.uid}`;
    try {
      const field = kind === "teach" ? "teach" : "learn";
      await updateDoc(doc(db, "profiles", user!.uid), {
        [field]: arrayRemove(skill),
      });
      profileQuery.refetch();
      toast.success("Ko‘nikma o‘chirildi");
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
    setSaving(true);
    const docPath = `profiles/${user!.uid}`;
    try {
      await updateDoc(doc(db, "profiles", user!.uid), {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        bio: bio.trim(),
        updated_at: new Date().toISOString(),
      });
      toast.success("Profil saqlandi");
      profileQuery.refetch();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, docPath);
    } finally {
      setSaving(false);
    }
  }

  const spokenLangs =
    profile?.spokenLanguages && profile.spokenLanguages.length > 0
      ? profile.spokenLanguages
      : ["O'zbekcha"];
  const learningLangs = profile?.learningLanguages || [];

  return (
    <AppShell>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {t("profile.title", "Mening profilim")}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {t(
          "profile.subtitle",
          "Mos hamkor topishda ko‘nikmalaringiz va muloqot tillaringiz muhim — ularni yangilab turing.",
        )}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Left Column: Personal Info & Spoken Languages */}
        <div className="space-y-6">
          <section className="surface-card p-6 rounded-xl border border-border">
            <h2 className="font-semibold text-lg">
              {t("profile.personalInfo", "Shaxsiy ma’lumotlar")}
            </h2>
            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="first">{t("profile.firstName", "Ism")}</Label>
                  <Input
                    id="first"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Ali"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last">{t("profile.lastName", "Familiya")}</Label>
                  <Input
                    id="last"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Valiyev"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">{t("profile.bio", "O‘zingiz haqingizda")}</Label>
                <Textarea
                  id="bio"
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={t(
                    "profile.bioPlaceholder",
                    "Tajribangiz, maqsadlaringiz va qiziqishlaringiz haqida qisqacha…",
                  )}
                />
              </div>

              <Button onClick={save} disabled={saving} className="w-full sm:w-auto">
                {saving
                  ? t("common.saving", "Saqlanmoqda…")
                  : t("profile.saveChanges", "O‘zgarishlarni saqlash")}
              </Button>
            </div>
          </section>

          {/* Languages Section */}
          <section className="surface-card p-6 rounded-xl border border-border space-y-5">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Languages className="size-5 text-teal-600" />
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
                    key={lang}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/20"
                  >
                    <span>🗣️ {lang}</span>
                    <button
                      type="button"
                      onClick={() => removeLanguage("spoken", lang)}
                      className="hover:text-red-500 transition-colors"
                      title={t("common.delete", "O‘chirish")}
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
              </div>

              {/* Popular quick-select */}
              <div className="mt-3">
                <p className="text-[11px] text-muted-foreground mb-1.5 font-medium">
                  Tezkor tanlash:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_SPOKEN_LANGUAGES.slice(0, 8).map((lang) => {
                    const isSelected = spokenLangs.includes(lang);
                    return (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => togglePopularLanguage("spoken", lang)}
                        className={`text-[11px] px-2 py-0.5 rounded border transition-colors ${
                          isSelected
                            ? "bg-teal-600 text-white border-teal-600"
                            : "bg-secondary text-muted-foreground border-border hover:border-teal-500/50"
                        }`}
                      >
                        {isSelected ? "✓ " : "+ "}
                        {lang}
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
                  <p className="text-xs text-muted-foreground italic">Tillar tanlanmagan</p>
                ) : (
                  learningLangs.map((lang) => (
                    <span
                      key={lang}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20"
                    >
                      <span>🎯 {lang}</span>
                      <button
                        type="button"
                        onClick={() => removeLanguage("learning", lang)}
                        className="hover:text-red-500 transition-colors"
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

        {/* Right Column: Skills (Teach & Learn) */}
        <section className="space-y-6">
          <div className="surface-card p-6 rounded-xl border border-border">
            <h2 className="font-semibold text-lg">
              {t("profile.teachSkills", "O‘rgata olaman (Teach)")}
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
                placeholder={t("profile.skillPlaceholder", "Masalan: Python, Figma, Ingliz tili…")}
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
              {t("profile.learnSkills", "O‘rganmoqchiman (Learn)")}
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              {t("profile.learnSubtitle", "Qaysi soha yoki vositalarni o‘rganishni istaysiz?")}
            </p>
            <div className="mt-3">
              <SkillTags
                skills={profile?.learn ?? []}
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
                placeholder="Masalan: Docker, Prompt Engineering…"
                value={learnInput}
                onChange={(e) => setLearnInput(e.target.value)}
              />
              <Button type="submit" variant="secondary">
                {t("common.add", "Qo‘shish")}
              </Button>
            </form>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
