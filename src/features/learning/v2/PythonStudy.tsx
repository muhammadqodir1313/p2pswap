import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Code2,
  Map,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { auth } from "@/lib/firebase";
import { courseLessons, pythonCourse } from "../content/python-course/course";
import { useLearningScope } from "../persistence/scope";
import { openDraft } from "../workspace/drafts";
import { useJump } from "../course-ui/jump";
import { pythonLocked, pythonUnitIds } from "./python-gate";
import { readPythonPractice, savePythonPractice } from "./python-marks";
import { useWorkspaceTheme } from "@/components/workspace/useWorkspaceTheme";
import { useTranslation } from "@/lib/i18n";
import { activateFeedbackAudio, setEnabled, useFeedbackSound } from "../activities/feedback-audio";
import PythonJourney from "./PythonJourney";
import { PythonWorkspace } from "./PythonWorkspace";
import { LessonSteps } from "../course-ui/LessonSteps";
import { local, useLanguage } from "./client";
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
  // Older marks lived in the code draft, which sign-out clears; merge them into the kept store.
  const [practiced, setPracticed] = useState(
    () =>
      new Set([
        ...(owner ? readPythonPractice(owner.scope.uid, lessonIds) : []),
        ...(draft?.text.split(",").filter((id) => lessonIds.has(id)) ?? []),
      ]),
  );
  const [saved, setSaved] = useState(true);
  const index = lessonId ? lessons.findIndex(({ id }) => id === lessonId) : -1;
  const lesson = lessons[index];
  const module = pythonCourse.modules.find(({ lessons: items }) =>
    items.some(({ id }) => id === lessonId),
  );
  const next = lessons[index + 1];
  const previous = index > 0 ? lessons[index - 1] : undefined;
  const [jumped, setJumped] = useJump(owner?.scope.uid, pythonStudyCourse, pythonUnitIds);
  const locked = (id: string) => pythonLocked(id, practiced, jumped);
  const jumpFirst = pythonCourse.modules.find(({ id }) => id === jumped)?.lessons[0];
  const from = jumpFirst ? lessons.indexOf(jumpFirst) : 0;
  const resume =
    lessons.find((item, at) => at >= from && !practiced.has(item.id) && !locked(item.id)) ??
    lessons.find(({ id }) => !practiced.has(id)) ??
    lessons[0];
  // Lessons with authored steps open as short steps; the full workspace is one click away.
  const [fullLesson, setFullLesson] = useState<string>();
  const stepMode = !!lesson?.steps && fullLesson !== lesson.id;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [lessonId]);
  const storePractice = (id: string) => {
    if (practiced.has(id)) return;
    const updated = new Set(practiced).add(id);
    setPracticed(updated);
    setSaved(
      Boolean(
        owner &&
        !owner.scope.closing &&
        auth.currentUser?.uid === owner.scope.uid &&
        savePythonPractice(owner.scope.uid, updated),
      ),
    );
  };

  return (
    <article
      className="lv2 lv2-page lv2-python"
      data-interactive=""
      data-rebuild={lessonId ? "workspace" : journey ? "journey" : "course"}
      aria-labelledby="python-study-title"
    >
      <nav className="lv2-python-nav" aria-label={t("Python navigation", "Python navigatsiyasi")}>
        {!stepMode && (
          <Link className="lr-action" to="/learn/catalog">
            <ArrowLeft size={17} aria-hidden="true" />{" "}
            <span className="lr-nav-label">{t("Learning catalog", "O‘quv katalogi")}</span>
          </Link>
        )}
        {lessonId && !stepMode && (
          <Link className="lr-action" to={courseRoute} params={courseParams}>
            <BookOpen aria-hidden="true" />
            <span className="lr-nav-label">{t("Course outline", "Kurs rejasi")}</span>
          </Link>
        )}
        {!journey && (
          <Link className="lr-action" {...journeyLink}>
            <Map aria-hidden="true" />{" "}
            <span className="lr-nav-label">{t("Journey", "O‘quv yo‘li")}</span>
          </Link>
        )}
        {lesson && !stepMode && !locked(lesson.id) && (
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
            {next && !locked(next.id) && (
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
        {lessonId && <StudyPreferences />}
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
          {resume && (
            <PythonJourney
              practiced={practiced}
              current={resume.id}
              locked={locked}
              onJumped={setJumped}
            />
          )}
        </>
      ) : lesson && previous && locked(lesson.id) ? (
        <header className="lv2-python-intro">
          <h1 id="python-study-title" ref={heading} tabIndex={-1}>
            {t("Lesson locked", "Dars yopiq")}
          </h1>
          <p>
            {t("Finish the previous lesson first:", "Avval oldingi darsni tugating:")}{" "}
            {previous.title[locale === "uz" ? 0 : 1]}
          </p>
          <Link
            className="lv2-button"
            to={lessonRoute}
            params={{ ...courseParams, lessonId: previous.id }}
          >
            {t("Open prerequisite", "Kerakli darsni ochish")}
          </Link>
        </header>
      ) : lesson?.steps && stepMode ? (
        <>
          <header className="ls-head">
            <p>{module ? module.title[locale === "uz" ? 0 : 1] : "Python"}</p>
            <h1 id="python-study-title" ref={heading} tabIndex={-1}>
              {lesson.title[locale === "uz" ? 0 : 1]}
            </h1>
          </header>
          <LessonSteps
            key={lesson.id}
            steps={lesson.steps}
            title={lesson.title}
            onFinish={() => storePractice(lesson.id)}
            done={
              <div className="ls-done-actions">
                {next && !locked(next.id) && (
                  <Link
                    className="lv2-button"
                    to={lessonRoute}
                    params={{ ...courseParams, lessonId: next.id }}
                  >
                    {t("Next lesson", "Keyingi dars")}
                    <ArrowRight aria-hidden="true" />
                  </Link>
                )}
                <Link className="lr-action" {...journeyLink}>
                  <Map aria-hidden="true" />
                  {t("Journey", "O‘quv yo‘li")}
                </Link>
              </div>
            }
          />
          <button type="button" className="ls-more" onClick={() => setFullLesson(lesson.id)}>
            {t("More practice and code", "Batafsil mashqlar va kod")}
          </button>
          <p role="status" className="lv2-python-muted">
            {!saved &&
              t(
                "Study mark is available for this visit only.",
                "Mashq belgisi faqat shu tashrifda saqlanadi.",
              )}
          </p>
        </>
      ) : lesson ? (
        <>
          <header className="lv2-python-intro lr-ws-head">
            <p className="lv2-meta">
              Python · {t("Lesson", "Dars")} {index + 1}/{lessons.length}
              {module && <> · {module.title[locale === "uz" ? 0 : 1]}</>}
            </p>
            <h1 id="python-study-title" ref={heading} tabIndex={-1}>
              {lesson.title[locale === "uz" ? 0 : 1]}
            </h1>
          </header>
          <PythonWorkspace
            key={lesson.id}
            lesson={lesson}
            practiced={practiced.has(lesson.id)}
            owner={owner}
            onPractice={() => storePractice(lesson.id)}
            nextLesson={next && !locked(next.id) ? next : undefined}
            exampleOutput={lesson.exampleOutput ?? workedOutput[lesson.id]}
          />
          <p role="status" className="lv2-python-muted">
            {!saved &&
              t(
                "Study mark is available for this visit only.",
                "Mashq belgisi faqat shu tashrifda saqlanadi.",
              )}
          </p>
        </>
      ) : (
        <>
          <header className="lv2-python-intro lr-hero">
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
            <Link className="lr-action" {...journeyLink}>
              <Map aria-hidden="true" /> {t("Explore journey", "O‘quv yo‘lini ko‘rish")}
            </Link>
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
