import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Check,
  Code2,
  Flag,
  LayoutGrid,
  List,
  LockKeyhole,
  MapPin,
} from "lucide-react";
import { pythonModules } from "../content/expanded/python";
import { learningInteractiveEnabled, learningJourneyPolishEnabled } from "../preview";
import { local, useLanguage } from "./client";
import { pythonStudyCourse } from "./python-study-id";
import "./python-journey-polish.css";

const chapterArt: Record<string, string> = {
  "py-start": "M28 34l24 22-24 22m37 0h27 M15 15h98v82H15z M15 26h98",
  "py-data":
    "M20 19h38v38H20z M72 19h38v38H72z M20 71h38v38H20z M72 71h38v38H72z M31 38h16m36 0h16M31 90h16m36 0h16",
  "py-decisions-module":
    "M64 12l22 22-22 22-22-22zm0 44v14H28v16m36-16h36v16 M16 86h24v24H16z m72 0h24v24H88z",
  "py-collections":
    "M36 78a35 35 0 0 1 52-44l11 13m0-17v17H82 M92 50a35 35 0 0 1-52 44L29 81m0 17V81h17 M56 52h16v24H56z",
  "py-building": "M48 17H32v94h16m32-94h16v94H80 M53 86l22-44 M58 44h4m4 42h4",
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
  const state = (id: string) =>
    practiced.has(id)
      ? "practiced"
      : id === "py-project" && projectLocked
        ? "locked"
        : id === current
          ? "current"
          : "available";
  const label = (id: string) => {
    switch (state(id)) {
      case "practiced":
        return t("Practiced", "Mashq qilingan");
      case "locked":
        return t("Locked", "Yopiq");
      case "current":
        return t("Up next", "Navbatdagi");
      default:
        return t("Available", "Mavjud");
    }
  };
  const chapters = learningInteractiveEnabled ? pythonModules : [module];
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
            <section key={chapter.id} data-chapter={chapter.id} aria-label={word(chapter.title)}>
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
              {polish && !outline && (
                <svg className="lr-chapter-art" aria-hidden="true" viewBox="0 0 128 128">
                  <path d={chapterArt[chapter.id]} />
                </svg>
              )}
              <ol
                className="lr-map"
                data-outline={outline}
                aria-label={t("Module lessons", "Modul darslari")}
              >
                {chapter.lessons.map((item, index) => {
                  const status = state(item.id);
                  const project = item.id === "py-project";
                  const previewId = "py-preview-" + item.id;
                  const Icon =
                    status === "practiced"
                      ? Check
                      : status === "locked"
                        ? LockKeyhole
                        : status === "current"
                          ? MapPin
                          : item.id === "py-project"
                            ? Flag
                            : BookOpen;
                  return (
                    <li
                      key={item.id}
                      data-reached={
                        polish && (status === "practiced" || status === "current") ? "" : undefined
                      }
                    >
                      <button
                        className="lr-node"
                        type="button"
                        data-state={status}
                        data-project={polish && project ? "" : undefined}
                        aria-label={word(item.title) + " · " + label(item.id)}
                        aria-current={polish && status === "current" ? "step" : undefined}
                        aria-describedby={
                          polish && status === "locked" ? previewId + "-lock" : undefined
                        }
                        aria-pressed={polish ? undefined : item.id === lesson.id}
                        popoverTarget={polish ? previewId : undefined}
                        onClick={() => {
                          setModule(chapter.id);
                          if (!polish) setSelected(item.id);
                        }}
                      >
                        <Icon aria-hidden="true" />
                        <span className="lr-node-number" aria-hidden="true">
                          {learningInteractiveEnabled
                            ? pythonModules
                                .slice(0, pythonModules.indexOf(chapter))
                                .reduce((count, item) => count + item.lessons.length, index + 1)
                            : index + 1}
                        </span>
                      </button>
                      {outline && (
                        <span>
                          {word(item.title)} <small>{label(item.id)}</small>
                        </span>
                      )}
                      {polish ? (
                        <div
                          id={previewId}
                          popover="auto"
                          role="group"
                          aria-labelledby={previewId + "-title"}
                          className="lr-node-preview"
                        >
                          <span className="lr-preview-kind">
                            {project ? <Flag aria-hidden="true" /> : <Code2 aria-hidden="true" />}
                            {project
                              ? t("Mini-project", "Mini-loyiha")
                              : t("Python lesson", "Python darsi")}
                          </span>
                          <h3 id={previewId + "-title"}>{word(item.title)}</h3>
                          {status === "locked" ? (
                            <p id={previewId + "-lock"}>
                              {t(
                                "Practice Functions and lists first.",
                                "Avval Funksiyalar va ro‘yxatlarni mashq qiling.",
                              )}
                            </p>
                          ) : (
                            <Link
                              className="lv2-button"
                              to="/learn/courses/$courseId/lessons/$lessonId"
                              params={{ courseId: pythonStudyCourse, lessonId: item.id }}
                              onClick={(event) =>
                                event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover()
                              }
                            >
                              {status === "practiced"
                                ? t("Review lesson", "Darsni takrorlash")
                                : status === "current" && practiced.size > 0
                                  ? t("Continue lesson", "Darsni davom ettirish")
                                  : t("Start lesson", "Darsni boshlash")}
                              <ArrowRight aria-hidden="true" />
                            </Link>
                          )}
                        </div>
                      ) : (
                        learningInteractiveEnabled && item.id === lesson.id && renderDetail(item)
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
        {!learningInteractiveEnabled && renderDetail(lesson)}
      </div>
    </section>
  );

  function renderDetail(item: typeof lesson) {
    if (!item) return null;
    return (
      <div className="lr-journey-detail">
        <div role="status">
          <p className="lr-kicker">{label(item.id)}</p>
          <h3>{word(item.title)}</h3>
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
