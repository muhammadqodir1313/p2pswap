import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, LayoutGrid, List, MapPin, Play } from "lucide-react";
import { pythonCourse } from "../content/python-course/course";
import type { CourseLesson, CourseModule } from "../content/course/types";
import { CraftedJourney, JourneyLessonPath, JourneyNode } from "../course-ui/CraftedJourney";
import { kindIcon, pathShift, type JourneyEntry } from "../course-ui/journey-entry";
import { lessonKind, nodeState, type LessonKind, type NodeState } from "../course-ui/lesson-kind";
import {
  learningInteractiveEnabled,
  learningGemsEnabled,
  learningJourneyCraftedEnabled,
  learningJourneyPolishEnabled,
} from "../preview";
import { local, useLanguage } from "./client";
import { GemWallet } from "./GemWallet";
import { pythonStudyCourse } from "./python-study-id";
import "../course-ui/course-ui.css";
import "./python-journey-polish.css";
import "./python-journey-crafted.css";

const pythonModules = pythonCourse.modules;

const chapterArt: Record<string, string> = {
  "py-start": "M28 34l24 22-24 22m37 0h27 M15 15h98v82H15z M15 26h98",
  "py-data":
    "M20 19h38v38H20z M72 19h38v38H72z M20 71h38v38H20z M72 71h38v38H72z M31 38h16m36 0h16M31 90h16m36 0h16",
  "py-decisions-module":
    "M64 12l22 22-22 22-22-22zm0 44v14H28v16m36-16h36v16 M16 86h24v24H16z m72 0h24v24H88z",
  "py-collections":
    "M36 78a35 35 0 0 1 52-44l11 13m0-17v17H82 M92 50a35 35 0 0 1-52 44L29 81m0 17V81h17 M56 52h16v24H56z",
  "py-building": "M48 17H32v94h16m32-94h16v94H80 M53 86l22-44 M58 44h4m4 42h4",
  "py-operators": "M24 40h28M38 26v28 M76 40h28 M24 88h28 M76 80h28M76 96h28 M14 14h100v100H14z",
  "py-loops": "M36 64a28 28 0 1 1 28 28 M64 92l-12-10m12 10l-12 10 M64 50v14l10 8",
  "py-text": "M22 30h84 M64 30v72 M46 102h36 M22 30v12m84-12v12",
  "py-mappings":
    "M18 24h40v24H18z M70 24h40v24H70z M18 80h40v24H18z M70 80h40v24H70z M58 36h12M58 92h12 M38 48v32",
  "py-errors": "M64 14l50 90H14z M64 46v30 M64 88v4",
  "py-objects": "M20 20h88v32H20z M20 52h88v56H20z M34 36h28 M34 70h40M34 88h56",
  "py-projects":
    "M22 106V22l20 10 20-10 20 10 20-10v84l-20 10-20-10-20 10z M42 32v84M62 22v84M82 32v84",
};

