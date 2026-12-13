/** Hard limits for formative, in-browser code runs. Results are never graded or rewarded. */
export type RunnerLanguage = "python" | "javascript";

export type RunnerLimits = {
  /** Wall-clock limit for one run, measured in the page (not in the sandbox). */
  runMs: number;
  /** Limit for booting the sandbox and runtime (download is cached by the browser). */
  loadMs: number;
  /** Characters of stdout and stderr kept, together. */
  outputChars: number;
  /** Lines of stdout and stderr kept, together. */
  outputLines: number;
  /** Source size accepted for a run. */
  sourceChars: number;
  /** Text given to the program as standard input. */
  stdinChars: number;
  /** WebAssembly heap ceiling for the Python runtime. Growth beyond it raises MemoryError. */
  memoryBytes: number;
  /** After a run, recycle the sandbox when its heap has grown beyond this size. */
  recycleBytes: number;
};

export const runnerLimits: RunnerLimits = {
  runMs: 5_000,
  loadMs: 45_000,
  outputChars: 20_000,
  outputLines: 1_000,
  sourceChars: 20_000,
  stdinChars: 2_000,
  memoryBytes: 256 * 1024 * 1024,
  recycleBytes: 128 * 1024 * 1024,
};
