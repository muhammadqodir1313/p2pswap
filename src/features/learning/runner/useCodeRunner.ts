import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { runnerLimits, type RunnerLanguage } from "./limits";
import type { OutputChunk } from "./output";
import { judgeTest, maxPublicTests, type PublicTest, type TestOutcome } from "./public-tests";
import { RunnerScopeContext } from "./runner-scope";
import { sandboxTransport } from "./sandbox-transport";
import {
  createRunnerSession,
  type RunnerPhase,
  type RunnerSession,
  type RunResult,
} from "./session";

/**
 * One sandbox shared by several runners on a page (see runner-scope.ts) (the lesson example, a debugging task and the
 * challenge editor), so a lesson never boots a second interpreter. Each runner keeps its own
 * output; only one program runs at a time.
 */
type SharedRunner = {
  open(): RunnerSession;
  reset(): void;
  dispose(): void;
  phase(): RunnerPhase;
  owner(): symbol | undefined;
  claim(owner: symbol): void;
  subscribe(listener: () => void): () => void;
  /** True once learner code has run in the current sandbox. */
  used: boolean;
};

function createShared(language: RunnerLanguage): SharedRunner {
  let session: RunnerSession | undefined;
  let phase: RunnerPhase = "idle";
  let owner: symbol | undefined;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());
  const shared: SharedRunner = {
    used: false,
    open() {
      session ??= createRunnerSession({
        createTransport: sandboxTransport(language, runnerLimits),
        limits: runnerLimits,
        onPhase: (next) => {
          phase = next;
          notify();
        },
      });
      return session;
    },
    reset() {
      session?.reset();
      shared.used = false;
    },
    dispose() {
      session?.dispose();
      session = undefined;
      listeners.clear();
    },
    phase: () => phase,
    owner: () => owner,
    claim(next) {
      owner = next;
      notify();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
  return shared;
}

export function useCodeRunner(language: RunnerLanguage) {
  const holder = useContext(RunnerScopeContext);
  const [own] = useState(() => (holder ? undefined : createShared(language)));
  // Lazily create the page's shared sandbox object (no interpreter starts until a run).
  if (holder && !holder.current) holder.current = createShared(holder.language);
  const shared = (holder ? holder.current : own) as SharedRunner;
  const [me] = useState(() => Symbol("runner"));
  const testRun = useRef(0);
  const [, render] = useState(0);
  const [chunks, setChunks] = useState<OutputChunk[]>([]);
  const [result, setResult] = useState<RunResult | undefined>();
  const [testing, setTesting] = useState(false);
  const [outcomes, setOutcomes] = useState<TestOutcome[] | undefined>();
  const [wasReset, setWasReset] = useState(false);

  useEffect(() => shared.subscribe(() => render((count) => count + 1)), [shared]);
  useEffect(
    () => () => {
      testRun.current++;
      if (own) own.dispose();
    },
    [own],
  );

  const sharedPhase = shared.phase();
  const mine = shared.owner() === me;
  /** Phase of this runner's own program; another runner's program shows as `blocked`. */
  const phase: RunnerPhase = mine ? sharedPhase : "idle";
  const blocked = !mine && sharedPhase !== "idle";

  const open = useCallback(() => {
    shared.claim(me);
    return shared.open();
  }, [shared, me]);

  const run = useCallback(
    async (code: string, stdin = "") => {
      testRun.current++;
      setTesting(false);
      setWasReset(false);
      setResult(undefined);
      setChunks([]);
      const session = open();
      shared.used = true;
      const outcome = await session.run(code, stdin, (next) =>
        setChunks(next.map((chunk) => ({ ...chunk }))),
      );
      setChunks(outcome.chunks);
      setResult(outcome);
    },
    [open, shared],
  );

  /**
   * Runs each public test in turn, in test mode. A batch starts in a sandbox where no learner code
   * has run yet, so state an earlier Run left in native modules or objects cannot reach the tests.
   * Stops early when the sandbox is unavailable.
   */
  const runTests = useCallback(
    async (code: string, tests: readonly PublicTest[]) => {
      const token = ++testRun.current;
      setWasReset(false);
      setTesting(true);
      setOutcomes([]);
      // The console belongs to the last ordinary run: clear it so it does not look like test output.
      setChunks([]);
      setResult(undefined);
      if (shared.used) shared.reset();
      const done: TestOutcome[] = [];
      for (const test of tests.slice(0, maxPublicTests)) {
        const session = open();
        shared.used = true;
        const result = await session.run(code, test.stdin, undefined, "test", test.after);
        const outcome = judgeTest(test, result);
        if (token !== testRun.current) return;
        done.push(outcome);
        setOutcomes([...done]);
        if (outcome.status === "unavailable" || outcome.status === "cancelled") break;
      }
      setTesting(false);
    },
    [open, shared],
  );

  const cancel = useCallback(() => {
    testRun.current++;
    setTesting(false);
    if (shared.owner() === me) shared.open().cancel();
  }, [shared, me]);

  const clear = useCallback(() => {
    setChunks([]);
    setResult(undefined);
    setOutcomes(undefined);
    setWasReset(false);
  }, []);

  /** Discards the sandbox and everything learner code left in it. */
  const reset = useCallback(() => {
    testRun.current++;
    setTesting(false);
    shared.reset();
    setChunks([]);
    setResult(undefined);
    setOutcomes(undefined);
    setWasReset(true);
  }, [shared]);

  return {
    phase,
    blocked,
    chunks,
    result,
    testing,
    outcomes,
    wasReset,
    run,
    runTests,
    cancel,
    clear,
    reset,
  };
}
