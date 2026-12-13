import { test } from "node:test";
import assert from "node:assert/strict";

const { createRunnerSession } = await import("../src/features/learning/runner/session.ts");
const { judgeTest, normalizeOutput } =
  await import("../src/features/learning/runner/public-tests.ts");
const { runnerLimits } = await import("../src/features/learning/runner/limits.ts");

function sandboxes(script) {
  const created = [];
  const factory = (emit) => {
    const sandbox = { sent: [], disposed: false };
    sandbox.send = (message) => {
      sandbox.sent.push(message);
      script(message, emit);
    };
    sandbox.dispose = () => (sandbox.disposed = true);
    created.push(sandbox);
    emit({ type: "ready" });
    return sandbox;
  };
  return { factory, created };
}

const ok = (stdout, extra = {}) => ({
  status: "ok",
  chunks: [{ stream: "stdout", text: stdout }],
  truncated: false,
  durationMs: 1,
  ...extra,
});

test("output comparison ignores line endings and trailing spaces only", () => {
  assert.equal(normalizeOutput("4 \r\n4\r\n5\n\n"), "4\n4\n5");
  assert.equal(normalizeOutput("  4"), "  4", "leading spaces are part of the answer");
  const testCase = { stdin: "28\n6", expected: "4\n4\n5" };
  assert.equal(judgeTest(testCase, ok("4\n4\n5\n")).passed, true);
  assert.equal(judgeTest(testCase, ok("4\n4\n6\n")).passed, false);
  assert.equal(judgeTest(testCase, ok("4\n4\n5")).actual, "4\n4\n5");
});

test("stderr, errors and stopped runs never pass", () => {
  const testCase = { stdin: "", expected: "6" };
  const withStderr = {
    ...ok("6\n"),
    chunks: [
      { stream: "stdout", text: "6\n" },
      { stream: "stderr", text: "warning\n" },
    ],
  };
  assert.equal(judgeTest(testCase, withStderr).passed, true, "only stdout is compared");
  const crashed = judgeTest(testCase, ok("6\n", { status: "error", error: "NameError: x" }));
  assert.equal(crashed.passed, false);
  assert.equal(crashed.error, "NameError: x");
  assert.equal(judgeTest(testCase, ok("6\n", { status: "timeout" })).passed, false);
});

test("test runs are sent in test mode and ordinary runs in run mode", async () => {
  const sandbox = sandboxes((message, emit) =>
    emit({ type: "done", id: message.id, ok: true, heapBytes: 1 }),
  );
  const session = createRunnerSession({ createTransport: sandbox.factory, limits: runnerLimits });
  await session.run("print(1)", "5");
  await session.run("print(1)", "5", undefined, "test");
  assert.deepEqual(
    sandbox.created[0].sent.map(({ mode, stdin }) => [mode, stdin]),
    [
      ["run", "5"],
      ["test", "5"],
    ],
  );
});

test("reset discards the warm sandbox and the next run boots a new one", async () => {
  const sandbox = sandboxes((message, emit) =>
    emit({ type: "done", id: message.id, ok: true, heapBytes: 1 }),
  );
  const session = createRunnerSession({ createTransport: sandbox.factory, limits: runnerLimits });
  await session.run("x = 1");
  session.reset();
  assert.equal(sandbox.created[0].disposed, true);
  assert.equal(session.warm, false);
  await session.run("print(x)");
  assert.equal(sandbox.created.length, 2);
});

test("reset during a run reports it as cancelled", async () => {
  const sandbox = sandboxes(() => {});
  const session = createRunnerSession({ createTransport: sandbox.factory, limits: runnerLimits });
  const pending = session.run("while True: pass");
  await new Promise((resolve) => setImmediate(resolve));
  session.reset();
  assert.equal((await pending).status, "cancelled");
  assert.equal(sandbox.created[0].disposed, true);
});
