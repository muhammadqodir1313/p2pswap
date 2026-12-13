import { useLayoutEffect, useRef } from "react";
import { playMotion } from "./motion-runtime";
import { interactiveMotion } from "./interactive-tokens";

const choreography: Record<string, { duration: number; delay: number; y: number; scale?: number }> =
  {
    eyebrow: { duration: 350, delay: 0, y: 12 },
    headline: { duration: 550, delay: 60, y: 14 },
    name: { duration: 550, delay: 130, y: 14 },
    support: { duration: 400, delay: 120, y: 18 },
    action: { duration: 400, delay: 180, y: 16, scale: 0.98 },
    illustration: { duration: 550, delay: 110, y: 24, scale: 0.96 },
    panel: { duration: 500, delay: 140, y: 24, scale: 0.98 },
    heading: { duration: 450, delay: 200, y: 20 },
  };

/** Dashboard-only owners. The shell stays still; keyed lists own their direct cards. */
export function useDashboardMotion(ready: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!ready || !root) return;
    const seen = new WeakSet<HTMLElement>();
    const running = new Map<Element, Animation>();
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const contentSeen = new WeakSet<Element>();
    let disposed = false;
    const reveal = () => {
      root
        .querySelectorAll<HTMLElement>("[data-dashboard-enter], .workspace-empty")
        .forEach((node) => {
          if (seen.has(node)) return;
          seen.add(node);
          if (
            media.matches ||
            document.hidden ||
            node.closest(".workspace-reveal") ||
            node.contains(document.activeElement)
          )
            return;
          const step =
            choreography[node.dataset["dashboardEnter"] ?? "panel"] ?? choreography["panel"]!;
          const words = ["headline", "name"].includes(node.dataset["dashboardEnter"] ?? "");
          const animation = playMotion(
            node,
            [
              {
                opacity: 0,
                translate: `0 ${step.y}px`,
                scale: step.scale ?? 1,
                ...(words ? { clipPath: "inset(0 0 100% 0)" } : {}),
              },
              {
                opacity: 1,
                translate: "0 0",
                scale: 1,
                ...(words ? { clipPath: "inset(0 0 0 0)" } : {}),
              },
            ],
            {
              duration: step.duration,
              delay: step.delay,
              easing: interactiveMotion.spring,
            },
          );
          if (!animation) return;
          running.set(node, animation);
          void animation.finished
            .catch(() => {})
            .finally(() => {
              if (running.get(node) === animation) running.delete(node);
            });
        });
      // Component details begin after their containing panel settles, never
      // stacking two spatial entrances on the same content at the same time.
      let chip = 0;
      root
        .querySelectorAll<HTMLElement | SVGElement>(".workspace-skill, [data-motion-stroke]")
        .forEach((node) => {
          if (contentSeen.has(node)) return;
          contentSeen.add(node);
          // Larger real skill sets remain readable; bound new detail effects per batch.
          if (node.matches(".workspace-skill") && chip >= 12) return;
          const delay = node.matches(".workspace-skill")
            ? Math.min(chip++ * interactiveMotion.chipStagger, 195)
            : 0;
          const parent = node.closest<HTMLElement>("[data-dashboard-enter]");
          const run = () => {
            if (
              disposed ||
              media.matches ||
              document.hidden ||
              !root.contains(node) ||
              node.contains(document.activeElement)
            )
              return;
            const stroke = node.hasAttribute("data-motion-stroke");
            const a = playMotion(
              node,
              stroke
                ? [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }]
                : [
                    { opacity: 0.25, translate: "0 5px" },
                    { opacity: 1, translate: "0 0" },
                  ],
              {
                duration: stroke ? interactiveMotion.stroke : interactiveMotion.chip,
                delay,
                easing: interactiveMotion.spring,
              },
            );
            if (a) {
              running.set(node, a);
              void a.finished
                .catch(() => {})
                .finally(() => {
                  if (running.get(node) === a) running.delete(node);
                });
            }
          };
          const entrance = parent ? running.get(parent) : undefined;
          if (entrance) void entrance.finished.then(run).catch(() => {});
          else run();
        });
      running.forEach((animation, node) => {
        if (!root.contains(node)) {
          animation.cancel();
          running.delete(node);
        }
      });
    };
    const cancel = () => running.forEach((a) => a.cancel());
    const reduce = () => {
      if (media.matches) cancel();
    };
    const visibility = () => {
      if (document.hidden) cancel();
    };
    document.addEventListener("visibilitychange", visibility);
    const focus = (event: FocusEvent) =>
      running.forEach((animation, node) => {
        if (event.target instanceof Node && node.contains(event.target)) animation.cancel();
      });
    reveal();
    const observer = new MutationObserver(reveal);
    observer.observe(root, { childList: true, subtree: true });
    root.addEventListener("focusin", focus);
    media.addEventListener("change", reduce);
    return () => {
      disposed = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      cancel();
      root.removeEventListener("focusin", focus);
      media.removeEventListener("change", reduce);
    };
  }, [ready]);
  return ref;
}
