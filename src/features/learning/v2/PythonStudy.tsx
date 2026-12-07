import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CircleAlert,
  Code2,
  Lightbulb,
  Map,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { auth } from "@/lib/firebase";
import { LearningCode } from "../LearningCode";
import { courseLessons, courseQuestions, pythonCourse } from "../content/python-course/course";
import type { CourseLesson } from "../content/course/types";
import type { Words } from "../content/expanded/types";
import { useLearningScope } from "../persistence/scope";
import { draftLimit, openDraft } from "../workspace/drafts";
import { learningInteractiveEnabled, learningRebuildEnabled } from "../preview";
import { useWorkspaceTheme } from "@/components/workspace/useWorkspaceTheme";
import { useTranslation } from "@/lib/i18n";
import {
  activateFeedbackAudio,
  playFeedback,
  setEnabled,
  useFeedbackSound,
} from "../activities/feedback-audio";
import PythonJourney from "./PythonJourney";
import { PythonWorkspace } from "./PythonWorkspace";
import { local, useLanguage } from "./client";
import { advanceRecovery, readRecovery } from "./python-recovery";
import { pythonStudyCourse, pythonStudyRelease } from "./python-study-id";
import "./v2.css";
import "./python-study.css";
import "./learning-rebuild.css";

const lessons = courseLessons;
const lessonIds = new Set(lessons.map(({ id }) => id));
const courseParams = { courseId: pythonStudyCourse };
const lessonRoute = "/learn/courses/$courseId/lessons/$lessonId" as const;
const courseRoute = "/learn/courses/$courseId" as const;
const workedOutput: Readonly<Record<string, string>> = {
  "py-basics": "Total orders: 9",
  "py-print": "Books: 3",
  "py-variables": "4",
  "py-types": "04 5 12.5 False",
};

const projectSteps: Words[] = [
  [
    "Har yozuvda title va days_left bo‘lsin. Uchta kitob bilan boshlang.",
    "Give every record a title and days_left. Start with three books.",
  ],
  [
    "Sikl bilan yozuvlarni ko‘ring. Faqat manfiy kunli kitob nomlarini yig‘ing.",
    "Loop over the records and collect titles with negative days only.",
  ],
  [
    "Har kechikkan kitobni bir marta ko‘rsating. Bo‘sh ro‘yxatga alohida xabar yozing.",
    "Show each overdue book once. Write a separate message for an empty result.",
  ],
  [
    "−2, 0, +3 hamda bo‘sh ma’lumotlar bilan qoidani qo‘lda tekshiring.",
    "Trace the rule with −2, 0, +3 and an empty input. Check that input records stay intact.",
  ],
];

type Props = { lessonId?: string; journey?: boolean };
type StudyOwner = { scope: NonNullable<ReturnType<typeof useLearningScope>>; generation: string };
const journeyLink = { to: "/learn/paths/$pathId", params: { pathId: pythonStudyCourse } } as const;

