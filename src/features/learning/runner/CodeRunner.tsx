import { useEffect, useId, useMemo, useState } from "react";
import { ListChecks, Play, RotateCcw, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { playFeedback } from "../activities/feedback-audio";
import { TestResults } from "../course-ui/TestResults";
import { runnerCopy } from "./copy";
import { runnerLimits, type RunnerLanguage } from "./limits";
import { maxPublicTests, type PublicTestSet } from "./public-tests";
import { useCodeRunner } from "./useCodeRunner";
import "./runner.css";

export type TestSummary = { passed: number; total: number };

/**
 * Run button, output console and optional public tests. Execution is formative only: results are
 * shown to the learner and are never graded, stored, or turned into mastery, XP or gems.
 * Run executes the program once with the learner's input; Tests runs the public cases.
 */
export default function CodeRunner({
  language,
  source,
  variant = "lab",
  tests,
  onTestsStart,
  onTestsDone,
}: {
  language: RunnerLanguage;
  source: string;
  /** `study` matches the Python study screen buttons; `lab` uses the shared Button. */
  variant?: "lab" | "study";
  tests?: PublicTestSet | undefined;
  /** Called when a test batch starts (the study screen shows its Results view). */
  onTestsStart?: (() => void) | undefined;
  /** Called with the genuine outcome of each completed test batch. */
  onTestsDone?: ((summary: TestSummary) => void) | undefined;
}) {
  const runner = useCodeRunner(language);
  const { phase, blocked, chunks, result, testing, outcomes, wasReset } = runner;
  const [stdin, setStdin] = useState("");
  const id = useId();
  const busy = phase !== "idle" || testing;
  const status = testing
    ? phase === "loading"
      ? runnerCopy.loading[language]
      : runnerCopy.tests.running
    : busy
      ? phase === "loading"
        ? runnerCopy.loading[language]
        : runnerCopy.running
      : wasReset
        ? runnerCopy.resetDone
        : result
          ? result.status === "ok"
            ? `${runnerCopy.status.ok} · ${result.durationMs} ms`
            : runnerCopy.status[result.status]
          : outcomes?.length
            ? runnerCopy.tests.done
            : runnerCopy.empty;
  const failed = !testing && result && result.status !== "ok";
  const cases = useMemo(() => tests?.cases.slice(0, maxPublicTests) ?? [], [tests]);

  const start = () => void runner.run(source, language === "python" ? stdin : "");
  const startTests = () => {
    if (!tests) return;
    onTestsStart?.();
    void runner.runTests(source, cases);
  };
  const runLabel = busy && !testing ? runnerCopy.running : runnerCopy.run;

  // Report each finished batch once, with a success or a gentle retry sound.
  const finished = !testing && outcomes && outcomes.length > 0 ? outcomes : undefined;
  useEffect(() => {
    if (!finished) return;
    const passed = finished.filter((outcome) => outcome.passed).length;
    playFeedback(passed === cases.length ? "correct" : "incorrect", Symbol());
    onTestsDone?.({ passed, total: cases.length });
    // A new batch result is the only trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  return (
    <section
      className="learning-runner"
      data-variant={variant}
      aria-labelledby={id + "-title"}
      aria-busy={busy || undefined}
    >
      <div className="learning-runner-bar" data-runner-part="controls">
        <h3 id={id + "-title"}>{runnerCopy.output}</h3>
        <div className="learning-runner-actions">
          {variant === "study" ? (
            <button
              className="lr-action lr-run"
              type="button"
              disabled={busy || blocked}
              onClick={start}
              data-runner-action="run"
            >
              <Play aria-hidden="true" />
              {runLabel}
            </button>
          ) : (
            <Button
              type="button"
              disabled={busy || blocked}
              onClick={start}
              data-runner-action="run"
            >
              <Play size={15} aria-hidden="true" />
              {runLabel}
            </Button>
          )}
          {tests && cases.length > 0 && variant === "study" && (
            <button
              className="lr-action"
              type="button"
              disabled={busy || blocked}
              onClick={startTests}
              data-runner-action="tests"
            >
              <ListChecks aria-hidden="true" />
              {testing ? runnerCopy.tests.running : runnerCopy.tests.run}
            </button>
          )}
          {busy ? (
            <Button
              type="button"
              variant="outline"
              onClick={runner.cancel}
              data-runner-action="stop"
            >
              <Square size={14} aria-hidden="true" />
              {runnerCopy.stop}
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={runner.reset}
                data-runner-action="reset"
              >
                <RotateCcw size={14} aria-hidden="true" />
                {runnerCopy.reset}
              </Button>
              {(chunks.length > 0 || result || outcomes) && (
                <Button type="button" variant="ghost" onClick={runner.clear}>
                  {runnerCopy.clear}
                </Button>
              )}
            </>
          )}
        </div>
      </div>
      {language === "python" && (
        <details className="learning-runner-stdin" data-runner-part="controls">
          <summary>{runnerCopy.stdin}</summary>
          <label htmlFor={id + "-stdin"}>{runnerCopy.stdinHelp}</label>
          <textarea
            id={id + "-stdin"}
            rows={3}
            spellCheck={false}
            maxLength={runnerLimits.stdinChars}
            value={stdin}
            onChange={(event) => setStdin(event.target.value)}
          />
        </details>
      )}
      <p
        className="learning-runner-status"
        role="status"
        data-failed={failed || undefined}
        data-runner-part="controls"
      >
        {blocked && !busy ? runnerCopy.blocked : status}
      </p>
      <pre
        className="learning-runner-console"
        role="log"
        aria-live="off"
        tabIndex={0}
        aria-label={runnerCopy.output}
        data-runner-part="console"
      >
        {chunks.length === 0 && result?.status === "ok" ? (
          <span data-stream="muted">{runnerCopy.silent}</span>
        ) : (
          chunks.map((chunk, index) => (
            <span key={index} data-stream={chunk.stream}>
              {chunk.text}
            </span>
          ))
        )}
        {result?.truncated && <span data-stream="muted">{"\n" + runnerCopy.truncated}</span>}
        {result?.error && (
          <span data-stream="stderr">
            {(chunks.length && !chunks.at(-1)?.text.endsWith("\n") ? "\n" : "") + result.error}
          </span>
        )}
      </pre>
      {tests && cases.length > 0 && (
        <section
          className="learning-runner-tests"
          aria-labelledby={id + "-tests"}
          data-runner-part="tests"
        >
          <h4 id={id + "-tests"}>
            {runnerCopy.tests.title} <small>· {runnerCopy.tests.count(cases.length)}</small>
          </h4>
          {variant !== "study" && (
            <div className="learning-runner-actions">
              <Button
                type="button"
                variant="outline"
                disabled={busy || blocked}
                onClick={startTests}
                data-runner-action="tests"
              >
                <ListChecks size={15} aria-hidden="true" />
                {testing ? runnerCopy.tests.running : runnerCopy.tests.run}
              </Button>
            </div>
          )}
          {outcomes && (outcomes.length > 0 || testing) ? (
            <TestResults cases={cases} outcomes={outcomes} testing={testing} />
          ) : (
            <p className="learning-runner-note">{runnerCopy.tests.idle}</p>
          )}
          <p className="learning-runner-note">{runnerCopy.tests.note}</p>
        </section>
      )}
      <p className="learning-runner-note" data-runner-part="controls">
        {runnerCopy.note}
      </p>
    </section>
  );
}
