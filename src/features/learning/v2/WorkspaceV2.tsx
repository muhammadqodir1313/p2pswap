import { lazy, Suspense, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  CircleAlert,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { auth } from "@/lib/firebase";
import { useWorkspaceTheme } from "@/components/workspace/useWorkspaceTheme";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  activateFeedbackAudio,
  playFeedback,
  setEnabled,
  useFeedbackSound,
} from "../activities/feedback-audio";
import { openDraft } from "../workspace/drafts";
import { previewDocument } from "../workspace/preview-document";
import { learningLessonMechanicsEnabled, learningV2RefinementEnabled } from "../preview";
import {
  canStart,
  local,
  pilot,
  pilotApi,
  requiredLessons,
  usePilot,
  type Activity,
  type Answer,
  type Bilingual,
  type Lesson,
  type Locale,
  type Owner,
  type Progress,
  type Result,
} from "./client";
import { Balance } from "./Balance";
import { refinement } from "./refinement";
import { biteParts } from "./bite-parts";
import {
  BiteSizedTheory,
  HintLadder,
  LessonRecap,
  NextLesson,
  type NextSearch,
  type SessionStats,
} from "./LessonMechanics";
import { isVisualizationId } from "./visualization-model";
import "./v2.css";
import "./workspace-v2-refinement.css";

