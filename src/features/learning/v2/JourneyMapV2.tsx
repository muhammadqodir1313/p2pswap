import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Check,
  Code2,
  FlaskConical,
  Flag,
  LayoutGrid,
  LockKeyhole,
  RotateCcw,
} from "lucide-react";
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
  type ComponentType,
} from "react";
import { useWorkspaceTheme } from "@/components/workspace/useWorkspaceTheme";
import type { Surface } from "../journey-assets";
import type { JourneySymbol } from "../journey-symbols";
import { learningProductionBuild, learningV2RefinementEnabled } from "../preview";
import {
  canStart,
  local,
  pilot,
  requiredLessons,
  useLanguage,
  type Lesson,
  type Progress,
} from "./client";
import "./journey-v2.css";

export const studyEdition = "web-layout-study-r2";

type SceneProps = { map: RefObject<HTMLElement | null>; skin?: "classic" | "studio" };
function SceneUnavailable({ map }: SceneProps) {
  useEffect(() => {
    if (map.current) map.current.dataset["rendererReason"] = "asset-load-error";
  }, [map]);
  return null;
}

const Scene =
  (import.meta.env.DEV || learningProductionBuild) &&
  learningV2RefinementEnabled &&
  import.meta.env["VITE_LEARNING_JOURNEY_3D"] !== "false"
    ? lazy<ComponentType<SceneProps>>(() =>
        import("../JourneyScene").catch(() => ({ default: SceneUnavailable })),
      )
    : null;

