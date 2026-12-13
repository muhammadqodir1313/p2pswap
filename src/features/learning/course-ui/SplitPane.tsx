import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

const storageKey = "peerswap.learning.split";
const min = 30;
const max = 70;
const fallback = 44;

function stored() {
  try {
    const value = Number(localStorage.getItem(storageKey));
    return value >= min && value <= max ? value : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Two independently scrolling panes with a draggable, keyboard-operable divider (WAI-ARIA window
 * splitter). The width is an interface preference kept in localStorage, not learner data. Below
 * the desktop breakpoint the panes stack and the divider is hidden by CSS.
 */
export function SplitPane({
  label,
  start,
  end,
}: {
  /** Accessible name of the divider. */
  label: string;
  start: ReactNode;
  end: ReactNode;
}) {
  const [size, setSize] = useState(fallback);
  const root = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  useEffect(() => setSize(stored()), []);
  const commit = useCallback((value: number) => {
    const next = Math.round(Math.min(max, Math.max(min, value)));
    setSize(next);
    try {
      localStorage.setItem(storageKey, String(next));
    } catch {
      // Private mode: the size lasts for this visit.
    }
  }, []);
  const fromPointer = (clientX: number) => {
    const rect = root.current?.getBoundingClientRect();
    if (rect && rect.width > 0) commit(((clientX - rect.left) / rect.width) * 100);
  };
  return (
    <div className="cu-split" ref={root} style={{ "--cu-split": size + "%" } as CSSProperties}>
      <div className="cu-pane cu-pane-start">{start}</div>
      <div
        className="cu-divider"
        role="separator"
        aria-orientation="vertical"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={size}
        tabIndex={0}
        onKeyDown={(event) => {
          const step = event.shiftKey ? 10 : 4;
          const keys: Record<string, number> = {
            ArrowLeft: size - step,
            ArrowRight: size + step,
            Home: min,
            End: max,
          };
          const next = keys[event.key];
          if (next === undefined) return;
          event.preventDefault();
          commit(next);
        }}
        onDoubleClick={() => commit(fallback)}
        onPointerDown={(event) => {
          dragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (dragging.current) fromPointer(event.clientX);
        }}
        onPointerUp={(event) => {
          dragging.current = false;
          event.currentTarget.releasePointerCapture(event.pointerId);
        }}
      />
      <div className="cu-pane cu-pane-end">{end}</div>
    </div>
  );
}
