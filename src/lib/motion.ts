import { useEffect, useLayoutEffect, useRef } from "react";

export const motion = {
  feedback: 160,
  standard: 280,
  entrance: 400,
  exit: 160,
  ease: "cubic-bezier(0.2, 0.75, 0.2, 1)",
} as const;

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true
  );
}

/** Animate only changed keyed items; initial data and unchanged siblings stay still. */
export function useListMotion<T extends HTMLElement>(keys: readonly string[], ready = true) {
  const ref = useRef<T>(null);
  const previous = useRef(
    new Map<string, { rect: DOMRect; x: number; y: number; snapshot: HTMLElement }>(),
  );
  const initialized = useRef(false);
  const lastRoot = useRef<T | null>(null);
  const running = useRef(new Set<Animation>());
  const previousKeys = useRef("");
  const owned = useRef(new Map<HTMLElement, Animation>());

  useLayoutEffect(() => {
    if (!ready) return;
    const root = ref.current;
    if (!root) return;
    if (typeof root.animate !== "function") {
      running.current.forEach((animation) => animation.cancel());
      previous.current.clear();
      initialized.current = false;
      return;
    }
    if (root !== lastRoot.current) {
      previous.current.clear();
      initialized.current = false;
      lastRoot.current = root;
    }
    const signature = JSON.stringify(keys);
    const changed = signature !== previousKeys.current;
    if (initialized.current && !changed) return;
    const next = new Map<string, { rect: DOMRect; x: number; y: number; snapshot: HTMLElement }>();
    const animate = (node: HTMLElement, frames: Keyframe[], duration: number, delay = 0) => {
      try {
        owned.current.get(node)?.cancel();
        const animation = node.animate(frames, {
          duration,
          delay,
          easing: motion.ease,
          fill: "backwards",
        });
        owned.current.set(node, animation);
        running.current.add(animation);
        void animation.finished
          .catch(() => {})
          .finally(() => {
            running.current.delete(animation);
            if (owned.current.get(node) === animation) owned.current.delete(node);
          });
        return animation;
      } catch {
        // Optional enhancement: original React content must stay usable.
        return undefined;
      }
    };
    const reduced = prefersReducedMotion();
    let added = 0;
    root.querySelectorAll<HTMLElement>("[data-motion-key]").forEach((node) => {
      const key = node.dataset["motionKey"]!;
      const rect = node.getBoundingClientRect();
      const x = rect.x + window.scrollX;
      const y = rect.y + window.scrollY;
      const old = previous.current.get(key);
      const snapshot = node.cloneNode(true) as HTMLElement;
      const style = getComputedStyle(node);
      for (const name of [
        "--background",
        "--foreground",
        "--card",
        "--secondary",
        "--muted-foreground",
        "--border",
        "--primary",
        "--primary-foreground",
        "--primary-ink",
        "--ring",
      ])
        snapshot.style.setProperty(name, style.getPropertyValue(name));
      snapshot.style.fontFamily = style.fontFamily;
      snapshot.style.color = style.color;
      snapshot.style.backgroundColor = style.backgroundColor;
      next.set(key, { rect, x, y, snapshot });
      if (!initialized.current || reduced || !changed) return;
      if (!old) {
        animate(
          node,
          [
            { opacity: 0.4, translate: "0 6px" },
            { opacity: 1, translate: "0 0" },
          ],
          motion.standard,
          Math.min(added++ * 65, 130),
        );
      } else if (Math.abs(old.x - x) > 1 || Math.abs(old.y - y) > 1) {
        owned.current.get(node)?.cancel();
        animate(
          node,
          [{ translate: `${old.x - x}px ${old.y - y}px` }, { translate: "0 0" }],
          motion.standard,
        );
      }
    });
    if (initialized.current && !reduced) {
      previous.current.forEach(({ rect, x, y, snapshot }, key) => {
        if (next.has(key) || !rect.width || !rect.height) return;
        // A visual-only snapshot lets React remove the actual item immediately.
        // It cannot receive focus, intercept clicks, or keep a business action alive.
        snapshot.removeAttribute("id");
        snapshot.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
        snapshot.setAttribute("aria-hidden", "true");
        snapshot.inert = true;
        snapshot.style.cssText += `;position:fixed;left:${x - window.scrollX}px;top:${y - window.scrollY}px;width:${rect.width}px;height:${rect.height}px;margin:0;pointer-events:none;z-index:40;`;
        document.body.append(snapshot);
        const animation = animate(
          snapshot,
          [
            { opacity: 1, translate: "0 0" },
            { opacity: 0, translate: "0 -6px" },
          ],
          motion.exit,
        );
        if (animation) void animation.finished.catch(() => {}).finally(() => snapshot.remove());
        else snapshot.remove();
      });
    }
    previous.current = next;
    previousKeys.current = signature;
    initialized.current = true;
  }, [keys, ready]);

  useEffect(() => {
    const animations = running.current;
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const stop = () => animations.forEach((animation) => animation.cancel());
    const onChange = () => {
      if (media?.matches) stop();
    };
    media?.addEventListener("change", onChange);
    return () => {
      stop();
      media?.removeEventListener("change", onChange);
    };
  }, []);
  return ref;
}
