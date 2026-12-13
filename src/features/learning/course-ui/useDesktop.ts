import { useSyncExternalStore } from "react";

const desktopQuery = "(min-width: 1024px)";

/** True at the desktop breakpoint, where the lesson and the editor sit side by side. */
export function useDesktop() {
  return useSyncExternalStore(
    (change) => {
      const media = window.matchMedia(desktopQuery);
      media.addEventListener("change", change);
      return () => media.removeEventListener("change", change);
    },
    () => window.matchMedia(desktopQuery).matches,
    () => true,
  );
}
