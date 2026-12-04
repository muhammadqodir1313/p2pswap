import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { LearningCode } from "../LearningCode";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";
import { learningWorkspaceEnabled } from "../preview";
import { AnswerFields } from "./AnswerFields";
import { createAttemptRunner, type AssessmentAdapter, type AttemptState } from "./attempt";
import { nextHint, type ActivityDefinition, type AnswerInput } from "./schema";
import { AnswerFeedback } from "./feedback";
import { assessmentOutcome, type FeedbackState } from "./feedback-state";
import { activateFeedbackAudio, playFeedback } from "./feedback-audio";

export function LessonActivity({
  activity,
  adapter,
}: {
  activity: ActivityDefinition;
  adapter: AssessmentAdapter;
}) {
  const { t, interfaceLanguage } = useTranslation();
  const baseId = useId();
  const form = useRef<HTMLFormElement>(null);
  function initialAnswer(): AnswerInput {
    if (activity.answer.format === "order")
      return activity.answer.options.map((option) => option.id);
    return activity.answer.format === "multipleSelect" ? [] : "";
  }
  const [input, setInput] = useState<AnswerInput>(initialAnswer);
  const [state, setState] = useState<AttemptState>({ status: "editing" });
  const [shownHints, setShownHints] = useState(0);
  const [reviewed, setReviewed] = useState<number[]>([]);
  const [runner] = useState(createAttemptRunner);
  const evaluating = state.status === "evaluating";
  const selfReport = activity.mode === "selfReported";
  const interactiveFeedback = learningWorkspaceEnabled && !selfReport;
  const feedback: FeedbackState = evaluating
    ? "checking"
    : state.status === "evaluated" && state.value.result !== "reported"
      ? state.value.result
      : state.status === "invalid" || state.status === "unavailable"
        ? "error"
        : input.length > 0
          ? "selected"
          : "idle";
  const needsReview =
    activity.kind === "practicalAssignment" &&
    activity.acknowledgeCriteria &&
    reviewed.length !== activity.criteria.length;

  useEffect(() => () => runner.cancel(), [runner]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.status === "evaluated" || evaluating || needsReview) return;
    const pending = runner.start(adapter, activity, input);
    if (!pending) return;

    if (interactiveFeedback) activateFeedbackAudio();
    setState({ status: "evaluating" });
    const result = await pending;
    if (result) {
      setState(result);
      if (interactiveFeedback && result.status === "evaluated") {
        const outcome = result.value.result;
        if (outcome === "correct" || outcome === "incorrect") playFeedback(outcome, Symbol());
      }
    }
  }

  function reset() {
    runner.cancel();
    setInput(initialAnswer());
    setState({ status: "editing" });
    setShownHints(0);
    setReviewed([]);
    form.current?.querySelector<HTMLElement>("[data-activity-answer]")?.focus();
  }

  function retry() {
    setState({ status: "editing" });
    form.current?.querySelector<HTMLElement>("[data-activity-answer]")?.focus();
  }

  const modeLabel = selfReport ? "selfLabel" : "practiceLabel";
  const feedbackId = `${baseId}-feedback`;
  return (
    <section className="learning-activity" aria-labelledby={`${baseId}-title`}>
      <header className="learning-activity-header">
        <h2 id={`${baseId}-title`}>{activity.title[interfaceLanguage] ?? activity.title["uz"]}</h2>
        <span className="learning-topic">{t(`learning.activities.${modeLabel}`)}</span>
      </header>
      <p className="learning-activity-note">
        {t(selfReport ? "learning.activities.selfNote" : "learning.activities.practiceNote")}
      </p>

      {activity.kind === "codeOutput" && (
        <LearningCode
          language={activity.code.language}
          source={activity.code.source}
          caption={activity.code.caption[interfaceLanguage] ?? activity.code.caption["uz"]!}
        />
      )}
      {activity.kind === "practicalAssignment" && (
        <>
          <p>{activity.prompt[interfaceLanguage] ?? activity.prompt["uz"]}</p>
          <div>
            <h3>{t("learning.activities.criteria")}</h3>
            <ul className="learning-activity-criteria">
              {activity.criteria.map((item, index) => (
                <li key={index}>
                  {activity.acknowledgeCriteria ? (
                    <label className="learning-review-step">
                      <input
                        type="checkbox"
                        checked={reviewed.includes(index)}
                        disabled={evaluating || state.status === "evaluated"}
                        onChange={(event) => {
                          const selected = event.target.checked;
                          setReviewed((current) =>
                            selected
                              ? [...current, index]
                              : current.filter((entry) => entry !== index),
                          );
                        }}
                      />
                      <span>{item[interfaceLanguage] ?? item["uz"]}</span>
                    </label>
                  ) : (
                    (item[interfaceLanguage] ?? item["uz"])
                  )}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      <form
        ref={form}
        onSubmit={(event) => void submit(event)}
        data-feedback={interactiveFeedback ? feedback : undefined}
        noValidate
      >
        <AnswerFields
          fieldId={`${baseId}-answer`}
          prompt={activity.prompt[interfaceLanguage] ?? activity.prompt["uz"]!}
          contract={activity.answer}
          input={input}
          disabled={evaluating || (interactiveFeedback && state.status === "evaluated")}
          invalid={state.status === "invalid"}
          feedbackId={feedbackId}
          outcome={interactiveFeedback ? assessmentOutcome(feedback) : undefined}
          onChange={(value) => {
            setInput(value);
            setState({ status: "editing" });
          }}
        />
        <div className="learning-activity-actions">
          <Button
            type="submit"
            disabled={evaluating || state.status === "evaluated" || needsReview}
          >
            {t(
              evaluating
                ? "learning.activities.checking"
                : selfReport
                  ? "learning.activities.mark"
                  : "learning.activities.check",
            )}
          </Button>
          {(state.status === "evaluated" || state.status === "invalid") && (
            <Button type="button" variant="outline" onClick={retry}>
              {t("learning.activities.tryAgain")}
            </Button>
          )}
          <Button type="button" variant="ghost" disabled={evaluating} onClick={reset}>
            {t("learning.activities.reset")}
          </Button>
          {activity.hintSteps.length > 0 && (
            <Button
              type="button"
              variant="outline"
              aria-controls={`${baseId}-hints`}
              disabled={shownHints === activity.hintSteps.length}
              onClick={() => setShownHints((shown) => nextHint(shown, activity.hintSteps.length))}
            >
              {t(shownHints === 0 ? "learning.activities.hint" : "learning.activities.nextHint")}
            </Button>
          )}
        </div>
        {interactiveFeedback && <AnswerFeedback state={feedback === "error" ? "idle" : feedback} />}
        {activity.hintSteps.length > 0 && (
          <ol id={`${baseId}-hints`} className="learning-activity-hints" aria-live="polite">
            {activity.hintSteps.slice(0, shownHints).map((step, index) => (
              <li key={index}>{step[interfaceLanguage] ?? step["uz"]}</li>
            ))}
          </ol>
        )}
        <div
          id={feedbackId}
          role={interactiveFeedback && state.status === "evaluated" ? undefined : "status"}
          aria-atomic="true"
          className="learning-activity-feedback"
        >
          {state.status === "invalid" && (
            <p>{t(`learning.activities.invalid.${activity.answer.format}`)}</p>
          )}
          {state.status === "unavailable" && <p>{t("learning.activities.unavailable")}</p>}
          {state.status === "evaluated" && (
            <>
              {!interactiveFeedback && (
                <strong>{t(`learning.activities.result.${state.value.result}`)}</strong>
              )}
              <p>{state.value.explanation}</p>
            </>
          )}
        </div>
      </form>
    </section>
  );
}
