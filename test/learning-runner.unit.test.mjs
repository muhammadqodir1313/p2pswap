import { test } from "node:test";
import assert from "node:assert/strict";

const { createRunnerSession } = await import("../src/features/learning/runner/session.ts");
const { OutputBuffer, learnerTraceback } =
  await import("../src/features/learning/runner/output.ts");
const { runnerLimits } = await import("../src/features/learning/runner/limits.ts");

function fakeClock() {
  let now = 0;
  let timers = [];
  return {
    now: () => now,
    setTimeout(callback, ms) {
      const timer = { at: now + ms, callback };
      timers.push(timer);
      return timer;
    },
    clearTimeout(timer) {
      timers = timers.filter((entry) => entry !== timer);
    },
    advance(ms) {
      now += ms;
      for (const timer of timers.filter((entry) => entry.at <= now)) {
        timers = timers.filter((entry) => entry !== timer);
        timer.callback();
      }
    },
  };
}

/** A sandbox double. `script` reacts to each run message. */
function fakeSandbox({ boot = true, script = () => {} } = {}) {
  const created = [];
  const factory = (emit) => {
    const sandbox = { sent: [], disposed: false, emit };
    sandbox.send = (message) => {
      sandbox.sent.push(message);
      script(message, emit);
    };
    sandbox.dispose = () => {
      sandbox.disposed = true;
    };
    created.push(sandbox);
    if (boot) emit({ type: "ready" });
    return sandbox;
  };
  return { factory, created };
}

const flush = () => new Promise((resolve) => setImmediate(resolve));
const limits = { ...runnerLimits, runMs: 1_000, loadMs: 5_000, outputChars: 50, outputLines: 5 };

test("a normal run returns stdout and keeps the sandbox warm", async () => {
  const clock = fakeClock();
  const sandbox = fakeSandbox({
    script: (message, emit) => {
      emit({ type: "stdout", id: message.id, text: "salom 5\n" });
      emit({ type: "done", id: message.id, ok: true, heapBytes: 1024 });
    },
  });
  const session = createRunnerSession({ createTransport: sandbox.factory, limits, clock });
  const result = await session.run('print("salom", 2 + 3)');
  assert.equal(result.status, "ok");
  assert.deepEqual(result.chunks, [{ stream: "stdout", text: "salom 5\n" }]);
  assert.equal(sandbox.created.length, 1);
  assert.equal(sandbox.created[0].disposed, false);
  const again = await session.run("print(1)");
  assert.equal(again.status, "ok");
  assert.equal(sandbox.created.length, 1, "a warm sandbox is reused");
});

test("an endless program times out and its sandbox is discarded", async () => {
  const clock = fakeClock();
  const sandbox = fakeSandbox({
    script: (message, emit) => emit({ type: "stdout", id: message.id, text: "tick\n" }),
  });
  const session = createRunnerSession({ createTransport: sandbox.factory, limits, clock });
  const pending = session.run("while True: pass");
  await flush();
  assert.equal(sandbox.created[0].sent.length, 1);
  clock.advance(limits.runMs - 1);
  await flush();
  let settled = false;
  void pending.then(() => (settled = true));
  await flush();
  assert.equal(settled, false, "the run is still allowed to finish before the limit");
  clock.advance(1);
  const result = await pending;
  assert.equal(result.status, "timeout");
  assert.equal(result.durationMs, limits.runMs);
  assert.equal(sandbox.created[0].disposed, true);
  assert.deepEqual(result.chunks, [{ stream: "stdout", text: "tick\n" }]);
  // The next run boots a fresh sandbox.
  const next = session.run("print(1)");
  await flush();
  assert.equal(sandbox.created.length, 2);
  clock.advance(limits.runMs);
  assert.equal((await next).status, "timeout");
});

test("the time limit starts only after the runtime has loaded", async () => {
  const clock = fakeClock();
  const sandbox = fakeSandbox({
    boot: false,
    script: (message, emit) => emit({ type: "done", id: message.id, ok: true }),
  });
  const phases = [];
  const session = createRunnerSession({
    createTransport: sandbox.factory,
    limits,
    clock,
    onPhase: (phase) => phases.push(phase),
  });
  const pending = session.run("print(1)");
  clock.advance(limits.runMs * 3);
  sandbox.created[0].emit({ type: "ready" });
  const result = await pending;
  assert.equal(result.status, "ok");
  assert.deepEqual(phases, ["loading", "running", "idle"]);
});

test("a runtime that never loads reports unavailable", async () => {
  const clock = fakeClock();
  const sandbox = fakeSandbox({ boot: false });
  const session = createRunnerSession({ createTransport: sandbox.factory, limits, clock });
  const pending = session.run("print(1)");
  clock.advance(limits.loadMs);
  const result = await pending;
  assert.equal(result.status, "unavailable");
  assert.equal(sandbox.created[0].disposed, true);
});

