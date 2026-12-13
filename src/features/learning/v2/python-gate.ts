import { courseLessons, pythonCourse } from "../content/python-course/course.ts";
import { spread } from "../course-ui/jump.ts";
import type { JumpQuestion } from "../course-ui/JumpQuiz.tsx";

export const pythonUnitIds = pythonCourse.modules.map(({ id }) => id);

/**
 * Step by step (founder, 13 December 2026): a lesson opens once the one before it is practised,
 * or when it comes no later than the first lesson of the unit the learner jumped to.
 */
export function pythonLocked(id: string, practiced: ReadonlySet<string>, jumped: string | null) {
  const at = courseLessons.findIndex((item) => item.id === id);
  if (at <= 0 || practiced.has(courseLessons[at - 1]!.id)) return false;
  const unit = pythonCourse.modules.find((item) => item.id === jumped);
  const start = unit?.lessons[0] ? courseLessons.indexOf(unit.lessons[0]) : -1;
  return !(start >= 0 && at <= start);
}

/** Up to five step quizzes from the unpractised lessons before `unitId`; checked locally. */
export function pythonJumpQuestions(
  unitId: string,
  practiced: ReadonlySet<string>,
  locale: "uz" | "en",
): JumpQuestion[] {
  const i = locale === "uz" ? 0 : 1;
  const words = (value: string | readonly [string, string]) =>
    typeof value === "string" ? value : value[i];
  const end = pythonUnitIds.indexOf(unitId);
  const quizzes = pythonCourse.modules
    .slice(0, Math.max(0, end))
    .flatMap(({ lessons }) => lessons)
    .filter(({ id }) => !practiced.has(id))
    .flatMap(({ id, steps }) => {
      const quiz = steps?.find((step) => step.kind === "quiz");
      return quiz && quiz.kind === "quiz" ? [{ id, quiz }] : [];
    });
  return spread(quizzes, 5).map(({ id, quiz }) => ({
    id,
    prompt: words(quiz.prompt),
    code: quiz.code,
    choices: quiz.choices.map(words),
    check: (choice) => Promise.resolve(choice === quiz.answer),
  }));
}