function StudyPreferences() {
  const { interfaceLanguage } = useTranslation();
  const t = local(interfaceLanguage);
  const { dark, toggleTheme } = useWorkspaceTheme();
  const sound = useFeedbackSound();
  return (
    <div className="lr-preferences">
      <button
        type="button"
        className="lr-action"
        aria-label={t("Learning feedback sound", "O‘quv javoblari ovozi")}
        aria-pressed={sound}
        onClick={() => {
          setEnabled(!sound);
          if (!sound) activateFeedbackAudio();
        }}
      >
        {sound ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
      </button>
      <button
        type="button"
        className="lr-action"
        aria-label={
          dark
            ? t("Use light theme", "Yorug‘ mavzuni yoqish")
            : t("Use dark theme", "Qorong‘i mavzuni yoqish")
        }
        onClick={toggleTheme}
      >
        {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      </button>
    </div>
  );
}

export default function PythonStudy(props: Props) {
  const scope = useLearningScope();
  const generation = scope?.session?.state === "active" ? scope.session.generation : null;
  const owner = scope && generation && !scope.closing ? { scope, generation } : null;
  return (
    <Study
      key={owner ? JSON.stringify([...owner.scope.key, owner.generation]) : "temporary"}
      owner={owner}
      {...props}
    />
  );
}

function Study({
  lessonId,
  journey,
  owner,
}: Props & {
  owner: StudyOwner | null;
}) {
  const locale = useLanguage();
  const t = local(locale);
  const [draft] = useState(() =>
    owner
      ? openDraft(
          {
            environment: owner.scope.api.key,
            uid: owner.scope.uid,
            generation: owner.generation,
            release: pythonStudyRelease,
            lesson: "course",
            activity: "formative-study",
          },
          "",
          () => !owner.scope.closing && auth.currentUser?.uid === owner.scope.uid,
        )
      : null,
  );
  const [practiced, setPracticed] = useState(
    () => new Set(draft?.text.split(",").filter((id) => lessonIds.has(id))),
  );
  const [saved, setSaved] = useState(true);
  const index = lessonId ? lessons.findIndex(({ id }) => id === lessonId) : -1;
  const lesson = lessons[index];
  const module = pythonCourse.modules.find(({ lessons: items }) =>
    items.some(({ id }) => id === lessonId),
  );
  const next = lessons[index + 1];
  const previous = index > 0 ? lessons[index - 1] : undefined;
  const projectLocked = learningRebuildEnabled && !practiced.has("py-combine");
  const resume = lessons.find(({ id }) => !practiced.has(id)) ?? lessons[0];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [lessonId]);
  const storePractice = (id: string) => {
    if (practiced.has(id)) return;
    const updated = new Set(practiced).add(id);
    setPracticed(updated);
    setSaved(draft?.save([...updated].join(",")) === "saved");
  };

  return (
    <article
      className="lv2 lv2-page lv2-python"
      data-interactive={learningInteractiveEnabled ? "" : undefined}
      data-rebuild={
        learningRebuildEnabled
          ? lessonId
            ? "workspace"
            : journey
              ? "journey"
              : "course"
          : undefined
      }
      aria-labelledby="python-study-title"
    >
      <nav className="lv2-python-nav" aria-label={t("Python navigation", "Python navigatsiyasi")}>
        <Link className={learningRebuildEnabled ? "lr-action" : undefined} to="/learn/catalog">
          <ArrowLeft size={17} aria-hidden="true" />{" "}
          <span className="lr-nav-label">{t("Learning catalog", "O‘quv katalogi")}</span>
        </Link>
        {lessonId && (
          <Link
            className={learningRebuildEnabled ? "lr-action" : undefined}
            to={courseRoute}
            params={courseParams}
          >
            {learningRebuildEnabled && <BookOpen aria-hidden="true" />}
            <span className="lr-nav-label">{t("Course outline", "Kurs rejasi")}</span>
          </Link>
        )}
        {learningRebuildEnabled && !journey && (
          <Link className="lr-action" {...journeyLink}>
            <Map aria-hidden="true" />{" "}
            <span className="lr-nav-label">{t("Journey", "O‘quv yo‘li")}</span>
          </Link>
        )}
        {learningRebuildEnabled && lesson && !(projectLocked && lesson.id === "py-project") && (
          <span className="lr-lesson-order">
            {previous && (
              <Link
                className="lr-action"
                to={lessonRoute}
                params={{ ...courseParams, lessonId: previous.id }}
              >
                <ArrowLeft aria-hidden="true" />
                <span className="lr-nav-label">{t("Previous lesson", "Oldingi dars")}</span>
              </Link>
            )}
            {next && !(projectLocked && next.id === "py-project") && (
              <Link
                className="lr-action lr-next"
                to={lessonRoute}
                params={{ ...courseParams, lessonId: next.id }}
              >
                <span className="lr-nav-label">{t("Next lesson", "Keyingi dars")}</span>
                <ArrowRight aria-hidden="true" />
              </Link>
            )}
          </span>
        )}
        {journey && (
          <Link className="lr-action" to={courseRoute} params={courseParams}>
            {t("Course overview", "Kurs tavsifi")}
          </Link>
        )}
        {learningRebuildEnabled && lessonId && <StudyPreferences />}
      </nav>
      {lessonId && !lesson ? (
        <h1 id="python-study-title" ref={heading} tabIndex={-1}>
          {t("Lesson unavailable", "Dars mavjud emas")}
        </h1>
      ) : journey ? (
        <>
          <header className="lv2-python-intro lr-hero">
            <p className="lr-kicker">Python</p>
            <h1 id="python-study-title" ref={heading} tabIndex={-1}>
              {t("Your Python journey", "Python o‘quv yo‘lingiz")}
            </h1>
            <p>
              {t(
                "Choose a lesson to see the goal and start practicing.",
                "Maqsadni ko‘rish va mashqni boshlash uchun darsni tanlang.",
              )}
            </p>
            <p>
              {practiced.size}/{lessons.length} ·{" "}
              {t("Practiced on this device", "Shu qurilmada mashq qilingan")}
            </p>
          </header>
          {resume && <PythonJourney practiced={practiced} current={resume.id} />}
        </>
      ) : lesson && projectLocked && lesson.id === "py-project" ? (
        <header className="lv2-python-intro">
          <h1 id="python-study-title" ref={heading} tabIndex={-1}>
            {t("Project locked", "Loyiha yopiq")}
          </h1>
          <p>
            {t(
              "Practice Functions and lists to open the project.",
              "Loyihani ochish uchun Funksiyalar va ro‘yxatlar darsini mashq qiling.",
            )}
          </p>
          <Link
            className="lv2-button"
            to={lessonRoute}
            params={{ ...courseParams, lessonId: "py-combine" }}
          >
            {t("Open prerequisite", "Kerakli darsni ochish")}
          </Link>
        </header>
      ) : lesson ? (
        <>
          <header
            className={learningRebuildEnabled ? "lv2-python-intro lr-ws-head" : "lv2-python-intro"}
          >
            <p className="lv2-meta">
              Python · {t("Lesson", "Dars")} {index + 1}/{lessons.length}
              {learningRebuildEnabled && module && <> · {module.title[locale === "uz" ? 0 : 1]}</>}
            </p>
            <h1 id="python-study-title" ref={heading} tabIndex={-1}>
              {lesson.title[locale === "uz" ? 0 : 1]}
            </h1>
            {!learningRebuildEnabled && <p>{lesson.objective[locale === "uz" ? 0 : 1]}</p>}
            {!learningRebuildEnabled && (
              <p className="lv2-python-muted">
                {previous
                  ? t("Suggested preparation", "Tavsiya etilgan tayyorgarlik") +
                    " · " +
                    previous.title[locale === "uz" ? 0 : 1]
                  : t("No programming experience needed.", "Dasturlash tajribasi kerak emas.")}
              </p>
            )}
          </header>
          {learningRebuildEnabled ? (
            <PythonWorkspace
              key={lesson.id}
              lesson={lesson}
              practiced={practiced.has(lesson.id)}
              owner={owner}
              onPractice={() => storePractice(lesson.id)}
              nextLesson={next?.id === "py-project" && projectLocked ? undefined : next}
              exampleOutput={lesson.exampleOutput ?? workedOutput[lesson.id]}
            />
          ) : (
            <Practice
              key={lesson.id}
              lesson={lesson}
              practiced={practiced.has(lesson.id)}
              owner={owner}
              onPractice={() => storePractice(lesson.id)}
              nextLessonId={next?.id === "py-project" && projectLocked ? undefined : next?.id}
            />
          )}
          <p role="status" className="lv2-python-muted">
            {!saved &&
              t(
                "Study mark is available for this visit only.",
                "Mashq belgisi faqat shu tashrifda saqlanadi.",
              )}
          </p>
          {!learningRebuildEnabled && (
            <nav className="lv2-python-nav" aria-label={t("Lesson order", "Dars ketma-ketligi")}>
              {previous && (
                <Link to={lessonRoute} params={{ ...courseParams, lessonId: previous.id }}>
                  <ArrowLeft size={17} aria-hidden="true" /> {t("Previous lesson", "Oldingi dars")}
                </Link>
              )}
              {next && !(projectLocked && next.id === "py-project") ? (
                <Link
                  className="lv2-button"
                  to={lessonRoute}
                  params={{ ...courseParams, lessonId: next.id }}
                >
                  {t("Next lesson", "Keyingi dars")} <ArrowRight size={17} aria-hidden="true" />
                </Link>
              ) : (
                <Link className="lv2-button" to={courseRoute} params={courseParams}>
                  {t("Review course outline", "Kurs rejasini takrorlash")}
                </Link>
              )}
            </nav>
          )}
        </>
      ) : (
        <>
          <header
            className={learningRebuildEnabled ? "lv2-python-intro lr-hero" : "lv2-python-intro"}
          >
            <p className="lv2-meta">
              <Code2 size={18} aria-hidden="true" />{" "}
              {t("Beginner · Formative study", "Boshlang‘ich · O‘quv mashqlari")}
            </p>
            <h1 ref={heading} tabIndex={-1} id="python-study-title">
              {t("Python for beginners", "Boshlovchilar uchun Python")}
            </h1>
            <p>
              {t(
                "Read short programs, predict what happens, and build a book loan report.",
                "Qisqa dasturlarni o‘qing, natijani taxmin qiling va kitob qarzlari hisobotini tuzing.",
              )}
            </p>
            <p className="lv2-python-muted">
              {t("Practiced on this device", "Shu qurilmada mashq qilingan")} · {practiced.size}/
              {lessons.length} · {t("0 XP", "0 XP")}
            </p>
            {resume && (
              <Link
                className="lv2-button"
                to={lessonRoute}
                params={{ ...courseParams, lessonId: resume.id }}
              >
                {practiced.size === lessons.length
                  ? t("Review lessons", "Darslarni takrorlash")
                  : practiced.size
                    ? t("Resume practice", "Mashqni davom ettirish")
                    : t("Start Python", "Pythonni boshlash")}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            )}
            {learningRebuildEnabled && (
              <Link className="lr-action" {...journeyLink}>
                <Map aria-hidden="true" /> {t("Explore journey", "O‘quv yo‘lini ko‘rish")}
              </Link>
            )}
          </header>
          <section className="lv2-python-modules" aria-labelledby="python-syllabus">
            <h2 id="python-syllabus">{t("Course outline", "Kurs rejasi")}</h2>
            {pythonCourse.modules.map((module, i) => (
              <details
                key={module.id}
                open={i === 0 || module.lessons.some(({ id }) => id === resume?.id)}
              >
                <summary>{module.title[locale === "uz" ? 0 : 1]}</summary>
                <ol>
                  {module.lessons.map((item) => (
                    <li key={item.id}>
                      <Link to={lessonRoute} params={{ ...courseParams, lessonId: item.id }}>
                        <BookOpen size={16} aria-hidden="true" />{" "}
                        {item.title[locale === "uz" ? 0 : 1]}
                      </Link>
                      {practiced.has(item.id) && <small>{t("Practiced", "Mashq qilingan")}</small>}
                    </li>
                  ))}
                </ol>
              </details>
            ))}
          </section>
        </>
      )}
    </article>
  );
}

function Practice({
  lesson,
  practiced,
  onPractice,
  owner,
  nextLessonId,
}: {
  lesson: CourseLesson;
  practiced: boolean;
  onPractice: () => void;
  owner: StudyOwner | null;
  nextLessonId: string | undefined;
}) {
  const locale = useLanguage();
  const t = local(locale);
  const word = (pair: Words) => pair[locale === "uz" ? 0 : 1];
  const questions = courseQuestions(lesson.id);
  const questionIds = questions.map(({ id }) => id);
  const [recoveryDraft] = useState(() =>
    learningInteractiveEnabled && owner && questions.length
      ? openDraft(
          {
            environment: owner.scope.api.key,
            uid: owner.scope.uid,
            generation: owner.generation,
            release: pythonStudyRelease,
            lesson: lesson.id,
            activity: "formative-recovery-v1",
          },
          "",
          () => !owner.scope.closing && auth.currentUser?.uid === owner.scope.uid,
        )
      : null,
  );
  const [recovery, setRecovery] = useState(() =>
    readRecovery(recoveryDraft?.text ?? "", questionIds),
  );
  const inReview = recovery.next >= questions.length && recovery.missed.length > 0;
  const activeQuestion =
    questions[recovery.next] ?? questions.find(({ id }) => id === recovery.missed[0]);
  const exercise = learningInteractiveEnabled ? activeQuestion?.question : lesson.practice;
  const quizReady = learningInteractiveEnabled && questions.length > 0 && !activeQuestion;
  const finished = quizReady && practiced;
  const [recoverySaved, setRecoverySaved] = useState(true);
  const exampleOutput = lesson.exampleOutput ?? workedOutput[lesson.id];
  const [answer, setAnswer] = useState("");
  const [hintCount, setHintCount] = useState(0);
  const [verdict, setVerdict] = useState<boolean>();
  const [activity, setActivity] = useState<"theory" | "check" | "code">(
    lesson.id === "py-project" ? "code" : "theory",
  );
  const activityTitle = useRef<HTMLHeadingElement>(null);
  const focusActivity = useRef(false);
  useEffect(() => {
    if (focusActivity.current) activityTitle.current?.focus();
  }, [activity]);
  const chooseActivity = (next: typeof activity) => {
    focusActivity.current = true;
    setActivity(next);
  };
  const changeAnswer = (value: string) => {
    setAnswer(value);
    setVerdict(undefined);
  };
  const continueQuiz = () => {
    if (verdict === undefined) return;
    const updated = advanceRecovery(recovery, questionIds, verdict);
    setRecovery(updated);
    setRecoverySaved(recoveryDraft?.save(JSON.stringify(updated)) === "saved");
    setHintCount(0);
    changeAnswer("");
    activityTitle.current?.focus();
  };
  const kinds = {
    predict: t("Predict the output", "Chiqishni taxmin qiling"),
    complete: t("Complete the code", "Kodni to‘ldiring"),
    repair: t("Fix the error", "Xatoni tuzating"),
    choose: t("Check your understanding", "Tushunchani tekshiring"),
  };
  return (
    <div
      className="lv2-python-workbench"
      data-activity={learningRebuildEnabled ? activity : undefined}
    >
      {learningRebuildEnabled && (
        <nav className="lr-activities" aria-label={t("Lesson activities", "Dars mashg‘ulotlari")}>
          <button
            className="lr-action"
            type="button"
            aria-pressed={activity === "theory"}
            onClick={() => chooseActivity("theory")}
          >
            <BookOpen aria-hidden="true" />
            {t("Learn", "O‘rganish")}
          </button>
          <button
            className="lr-action"
            type="button"
            aria-pressed={activity === "check"}
            onClick={() => chooseActivity("check")}
          >
            <Lightbulb aria-hidden="true" />
            {t("Try it", "Sinab ko‘ring")}
          </button>
          <button
            className="lr-action"
            type="button"
            aria-pressed={activity === "code"}
            onClick={() => chooseActivity("code")}
          >
            <Code2 aria-hidden="true" />
            {t("Code", "Kod yozish")}
          </button>
        </nav>
      )}
      {(!learningRebuildEnabled || activity !== "check") && (
        <section className="lv2-python-panel lr-theory-panel" aria-labelledby="python-learn">
          <h2
            id="python-learn"
            tabIndex={-1}
            ref={activity === "theory" ? activityTitle : undefined}
          >
            {t("Learn", "O‘rganish")}
          </h2>
          <p>{word(lesson.explanation)}</p>
          {"source" in lesson.example && (
            <LearningCode
              language="python"
              source={lesson.example.source}
              caption={word(lesson.example.caption)}
            />
          )}
          {"rows" in lesson.example && (
            <dl>
              {lesson.example.rows.map(([key, value]) => (
                <div key={word(key)}>
                  <dt>{word(key)}</dt>
                  <dd>{word(value)}</dd>
                </div>
              ))}
            </dl>
          )}
          {learningRebuildEnabled && exampleOutput && (
            <figure className="lr-example-output">
              <figcaption>{t("Expected example output", "Misolning kutilgan chiqishi")}</figcaption>
              <pre className="lv2-python-snippet" tabIndex={0}>
                <code>{exampleOutput}</code>
              </pre>
            </figure>
          )}
          <details>
            <summary>{t("Common mistake", "Ko‘p uchraydigan xato")}</summary>
            <p>{word(lesson.mistake)}</p>
          </details>
          <p>{word(lesson.summary)}</p>
          {learningRebuildEnabled && activity === "theory" && (
            <button type="button" className="lv2-button" onClick={() => chooseActivity("check")}>
              {t("Continue to practice", "Mashqqa o‘tish")}
              <ArrowRight aria-hidden="true" />
            </button>
          )}
        </section>
      )}
      {(!learningRebuildEnabled || activity === "check") && (
        <section className="lv2-python-panel" aria-labelledby="python-try">
          <h2 id="python-try" tabIndex={-1} ref={activityTitle}>
            {t("Try it", "Sinab ko‘ring")}
          </h2>
          {learningInteractiveEnabled && activeQuestion && (
            <p className="lv2-python-muted" role="status">
              {inReview
                ? t("Review remaining", "Takrorlash uchun qoldi") + " · " + recovery.missed.length
                : t("Question", "Savol") + " " + (recovery.next + 1) + " / " + questions.length}
            </p>
          )}
          {learningInteractiveEnabled && !recoverySaved && (
            <p role="status">
              {t(
                "Quiz progress could only be kept for this visit.",
                "Savollar holati faqat shu tashrif uchun saqlandi.",
              )}
            </p>
          )}
          {exercise && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!answer.trim() || (learningInteractiveEnabled && verdict !== undefined)) return;
                const correct = exercise.answers.includes(answer.trim());
                setVerdict(correct);
                if (learningRebuildEnabled)
                  playFeedback(correct ? "correct" : "incorrect", Symbol());
                if (correct && !learningInteractiveEnabled) onPractice();
              }}
            >
              <h3>{kinds[exercise.kind]}</h3>
              <pre className="lv2-python-snippet" tabIndex={0}>
                <code>{exercise.source}</code>
              </pre>
              {exercise.choices ? (
                <fieldset>
                  <legend>{word(exercise.prompt)}</legend>
                  {exercise.choices.map((choice) => (
                    <label className="lv2-python-choice" key={choice}>
                      <input
                        type="radio"
                        name="python-answer"
                        value={choice}
                        checked={answer === choice}
                        disabled={learningInteractiveEnabled && verdict !== undefined}
                        onChange={() => changeAnswer(choice)}
                      />
                      <code>{choice}</code>
                    </label>
                  ))}
                </fieldset>
              ) : (
                <>
                  <label htmlFor="python-prediction">{word(exercise.prompt)}</label>
                  <input
                    id="python-prediction"
                    value={answer}
                    maxLength={120}
                    autoComplete="off"
                    spellCheck={false}
                    readOnly={learningInteractiveEnabled && verdict !== undefined}
                    onChange={({ target }) => changeAnswer(target.value)}
                  />
                </>
              )}
              <div className="lv2-python-actions">
                {learningInteractiveEnabled && verdict !== undefined ? (
                  <button type="button" className="lv2-button" onClick={continueQuiz}>
                    {t("Continue", "Davom etish")} <ArrowRight aria-hidden="true" />
                  </button>
                ) : (
                  <button type="submit" className="lv2-button" disabled={!answer.trim()}>
                    {t("Check answer", "Javobni tekshirish")}
                  </button>
                )}
                <button
                  type="button"
                  className={learningRebuildEnabled ? "lr-action" : "lv2-text-button"}
                  disabled={hintCount >= exercise.hints.length}
                  onClick={() => setHintCount(hintCount + 1)}
                >
                  {hintCount
                    ? t("Next hint", "Keyingi ko‘rsatma")
                    : t("Show a hint", "Ko‘rsatmani ochish")}
                </button>
              </div>
              <ol aria-live="polite">
                {exercise.hints.slice(0, hintCount).map((hint) => (
                  <li key={hint[1]}>{word(hint)}</li>
                ))}
              </ol>
              <div
                role="status"
                className="lv2-python-result"
                data-verdict={
                  learningRebuildEnabled && verdict !== undefined
                    ? verdict
                      ? "correct"
                      : "retry"
                    : undefined
                }
              >
                {verdict === true && (
                  <p>
                    {learningRebuildEnabled && <Check size={18} aria-hidden="true" />}
                    <strong>
                      {t("Correct · Formative · 0 XP", "To‘g‘ri · Mashq · 0 XP")}
                    </strong>{" "}
                    {word(exercise.feedback)}
                  </p>
                )}
                {verdict === false && (
                  <p>
                    {learningRebuildEnabled && <CircleAlert size={18} aria-hidden="true" />}
                    {learningInteractiveEnabled ? (
                      <>
                        <strong>{t("Review this answer", "Javobni tahlil qiling")}</strong>{" "}
                        {word(exercise.feedback)}{" "}
                        {t(
                          "This question will come back in review.",
                          "Bu savol takrorlashda yana chiqadi.",
                        )}
                      </>
                    ) : (
                      t(
                        "Try again. Trace the snippet or open a hint.",
                        "Yana urinib ko‘ring. Kodni qadam bilan kuzating yoki ko‘rsatmani oching.",
                      )
                    )}
                  </p>
                )}
              </div>
            </form>
          )}
          {quizReady && !finished && (
            <button
              className="lv2-button"
              type="button"
              onClick={() => {
                onPractice();
                activityTitle.current?.focus();
              }}
            >
              <Check aria-hidden="true" /> {t("Finish practice", "Mashqni yakunlash")}
            </button>
          )}
          {finished && (
            <>
              <p role="status">{t("Practice complete · 0 XP", "Mashq yakunlandi · 0 XP")}</p>
              <button
                type="button"
                className="lr-action"
                onClick={() => {
                  const reset = readRecovery("", questionIds);
                  setRecovery(reset);
                  setRecoverySaved(recoveryDraft?.save(JSON.stringify(reset)) === "saved");
                  activityTitle.current?.focus();
                }}
              >
                {t("Practice again", "Yana mashq qilish")}
              </button>
            </>
          )}
          {learningRebuildEnabled &&
            (finished || (!learningInteractiveEnabled && verdict === true)) && (
              <div className="lv2-python-actions">
                {nextLessonId && (
                  <Link
                    className="lv2-button"
                    to={lessonRoute}
                    params={{ ...courseParams, lessonId: nextLessonId }}
                  >
                    {t("Continue to next lesson", "Keyingi darsga o‘tish")}
                    <ArrowRight aria-hidden="true" />
                  </Link>
                )}
                <button type="button" className="lr-action" onClick={() => chooseActivity("code")}>
                  <Code2 aria-hidden="true" />
                  {t("Open code practice", "Kod mashqini ochish")}
                </button>
              </div>
            )}
          {!learningRebuildEnabled && (
            <>
              <h3>
                {lesson.id === "py-project"
                  ? t("Build a book loan report", "Kitob qarzlari hisobotini tuzing")
                  : t("Write your own version", "O‘z variantingizni yozing")}
              </h3>
              {lesson.activity && <p>{word(lesson.activity)}</p>}
              {lesson.id === "py-project" && (
                <ol className="lv2-python-steps">
                  {projectSteps.map((step) => (
                    <li key={step[1]}>{word(step)}</li>
                  ))}
                </ol>
              )}
              <label htmlFor="python-scratch">
                {t("Python scratch editor", "Python qoralama muharriri")}
              </label>
              <textarea
                id="python-scratch"
                aria-describedby="python-run-state"
                maxLength={draftLimit}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                rows={5}
              />
              <div className="lv2-python-actions">
                <button type="button" className="lv2-button" disabled>
                  {t("Run Python", "Pythonni ishga tushirish")}
                </button>
              </div>
              <p className="lv2-python-muted" id="python-run-state">
                {t(
                  "A secure runner is required. Draft code stays on this page and is never executed or graded.",
                  "Xavfsiz bajarish muhiti kerak. Qoralama shu sahifada qoladi, bajarilmaydi va baholanmaydi.",
                )}
              </p>
            </>
          )}
        </section>
      )}
    </div>
  );
}