const journey = { to: "/learn/paths/$pathId", params: { pathId: pilot.track.id } } as const;
const Visualization = lazy(() => import("./StudyVisualization"));
const workingKey = (owner: Owner) => [owner.scope.key.join("|"), owner.generation].join("|");
const message = (issue: unknown, locale: Locale) => {
  const t = local(locale);
  const code = (issue as { code?: string; details?: { reason?: string } } | null)?.details?.reason;
  if (code === "attempt_expired")
    return t(
      "This attempt expired. Start a fresh one.",
      "Urinish muddati tugadi. Yangisini boshlang.",
    );
  if (code === "quota")
    return t(
      "Too many requests. Wait a moment and retry.",
      "So‘rovlar ko‘payib ketdi. Biroz kutib, qayta urining.",
    );
  if (code === "answer")
    return t(
      "Complete every response field before checking.",
      "Tekshiruvdan oldin barcha javob maydonlarini to‘ldiring.",
    );
  if (code === "generation")
    return t("This Learning session is no longer active.", "Bu o‘quv seansi endi faol emas.");
  if (code === "prerequisite")
    return t(
      "Master the required lesson before trying this activity.",
      "Bu mashg‘ulotdan oldin talab etilgan darsni o‘zlashtiring.",
    );
  if (code === "reward_epoch")
    return t(
      "This attempt belongs to an earlier XP period. Start again.",
      "Bu urinish avvalgi XP davriga tegishli. Yangidan boshlang.",
    );
  return t(
    "Verification is unavailable. Your current response is still here. Try again.",
    "Tekshiruv mavjud emas. Javobingiz saqlangan. Qayta urinib ko‘ring.",
  );
};
function Preferences() {
  const { interfaceLanguage: locale } = useTranslation();
  const t = local(locale);
  const { dark, toggleTheme } = useWorkspaceTheme();
  const sound = useFeedbackSound();
  return (
    <div className="lv2-preferences">
      <button
        type="button"
        aria-pressed={sound}
        aria-label={t("Learning feedback sound", "O‘quv javoblari ovozi")}
        onClick={() => {
          setEnabled(!sound);
          if (!sound) activateFeedbackAudio();
        }}
      >
        {sound ? (
          <Volume2 size={19} aria-hidden="true" />
        ) : (
          <VolumeX size={19} aria-hidden="true" />
        )}
      </button>
      <button
        type="button"
        aria-label={
          dark
            ? t("Use light theme", "Yorug‘ mavzuni yoqish")
            : t("Use dark theme", "Qorong‘i mavzuni yoqish")
        }
        onClick={toggleTheme}
      >
        {dark ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
      </button>
    </div>
  );
}

export function WorkspaceV2({
  lessonId,
  edition,
  section,
}: {
  lessonId: string;
  edition?: string | undefined;
  section?: string | undefined;
}) {
  const { progress, owner, query, pending } = usePilot();
  const { interfaceLanguage: locale } = useTranslation();
  const t = local(locale);
  const lesson = pilot.lessons.find(({ id }) => id === lessonId);
  if (!lesson)
    return (
      <div className="lv2 lv2-page">
        <h1>{t("Lesson unavailable", "Dars mavjud emas")}</h1>
        <Link {...journey}>{t("Back to journey", "O‘quv yo‘liga qaytish")}</Link>
      </div>
    );
  const locked = progress && (!progress.enrolled || !canStart(lesson, progress));
  if (!owner || !progress || locked)
    return (
      <div className="lv2 lv2-page">
        <Link className="lv2-back" {...journey}>
          <ArrowLeft size={16} aria-hidden="true" /> {t("Back to journey", "O‘quv yo‘liga qaytish")}
        </Link>
        <h1>{lesson.title[locale]}</h1>
        {locked ? (
          <p>
            {progress?.enrolled
              ? t("First master", "Avval o‘zlashtiring") +
                ": " +
                requiredLessons(lesson)
                  .map(({ title }) => title[locale])
                  .join(", ")
              : t("Enroll from the course overview first.", "Avval kurs tavsifidan yoziling.")}
          </p>
        ) : !pending && (query.isError || !owner) ? (
          <div>
            <p role="status">
              {t("Learning progress is unavailable.", "O‘quv natijalari mavjud emas.")}
            </p>
            {owner && (
              <button className="lv2-text-button" onClick={() => void query.refetch()}>
                {t("Retry", "Qayta urinish")}
              </button>
            )}
          </div>
        ) : (
          <p role="status">
            {t("Loading verified progress…", "Tasdiqlangan natijalar yuklanmoqda…")}
          </p>
        )}
      </div>
    );
  return (
    <Study
      key={[workingKey(owner), lesson.revision, edition, section].join(":")}
      owner={owner}
      lesson={lesson}
      refined={learningV2RefinementEnabled && edition === refinement.id}
      section={section}
      progress={progress}
      refresh={() => query.refetch()}
    />
  );
}

function Study({
  owner,
  lesson,
  refined,
  section,
  progress,
  refresh,
}: {
  owner: Owner;
  lesson: Lesson;
  refined: boolean;
  section: string | undefined;
  progress: Progress;
  refresh: () => Promise<unknown>;
}) {
  const { interfaceLanguage: locale } = useTranslation();
  const t = local(locale);
  const material =
    refined && (lesson.id === "cascade" || lesson.id === "flex")
      ? refinement.lessons[lesson.id]
      : undefined;
  const project = material && lesson.id === "flex" ? refinement.project : undefined;
  const activityIds = [
    "theory",
    "guided",
    "review",
    ...lesson.activityIds,
    ...(project ? ["project"] : []),
  ];
  const [position] = useState(() =>
    openDraft(
      {
        environment: owner.scope.api.key,
        uid: owner.scope.uid,
        generation: owner.generation,
        release: pilot.id,
        lesson: lesson.revision,
        activity: refined ? "position-" + refinement.id : "position",
      },
      "theory",
      () => auth.currentUser?.uid === owner.scope.uid,
    ),
  );
  const [active, setActive] = useState(() =>
    material && section && activityIds.includes(section)
      ? section
      : activityIds.includes(position.text)
        ? position.text
        : "theory",
  );
  const [celebration, setCelebration] = useState<Result>();
  const [working, setWorking] = useState(false);
  const mechanics = learningLessonMechanicsEnabled;
  const [stats, setStats] = useState<SessionStats>({ attempts: 0, failures: 0, hints: 0 });
  const nextSearch: NextSearch = refined
    ? { release: pilot.id, edition: "web-layout-study-r2" }
    : { release: pilot.id };
  const [panel, setPanel] = useState("study");
  const [showActivityList] = useState(
    () => typeof matchMedia !== "function" || !matchMedia("(max-width: 680px)").matches,
  );
  const focus = useRef<HTMLHeadingElement>(null);
  const activities = pilot.activities.filter(({ id }) => lesson.activityIds.includes(id));
  const steps = [
    { id: "theory", title: t("Theory & example", "Nazariya va misol") },
    { id: "guided", title: t("Guided practice", "Yo‘naltirilgan mashq") },
    ...activities.map(({ id, title }) => ({ id, title: title[locale] })),
    { id: "review", title: t("Review", "Takrorlash") },
    ...(project ? [{ id: "project", title: t("Mini-project", "Kichik loyiha") }] : []),
  ];
  const currentState = progress.lessonStates[lesson.id];
  const passed = currentState?.passed ?? [];
  const visited = useRef(false);
  useEffect(() => {
    if (!visited.current) {
      visited.current = true;
      return;
    }
    focus.current?.focus();
  }, [active]);
  const mark = useMutation({
    mutationFn: (action: "guided" | "viewed") => pilotApi(owner).mark(lesson.id, action),
    onSuccess: (_snapshot, action) => {
      void refresh();
      const next = action === "viewed" ? "guided" : (activities[0]?.id ?? "review");
      position.save(next);
      setActive(next);
    },
  });
  const selectedActivity = activities.find(({ id }) => id === active);
  const index = steps.findIndex(({ id }) => id === active);
  const enter = (id: string) => {
    if (working) return;
    setCelebration(undefined);
    setPanel("study");
    position.save(id);
    setActive(id);
  };
  const receipt = (result: Result) => {
    if (result.masteryEarned && !result.replayed) setCelebration(result);
    void refresh();
  };
  const isMastered = currentState?.mastered === true || celebration?.mastered === true;
  const independent = activities.find(({ purpose }) => purpose === "independent");
  const transfer = activities.find(({ purpose }) => purpose === "transfer");
  const accepted = (activity?: Activity) => !!activity && passed.includes(activity.id);
  const applied = activities.filter(({ purpose }) => purpose !== "knowledge");
  const noncritical = applied.flatMap((activity) =>
    activity.criteria
      .filter(({ critical }) => !critical)
      .map((criterion) => ({ activity, criterion })),
  );
  const availablePoints = noncritical.reduce((sum, { criterion }) => sum + criterion.points, 0);
  const earnedPoints = noncritical.reduce(
    (sum, { activity, criterion }) =>
      sum + (currentState?.criteria[activity.id + ":" + criterion.id] ? criterion.points : 0),
    0,
  );
  return (
    <div className="lv2 lv2-workspace" data-study-activity={selectedActivity?.purpose ?? active}>
      <header className="lv2-workspace-header">
        <Link className="lv2-back" {...journey}>
          <ArrowLeft size={18} aria-hidden="true" /> {t("Journey", "O‘quv yo‘li")}
        </Link>
        <div>
          <div className="lv2-meta">
            {pilot.track.title[locale]} · {lesson.minutes} {t("min", "daq")}
          </div>
          <h1>{lesson.title[locale]}</h1>
        </div>
        <Balance xp={progress.xp} compact />
        <Preferences />
      </header>
      <div className="lv2-work-grid">
        <details className="lv2-step-nav" open={showActivityList}>
          <summary>{t("Lesson activities", "Dars mashg‘ulotlari")}</summary>
          <ol>
            {steps.map((step, i) => (
              <li key={step.id}>
                <button
                  disabled={working}
                  type="button"
                  aria-current={step.id === active ? "step" : undefined}
                  onClick={() => enter(step.id)}
                >
                  <span aria-hidden="true">
                    {passed.includes(step.id) ? (
                      <Check size={16} />
                    ) : (
                      String(i + 1).padStart(2, "0")
                    )}
                  </span>
                  <span>
                    {step.title}
                    {passed.includes(step.id) && <small>{t("Passed", "O‘tilgan")}</small>}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </details>
        <Tabs value={panel} onValueChange={setPanel} className="lv2-tabs">
          <TabsList aria-label={t("Workspace sections", "Ish maydoni bo‘limlari")}>
            <TabsTrigger value="study">{t("Study", "O‘rganish")}</TabsTrigger>
            <TabsTrigger value="reference">{t("Reference", "Ma’lumotnoma")}</TabsTrigger>
            <TabsTrigger value="submissions">{t("Submissions", "Topshiriqlar")}</TabsTrigger>
          </TabsList>
          <TabsContent value="study" forceMount className="lv2-pane">
            <div className="lv2-meta">
              {t("Activity", "Mashg‘ulot")} {index + 1} / {steps.length}
            </div>
            <h2 tabIndex={-1} ref={focus}>
              {steps[index]?.title}
            </h2>
            {active === "theory" && mechanics && (
              <div className="lv2-reading">
                <div className="lv2-measure">
                  <p className="lv2-objective">{lesson.objective[locale]}</p>
                  <BiteSizedTheory
                    locale={locale}
                    parts={
                      material
                        ? material.theorySections.map(({ body }) => body)
                        : biteParts(lesson.theory)
                    }
                    render={(part, i) =>
                      material ? (
                        <section className="lv2-reading-section">
                          <h3>{material.theorySections[i]?.title[locale]}</h3>
                          <p>{part[locale]}</p>
                        </section>
                      ) : (
                        <p>{part[locale]}</p>
                      )
                    }
                  >
                    <section className="lv2-example">
                      <h3>{t("Worked example", "Yechilgan misol")}</h3>
                      <p>{material?.walkthrough[locale] ?? lesson.workedExample[locale]}</p>
                    </section>
                    {material && <StudyDemo lesson={material} locale={locale} />}
                    <button
                      className="lv2-button"
                      type="button"
                      disabled={mark.isPending}
                      onClick={() => mark.mutate("viewed")}
                    >
                      {t("Continue to practice", "Mashqqa o‘tish")}{" "}
                      <ArrowRight size={17} aria-hidden="true" />
                    </button>
                  </BiteSizedTheory>
                </div>
              </div>
            )}
            {active === "theory" && !mechanics && (
              <div className="lv2-reading">
                <div className="lv2-measure">
                  <p className="lv2-objective">{lesson.objective[locale]}</p>
                  {material ? (
                    material.theorySections.map(({ title, body }) => (
                      <section className="lv2-reading-section" key={title.en}>
                        <h3>{title[locale]}</h3>
                        <p>{body[locale]}</p>
                      </section>
                    ))
                  ) : (
                    <p>{lesson.theory[locale]}</p>
                  )}
                  <section className="lv2-example">
                    <h3>{t("Worked example", "Yechilgan misol")}</h3>
                    <p>{material?.walkthrough[locale] ?? lesson.workedExample[locale]}</p>
                  </section>
                </div>
                {material && <StudyDemo lesson={material} locale={locale} />}
                <button
                  className="lv2-button"
                  type="button"
                  disabled={mark.isPending}
                  onClick={() => mark.mutate("viewed")}
                >
                  {t("Continue to practice", "Mashqqa o‘tish")}{" "}
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            )}
            {active === "guided" && (
              <div className="lv2-guided-block">
                <div className="lv2-measure">
                  <p className="lv2-meta">{t("Formative lab · 0 XP", "O‘quv mashqi · 0 XP")}</p>
                  <p>{lesson.guidedPractice[locale]}</p>
                  {material && <p>{material.guidedVariation[locale]}</p>}
                  <details className="lv2-study-note">
                    <summary>{t("Practice hint", "Mashq bo‘yicha ko‘rsatma")}</summary>
                    <p>{material?.commonMistakes[locale] ?? lesson.commonMistakes[locale]}</p>
                  </details>
                </div>
                <GuidedPreview owner={owner} lesson={lesson} locale={locale} />
                <button
                  className="lv2-button"
                  type="button"
                  disabled={mark.isPending}
                  onClick={() => mark.mutate("guided")}
                >
                  {t("Continue to checks", "Bilim tekshiruviga o‘tish")}{" "}
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            )}
            {mark.isError && (
              <p className="lv2-feedback" data-kind="error" role="alert">
                {message(mark.error, locale)}
              </p>
            )}
            {selectedActivity && (
              <Assessment
                key={selectedActivity.id}
                owner={owner}
                activity={selectedActivity}
                alreadyPassed={passed.includes(selectedActivity.id)}
                locale={locale}
                onReceipt={receipt}
                onWorking={setWorking}
                next={() => enter(steps[index + 1]?.id ?? "review")}
                help={
                  mechanics
                    ? {
                        commonMistakes: material?.commonMistakes ?? lesson.commonMistakes,
                        onAttempt: (passedNow) =>
                          setStats((now) => ({
                            ...now,
                            attempts: now.attempts + 1,
                            failures: now.failures + (passedNow ? 0 : 1),
                          })),
                        onHint: () => setStats((now) => ({ ...now, hints: now.hints + 1 })),
                      }
                    : undefined
                }
              />
            )}
            {active === "review" && (
              <section className="lv2-measure lv2-review-card">
                <p>{lesson.review[locale]}</p>
                {material && (
                  <>
                    <h3>{t("Try a fresh explanation", "Yangicha izohlab ko‘ring")}</h3>
                    <p>{material.reflection[locale]}</p>
                  </>
                )}
                <p>
                  {t(
                    "Review is free and does not change XP.",
                    "Takrorlash bepul va XP miqdorini o‘zgartirmaydi.",
                  )}
                </p>
                {mechanics && (
                  <LessonRecap
                    lesson={lesson}
                    progress={progress}
                    stats={stats}
                    passedCount={activities.filter((item) => passed.includes(item.id)).length}
                    totalChecks={activities.length}
                    locale={locale}
                    search={nextSearch}
                  />
                )}
                <div className="lv2-inline">
                  <button className="lv2-text-button" type="button" onClick={() => enter("guided")}>
                    {t("Reopen practice", "Mashqni qayta ochish")}
                  </button>
                  <Link className="lv2-button" {...journey}>
                    {t("Return to journey", "O‘quv yo‘liga qaytish")}{" "}
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </section>
            )}
            {active === "project" &&
              project &&
              (project.prerequisiteLessonIds.every((id) => progress.lessonStates[id]?.mastered) ? (
                <ProjectPractice owner={owner} lesson={lesson} project={project} locale={locale} />
              ) : (
                <div className="lv2-review-card" role="status">
                  <p>
                    {t(
                      "Master both lessons to begin the mini-project.",
                      "Kichik loyihani boshlash uchun ikkala darsni o‘zlashtiring.",
                    )}
                  </p>
                  <Link {...journey}>
                    {t("See prerequisites on the Journey", "Talablarni o‘quv yo‘lida ko‘ring")}
                  </Link>
                </div>
              ))}
            {isMastered && (
              <section
                className="lv2-mastery"
                aria-labelledby="lv2-mastery-label"
                data-mastery={celebration ? "new" : "saved"}
              >
                <BadgeCheck size={24} aria-hidden="true" />
                <div>
                  <h3 id="lv2-mastery-label">{t("Lesson mastered", "Dars o‘zlashtirildi")}</h3>
                  <p>{lesson.objective[locale]}</p>
                  <ul>
                    <li>
                      {t("All critical criteria satisfied", "Barcha muhim mezonlar bajarildi")}
                    </li>
                    <li>
                      {t(
                        "Noncritical rubric met the 80% requirement",
                        "Qo‘shimcha mezonlar bo‘yicha 80% talab bajarildi",
                      )}
                      {currentState?.mastered && availablePoints > 0 && (
                        <>
                          {" "}
                          · {earnedPoints}/{availablePoints}
                        </>
                      )}
                    </li>
                    <li>
                      {t(
                        "Independent and transfer evidence confirmed",
                        "Mustaqil va yangi vaziyatdagi dalillar tasdiqlandi",
                      )}
                    </li>
                  </ul>
                  <div className="lv2-inline">
                    <button className="lv2-text-button" onClick={() => enter("review")}>
                      {t("Review this lesson", "Darsni takrorlash")}
                    </button>
                    {!mechanics && (
                      <Link {...journey}>{t("Next on the journey", "Keyingi darsni ko‘rish")}</Link>
                    )}
                  </div>
                  {mechanics && (
                    <NextLesson
                      lesson={lesson}
                      progress={progress}
                      locale={locale}
                      search={nextSearch}
                    />
                  )}
                </div>
              </section>
            )}
          </TabsContent>
          <TabsContent value="reference" className="lv2-pane lv2-measure">
            <h2>{t("Reference", "Ma’lumotnoma")}</h2>
            <p>{lesson.summary[locale]}</p>
            <h3>{t("Common mistakes", "Ko‘p uchraydigan xatolar")}</h3>
            <p>{material?.commonMistakes[locale] ?? lesson.commonMistakes[locale]}</p>
          </TabsContent>
          <TabsContent value="submissions" className="lv2-pane lv2-measure">
            <h2>{t("Verified submissions", "Tasdiqlangan topshiriqlar")}</h2>
            <ul className="lv2-criteria">
              {activities.map((item) => (
                <li key={item.id}>
                  {item.title[locale]}{" "}
                  <strong>{accepted(item) ? t("Passed", "O‘tilgan") : t("Open", "Ochiq")}</strong>
                </li>
              ))}
            </ul>
          </TabsContent>
        </Tabs>
        <aside className="lv2-evidence">
          <h2>{t("Mastery evidence", "O‘zlashtirish dalillari")}</h2>
          <dl>
            <div>
              <dt>{t("Independent", "Mustaqil")}</dt>
              <dd>
                {accepted(independent)
                  ? t("Verified", "Tasdiqlandi")
                  : t("Required", "Talab qilinadi")}
              </dd>
            </div>
            <div>
              <dt>{t("Transfer", "Yangi vaziyat")}</dt>
              <dd>
                {accepted(transfer)
                  ? t("Verified", "Tasdiqlandi")
                  : t("Required", "Talab qilinadi")}
              </dd>
            </div>
          </dl>
          <p>
            {t(
              "Complete both challenges, pass all critical criteria and meet the noncritical threshold.",
              "Ikkala vazifani bajaring, barcha muhim mezonlardan o‘ting va qo‘shimcha mezonlar chegarasiga yeting.",
            )}
          </p>
        </aside>
      </div>
    </div>
  );
}

function StudyDemo({
  lesson,
  locale,
}: {
  lesson: (typeof refinement.lessons)["cascade" | "flex"];
  locale: Locale;
}) {
  const t = local(locale);
  const id = lesson.visualizationId;
  return (
    <div className="lv2-studio-side">
      <figure className="lv2-study-diagram">
        <figcaption>
          <strong>{lesson.diagram.title[locale]}</strong>
          <p>{lesson.diagram.description[locale]}</p>
        </figcaption>
        <ol>
          {lesson.diagram.steps.map((step) => (
            <li key={step.en}>{step[locale]}</li>
          ))}
        </ol>
      </figure>
      {isVisualizationId(id) && (
        <Suspense
          fallback={<p role="status">{t("Loading demonstration…", "Ko‘rgazma yuklanmoqda…")}</p>}
        >
          <Visualization locale={locale} id={id} />
        </Suspense>
      )}
    </div>
  );
}

function ProjectPractice({
  owner,
  lesson,
  project,
  locale,
}: {
  owner: Owner;
  lesson: Lesson;
  project: typeof refinement.project;
  locale: Locale;
}) {
  const t = local(locale);
  return (
    <section aria-label={project.title[locale]} className="lv2-project">
      <p className="lv2-meta">{t("Formative project · 0 XP", "O‘quv loyihasi · 0 XP")}</p>
      <h3>{project.title[locale]}</h3>
      <p className="lv2-measure">{project.scenario[locale]}</p>
      <div className="lv2-project-plan">
        <div>
          <h4>{t("Build requirements", "Loyiha talablari")}</h4>
          <ul>
            {project.requirements.map((entry) => (
              <li key={entry.en}>{entry[locale]}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4>{t("Review criteria", "Ko‘rib chiqish mezonlari")}</h4>
          <ul>
            {project.criteria.map((entry) => (
              <li key={entry.en}>{entry[locale]}</li>
            ))}
          </ul>
        </div>
      </div>
      <details className="lv2-study-note">
        <summary>{t("Build and test steps", "Yaratish va sinash qadamlari")}</summary>
        <ol>
          {project.steps.map((entry) => (
            <li key={entry.en}>{entry[locale]}</li>
          ))}
        </ol>
        <ul>
          {project.prompts.map((entry) => (
            <li key={entry.en}>{entry[locale]}</li>
          ))}
        </ul>
      </details>
      <GuidedPreview owner={owner} lesson={lesson} locale={locale} project={project} />
      <aside className="lv2-review-card">
        <h4>{t("Reflect before sharing", "Ulashishdan oldin fikr yuriting")}</h4>
        <p>{project.reflection[locale]}</p>
        <p>
          {t(
            "The preview supports practice. Artifact review remains pending. This project grants no XP or completion credit.",
            "Ko‘rinish mashq qilishga yordam beradi. Natijani inson ko‘rib chiqishi kerak. Bu loyiha uchun XP yoki yakunlash belgisi berilmaydi.",
          )}
        </p>
      </aside>
    </section>
  );
}

function GuidedPreview({
  owner,
  lesson,
  locale,
  project,
}: {
  owner: Owner;
  lesson: Lesson;
  locale: Locale;
  project?: typeof refinement.project;
}) {
  const t = local(locale);
  const flex = lesson.id === "flex";
  const initial =
    project?.starterCss ??
    (flex
      ? ".controls { display: flex; flex-wrap: wrap; gap: 18px; width: 232px; }\nbutton { flex-shrink: 0; }\n.register { width: 105px; }\n.room { width: 115px; }"
      : ".controls button { color: #0f766e; }\nbutton { color: #484744; }");
  const [draft] = useState(() =>
    openDraft(
      {
        environment: owner.scope.api.key,
        uid: owner.scope.uid,
        generation: owner.generation,
        release: pilot.id,
        lesson: lesson.revision,
        activity: project ? project.id + "-css" : "guided-css",
      },
      initial,
      () => auth.currentUser?.uid === owner.scope.uid,
    ),
  );
  const [css, setCss] = useState(draft.text);
  const [shown, setShown] = useState(draft.text);
  const [unsaved, setUnsaved] = useState(false);
  const code = previewDocument(
    project?.starterHtml ??
      '<div class="controls"><button class="register">' +
        t("Register", "Ro‘yxatdan o‘tish") +
        '</button><button class="room">' +
        t("Find room", "Xonani topish") +
        "</button></div>",
    shown,
    locale,
  );
  return (
    <section
      aria-label={t("Guided browser preview", "Brauzerda yo‘naltirilgan mashq")}
      className="lv2-practice"
    >
      <div>
        <label>
          <strong>{t("Practice CSS", "Mashq CSS kodi")}</strong>
          <textarea
            spellCheck={false}
            maxLength={8000}
            value={css}
            onChange={({ target }) => {
              setCss(target.value);
              setUnsaved(draft.save(target.value) !== "saved");
            }}
          />
        </label>
        <div className="lv2-inline">
          <button className="lv2-text-button" type="button" onClick={() => setShown(css)}>
            {t("Update preview", "Ko‘rinishni yangilash")}
          </button>
          <button
            className="lv2-text-button"
            type="button"
            onClick={() => {
              setCss(initial);
              setShown(initial);
              setUnsaved(draft.save(initial) !== "saved");
            }}
          >
            {t("Reset practice CSS", "Mashq CSS kodini tiklash")}
          </button>
        </div>
        {project && (
          <details className="lv2-study-note">
            <summary>{t("Starter HTML", "Boshlang‘ich HTML")}</summary>
            <pre>
              <code>{project.starterHtml}</code>
            </pre>
          </details>
        )}
        {unsaved && (
          <p role="status">
            {t(
              "Draft could not be saved to this browser.",
              "Qoralamani bu brauzerda saqlab bo‘lmadi.",
            )}
          </p>
        )}
      </div>
      <div>
        <h3>{t("Browser preview", "Brauzerdagi ko‘rinish")}</h3>
        <p>
          {t(
            "Formative practice. Mastery uses separate verified tasks.",
            "Mashq uchun. O‘zlashtirish alohida tasdiqlangan vazifalar orqali tekshiriladi.",
          )}
        </p>
        {code ? (
          <iframe
            title={t("CSS practice output", "CSS mashq natijasi")}
            sandbox=""
            referrerPolicy="no-referrer"
            srcDoc={code}
          />
        ) : (
          <p role="alert">
            {t(
              "The preview does not support this CSS. Review your rules.",
              "Bu CSS ko‘rinishda qo‘llanmaydi. Qoidalarni tekshirib chiqing.",
            )}
          </p>
        )}
      </div>
    </section>
  );
}

function Assessment({
  activity,
  owner,
  locale,
  alreadyPassed,
  onReceipt,
  onWorking,
  next,
  help,
}: {
  help?:
    | {
        commonMistakes: Bilingual;
        onAttempt: (passed: boolean) => void;
        onHint: () => void;
      }
    | undefined;
  activity: Activity;
  owner: Owner;
  locale: Locale;
  alreadyPassed: boolean;
  onReceipt: (result: Result) => void;
  onWorking: (pending: boolean) => void;
  next: () => void;
}) {
  const t = local(locale);
  const [draft] = useState(() =>
    openDraft(
      {
        environment: owner.scope.api.key,
        uid: owner.scope.uid,
        generation: owner.generation,
        release: pilot.id,
        lesson: activity.lessonId,
        activity: activity.revision + "-response",
      },
      "{}",
      () => auth.currentUser?.uid === owner.scope.uid,
    ),
  );
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    try {
      const saved = JSON.parse(draft.text) as Record<string, unknown>;
      const fields =
        activity.kind === "choice"
          ? [{ id: "choice", options: activity.options ?? [] }]
          : (activity.fields ?? []);
      return Object.fromEntries(
        fields.flatMap(({ id, options }) => {
          const value = saved[id];
          return options.some((item) => item.id === value) ? [[id, value as string]] : [];
        }),
      );
    } catch {
      return {};
    }
  });
  const [feedback, setFeedback] = useState<Result>();
  const [detail, setDetail] = useState("");
  const [failures, setFailures] = useState(0);
  const firstField = useRef<HTMLDivElement>(null);
  const pendingTicket = useRef<{ token: string; answer: Answer } | undefined>(undefined);
  const done = useRef(false);
  const running = useRef(false);
  const api = pilotApi(owner);
  const request = useMutation({
    mutationFn: async (answer: Answer) => {
      if (!pendingTicket.current) {
        const ticket = await api.begin(activity.id);
        pendingTicket.current = { token: ticket.attemptToken, answer };
      }
      return await api.submit(pendingTicket.current.token, pendingTicket.current.answer);
    },
    onSuccess: (result) => {
      setFeedback(result);
      setDetail("");
      if (pendingTicket.current && !result.replayed) {
        playFeedback(
          result.outcome === "passed" ? "correct" : "incorrect",
          pendingTicket.current.token,
        );
      }
      pendingTicket.current = undefined;
      done.current = result.outcome === "passed";
      if (!result.replayed) {
        if (result.outcome === "retry") setFailures((count) => count + 1);
        help?.onAttempt(result.outcome === "passed");
      }
      onReceipt(result);
    },
    onError: (issue) => {
      const reason = (issue as { details?: { reason?: string } })?.details?.reason;
      if (["attempt_expired", "answer", "reward_epoch", "cancelled"].includes(reason ?? ""))
        pendingTicket.current = undefined;
      setDetail(message(issue, locale));
    },
    onSettled: () => {
      running.current = false;
      onWorking(false);
    },
  });
  const cancel = useMutation({
    mutationFn: () => api.cancel(pendingTicket.current!.token),
    onSuccess: () => {
      pendingTicket.current = undefined;
      setDetail(t("Submission cancelled.", "Topshiriq bekor qilindi."));
    },
    onError: (issue) => setDetail(message(issue, locale)),
  });
  function submit(event: FormEvent) {
    event.preventDefault();
    if (running.current || done.current || alreadyPassed || cancel.isPending) return;
    const value = activity.kind === "choice" ? answers["choice"] : answers;
    const full =
      activity.kind === "choice" ? Boolean(value) : activity.fields?.every(({ id }) => answers[id]);
    if (!full || !value) {
      setDetail(t("Choose every required answer.", "Barcha talab etilgan javoblarni tanlang."));
      return;
    }
    setFeedback(undefined);
    setDetail("");
    activateFeedbackAudio();
    running.current = true;
    onWorking(true);
    request.mutate(value);
  }
  const set = (id: string, value: string) => {
    const next = { ...answers, [id]: value };
    setAnswers(next);
    draft.save(JSON.stringify(next));
  };
  const mode =
    activity.purpose === "knowledge"
      ? t("Verified knowledge check", "Tasdiqlanadigan bilim tekshiruvi")
      : activity.purpose === "independent"
        ? t("Independent evidence", "Mustaqil dalil")
        : t("Transfer evidence", "Yangi vaziyatdagi dalil");
  let actions: ReactNode;
  if (alreadyPassed || feedback?.outcome === "passed")
    actions = (
      <button key="continue" type="button" className="lv2-button" onClick={next}>
        {t("Continue", "Davom etish")} <ArrowRight size={17} aria-hidden="true" />
      </button>
    );
  else if (feedback?.outcome === "retry")
    actions = (
      <button
        key="retry"
        type="button"
        className="lv2-button"
        onClick={(event) => {
          event.preventDefault();
          if (help) {
            // Keep fields the server verified as met; clear only what needs work.
            const kept = Object.fromEntries(
              Object.entries(answers).filter(([id]) =>
                activity.kind === "choice" ? false : feedback?.criteria[id] === true,
              ),
            );
            setAnswers(kept);
            draft.save(JSON.stringify(kept));
            requestAnimationFrame(() => {
              const root = firstField.current;
              const target =
                [...(root?.querySelectorAll("select") ?? [])].find((item) => !item.value) ??
                root?.querySelector("input");
              target?.focus();
            });
          }
          setFeedback(undefined);
        }}
      >
        {t("Try again", "Qayta urinish")}
      </button>
    );
  else
    actions = (
      <button
        key="submit"
        type="submit"
        className="lv2-button"
        disabled={request.isPending || cancel.isPending}
      >
        {request.isPending
          ? t("Verifying…", "Tekshirilmoqda…")
          : pendingTicket.current
            ? t("Retry verification", "Tekshiruvni qayta yuborish")
            : t("Check response", "Javobni tekshirish")}
      </button>
    );
  return (
    <form className="lv2-assessment" data-purpose={activity.purpose} onSubmit={submit}>
      {activity.purpose !== "knowledge" && (
        <aside className="lv2-challenge-brief">
          <h3>{t("What your response must demonstrate", "Javobingiz nimani ko‘rsatishi kerak")}</h3>
          <ul>
            {activity.criteria.map(({ id, label, critical }) => (
              <li key={id}>
                {label[locale]}
                {critical && " · " + t("Critical", "Muhim")}
              </li>
            ))}
          </ul>
          <p>
            {t(
              "Submit the structured response for trusted grading. A preview cannot verify these criteria.",
              "Tasdiqlangan baholash uchun tuzilmali javobni yuboring. Ko‘rinishning o‘zi bu mezonlarni tasdiqlamaydi.",
            )}
          </p>
        </aside>
      )}
      <div className="lv2-assessment-main">
        <span className="lv2-qualifier">{mode}</span>
        <p>{activity.prompt[locale]}</p>
        {alreadyPassed && !feedback ? (
          <p className="lv2-feedback" data-kind="success" role="status">
            <Check size={18} aria-hidden="true" /> {t("Previously verified", "Avval tasdiqlangan")}
          </p>
        ) : (
          <div ref={firstField}>
            <fieldset
              disabled={
                request.isPending ||
                cancel.isPending ||
                Boolean(feedback) ||
                Boolean(pendingTicket.current)
              }
            >
              <legend className="sr-only">{mode}</legend>
              {activity.kind === "choice"
                ? activity.options?.map((option) => (
                    <label className="lv2-answer" key={option.id}>
                      <input
                        type="radio"
                        name={activity.id}
                        value={option.id}
                        checked={answers["choice"] === option.id}
                        onChange={() => set("choice", option.id)}
                      />{" "}
                      {option.label[locale]}
                    </label>
                  ))
                : activity.fields?.map((field) => (
                    <label
                      className="lv2-field"
                      key={field.id}
                      data-verdict={
                        help && feedback && field.id in feedback.criteria
                          ? feedback.criteria[field.id]
                            ? "met"
                            : "needs-work"
                          : undefined
                      }
                    >
                      <strong>{field.label[locale]}</strong>
                      {help && feedback && field.id in feedback.criteria && (
                        <small>
                          {feedback.criteria[field.id]
                            ? t("Met", "Bajarildi")
                            : t("Needs work", "Tuzatish kerak")}
                        </small>
                      )}
                      <select
                        value={answers[field.id] ?? ""}
                        onChange={({ target }) => set(field.id, target.value)}
                      >
                        <option value="">{t("Choose a response", "Javobni tanlang")}</option>
                        {field.options.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.label[locale]}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
            </fieldset>
          </div>
        )}
        {feedback && (
          <section
            className="lv2-feedback"
            data-kind={feedback.outcome === "passed" ? "success" : "error"}
            role="status"
          >
            <h3>
              {feedback.outcome === "passed"
                ? t("Response verified", "Javob tasdiqlandi")
                : t("Revise your response", "Javobni tuzating")}
            </h3>
            <ul className="lv2-criteria">
              {activity.criteria.map(({ id, label, critical }) => (
                <li key={id}>
                  <span>
                    {label[locale]}
                    {critical && <small>{t("Critical", "Muhim")}</small>}
                  </span>
                  <strong>
                    {feedback.criteria[id]
                      ? t("Met", "Bajarildi")
                      : t("Needs work", "Tuzatish kerak")}
                  </strong>
                </li>
              ))}
            </ul>
            {feedback.outcome === "retry" && (
              <p>
                {t(
                  "Use Reference to review the relevant rule before trying again.",
                  "Qayta urinishdan oldin Ma’lumotnoma orqali kerakli qoidani ko‘rib chiqing.",
                )}
              </p>
            )}
            {!!feedback.xp?.earned && !feedback.replayed && (
              <p className="lv2-award">
                +{feedback.xp.earned} {t("Learning XP", "O‘rganish XP")} · {feedback.xp.lifetimeXp}{" "}
                {t("XP total", "XP jami")}
              </p>
            )}
          </section>
        )}
        {help && !alreadyPassed && feedback?.outcome !== "passed" && (
          <HintLadder
            owner={owner}
            activityId={activity.id}
            revision={activity.revision}
            knowledge={activity.purpose === "knowledge"}
            failures={failures}
            commonMistakes={help.commonMistakes}
            locale={locale}
            onHint={help.onHint}
          />
        )}
        {detail && (
          <p className="lv2-feedback" data-kind="notice" role="status">
            <CircleAlert size={18} aria-hidden="true" /> {detail}
          </p>
        )}
        <div className="lv2-inline">
          {actions}
          {pendingTicket.current && !request.isPending && (
            <button
              className="lv2-text-button"
              type="button"
              disabled={cancel.isPending}
              onClick={() => cancel.mutate()}
            >
              {t("Cancel attempt", "Urinishni bekor qilish")}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
