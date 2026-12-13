import type { ReactNode } from "react";

/** A quiet pair of open endpoints; no invented activity and no ambient animation. */
export function ExchangeEmptyMark({ children }: { children: ReactNode }) {
  return (
    <div
      className="peer-empty-mark mx-auto flex items-center justify-center text-muted-foreground"
      aria-hidden="true"
    >
      <svg viewBox="0 0 144 64" fill="none" focusable="false">
        <path
          data-motion-stroke
          pathLength="1"
          d="M20 32C42 32 42 14 72 14S102 32 124 32M20 32C42 32 42 50 72 50S102 32 124 32"
        />
        <circle cx="20" cy="32" r="5" />
        <circle cx="124" cy="32" r="5" />
        <path d="M69 3h6m-3-3v6" />
      </svg>
      <span>{children}</span>
    </div>
  );
}
