import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen } from "lucide-react";
import { CraftedJourney, type JourneyUnit } from "../course-ui/CraftedJourney";
import type { JourneyEntry } from "../course-ui/journey-entry";
import type { NodeState } from "../course-ui/lesson-kind";
import { canStart, local, pilot, requiredLessons, useLanguage, usePilot } from "./client";
import { studyEdition } from "./JourneyMapV2";
import { learningV2RefinementEnabled } from "../preview";
import "./v2.css";
import "./learning-rebuild.css";
import "../journey-pilot/course-journey.css";

const projectLessonId = "flex";
const search = learningV2RefinementEnabled
  ? ({ release: pilot.id, edition: studyEdition } as const)
  : { release: pilot.id };

/**
 * Adapter that shows the HTML va CSS V2 pilot in the shared Crafted Journey, like the Python and
 * SQL paths. Lessons, routes and server-verified mastery are the existing ones (`usePilot`); it
 * adds no content and writes nothing. Each pilot lesson is one node.
 */
export default function PilotJourney() {
  const locale = useLanguage();
  const t = local(locale);
  const { query, progress, pending } = usePilot();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);

  const enrolled = Boolean(progress?.enrolled);
  const current = pilot.lessons.find(
    (lesson) =>
      enrolled && canStart(lesson, progress) && !progress?.lessonStates[lesson.id]?.mastered,
  );
  let number = 0;
  const units: JourneyUnit[] = pilot.modules.map((module, index) => {
    const entries = module.lessonIds.flatMap((id): JourneyEntry[] => {
      const lesson = pilot.lessons.find((item) => item.id === id);
      if (!lesson) return [];
      const saved = progress?.lessonStates[id];
      const ready = enrolled && canStart(lesson, progress);
      const state: NodeState = saved?.mastered
        ? "verified"
        : !ready
          ? "locked"
          : lesson.id === current?.id
            ? "current"
            : "available";
      const prerequisite = requiredLessons(lesson)
        .map(({ title }) => title[locale])
        .join(", ");
      const stateLabel =
        state === "verified"
          ? t("Mastered", "O‘zlashtirilgan")
          : pending
            ? t("Loading progress", "Natija yuklanmoqda")
            : !enrolled
              ? t("Enrollment required", "Kursga yozilish kerak")
              : state === "locked"
                ? t("Locked · Requires", "Yopiq · Talab") + " " + prerequisite
                : state === "current"
                  ? t("Up next", "Navbatdagi")
                  : t("Available", "Mavjud");
      const project = lesson.id === projectLessonId;
      number += 1;
      return [
        {
          id: lesson.id,
          title: lesson.title[locale],
          objective: lesson.objective[locale],
          minutes: lesson.minutes,
          kind: project ? "project" : "code",
          state,
          stateLabel,
          kindLabel: project
            ? t("Layout project", "Joylashuv loyihasi")
            : t("HTML and CSS lesson", "HTML va CSS darsi"),
          actionLabel:
            state === "verified"
              ? t("Review lesson", "Darsni takrorlash")
              : saved?.state && saved.state !== "not-started"
                ? t("Continue lesson", "Darsni davom ettirish")
                : t("Start lesson", "Darsni boshlash"),
          lockReason: !enrolled
            ? t(
                "Enroll from the course overview to open this lesson.",
                "Bu darsni ochish uchun kurs tavsifidan kursga yoziling.",
              )
            : t("Requires", "Talab qilinadi") + ": " + prerequisite,
          project,
          reached: state === "verified" || state === "current",
          number,
          link: { courseId: pilot.course.id, lessonId: lesson.id, search },
        },
      ];
    });
    const done = entries.filter(({ state }) => state === "verified").length;
    const minutes = entries.reduce((sum, entry) => sum + (entry.minutes ?? 0), 0);
    return {
      id: module.id,
      title: module.title[locale],
      motif: index % 5,
      meta:
        (progress
          ? `${done}/${entries.length} ${t("mastered", "o‘zlashtirilgan")}`
          : t("Progress loading", "Natijalar yuklanmoqda")) + ` · ${minutes} ${t("min", "daqiqa")}`,
      share: entries.length ? Math.round((done / entries.length) * 100) : 0,
      done,
      total: entries.length,
      entries,
      mode: "map",
    };
  });
  const mastered = pilot.lessons.filter(({ id }) => progress?.lessonStates[id]?.mastered).length;
  const resumeEntry = units.flatMap(({ entries }) => entries).find(({ id }) => id === current?.id);

  return (
    <article
      className="lv2 lv2-page lv2-course-journey"
      data-rebuild="journey"
      data-interactive=""
      data-course="html-css"
      aria-labelledby="pilot-journey-title"
    >
      <nav className="lv2-course-nav" aria-label={t("Course navigation", "Kurs navigatsiyasi")}>
        <Link className="lr-action" to="/learn/catalog">
          <ArrowLeft size={17} aria-hidden="true" />{" "}
          <span className="lr-nav-label">{t("Learning catalog", "O‘quv katalogi")}</span>
        </Link>
        <Link
          className="lr-action"
          to="/learn/courses/$courseId"
          params={{ courseId: pilot.course.id }}
        >
          <BookOpen aria-hidden="true" />
          <span className="lr-nav-label">{t("Course overview", "Kurs tavsifi")}</span>
        </Link>
      </nav>
      <header className="lv2-course-intro lr-hero">
        <p className="lr-kicker">{pilot.track.title[locale]}</p>
        <h1 id="pilot-journey-title" ref={heading} tabIndex={-1}>
          {pilot.course.title[locale]}
        </h1>
        <p>{pilot.course.summary[locale]}</p>
        {!enrolled && !pending && (
          <Link
            className="lv2-button"
            to="/learn/courses/$courseId"
            params={{ courseId: pilot.course.id }}
          >
            {t("Start from course overview", "Kurs tavsifidan boshlash")}
          </Link>
        )}
      </header>
      {query.isError && (
        <p role="alert">
          {t("Progress is unavailable.", "Natijalarni yuklab bo‘lmadi.")}{" "}
          <button className="lr-action" type="button" onClick={() => void query.refetch()}>
            {t("Retry", "Qayta urinish")}
          </button>
        </p>
      )}
      <CraftedJourney
        idPrefix="html-css-preview-"
        cardId="pilot-journey-card"
        labelledBy="pilot-journey-title"
        kicker={pilot.track.title[locale]}
        title={pilot.course.title[locale]}
        progress={
          progress
            ? `${mastered}/${pilot.lessons.length} ${t("lessons mastered", "dars o‘zlashtirilgan")}`
            : pending
              ? t("Progress loading", "Natijalar yuklanmoqda")
              : t("Progress unavailable", "Natijalar mavjud emas")
        }
        share={pilot.lessons.length ? Math.round((mastered / pilot.lessons.length) * 100) : 0}
        resume={
          resumeEntry
            ? {
                link: resumeEntry.link,
                label: resumeEntry.actionLabel,
                title: resumeEntry.title,
              }
            : undefined
        }
        units={units}
        cue={t("Start here", "Shu yerdan boshlang")}
        note={t(
          "A lesson counts once its checks are verified on the server.",
          "Dars tekshiruvlari serverda tasdiqlangach dars o‘zlashtirilgan hisoblanadi.",
        )}
      />
    </article>
  );
}
