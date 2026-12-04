import { useEffect, useState, useSyncExternalStore } from "react";
import { createMockProvider, demoClock, realClock } from "./mock-provider";
import type { CalendarSnapshot } from "./model";
let mode: "demo" | "real" = "demo",
  offset = 0,
  revision = 0;
const listeners = new Set<() => void>();
const emit = () => {
  revision++;
  for (const listener of listeners) listener();
};
function makeProvider() {
  const base = createMockProvider({
    mode,
    now: () =>
      new Date(Date.parse((mode === "demo" ? demoClock : realClock).now()) + offset).toISOString(),
  });
  return new Proxy(base, {
    get(target, key) {
      const value = Reflect.get(target, key);
      if (typeof value === "function" && key !== "load")
        return async (...args: unknown[]) => {
          const result = await value(...args);
          emit();
          return result;
        };
      return value;
    },
  });
}
let provider = makeProvider();
const focus = () => emit();
const storageChanged = (event: StorageEvent) => {
  if (event.key?.startsWith("peerswap:calendar-v2:mock:")) emit();
};
function subscribe(listener: () => void) {
  if (!listeners.size && typeof window !== "undefined") {
    window.addEventListener("focus", focus);
    window.addEventListener("storage", storageChanged);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size && typeof window !== "undefined") {
      window.removeEventListener("focus", focus);
      window.removeEventListener("storage", storageChanged);
    }
  };
}
export function usePreviewRuntime() {
  useSyncExternalStore(
    subscribe,
    () => revision,
    () => 0,
  );
  return {
    provider,
    mode,
    revision,
    setMode(next: "demo" | "real") {
      mode = next;
      offset = 0;
      provider = makeProvider();
      emit();
    },
    advance(hours: number) {
      offset += hours * 3_600_000;
      emit();
    },
  };
}
export function useCalendarPreviewData() {
  const runtime = usePreviewRuntime(),
    [data, setData] = useState<CalendarSnapshot | null>(null),
    [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    setError(false);
    runtime.provider
      .load()
      .then((value) => {
        if (active) setData(value);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [runtime.provider, runtime.revision]);
  return { ...runtime, data, error };
}
