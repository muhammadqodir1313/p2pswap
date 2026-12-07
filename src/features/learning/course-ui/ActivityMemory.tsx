import { useMemo, useState, type ReactNode } from "react";
import { createActivityStore, type ActivityScope } from "./activity-store";
import { MemoryContext } from "./use-activity-state";

/** Keeps unfinished activity state for one lesson workspace. See `activity-store.ts`. */
export function ActivityMemory({ scope, children }: { scope: ActivityScope; children: ReactNode }) {
  const [store] = useState(createActivityStore);
  const { learner, course, lesson } = scope;
  const value = useMemo(
    () => ({ store, scope: { learner, course, lesson } }),
    [store, learner, course, lesson],
  );
  return <MemoryContext.Provider value={value}>{children}</MemoryContext.Provider>;
}