export default function PythonJourney({
  practiced,
  current,
}: {
  practiced: ReadonlySet<string>;
  current: string;
}) {
  const locale = useLanguage();
  const t = local(locale);
  const word = (pair: readonly [string, string]) => pair[locale === "uz" ? 0 : 1];
  const [moduleId, setModule] = useState(
    () => pythonModules.find(({ lessons }) => lessons.some(({ id }) => id === current))?.id,
  );
  const [selected, setSelected] = useState(current);
  const [outline, setOutline] = useState(false);
  const polish = learningJourneyPolishEnabled;
  const module = pythonModules.find(({ id }) => id === moduleId) ?? pythonModules[0];
  if (!module) return null;
  const lesson =
    (learningInteractiveEnabled ? pythonModules : [module])
      .flatMap(({ lessons }) => lessons)
      .find(({ id }) => id === selected) ?? module.lessons[0];
  if (!lesson) return null;
  const projectLocked = !practiced.has("py-combine");
  const locked = (id: string) => id === "py-project" && projectLocked;
  const allLessons = pythonModules.flatMap(({ lessons }) => lessons);
  const byId = new Map(allLessons.map((item) => [item.id, item]));
  const state = (id: string): NodeState => {
    const item = byId.get(id);
    return item ? nodeState(item, practiced, current, locked) : "available";
  };
  const label = (id: string) => {
    switch (state(id)) {
      case "practiced":
        return t("Practiced", "Mashq qilingan");
      case "locked":
        return t("Locked", "Yopiq");
      case "current":
        return t("Up next", "Navbatdagi");
      case "recommended":
        return t("Recommended", "Tavsiya etiladi");
      default:
        return t("Available", "Mavjud");
    }
  };
  const kindLabel = (kind: LessonKind) =>
    ({
      project: t("Mini-project", "Mini-loyiha"),
      debug: t("Debug and code", "Xato tuzatish va kod"),
      order: t("Arrange and code", "Tartiblash va kod"),
      code: t("Coding lesson", "Kod darsi"),
      practice: t("Practice", "Mashq"),
      theory: t("Python lesson", "Python darsi"),
    })[kind];
  const chapters = learningInteractiveEnabled ? pythonModules : [module];
  const crafted = learningJourneyCraftedEnabled;
  const currentLesson = byId.get(current);
  const minutes = (value: number) => value + " " + t("min", "daqiqa");
  const action = (id: string) =>
    state(id) === "practiced"
      ? t("Review lesson", "Darsni takrorlash")
      : state(id) === "current" && practiced.size > 0
        ? t("Continue lesson", "Darsni davom ettirish")
        : t("Start lesson", "Darsni boshlash");
  const reached = (id: string) => state(id) === "practiced" || state(id) === "current";
  const numberOf = (chapter: CourseModule, index: number) =>
    learningInteractiveEnabled
      ? pythonModules
          .slice(0, pythonModules.indexOf(chapter))
          .reduce((count, item) => count + item.lessons.length, index + 1)
      : index + 1;
  const entry = (chapter: CourseModule, item: CourseLesson, index: number): JourneyEntry => ({
    id: item.id,
    title: word(item.title),
    objective: word(item.objective),
    minutes: item.minutes,
    kind: lessonKind(item),
    state: state(item.id),
    stateLabel: label(item.id),
    kindLabel: kindLabel(lessonKind(item)),
    actionLabel: action(item.id),
    lockReason: t(
      "Practice Functions and lists first.",
      "Avval Funksiyalar va ro‘yxatlarni mashq qiling.",
    ),
    project: item.id === "py-project",
    reached: reached(item.id),
    number: numberOf(chapter, index),
    link: { courseId: pythonStudyCourse, lessonId: item.id },
  });
  const cue = practiced.size > 0 ? t("Continue", "Davom etish") : t("Start", "Boshlash");

  if (crafted) {
    const share = Math.round((practiced.size / allLessons.length) * 100);
    return (
      <CraftedJourney
        idPrefix="py-preview-"
        cardId="python-course-card"
        labelledBy="python-study-title"
        kicker="Python"
        title={t("Python fundamentals", "Python asoslari")}
        progress={
          <>
            {practiced.size}/{allLessons.length} {t("lessons practiced", "dars mashq qilingan")}
          </>
        }
        share={share}
        resume={
          currentLesson && {
            link: { courseId: pythonStudyCourse, lessonId: currentLesson.id },
            label: action(currentLesson.id),
            title: word(currentLesson.title),
          }
        }
        extra={learningGemsEnabled ? <GemWallet /> : undefined}
        note={t(
          "Practice is formative: code runs only in your browser and is not graded. 0 XP.",
          "Mashq faqat o‘rganish uchun: kod faqat brauzeringizda ishlaydi va baholanmaydi. 0 XP.",
        )}
        cue={cue}
        units={pythonModules.map((chapter, index) => {
          const done = chapter.lessons.filter(({ id }) => practiced.has(id)).length;
          return {
            id: chapter.id,
            title: word(chapter.title),
            goal: word(chapter.goal),
            art: chapterArt[chapter.id],
            motif: index % 5,
            meta:
              `${done}/${chapter.lessons.length} ${t("practiced", "mashq qilingan")} · ` +
              minutes(chapter.lessons.reduce((sum, item) => sum + item.minutes, 0)),
            share: Math.round((done / chapter.lessons.length) * 100),
            done,
            total: chapter.lessons.length,
            entries: chapter.lessons.map((item, at) => entry(chapter, item, at)),
            mode: "map" as const,
          };
        })}
      />
    );
  }

  return (
    <section
      className="lr-journey"
      data-continuous={learningInteractiveEnabled ? "" : undefined}
      data-polished={polish ? "" : undefined}
      aria-labelledby="python-study-title"
    >
      <div className="lr-journey-tools">
        <label>
          {t("Module", "Modul")}
          <select
            value={module.id}
            onChange={({ target }) => {
              setModule(target.value);
              if (!learningInteractiveEnabled) setSelected(current);
            }}
          >
            {pythonModules.map((item, index) => (
              <option value={item.id} key={item.id}>
                {index + 1}. {word(item.title)}
              </option>
            ))}
          </select>
        </label>
        {learningInteractiveEnabled && (
          <button
            className="lr-action"
            type="button"
            onClick={() => document.getElementById("chapter-" + module.id)?.focus()}
          >
            <MapPin aria-hidden="true" /> {t("Go to module", "Modulga o‘tish")}
          </button>
        )}
        {currentLesson && (
          <Link
            className="lv2-button lr-continue"
            to="/learn/courses/$courseId/lessons/$lessonId"
            params={{ courseId: pythonStudyCourse, lessonId: currentLesson.id }}
          >
            <Play aria-hidden="true" />
            {practiced.size > 0
              ? t("Continue learning", "O‘qishni davom ettirish")
              : t("Start learning", "O‘qishni boshlash")}
          </Link>
        )}
        <button
          className="lr-action"
          type="button"
          aria-pressed={outline}
          onClick={() => setOutline(!outline)}
        >
          {outline ? <LayoutGrid aria-hidden="true" /> : <List aria-hidden="true" />}
          {t("Outline view", "Ro‘yxat ko‘rinishi")}
        </button>
      </div>
      <div className="lr-journey-grid">
        <div className="lr-chapters">
          {chapters.map((chapter) => (
            <section
              key={chapter.id}
              data-chapter={chapter.id}
              data-motif={pythonModules.indexOf(chapter) % 5}
              aria-label={word(chapter.title)}
            >
              {learningInteractiveEnabled && (
                <h2 id={"chapter-" + chapter.id} tabIndex={-1}>
                  {polish && (
                    <span className="lr-chapter-index" aria-hidden="true">
                      {chapters.indexOf(chapter) + 1}
                    </span>
                  )}
                  {word(chapter.title)}
                </h2>
              )}
              {!learningInteractiveEnabled && renderModuleProgress(chapter)}
              {polish && !outline && (
                <svg className="lr-chapter-art" aria-hidden="true" viewBox="0 0 128 128">
                  <path d={chapterArt[chapter.id]} />
                </svg>
              )}
              <JourneyLessonPath
                version={[outline, practiced.size, current, chapter.id].join("|")}
                outline={outline}
              >
                {chapter.lessons.map((item, index) => (
                  <JourneyNode
                    key={item.id}
                    entry={entry(chapter, item, index)}
                    idPrefix="py-preview-"
                    crafted={false}
                    polish={polish}
                    outline={outline}
                    shift={pathShift[allLessons.indexOf(item) % pathShift.length]}
                    selected={item.id === lesson?.id}
                    onSelect={() => {
                      setModule(chapter.id);
                      if (!polish) setSelected(item.id);
                    }}
                    detail={
                      learningInteractiveEnabled && item.id === lesson?.id
                        ? renderDetail(item)
                        : undefined
                    }
                  />
                ))}
              </JourneyLessonPath>
            </section>
          ))}
        </div>
        {!learningInteractiveEnabled && renderDetail(lesson)}
      </div>
    </section>
  );

  function renderModuleProgress(chapter: CourseModule) {
    const done = chapter.lessons.filter(({ id }) => practiced.has(id)).length;
    return (
      <p className="lr-module-progress">
        <span>
          {done}/{chapter.lessons.length} {t("practiced", "mashq qilingan")} ·{" "}
          {minutes(chapter.lessons.reduce((sum, item) => sum + item.minutes, 0))}
        </span>
        <span className="lr-course-bar" aria-hidden="true">
          <span style={{ inlineSize: Math.round((done / chapter.lessons.length) * 100) + "%" }} />
        </span>
      </p>
    );
  }

  function renderDetail(item: CourseLesson | undefined) {
    if (!item) return null;
    const kind = lessonKind(item);
    const Icon = kindIcon[kind];
    return (
      <div className="lr-journey-detail" data-state={state(item.id)}>
        <div role="status">
          <p className="lr-kicker">{label(item.id)}</p>
          <h3>{word(item.title)}</h3>
          <p className="lr-detail-meta">
            <Icon aria-hidden="true" /> {kindLabel(kind)} · {minutes(item.minutes)}
          </p>
          <p>{word(item.objective)}</p>
        </div>
        {state(item.id) === "locked" ? (
          <p>
            {t(
              "Practice Functions and lists to open the project.",
              "Loyihani ochish uchun Funksiyalar va ro‘yxatlar darsini mashq qiling.",
            )}
          </p>
        ) : (
          <Link
            className="lv2-button"
            to="/learn/courses/$courseId/lessons/$lessonId"
            params={{ courseId: pythonStudyCourse, lessonId: item.id }}
          >
            {practiced.has(item.id)
              ? t("Review lesson", "Darsni takrorlash")
              : t("Open lesson", "Darsni ochish")}
            <ArrowRight aria-hidden="true" />
          </Link>
        )}
        <small>{t("Practice progress · 0 XP", "Mashq natijasi · 0 XP")}</small>
      </div>
    );
  }
}
