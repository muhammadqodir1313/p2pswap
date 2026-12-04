import { useLayoutEffect, useRef } from "react";
import { interactiveMotion } from "./interactive-tokens";

/** The accessible value is final immediately. Animation never updates React state. */
export function MotionNumber({ value }: { value: number | null | undefined }) {
  const node = useRef<HTMLSpanElement>(null);
  const painted = useRef<number | null>(null);
  const valid = typeof value === "number" && Number.isFinite(value) ? value : null;
  useLayoutEffect(() => {
    const target = node.current;
    if (!target) return;
    let frame = 0;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const paint = (number: number | null) => {
      painted.current = number;
      // Existing Text node only: workspace childList observers must not run per tick.
      const text = number === null ? "—" : String(number);
      if (target.firstChild && target.firstChild.nodeValue !== text)
        target.firstChild.nodeValue = text;
    };
    const start = painted.current ?? 0;
    const finish = () => {
      cancelAnimationFrame(frame);
      paint(valid);
    };
    if (valid === null || media.matches || document.hidden || start === valid) {
      finish();
      return;
    }
    target.style.minWidth = Math.max(String(start).length, String(valid).length) + "ch";
    const began = performance.now();
    paint(start);
    const tick = (now: number) => {
      const progress = Math.min(1, (now - began) / interactiveMotion.count);
      const eased = progress === 1 ? 1 : 1 - 2 ** (-10 * progress);
      paint(Math.round(start + (valid - start) * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    const reduce = () => {
      if (media.matches) finish();
    };
    const visibility = () => {
      if (document.hidden) finish();
    };
    frame = requestAnimationFrame(tick);
    media.addEventListener("change", reduce);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", reduce);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [valid]);
  return (
    <span className="workspace-number">
      <span ref={node} data-counter-value aria-hidden="true">
        {valid ?? "—"}
      </span>
      <span className="sr-only" data-counter-final>
        {valid ?? "—"}
      </span>
    </span>
  );
}
