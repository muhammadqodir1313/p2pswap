export type AnswerOutcome = "correct" | "incorrect";
export type FeedbackState =
  "idle" | "selected" | "checking" | AnswerOutcome | "error" | "continuing";

export function assessmentOutcome(state: FeedbackState) {
  return state === "correct" || state === "incorrect" ? state : undefined;
}
