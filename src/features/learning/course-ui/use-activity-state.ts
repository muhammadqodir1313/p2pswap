import { createContext, useCallback, useContext, useState } from "react";
import { activityKey, type ActivityScope, type ActivityStore } from "./activity-store";

export const MemoryContext = createContext<{ store: ActivityStore; scope: ActivityScope } | null>(
  null,
);

/**
 * `useState` that survives the component unmounting inside an `ActivityMemory`. Without a
 * provider it behaves like plain component state. `forget` restores the initial value and drops
 * the remembered copy (explicit Reset).
 */
export function useActivityState<T>(activity: string, initial: () => T) {
  const memory = useContext(MemoryContext);
  const key = memory ? activityKey(memory.scope, activity) : "";
  const [value, setValue] = useState<T>(() => memory?.store.read<T>(key) ?? initial());
  const update = useCallback(
    (next: T | ((old: T) => T)) =>
      setValue((old) => {
        const resolved = typeof next === "function" ? (next as (old: T) => T)(old) : next;
        memory?.store.write(key, resolved);
        return resolved;
      }),
    [memory, key],
  );
  const forget = useCallback(() => {
    memory?.store.forget(key);
    setValue(initial());
    // `initial` is a factory for the starting state; it is read again only on reset.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memory, key]);
  return [value, update, forget] as const;
}
