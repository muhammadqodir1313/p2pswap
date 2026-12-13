import type { Words } from "../expanded/types";
import { pythonModules } from "../expanded/python.ts";
import { pythonPractice } from "../../v2/python-practice.ts";
import { pythonTransfer } from "../../v2/python-recovery.ts";
import type { Course, CourseLesson, CourseModule, PracticeItem } from "../course/types";
import { legacyAdditions } from "./legacy.ts";
import { lessonsA } from "./lessons-a.ts";
import { lessonsB } from "./lessons-b.ts";
import { lessonsC } from "./lessons-c.ts";
import { projectLessons } from "./projects.ts";
import { debugTasks, orderingTasks } from "./activities.ts";
import { lessonSteps } from "./steps.ts";

/**
 * Python Beginner study course (`python-beginner-study`). The 20 lessons shared with the
 * published V1 release keep their ids, text and answer keys; new lessons are added around them.
 * Learner progress is a list of practised lesson ids, so existing progress stays valid.
 */
const legacy = new Map(pythonModules.flatMap(({ lessons }) => lessons).map((l) => [l.id, l]));
const authored: Readonly<Record<string, CourseLesson>> = {
  ...lessonsA,
  ...lessonsB,
  ...lessonsC,
  ...projectLessons,
};

function lesson(id: string): CourseLesson {
  const found = baseLesson(id);
  const ordering = orderingTasks[id];
  const debug = debugTasks[id];
  const steps = lessonSteps[id];
  return {
    ...found,
    ...(ordering ? { ordering } : {}),
    ...(debug ? { debug } : {}),
    ...(steps ? { steps } : {}),
  };
}

function baseLesson(id: string): CourseLesson {
  const created = authored[id];
  if (created) return created;
  const base = legacy.get(id);
  const extra = legacyAdditions[id];
  const practice = pythonPractice[id];
  if (!base || !extra || !practice) throw new Error(`Unknown Python course lesson: ${id}`);
  const transfer = pythonTransfer[id];
  return { ...base, ...extra, practice, ...(transfer ? { transfer } : {}) };
}

function module(id: string, title: Words, goal: Words, ids: readonly string[]): CourseModule {
  return { id, title, goal, lessons: ids.map(lesson) };
}

export const pythonCourse: Course = {
  id: "python-beginner-study",
  language: "python",
  modules: [
    module(
      "py-start",
      ["Python asoslari", "Python fundamentals"],
      [
        "Dastur qanday bajarilishini va xatoni qanday o‘qishni tushuning.",
        "Understand how a program runs and how to read an error.",
      ],
      ["py-basics", "py-print", "py-comments", "py-errors-read", "py-sequence"],
    ),
    module(
      "py-data",
      ["O‘zgaruvchilar va ma’lumot turlari", "Variables and data types"],
      [
        "Qiymatlarni saqlang, o‘qing va to‘g‘ri turga o‘giring.",
        "Store, read and convert values to the right type.",
      ],
      ["py-variables", "py-names", "py-types", "py-input", "py-convert", "py-float"],
    ),
    module(
      "py-operators",
      ["Operatorlar va ifodalar", "Operators and expressions"],
      ["Hisob-kitob va formatlangan natija chiqaring.", "Calculate and print formatted results."],
      ["py-arithmetic", "py-precedence", "py-assign-ops", "py-format", "py-math"],
    ),
    module(
      "py-decisions-module",
      ["Shartlar", "Conditions"],
      ["Qoidalar asosida qaror qabul qiladigan kod yozing.", "Write code that decides by rules."],
      ["py-compare", "py-boolean", "py-branch", "py-nested", "py-grade-rules", "py-decisions"],
    ),
    module(
      "py-loops",
      ["Sikllar", "Loops"],
      [
        "Ishni takrorlang, jamlang va kerak bo‘lganda to‘xtating.",
        "Repeat work, accumulate and stop when needed.",
      ],
      [
        "py-for",
        "py-range",
        "py-while",
        "py-accumulate",
        "py-break",
        "py-nested-loops",
        "py-guess",
      ],
    ),
    module(
      "py-text",
      ["Satrlar", "Strings"],
      ["Matnni kesing, tozalang va bo‘laklarga ajrating.", "Slice, clean and split text."],
      ["py-strings", "py-slices", "py-string-methods", "py-split-join", "py-string-loop"],
    ),
    module(
      "py-collections",
      ["Ro‘yxatlar va kortejlar", "Lists and tuples"],
      ["Ketma-ket ma’lumotlarni saqlang va qayta ishlang.", "Store and process sequences of data."],
      ["py-lists", "py-list-methods", "py-list-loop", "py-tuples", "py-comprehension", "proj-quiz"],
    ),
    module(
      "py-mappings",
      ["Lug‘atlar va to‘plamlar", "Dictionaries and sets"],
      ["Ma’lumotni kalit bo‘yicha toping va sanang.", "Look data up by key and count it."],
      ["py-dictionaries", "py-dict-loop", "py-counting", "py-sets", "proj-expenses", "proj-words"],
    ),
    module(
      "py-building",
      ["Funksiyalar", "Functions"],
      [
        "Kodni qayta ishlatiladigan va sinaladigan qismlarga bo‘ling.",
        "Split code into reusable, testable parts.",
      ],
      [
        "py-functions",
        "py-returns",
        "py-params",
        "py-scope",
        "py-combine",
        "proj-temperature",
        "proj-grades",
      ],
    ),
    module(
      "py-errors",
      ["Xatolarni boshqarish", "Error handling"],
      [
        "Noto‘g‘ri kiritishda ham ishlashda davom etadigan dastur yozing.",
        "Write programs that survive bad input.",
      ],
      ["py-exceptions", "py-validate-input", "py-raise", "proj-basket"],
    ),
    module(
      "py-objects",
      ["Obyektga yo‘naltirilgan dasturlash", "Object-oriented programming"],
      ["Ma’lumot va amallarni klasslarga jamlang.", "Bundle data and behaviour into classes."],
      [
        "py-classes",
        "py-methods",
        "py-objects-list",
        "py-inheritance",
        "proj-contacts",
        "proj-inventory",
      ],
    ),
    module(
      "py-projects",
      ["Yakuniy loyihalar", "Capstone projects"],
      [
        "O‘rganilganlarni to‘liq dasturlarda birlashtiring.",
        "Combine everything in complete programs.",
      ],
      ["py-project", "proj-hotel"],
    ),
  ],
};

export const courseLessons: readonly CourseLesson[] = pythonCourse.modules.flatMap(
  ({ lessons }) => lessons,
);

export const courseLessonIds: readonly string[] = courseLessons.map(({ id }) => id);

const byId = new Map(courseLessons.map((item) => [item.id, item]));

export function courseLesson(id: string): CourseLesson | undefined {
  return byId.get(id);
}

/** Knowledge-check questions for a lesson: guided practice first, then the transfer item. */
export function courseQuestions(id: string): { id: string; question: PracticeItem }[] {
  const item = byId.get(id);
  if (!item) return [];
  return [
    { id: "practice-v1", question: item.practice },
    ...(item.transfer ? [{ id: "transfer-v1", question: item.transfer }] : []),
  ];
}
