import { Check, CircleAlert, CircleDashed, LoaderCircle, OctagonX } from "lucide-react";
import { runnerCopy } from "../runner/copy";
import type { PublicTest, TestOutcome } from "../runner/public-tests";

/**
 * Compact public-test results: a passed/total summary with a progress bar, then one row per
 * case. Passed cases stay collapsed; the first failing case opens on its own. Every row shows
 * the genuine outcome the sandbox reported; nothing is simulated or stored.
 */
export function TestResults({
  cases,
  outcomes,
  testing,
}: {
  cases: readonly PublicTest[];
  outcomes: readonly TestOutcome[];
  testing: boolean;
}) {
  const total = cases.length;
  const passed = outcomes.filter((outcome) => outcome.passed).length;
  const firstFailed = outcomes.findIndex((outcome) => !outcome.passed);
  const stopped = !testing && outcomes.length < total;
  const state = testing ? "running" : passed === total ? "passed" : "failed";
  return (
    <div className="learning-runner-results" data-state={state}>
      {!testing && (
        <p role="status" data-runner-summary>
          {runnerCopy.tests.summary(passed, total)}
        </p>
      )}
      <div
        className="learning-runner-progress"
        role="progressbar"
        aria-label={runnerCopy.tests.progress}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={outcomes.length}
        aria-valuetext={runnerCopy.tests.progressText(outcomes.length, passed, total)}
      >
        {cases.map((_, index) => {
          const outcome = outcomes[index];
          return (
            <span
              key={index}
              data-state={
                outcome
                  ? outcome.passed
                    ? "passed"
                    : "failed"
                  : testing && index === outcomes.length
                    ? "running"
                    : stopped
                      ? "skipped"
                      : "pending"
              }
            />
          );
        })}
      </div>
      <ol>
        {cases.map((test, index) => {
          const outcome = outcomes[index];
          if (!outcome) {
            const running = testing && index === outcomes.length;
            return (
              <li
                key={index}
                className="learning-runner-pending"
                data-state={running ? "running" : stopped ? "skipped" : "pending"}
              >
                {running ? (
                  <LoaderCircle aria-hidden="true" />
                ) : stopped ? (
                  <OctagonX aria-hidden="true" />
                ) : (
                  <CircleDashed aria-hidden="true" />
                )}
                <span>
                  {runnerCopy.tests.case(index + 1)}:{" "}
                  {running
                    ? runnerCopy.tests.runningCase
                    : stopped
                      ? runnerCopy.tests.skipped
                      : runnerCopy.tests.pending}
                </span>
              </li>
            );
          }
          return (
            <li key={index} className="learning-runner-case" data-passed={String(outcome.passed)}>
              <details open={index === firstFailed || undefined}>
                <summary>
                  {outcome.passed ? (
                    <Check aria-hidden="true" />
                  ) : (
                    <CircleAlert aria-hidden="true" />
                  )}
                  <strong data-passed={String(outcome.passed)}>
                    {runnerCopy.tests.case(index + 1)}:{" "}
                    {outcome.passed ? runnerCopy.tests.passed : runnerCopy.tests.failed}
                    {outcome.status !== "ok" && ` · ${runnerCopy.status[outcome.status]}`}
                  </strong>
                  {test.after && <small>{runnerCopy.tests.functionCheck}</small>}
                </summary>
                {!outcome.passed && <p className="learning-runner-why">{explain(test, outcome)}</p>}
                <dl>
                  <div>
                    <dt>{runnerCopy.tests.input}</dt>
                    <dd>
                      <pre>{test.stdin || runnerCopy.tests.noInput}</pre>
                    </dd>
                  </div>
                  {test.after && (
                    <div>
                      <dt>{runnerCopy.tests.check}</dt>
                      <dd>
                        <pre>{test.after}</pre>
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>{runnerCopy.tests.expected}</dt>
                    <dd>
                      <pre>{test.expected}</pre>
                    </dd>
                  </div>
                  <div>
                    <dt>{runnerCopy.tests.actual}</dt>
                    <dd>
                      <pre>
                        {outcome.actual || runnerCopy.tests.empty}
                        {outcome.error && <span data-stream="stderr">{"\n" + outcome.error}</span>}
                      </pre>
                    </dd>
                  </div>
                </dl>
              </details>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** A readable reason for a failed case, derived from the reported outcome only. */
function explain(test: PublicTest, outcome: TestOutcome) {
  const why = runnerCopy.tests.why;
  if (outcome.status === "error")
    return outcome.error?.includes("SyntaxError") ? why.syntax : why.error;
  if (outcome.status !== "ok") return runnerCopy.status[outcome.status];
  if (!outcome.actual) return test.after ? why.noCheckOutput : why.noOutput;
  const expected = test.expected.replace(/\n+$/, "").split("\n");
  const actual = outcome.actual.split("\n");
  if (actual.length !== expected.length) return why.lines(actual.length, expected.length);
  const line = expected.findIndex((text, index) => text.trimEnd() !== actual[index]);
  return why.line(line + 1);
}
