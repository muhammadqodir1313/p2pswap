import {
  normalizeAnswer,
  practiceResultSchema,
  type ActivityDefinition,
  type AnswerInput,
  type PracticeResult,
  type PublicPracticeRule,
} from "./schema.ts";

export type AssessmentAdapter = (
  activity: ActivityDefinition,
  validatedAnswer: AnswerInput,
  signal: AbortSignal,
) => Promise<unknown>;

export type AttemptOutcome =
  | { status: "invalid" }
  | { status: "unavailable" }
  | { status: "evaluated"; value: PracticeResult };

export type AttemptState = { status: "editing" | "evaluating" } | AttemptOutcome;

function matches(actual: AnswerInput, expected: AnswerInput) {
  return Array.isArray(actual) && Array.isArray(expected)
    ? actual.length === expected.length && actual.every((value, index) => value === expected[index])
    : actual === expected;
}

export function localPracticeAdapter(
  rule?: PublicPracticeRule,
  language: "uz" | "en" = "uz",
): AssessmentAdapter {
  return async (activity, answer) => {
    if (activity.mode === "selfReported") {
      return {
        mode: "selfReported",
        result: "reported",
        explanation: activity.acknowledgment[language] ?? activity.acknowledgment["uz"],
      };
    }
    if (!rule || rule.activityVersionId !== activity.versionId)
      throw new Error("Practice rule unavailable");
    const expected = normalizeAnswer(activity.answer, rule.match);
    if (expected === undefined) throw new Error("Invalid practice rule");
    const result = matches(answer, expected) ? "correct" : "incorrect";
    return {
      mode: "practice",
      result,
      explanation: rule.feedback[result][language] ?? rule.feedback[result]["uz"],
    };
  };
}

/** One pending attempt per mounted activity. Late results are discarded after cancellation. */
export function createAttemptRunner() {
  let active: AbortController | undefined;

  return {
    start(
      adapter: AssessmentAdapter,
      activity: ActivityDefinition,
      input: unknown,
    ): Promise<AttemptOutcome | undefined> | undefined {
      if (active) return;
      const answer = normalizeAnswer(activity.answer, input);
      if (answer === undefined) return Promise.resolve({ status: "invalid" });

      const controller = new AbortController();
      active = controller;
      const finish = async (): Promise<AttemptOutcome | undefined> => {
        try {
          const raw = await adapter(activity, answer, controller.signal);
          if (controller.signal.aborted) return;
          const result = practiceResultSchema.safeParse(raw);
          return result.success && result.data.mode === activity.mode
            ? { status: "evaluated", value: result.data }
            : { status: "unavailable" };
        } catch {
          return controller.signal.aborted ? undefined : { status: "unavailable" };
        } finally {
          if (active === controller) active = undefined;
        }
      };
      return finish();
    },
    cancel() {
      active?.abort();
      active = undefined;
    },
  };
}
