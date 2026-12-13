import type { RunResult, RunStatus } from "./session";

/**
 * One formative public test. The input and the expected output are shown to the learner.
 * `after` is a function check: Python that runs after the program in the same namespace (for
 * example `print(total([2, 3]))`). Only the output of the check is then compared.
 */
export type PublicTest = { stdin: string; expected: string; after?: string };
export type PublicTestSet = { brief: string; cases: readonly PublicTest[] };

/** Most cases a single "Run tests" may start, so a batch stays well inside the run budget. */
export const maxPublicTests = 8;

/** Written by the sandbox between program output and the output of a function check. */
export const checkMarker = "\u001ePS-CHECK\u001e\n";

export type TestOutcome = {
  passed: boolean;
  /** `ok` when the program finished; otherwise why it stopped. */
  status: RunStatus;
  /** Normalised stdout of the run (or of the function check). */
  actual: string;
  error?: string;
};

/** Line endings and trailing spaces are not part of the answer. */
export function normalizeOutput(text: string) {
  return text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .replace(/\n+$/, "");
}

/**
 * Compares one run with its expected output. This is formative feedback computed in the browser
 * from output the sandbox reported: it is never stored, sent or trusted as an assessment.
 */
export function judgeTest(test: PublicTest, result: RunResult): TestOutcome {
  let stdout = result.chunks
    .filter((chunk) => chunk.stream === "stdout")
    .map((chunk) => chunk.text)
    .join("");
  const marker = stdout.lastIndexOf(checkMarker);
  if (test.after) stdout = marker === -1 ? "" : stdout.slice(marker + checkMarker.length);
  else if (marker !== -1) stdout = stdout.slice(0, marker);
  const actual = normalizeOutput(stdout);
  const outcome: TestOutcome = {
    passed: result.status === "ok" && actual === normalizeOutput(test.expected),
    status: result.status,
    actual,
  };
  if (result.error) outcome.error = result.error;
  return outcome;
}
