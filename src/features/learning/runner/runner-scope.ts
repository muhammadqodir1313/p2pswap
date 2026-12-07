import { createContext, createElement, useEffect, useState, type ReactNode } from "react";
import type { RunnerLanguage } from "./limits";

/**
 * The lightweight half of the shared runner: a context that holds one sandbox for a lesson page.
 * It imports nothing from the sandbox transport or Pyodide, so pages that only *might* run code
 * (Journey, a lesson before Run) stay free of the runtime. `useCodeRunner` creates the sandbox
 * lazily inside the holder the first time a runner renders.
 */
export type RunnerHolder = {
  language: RunnerLanguage;
  current: { dispose(): void } | undefined;
};

export const RunnerScopeContext = createContext<RunnerHolder | null>(null);

/** Gives every runner inside it one shared sandbox. The sandbox is discarded on unmount. */
export function RunnerScope({
  language,
  children,
}: {
  language: RunnerLanguage;
  children: ReactNode;
}) {
  const [holder] = useState<RunnerHolder>(() => ({ language, current: undefined }));
  useEffect(() => () => holder.current?.dispose(), [holder]);
  return createElement(RunnerScopeContext.Provider, { value: holder }, children);
}
