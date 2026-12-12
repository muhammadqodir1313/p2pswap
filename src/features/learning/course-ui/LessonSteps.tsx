import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import type { LessonStep } from "../content/course/types";
import type { Words } from "../content/expanded/types";
import { playFeedback } from "../activities/feedback-audio";
import { local, useLanguage } from "../v2/client";
import "./lesson-steps.css";

/** Python strings and comments get a tint; everything else stays plain text. */
function Code({ source }: { source: string }) {
  return (
    <pre className="ls-code" tabIndex={0}>
      <code>
        {source.split(/("[^"\n]*"?|'[^'\n]*'?|#[^\n]*)/).map((part, index) =>
          index % 2 ? (
            <span key={index} data-token={part.startsWith("#") ? "comment" : "string"}>
              {part}
            </span>
          ) : (
            part
          ),
        )}
      </code>
    </pre>
  );
}

/**
 * Step-by-step lesson player (docs/lesson-steps/): one short idea or one question per screen,
 * a progress bar and one main button. Questions are checked in the browser for practice only;
 * nothing is graded, rewarded or sent. `onFinish` runs once, when the last step is passed.
 */
export function LessonSteps({
  steps,
  title,
  onFinish,
  done,
}: {
  steps: readonly LessonStep[];
  title: Words;
  onFinish: () => void;
  /** Shown after the last step: next lesson and other actions, from the caller. */
  done: ReactNode;
}) {
  const locale = useLanguage();
  const t = local(locale);
  const word = (pair: Words) => pair[locale === "uz" ? 0 : 1];
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const step = steps[index];
  const finished = index >= steps.length;
  const solved = step?.kind === "quiz" && picked.includes(step.answer);
  const canContinue = step?.kind === "read" || solved;

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [index]);

  const go = (next: number) => {
    moved.current = true;
    setPicked([]);
    setIndex(next);
    if (next === steps.length) onFinish();
  };

  const pick = (choice: number) => {
    if (step?.kind !== "quiz" || solved || picked.includes(choice)) return;
    setPicked([...picked, choice]);
    playFeedback(choice === step.answer ? "correct" : "incorrect", Symbol());
  };

  const wrong = step?.kind === "quiz" && !solved && picked.length > 0;

  return (
    <section className="ls" aria-labelledby="ls-step-title">
      <div className="ls-progress">
        <div
          className="ls-bar"
          role="progressbar"
          aria-label={t("Lesson progress", "Dars jarayoni")}
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={Math.min(index, steps.length)}
        >
          <span
            style={{ inlineSize: `${(Math.min(index, steps.length) / steps.length) * 100}%` }}
          />
        </div>
        <span className="ls-count">
          {Math.min(index + 1, steps.length)}/{steps.length}
        </span>
      </div>

      {finished ? (
        <div className="ls-card ls-done" key="done">
          <div className="ls-badge" aria-hidden="true">
            <DrawnCheck />
          </div>
          <h2 id="ls-step-title" ref={heading} tabIndex={-1}>
            {t("Lesson complete!", "Dars tugadi!")}
          </h2>
          <p className="ls-muted">{word(title)}</p>
          {done}
        </div>
      ) : step ? (
        <div className="ls-card" key={index} data-kind={step.kind}>
          {step.kind === "read" ? (
            <>
              <h2 id="ls-step-title" ref={heading} tabIndex={-1} className="ls-text">
                {word(step.text)
                  .split("\n")
                  .map((line, i) => (i ? [<br key={i} />, line] : line))}
              </h2>
              {step.code && <Code source={step.code} />}
              {step.output !== undefined && (
                <figure className="ls-output">
                  <figcaption>{t("Output", "Natija")}</figcaption>
                  <pre>
                    <code>{step.output}</code>
                  </pre>
                </figure>
              )}
            </>
          ) : (
            <>
              <p className="ls-kicker">{t("Question", "Savol")}</p>
              <h2 id="ls-step-title" ref={heading} tabIndex={-1} className="ls-text">
                {word(step.prompt)}
              </h2>
              {step.code && <Code source={step.code} />}
              <div className="ls-choices" role="group" aria-labelledby="ls-step-title">
                {step.choices.map((choice, i) => {
                  const state = picked.includes(i)
                    ? i === step.answer
                      ? "correct"
                      : "wrong"
                    : undefined;
                  return (
                    <button
                      key={i}
                      type="button"
                      className="ls-choice"
                      data-state={state}
                      data-code={typeof choice === "string" || undefined}
                      aria-pressed={picked.includes(i)}
                      aria-disabled={solved || state === "wrong" || undefined}
                      onClick={() => pick(i)}
                    >
                      <span className="ls-choice-mark" aria-hidden="true">
                        {state === "correct" ? <DrawnCheck /> : state === "wrong" ? <X /> : i + 1}
                      </span>
                      {typeof choice === "string" ? <code>{choice}</code> : word(choice)}
                    </button>
                  );
                })}
              </div>
              <p
                className="ls-feedback"
                role="status"
                data-state={solved ? "correct" : wrong ? "wrong" : undefined}
              >
                {solved
                  ? t("Correct! ", "To‘g‘ri! ") + word(step.why)
                  : wrong
                    ? t("Not quite. Try another answer.", "Unchalik emas. Boshqa javobni tanlang.")
                    : ""}
              </p>
            </>
          )}
          <div className="ls-actions">
            {index > 0 && (
              <button type="button" className="lr-action ls-back" onClick={() => go(index - 1)}>
                <ArrowLeft aria-hidden="true" />
                {t("Back", "Orqaga")}
              </button>
            )}
            <button
              type="button"
              className="lv2-button ls-next"
              disabled={!canContinue}
              onClick={() => go(index + 1)}
            >
              {index === steps.length - 1 ? t("Finish", "Tugatish") : t("Continue", "Davom etish")}
              <ArrowRight aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

/** Check mark that draws itself in once (static when reduced motion is on). */
export function DrawnCheck() {
  return (
    <svg viewBox="0 0 24 24" className="ls-drawn-check" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} />
    </svg>
  );
}