test("output beyond the character cap is cut and the run is stopped", async () => {
  const clock = fakeClock();
  const sandbox = fakeSandbox({
    script: (message, emit) => {
      for (let i = 0; i < 100; i++) emit({ type: "stdout", id: message.id, text: "abcdefghij" });
    },
  });
  const session = createRunnerSession({ createTransport: sandbox.factory, limits, clock });
  const result = await session.run("while True: print('abcdefghij', end='')");
  assert.equal(result.status, "output-limit");
  assert.equal(result.truncated, true);
  assert.equal(result.chunks.map((chunk) => chunk.text).join("").length, limits.outputChars);
  assert.equal(sandbox.created[0].disposed, true);
});

test("output beyond the line cap is cut", async () => {
  const clock = fakeClock();
  const sandbox = fakeSandbox({
    script: (message, emit) => {
      for (let i = 0; i < 20; i++) emit({ type: "stdout", id: message.id, text: i + "\n" });
      emit({ type: "done", id: message.id, ok: true });
    },
  });
  const session = createRunnerSession({ createTransport: sandbox.factory, limits, clock });
  const result = await session.run("for i in range(20): print(i)");
  assert.equal(result.status, "output-limit");
  assert.equal(result.chunks[0].text, "0\n1\n2\n3\n4\n");
});

test("the sandbox's own output-limit signal also stops the run", async () => {
  const clock = fakeClock();
  const sandbox = fakeSandbox({
    script: (message, emit) => emit({ type: "output-limit", id: message.id }),
  });
  const session = createRunnerSession({ createTransport: sandbox.factory, limits, clock });
  const result = await session.run("print('x' * 10**9)");
  assert.equal(result.status, "output-limit");
  assert.equal(result.truncated, true);
});

test("tracebacks, memory errors, stale and malformed events", async () => {
  const clock = fakeClock();
  let reply;
  const sandbox = fakeSandbox({ script: (message, emit) => reply(message, emit) });
  const session = createRunnerSession({ createTransport: sandbox.factory, limits, clock });

  reply = (message, emit) => {
    emit({ type: "stdout", id: message.id + 99, text: "from another run" });
    emit({ type: "stdout", id: message.id, text: 42 });
    emit("not an object");
    emit({ type: "stderr", id: message.id, text: "warning\n" });
    emit({ type: "done", id: message.id, ok: false, error: "ZeroDivisionError: division by zero" });
  };
  const failed = await session.run("1/0");
  assert.equal(failed.status, "error");
  assert.equal(failed.error, "ZeroDivisionError: division by zero");
  assert.deepEqual(failed.chunks, [{ stream: "stderr", text: "warning\n" }]);
  assert.equal(sandbox.created[0].disposed, false);

  reply = (message, emit) =>
    emit({ type: "done", id: message.id, ok: false, error: "Traceback\nMemoryError" });
  const memory = await session.run("x = bytearray(10**10)");
  assert.equal(memory.status, "memory");
  assert.equal(sandbox.created[0].disposed, true, "a sandbox that ran out of memory is replaced");
});

test("cancel discards a running sandbox; oversized source is refused", async () => {
  const clock = fakeClock();
  const sandbox = fakeSandbox();
  const session = createRunnerSession({ createTransport: sandbox.factory, limits, clock });
  const pending = session.run("while True: pass");
  await flush();
  session.cancel();
  assert.equal((await pending).status, "cancelled");
  assert.equal(sandbox.created[0].disposed, true);
  const big = await session.run("x".repeat(limits.sourceChars + 1));
  assert.equal(big.status, "too-large");
});

test("OutputBuffer keeps whole characters and merges chunks per stream", () => {
  const buffer = new OutputBuffer(5, 10);
  assert.equal(buffer.push("stdout", "ab"), true);
  assert.equal(buffer.push("stdout", "c"), true);
  assert.equal(buffer.push("stderr", "d😀e"), false);
  assert.deepEqual(buffer.chunks, [
    { stream: "stdout", text: "abc" },
    { stream: "stderr", text: "d" },
  ]);
  assert.equal(buffer.truncated, true);
  assert.equal(buffer.push("stdout", "x"), false);
});

test("learnerTraceback hides runtime frames", () => {
  const raw = [
    "Traceback (most recent call last):",
    '  File "/lib/python314.zip/_pyodide/_base.py", line 597, in eval_code',
    "    .run(globals, locals)",
    '  File "main.py", line 2, in <module>',
    "    print(1/0)",
    "ZeroDivisionError: division by zero",
  ].join("\n");
  assert.equal(
    learnerTraceback(raw),
    [
      "Traceback (most recent call last):",
      '  File "main.py", line 2, in <module>',
      "    print(1/0)",
      "ZeroDivisionError: division by zero",
    ].join("\n"),
  );
  assert.equal(learnerTraceback("SyntaxError: bad"), "SyntaxError: bad");
});
