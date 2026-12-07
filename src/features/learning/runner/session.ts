import type { RunnerLimits } from "./limits.ts";
import { exceptionLine, OutputBuffer, type OutputChunk } from "./output.ts";

/** Message the page sends to the sandbox. */
/**
 * `run` echoes each stdin line like a terminal. `test` runs a formative public test: no echo, and
 * input() prompts are not printed, so stdout holds only what the program prints.
 */
export type RunMode = "run" | "test";
export type SandboxRun = {
  type: "run";
  id: number;
  code: string;
  stdin: string;
  mode: RunMode;
  /** Test mode only: a check that runs after the program, in the same namespace. */
  after?: string;
};

/** The sandbox (iframe + worker). It reports untrusted events through `emit`. */
export type RunnerTransport = {
  send(message: SandboxRun): void;
  dispose(): void;
};
export type TransportFactory = (emit: (event: unknown) => void) => RunnerTransport;

export type RunnerClock = {
  setTimeout(callback: () => void, ms: number): unknown;
  clearTimeout(handle: unknown): void;
  now(): number;
};

export type RunStatus =
  | "ok"
  | "error"
  | "timeout"
  | "output-limit"
  | "memory"
  | "cancelled"
  | "unavailable"
  | "too-large";

export type RunResult = {
  status: RunStatus;
  chunks: OutputChunk[];
  truncated: boolean;
  /** Learner-facing traceback or error text, when the program raised. */
  error?: string;
  durationMs: number;
};

export type RunnerPhase = "idle" | "loading" | "running";

type ActiveRun = {
  id: number;
  code: string;
  stdin: string;
  mode: RunMode;
  after: string | undefined;
  buffer: OutputBuffer;
  sent: boolean;
  started: number;
  timer: unknown;
  onOutput: ((chunks: OutputChunk[]) => void) | undefined;
  resolve: (result: RunResult) => void;
};

