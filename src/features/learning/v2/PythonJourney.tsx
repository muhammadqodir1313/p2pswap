import { pythonCourse } from "../content/python-course/course";
import type { CourseLesson, CourseModule } from "../content/course/types";
import { CraftedJourney } from "../course-ui/CraftedJourney";
import { pythonJumpQuestions } from "./python-gate";
import type { JourneyEntry } from "../course-ui/journey-entry";
import { lessonKind, nodeState, type LessonKind, type NodeState } from "../course-ui/lesson-kind";
import { learningGemsEnabled } from "../preview";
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
  locked,
  onJumped,
}: {
  practiced: ReadonlySet<string>;
  current: string;
  /** Step-by-step lock, including any "Jump here" the learner passed. */
  locked: (id: string) => boolean;
  onJumped: (unitId: string) => void;
}) {
  const locale = useLanguage();
  const t = local(locale);
  const word = (pair: readonly [string, string]) => pair[locale === "uz" ? 0 : 1];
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
    pythonModules
      .slice(0, pythonModules.indexOf(chapter))
      .reduce((count, item) => count + item.lessons.length, index + 1);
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
    lockReason: t("Finish the previous lesson first.", "Avval oldingi darsni tugating."),
    project: item.id === "py-project",
    reached: reached(item.id),
    number: numberOf(chapter, index),
    link: { courseId: pythonStudyCourse, lessonId: item.id },
  });
  const cue = practiced.size > 0 ? t("Continue", "Davom etish") : t("Start", "Boshlash");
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
      onJumped={onJumped}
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
          jump:
            index > 0 && chapter.lessons[0] && locked(chapter.lessons[0].id)
              ? () => pythonJumpQuestions(chapter.id, practiced, locale === "uz" ? "uz" : "en")
              : undefined,
        };
      })}
    />
  );
}