const motionQuery = "(prefers-reduced-motion: reduce)";
function listenMotion(update: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
function preferOutline() {
  return (
    window.matchMedia(motionQuery).matches ||
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
  );
}

type Step = {
  id: string;
  title: string;
  description: string;
  symbol: JourneySymbol;
  surface: Surface;
  status: string;
  lesson: Lesson;
  ready: boolean;
  section?: string;
};

const lessonsById = new Map(pilot.lessons.map((lesson) => [lesson.id, lesson]));
const activitiesById = new Map(pilot.activities.map((activity) => [activity.id, activity]));

export function JourneyMapV2({
  progress,
  pending,
}: {
  progress: Progress | undefined;
  pending: boolean | undefined;
}) {
  const locale = useLanguage();
  const t = local(locale);
  const { dark } = useWorkspaceTheme();
  const quiet = useSyncExternalStore(listenMotion, preferOutline, () => true);
  const [outline, setOutline] = useState(false);
  const [selection, setSelection] = useState<string>();
  const [moduleChoice, setModuleChoice] = useState<string>();
  const map = useRef<HTMLDivElement>(null);
  const useScene = !quiet && !outline && Scene !== null;
  useEffect(() => {
    if (!useScene && map.current) map.current.dataset["renderer"] = "css";
  }, [useScene]);
  const current = pilot.lessons.find(
    (lesson) => canStart(lesson, progress) && !progress?.lessonStates[lesson.id]?.mastered,
  );
  const activeModule =
    pilot.modules.find(({ id }) => id === moduleChoice) ??
    pilot.modules.find(({ lessonIds }) => current && lessonIds.includes(current.id)) ??
    pilot.modules[0];
  if (!activeModule) return null;
  const lessons = activeModule.lessonIds.flatMap((id) => lessonsById.get(id) ?? []);
  const steps: Step[] = lessons.flatMap((lesson) => {
    const saved = progress?.lessonStates[lesson.id];
    const ready = Boolean(progress?.enrolled && canStart(lesson, progress));
    const locked = !ready && progress?.enrolled;
    const state = saved?.mastered
      ? "complete"
      : ready && lesson.id === current?.id
        ? "recommended"
        : ready
          ? "available"
          : pending
            ? "unknown"
            : "unavailable";
    const prerequisite = requiredLessons(lesson)
      .map(({ title }) => title[locale])
      .join(", ");
    const status = saved?.mastered
      ? t("Mastered · Review available", "O‘zlashtirilgan · Takrorlash mumkin")
      : pending
        ? t("Loading progress", "Natija yuklanmoqda")
        : locked
          ? t("Locked · Requires", "Yopiq · Talab") + " " + prerequisite
          : !ready
            ? t("Enrollment required", "Kursga yozilish kerak")
            : saved?.state === "remediation"
              ? t("Ready to retry", "Qayta urinish mumkin")
              : saved?.state === "guided"
                ? t("Practice completed", "Mashq bajarilgan")
                : saved?.state && saved.state !== "not-started"
                  ? t("In progress", "Davom etmoqda")
                  : current?.id === lesson.id
                    ? t("Recommended next", "Tavsiya etilgan keyingi qadam")
                    : t("Available", "Mavjud");

    return [
      {
        id: lesson.id,
        title: lesson.title[locale],
        description: lesson.objective[locale],
        symbol: "concept",
        surface: state,
        status,
        lesson,
        ready,
      },
      {
        id: lesson.id + "-guided",
        title: t("Guided practice", "Yo‘naltirilgan mashq"),
        description: lesson.guidedPractice[locale],
        symbol: "code",
        surface: saved?.state === "guided" ? "verified" : ready ? "available" : "unavailable",
        status:
          saved?.state === "guided"
            ? t("Practice completed", "Mashq bajarilgan")
            : ready
              ? t("Formative", "Mashq")
              : locked
                ? t("Locked", "Yopiq")
                : status,
        lesson,
        ready,
        section: "guided",
      },
      ...lesson.activityIds.flatMap((id) => {
        const activity = activitiesById.get(id);
        if (!activity) return [];
        const passed = saved?.passed.includes(id);
        const transfer = activity.purpose === "transfer";
        const symbol: JourneySymbol = transfer
          ? "layout"
          : activity.purpose === "knowledge"
            ? "choices"
            : "edit";
        const surface: Surface = passed ? "verified" : ready ? "available" : "unavailable";
        return [
          {
            id,
            title: transfer
              ? t("Transfer challenge", "Yangi vaziyatdagi vazifa")
              : activity.purpose === "knowledge"
                ? t("Knowledge check", "Bilim tekshiruvi")
                : t("Independent challenge", "Mustaqil vazifa"),
            description: activity.title[locale],
            symbol,
            surface,
            status: passed
              ? t("Verified", "Tasdiqlangan")
              : locked
                ? t("Locked", "Yopiq")
                : ready
                  ? t("In lesson", "Dars ichida")
                  : status,
            lesson,
            ready,
            section: id,
          },
        ];
      }),
      {
        id: lesson.id + "-review",
        title: t("Review lesson", "Darsni takrorlash"),
        description: lesson.review[locale],
        symbol: "sequence",
        surface: ready ? "available" : "unavailable",
        // Same wording as the lesson's other nodes: before enrollment they are not "locked".
        status: ready
          ? t("Free practice · 0 XP", "Erkin mashq · 0 XP")
          : locked
            ? t("Locked", "Yopiq")
            : status,
        lesson,
        ready,
        section: "review",
      },
    ];
  });
  const projectLesson = lessons.find((lesson) => lesson.id === "flex");
  if (projectLesson) {
    const ready = Boolean(
      progress?.enrolled && lessons.every(({ id }) => progress.lessonStates[id]?.mastered),
    );
    steps.push({
      id: "toolbar-project",
      title: t("Toolbar mini-project", "Panel mini-loyihasi"),
      description: t(
        "Apply the cascade and responsive layout to a single practice artifact. The project does not grant XP.",
        "Kaskad va moslashuvchan joylashuvni bitta mashqda qo‘llang. Loyiha XP bermaydi.",
      ),
      symbol: "project",
      surface: ready ? "milestone" : "unavailable",
      status: ready
        ? t("Formative project", "Amaliy loyiha")
        : t("Master both lessons first", "Avval ikkala darsni o‘zlashtiring"),
      lesson: projectLesson,
      ready,
      section: "project",
    });
  }
  const selected =
    steps.find(({ id }) => id === selection) ??
    steps.find(({ id }) => id === current?.id) ??
    steps[0];
  return (
    <section className="lv2-map-section" aria-labelledby="lv2-map-title">
      <header className="lv2-map-bar">
        <div>
          <h2 id="lv2-map-title">{activeModule.title[locale]}</h2>
          <p>
            {
              pilot.sections.find(({ moduleIds }) => moduleIds.includes(activeModule.id))?.title[
                locale
              ]
            }
          </p>
        </div>
        <div className="lv2-map-tools">
          {pilot.modules.length > 1 && (
            <label>
              <span className="sr-only">{t("Module", "Modul")}</span>
              <select
                value={activeModule.id}
                onChange={({ target }) => setModuleChoice(target.value)}
              >
                {pilot.modules.map((module) => (
                  <option key={module.id} value={module.id}>
                    {module.title[locale]}
                  </option>
                ))}
              </select>
            </label>
          )}
          {Scene && !quiet && (
            <button
              type="button"
              className="lv2-map-view"
              onClick={() => setOutline((value) => !value)}
              aria-pressed={outline}
            >
              <LayoutGrid size={17} aria-hidden="true" /> {t("Outline view", "Ro‘yxat ko‘rinishi")}
            </button>
          )}
        </div>
      </header>
      <div className="lv2-map-layout" data-presentation={useScene ? "map" : "outline"}>
        <div
          className="lv2-map"
          ref={map}
          data-journey-theme={dark ? "dark" : "light"}
          data-renderer="css"
          data-renderer-reason={useScene ? "initializing" : "preference"}
        >
          {useScene && Scene && (
            <Suspense fallback={null}>
              <Scene map={map} skin="studio" />
            </Suspense>
          )}
          <ol className="lv2-map-path" aria-label={t("Module learning path", "Modul o‘quv yo‘li")}>
            {steps.map((step) => {
              const Icon =
                step.surface === "complete" || step.surface === "verified"
                  ? Check
                  : !step.ready
                    ? LockKeyhole
                    : step.section === "project"
                      ? Flag
                      : step.symbol === "layout"
                        ? FlaskConical
                        : step.symbol === "edit"
                          ? Code2
                          : BookOpen;
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    className="lv2-map-step"
                    aria-pressed={step.id === selected?.id}
                    aria-controls="lv2-map-details"
                    onClick={() => setSelection(step.id)}
                    onFocus={() => setSelection(step.id)}
                    onPointerEnter={({ pointerType }) => {
                      if (pointerType === "mouse") setSelection(step.id);
                    }}
                  >
                    <span
                      className="lv2-map-token"
                      data-journey-visual={step.id}
                      data-surface={step.surface}
                      data-symbol={step.symbol}
                      data-pending={pending || undefined}
                      aria-hidden="true"
                    >
                      <span className="journey-medallion">
                        <Icon size={24} />
                      </span>
                    </span>
                    <span>
                      <strong>{step.title}</strong>
                      <small>{step.status}</small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        {selected && (
          <aside
            className="lv2-map-details"
            id="lv2-map-details"
            aria-label={t("Selected step", "Tanlangan bosqich")}
          >
            <span className="lv2-map-status">{selected.status}</span>
            <h3>{selected.title}</h3>
            <p>{selected.description}</p>
            {selected.section !== "project" && (
              <p className="lv2-map-effort">
                {selected.lesson.minutes} {t("min for lesson", "daq dars uchun")}
              </p>
            )}
            {selected.ready && (
              <Link
                className="lv2-button"
                to="/learn/courses/$courseId/lessons/$lessonId"
                params={{ courseId: pilot.course.id, lessonId: selected.lesson.id }}
                search={{
                  release: pilot.id,
                  edition: studyEdition,
                  ...(selected.section ? { section: selected.section } : {}),
                }}
              >
                {selected.section === "project" ? (
                  t("Open project", "Loyihani ochish")
                ) : selected.section === "review" ||
                  (!selected.section && progress?.lessonStates[selected.lesson.id]?.mastered) ? (
                  <>
                    <RotateCcw size={17} aria-hidden="true" />
                    {t("Review lesson", "Darsni takrorlash")}
                  </>
                ) : selected.section ? (
                  t("Open activity", "Mashqni ochish")
                ) : (
                  t("Open lesson", "Darsni ochish")
                )}
              </Link>
            )}
          </aside>
        )}
      </div>
    </section>
  );
}