const browserClock: RunnerClock = {
  setTimeout: (callback, ms) => globalThis.setTimeout(callback, ms),
  clearTimeout: (handle) => globalThis.clearTimeout(handle as number),
  now: () => performance.now(),
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * Drives one sandbox. Enforces the run time limit and output cap from the page side, so a
 * misbehaving or hostile sandbox cannot exceed them: on timeout or overflow the whole sandbox is
 * discarded and the next run boots a fresh one.
 */
export function createRunnerSession({
  createTransport,
  limits,
  clock = browserClock,
  onPhase,
}: {
  createTransport: TransportFactory;
  limits: RunnerLimits;
  clock?: RunnerClock;
  onPhase?: (phase: RunnerPhase) => void;
}) {
  let transport: RunnerTransport | undefined;
  let ready = false;
  let loadTimer: unknown;
  let current: ActiveRun | undefined;
  let nextId = 1;
  let disposed = false;

  const phase = (value: RunnerPhase) => onPhase?.(value);

  function recycle() {
    clock.clearTimeout(loadTimer);
    loadTimer = undefined;
    const old = transport;
    transport = undefined;
    ready = false;
    old?.dispose();
  }

  function finish(status: RunStatus, options: { recycle?: boolean; error?: string } = {}) {
    const run = current;
    if (!run) return;
    current = undefined;
    clock.clearTimeout(run.timer);
    if (options.recycle) recycle();
    phase("idle");
    const result: RunResult = {
      status,
      chunks: run.buffer.chunks.map((chunk) => ({ ...chunk })),
      truncated: run.buffer.truncated,
      durationMs: Math.max(0, Math.round(clock.now() - run.started)),
    };
    if (options.error !== undefined) result.error = options.error;
    run.resolve(result);
  }

  function send(run: ActiveRun) {
    if (!transport || run.sent) return;
    run.sent = true;
    run.started = clock.now();
    phase("running");
    run.timer = clock.setTimeout(() => {
      if (current === run) finish("timeout", { recycle: true });
    }, limits.runMs);
    const message: SandboxRun = {
      type: "run",
      id: run.id,
      code: run.code,
      stdin: run.stdin,
      mode: run.mode,
    };
    if (run.after) message.after = run.after;
    transport.send(message);
  }

  function handle(event: unknown, source: RunnerTransport) {
    if (source !== transport || !isRecord(event) || typeof event["type"] !== "string") return;
    const run = current;
    switch (event["type"]) {
      case "ready":
        if (ready) return;
        ready = true;
        clock.clearTimeout(loadTimer);
        loadTimer = undefined;
        if (run) send(run);
        return;
      case "load-error":
      case "crash":
        if (run) finish("unavailable", { recycle: true });
        else recycle();
        return;
    }
    if (!run || !run.sent || event["id"] !== run.id) return;
    switch (event["type"]) {
      case "stdout":
      case "stderr": {
        const text = event["text"];
        if (typeof text !== "string") return;
        const kept = run.buffer.push(event["type"], text);
        run.onOutput?.(run.buffer.chunks);
        if (!kept) finish("output-limit", { recycle: true });
        return;
      }
      case "output-limit":
        run.buffer.truncated = true;
        finish("output-limit", { recycle: true });
        return;
      case "done": {
        const heap = event["heapBytes"];
        const tooBig =
          event["fatal"] === true || (typeof heap === "number" && heap > limits.recycleBytes);
        if (event["ok"] === true) {
          finish("ok", { recycle: tooBig });
          return;
        }
        const raw = event["error"];
        const error = typeof raw === "string" ? raw.slice(0, 4_000) : "";
        const memory = /^MemoryError\b|^RangeError\b/.test(exceptionLine(error));
        finish(memory ? "memory" : "error", { recycle: memory || tooBig, error });
        return;
      }
    }
  }

  function ensureTransport() {
    if (transport) return;
    let created: RunnerTransport | undefined;
    const emit = (event: unknown) => {
      // Events may arrive synchronously while the factory is still running.
      queueMicrotask(() => {
        if (created) handle(event, created);
      });
    };
    try {
      created = createTransport(emit);
    } catch {
      return;
    }
    transport = created;
    ready = false;
    loadTimer = clock.setTimeout(() => {
      loadTimer = undefined;
      if (ready) return;
      if (current) finish("unavailable", { recycle: true });
      else recycle();
    }, limits.loadMs);
  }

  return {
    run(
      code: string,
      stdin = "",
      onOutput?: (chunks: OutputChunk[]) => void,
      mode: RunMode = "run",
      after?: string,
    ): Promise<RunResult> {
      if (current) finish("cancelled", { recycle: current.sent });
      if (disposed || code.length > limits.sourceChars || !code.trim()) {
        return Promise.resolve({
          status: disposed ? "unavailable" : code.trim() ? "too-large" : "ok",
          chunks: [],
          truncated: false,
          durationMs: 0,
        });
      }
      return new Promise<RunResult>((resolve) => {
        const run: ActiveRun = {
          id: nextId++,
          code,
          stdin: stdin.slice(0, limits.stdinChars),
          mode,
          after: mode === "test" ? after : undefined,
          buffer: new OutputBuffer(limits.outputChars, limits.outputLines),
          sent: false,
          started: clock.now(),
          timer: undefined,
          onOutput,
          resolve,
        };
        current = run;
        ensureTransport();
        if (!transport) {
          finish("unavailable");
          return;
        }
        if (ready) send(run);
        else phase("loading");
      });
    },
    /** Stops the current run. A run in progress cannot be interrupted, so its sandbox is discarded. */
    cancel() {
      if (current) finish("cancelled", { recycle: current.sent });
    },
    /** Discards the sandbox, including any state a program left behind. The next run boots afresh. */
    reset() {
      if (current) finish("cancelled");
      recycle();
    },
    dispose() {
      disposed = true;
      if (current) finish("cancelled");
      recycle();
    },
    get warm() {
      return ready;
    },
  };
}

export type RunnerSession = ReturnType<typeof createRunnerSession>;
