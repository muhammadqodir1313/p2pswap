import { useSyncExternalStore } from "react";

let fallbackDark = false;
const event = "peerswap:theme-change";
function snapshot() {
  try {
    return localStorage.getItem("peerswap:ui-theme") === "dark";
  } catch {
    return fallbackDark;
  }
}
function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(event, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(event, notify);
  };
}

/** Stable across client route mounts; the server snapshot keeps hydration consistent. */
export function useWorkspaceTheme() {
  const dark = useSyncExternalStore(subscribe, snapshot, () => false);
  const toggleTheme = () => {
    fallbackDark = !dark;
    try {
      localStorage.setItem("peerswap:ui-theme", fallbackDark ? "dark" : "light");
    } catch {
      // Preference storage is optional; retain the in-memory value across route mounts.
    }
    window.dispatchEvent(new Event(event));
  };
  return { dark, toggleTheme };
}
