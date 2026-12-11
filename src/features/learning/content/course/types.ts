/**
 * Language-independent course authoring types for the crafted Learning Journey. Python is the
 * reference course; other courses can adopt the same shape (docs/python-curriculum-rebuild/).
 * Authoring data only: nothing here is rendered directly or trusted for rewards.
 */
import type { ExpansionLesson, Words } from "../expanded/types";

/** A short formative item: predict output, complete code, repair code or choose an answer. */
export type PracticeItem = {
  kind: "predict" | "complete" | "repair" | "choose";
  source: string;
  prompt: Words;
  /** Accepted answers, compared after trimming. */
  answers: readonly string[];
  choices?: readonly string[];
  hints: readonly [Words, Words];
  feedback: Words;
};

/** A formative public test. `after` is an optional function check run after the program. */
export type ChallengeCase = { stdin: string; expected: string; after?: string };

/** An independent coding challenge, checked only by formative public tests in the browser. */
export type Challenge = {
  brief: Words;
  /** What a complete answer does, shown as acceptance criteria. */
  criteria: readonly Words[];
  /** Initial editor text when the learner has no draft yet. */
  starter: string;
  cases: readonly ChallengeCase[];
  /** Progressive, free hints (no gems): from a nudge to a near-solution. */
  hints: readonly Words[];
  /** One reference solution. Other approaches pass as long as the output matches. */
  solution: string;
};

/** Extra structure for a project lesson. */
export type Project = {
  goal: Words;
  milestones: readonly Words[];
  improvements: readonly Words[];
};

/**
 * Arrange statements into a working program. `lines` are in the correct order, with their
 * indentation; the activity shuffles them. Exactly one order prints `output` (unit-tested).
 */
export type OrderingTask = {
  prompt: Words;
  lines: readonly string[];
  output: string;
  explanation: Words;
};

/** Kinds of mistake a debugging task practises. */
export type BugKind =
  "syntax" | "indentation" | "variable" | "off-by-one" | "condition" | "loop" | "return";

/**
 * Find, fix and run a small broken program. `source` contains one deliberate bug, `fixed` is a
 * corrected version and `output` is what the fixed program prints (both unit-tested).
 */
export type DebugTask = {
  bug: BugKind;
  prompt: Words;
  source: string;
  fixed: string;
  output: string;
  hint: Words;
  explanation: Words;
};

/**
 * Step-by-step lesson format (docs/lesson-steps/): one idea per screen, plain words, a tiny
 * example and an instant check. A string choice is code or output and renders in monospace;
 * a `Words` choice is prose. Formative only: nothing here is graded, rewarded or sent.
 */
export type LessonStep =
  | { kind: "read"; text: Words; code?: string; output?: string }
  | {
      kind: "quiz";
      prompt: Words;
      code?: string;
      choices: readonly (string | Words)[];
      answer: number;
      why: Words;
    };

export type CourseLesson = Omit<ExpansionLesson, "question" | "activity"> & {
  /** Optional "arrange the code" activity. */
  ordering?: OrderingTask;
  /** Optional practical debugging activity. */
  debug?: DebugTask;
  /** Short step-by-step version of the lesson, shown before the full workspace. */
  steps?: readonly LessonStep[];
  /** Lesson ids that should be practised first. Must appear earlier in the course. */
  requires?: readonly string[];
  /** Output of `example.source`, shown under the example and checked by the curriculum suite. */
  exampleOutput?: string;
  mistake: Words;
  /** Guided practice (first) and transfer question (second) for the knowledge check. */
  practice: PracticeItem;
  transfer?: PracticeItem;
  challenge?: Challenge;
  project?: Project;
  /** Legacy fields kept for lessons shared with the published V1 release. */
  activity?: Words;
  question?: ExpansionLesson["question"];
};

export type CourseModule = {
  id: string;
  title: Words;
  /** One-line description of what the module builds towards. */
  goal: Words;
  lessons: CourseLesson[];
};

export type Course = {
  id: string;
  language: "python";
  modules: CourseModule[];
};
