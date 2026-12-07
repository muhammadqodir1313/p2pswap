import type { ExpansionLesson, ModuleInventory, Words } from "../expanded/types.ts";

/** Code languages used by upcoming course samples. Rendered as plain preformatted text. */
export type UpcomingLanguage = "javascript" | "shell";

/**
 * A fully written DEMO lesson for a course skeleton. It follows the expanded lesson shape and
 * adds `steps`: the explanation split into bite-sized parts that the learner reveals one by one.
 */
export type UpcomingSample = Omit<ExpansionLesson, "language" | "example" | "question"> & {
  language: UpcomingLanguage;
  example: { caption: Words; source: string };
  steps: Words[];
  question: ExpansionLesson["question"] & {
    /** Index of the correct option. Device-only: skeletons have no server answer key. */
    answer: 0 | 1 | 2;
    /** Free nudge shown after a wrong local answer. Never states the answer. */
    hint: Words;
  };
};

/**
 * A course skeleton: a real outline plus one DEMO sample lesson. Skeletons are not part of the
 * published manifest, have no server answer keys and never award XP or gems.
 */
export type UpcomingCourse = {
  id: string;
  order: number;
  status: "skeleton";
  title: Words;
  summary: Words;
  audience: Words;
  modules: ModuleInventory[];
  sample: UpcomingSample;
};

/** Device-only self-check. It earns nothing and is never sent to the server. */
export function checkSample(sample: UpcomingSample, choice: number) {
  return choice === sample.question.answer;
}

export function lessonCount(course: UpcomingCourse) {
  return course.modules.reduce((sum, module) => sum + module.lessons.length, 0);
}

export function courseMinutes(course: UpcomingCourse) {
  return course.modules
    .flatMap((module) => module.lessons)
    .reduce((sum, lesson) => sum + lesson.minutes, 0);
}
