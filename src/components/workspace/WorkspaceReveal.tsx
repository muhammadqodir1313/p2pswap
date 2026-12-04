import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { playMotion, workspaceMotion as timing } from "./motion-runtime";

/** Keyed nodes enter once; bounded delay applies to every new batch, regardless of size. */
export function RevealGroup({
  children,
  className = "",
  presentation,
  entranceDelay = 180,
  motionLimit = Infinity,
}: {
  children: ReactNode;
  className?: string;
  presentation?: "dashboard";
  entranceDelay?: number;
  motionLimit?: number;
}) {
  const ref = useRef<HTMLDivElement>(null),
    previous = useRef(new Map<HTMLElement, { x: number; y: number }>());
  const seen = useRef(new WeakSet<HTMLElement>()),
    running = useRef(new Map<HTMLElement, Animation>());
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    // Batch geometry reads. offset positions exclude our individual translate and hover transform.
    const rows = Array.from(root.children)
      .filter((n): n is HTMLElement => n instanceof HTMLElement)
      .map((node) => ({
        node,
        x: node.offsetLeft,
        y: node.offsetTop,
        translate: getComputedStyle(node).translate,
        opacity: getComputedStyle(node).opacity,
        scale: presentation === "dashboard" ? getComputedStyle(node).scale : "none",
      }));
    let added = 0;
    let animated = 0;
    rows.forEach(({ node, x, y, translate, opacity, scale }) => {
      const old = previous.current.get(node),
        fresh = !seen.current.has(node);
      seen.current.add(node);
      if (prefersReducedMotion()) return;
      let frames: Keyframe[] | undefined,
        delay = 0;
      if (fresh) {
        const cinematic = presentation === "dashboard";
        frames = [
          {
            opacity: cinematic ? 0 : 0.25,
            translate: cinematic ? "0 24px" : "0 18px",
            ...(cinematic ? { scale: 0.97 } : {}),
          },
          { opacity: 1, translate: "0 0", ...(cinematic ? { scale: 1 } : {}) },
        ];
        delay = cinematic
          ? entranceDelay + Math.min(added++ * 80, 240)
          : Math.min(added++ * timing.stagger, timing.staggerCap);
      } else if (old && (old.x !== x || old.y !== y)) {
        const current = translate === "none" ? [0, 0] : translate.split(" ").map(parseFloat);
        frames = [
          {
            translate: `${old.x - x + (current[0] || 0)}px ${old.y - y + (current[1] || 0)}px`,
            opacity,
            ...(presentation === "dashboard" ? { scale: scale === "none" ? 1 : scale } : {}),
          },
          { translate: "0 0", opacity: 1, ...(presentation === "dashboard" ? { scale: 1 } : {}) },
        ];
      }
      if (!frames) return;
      running.current.get(node)?.cancel();
      if (animated++ >= motionLimit) return;
      const animation = playMotion(node, frames, {
        duration: presentation === "dashboard" ? 500 : timing.card,
        delay,
        easing: presentation === "dashboard" ? "cubic-bezier(0.22, 1, 0.36, 1)" : timing.ease,
      });
      if (animation) {
        running.current.set(node, animation);
        void animation.finished
          .catch(() => {})
          .finally(() => {
            if (running.current.get(node) === animation) running.current.delete(node);
          });
      }
    });
    for (const [node, animation] of running.current)
      if (!root.contains(node)) {
        animation.cancel();
        running.current.delete(node);
      }
    previous.current = new Map(rows.map(({ node, x, y }) => [node, { x, y }]));
  }, [children, presentation, entranceDelay, motionLimit]);
  useEffect(() => {
    const animations = running.current,
      media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => animations.forEach((a) => a.cancel()),
      reduce = () => {
        if (media.matches) stop();
      };
    media.addEventListener("change", reduce);
    return () => {
      stop();
      media.removeEventListener("change", reduce);
    };
  }, []);
  return (
    <div
      ref={ref}
      className={`workspace-reveal ${className}`}
      onFocusCapture={
        presentation === "dashboard"
          ? (event) => {
              let node = event.target as HTMLElement;
              while (node.parentElement && node.parentElement !== event.currentTarget)
                node = node.parentElement;
              running.current.get(node)?.cancel();
            }
          : undefined
      }
    >
      {children}
    </div>
  );
}
