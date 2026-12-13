import { useCallback, useState } from "react";

/**
 * "Jump here" (founder, 13 December 2026): passing a section's jump quiz opens that section on
 * this device. It only lifts the step-by-step lock; it never marks lessons done or verified.
 */
const key = (uid: string, course: string) => `peerswap:journey-jump:${uid}:${course}`;

function read(uid: string | undefined, course: string) {
  if (!uid) return null;
  try {
    return localStorage.getItem(key(uid, course));
  } catch {
    return null;
  }
}

/** The unit id the learner jumped to, and a setter that only moves forward in `order`. */
export function useJump(uid: string | undefined, course: string, order: readonly string[]) {
  const [unit, setUnit] = useState(() => read(uid, course));
  const current = unit && order.includes(unit) ? unit : null;
  const save = useCallback(
    (next: string) => {
      if (!uid || (current && order.indexOf(next) <= order.indexOf(current))) return;
      try {
        localStorage.setItem(key(uid, course), next);
      } catch {
        // Storage unavailable: the jump lasts for this visit only.
      }
      setUnit(next);
    },
    [uid, course, order, current],
  );
  return [current, save] as const;
}

/** Up to `count` items spread evenly across `items`. */
export function spread<T>(items: readonly T[], count: number): T[] {
  if (items.length <= count) return [...items];
  return Array.from({ length: count }, (_, i) => items[Math.floor((i * items.length) / count)]!);
}
