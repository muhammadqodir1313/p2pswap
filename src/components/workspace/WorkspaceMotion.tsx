import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { dismissVisual, playMotion, workspaceMotion as timing } from "./motion-runtime";
import { interactiveMotion } from "./interactive-tokens";

/** Regions enter independently: no animated ancestor multiplying child displacement/opacity. */
export function usePageEntrance(route: string) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const seen = new WeakSet<Element>(),
      running = new Set<Animation>();
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    const reveal = () => {
      const targets = root.querySelectorAll<HTMLElement>(
        ".workspace-dashboard-intro > *, .workspace-page-heading, .workspace-profile > section:not(.ui-profile-header), .ui-profile-header > .peer-profile-avatar, .ui-profile-header h1, .ui-profile-header .flex-1 > p, .ui-profile-header > [data-ui=button], .workspace-profile > .grid > div > section, .ui-filter-panel, .workspace-empty, .ui-discovery-empty, .chat-heading, .chat-thread",
      );
      let added = 0;
      targets.forEach((node) => {
        if (seen.has(node)) return;
        seen.add(node);
        if (
          media.matches ||
          document.hidden ||
          node.closest(".workspace-reveal, [data-dashboard-motion]")
        )
          return;
        const profilePart = !!node.closest(".ui-profile-header");
        const animation = playMotion(
          node,
          [
            { opacity: 0.3, translate: "0 18px", ...(profilePart ? { scale: 0.985 } : {}) },
            { opacity: 1, translate: "0 0", ...(profilePart ? { scale: 1 } : {}) },
          ],
          {
            duration: profilePart ? 500 : timing.page,
            delay: Math.min(added++ * timing.stagger, 150),
            easing: profilePart ? interactiveMotion.spring : timing.ease,
          },
        );
        if (animation) {
          running.add(animation);
          void animation.finished.catch(() => {}).finally(() => running.delete(animation));
        }
        const draw = () => {
          if (disposed || media.matches || document.hidden || !root.contains(node)) return;
          node.querySelectorAll<SVGElement>("[data-motion-stroke]").forEach((path) => {
            const a = playMotion(path, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
              duration: interactiveMotion.stroke,
              easing: interactiveMotion.spring,
            });
            if (a) {
              running.add(a);
              void a.finished.catch(() => {}).finally(() => running.delete(a));
            }
          });
        };
        if (animation) void animation.finished.then(draw).catch(() => {});
        else draw();
      });
      running.forEach((a) => {
        const target = (a.effect as KeyframeEffect | null)?.target;
        if (target instanceof Element && !root.contains(target)) {
          a.cancel();
          running.delete(a);
        }
      });
    };
    const stop = () => {
      if (media.matches) running.forEach((a) => a.cancel());
    };
    const visibility = () => {
      if (document.hidden) running.forEach((a) => a.cancel());
    };
    document.addEventListener("visibilitychange", visibility);
    const focus = (event: FocusEvent) =>
      running.forEach((a) => {
        const target = (a.effect as KeyframeEffect | null)?.target;
        if (
          target instanceof Element &&
          event.target instanceof Node &&
          target.contains(event.target)
        )
          a.cancel();
      });
    root.addEventListener("focusin", focus);
    reveal();
    const observer = new MutationObserver(reveal);
    observer.observe(root, { childList: true, subtree: true });
    // Public directory/welcome content only. Never retain chat, profile forms or auth removals.
    // Navigation is untouched: the browser disposes an inert visual independently in 160ms.
    const exit = (event: MouseEvent) => {
      if (
        event.button ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.defaultPrevented
      )
        return;
      if (!["/dashboard", "/matches", "/partner"].includes(window.location.pathname)) return;
      const link =
        event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || !link.closest(".peer-app") || link.target || link.hasAttribute("download"))
        return;
      const destination = new URL(link.href);
      if (destination.origin !== location.origin || destination.pathname === location.pathname)
        return;
      if (
        root.getAnimations({ subtree: true }).some((animation) => animation.playState === "running")
      )
        return;
      dismissVisual(root, "page");
    };
    document.addEventListener("click", exit, true);
    media.addEventListener("change", stop);
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", visibility);
      root.removeEventListener("focusin", focus);
      observer.disconnect();
      document.removeEventListener("click", exit, true);
      running.forEach((a) => a.cancel());
      media.removeEventListener("change", stop);
    };
  }, [route]);
  return ref;
}

/** Zero is an initialized empty conversation. Each new bubble finishes independently. */
export function useMessageEntrance(
  ref: RefObject<HTMLDivElement | null>,
  lastSequence: number,
  ready = true,
) {
  const previous = useRef<number | null>(null),
    running = useRef(new Map<HTMLElement, Animation>());
  useLayoutEffect(() => {
    if (!ready) return;
    const old = previous.current;
    previous.current = Math.max(old ?? 0, lastSequence);
    if (old === null || lastSequence <= old || prefersReducedMotion()) return;
    ref.current?.querySelectorAll<HTMLElement>("[data-message-sequence]").forEach((node) => {
      if (Number(node.dataset["messageSequence"]) <= old || running.current.has(node)) return;
      const animation = playMotion(
        node,
        [
          { opacity: 0.35, translate: "0 8px" },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: timing.message, easing: timing.ease },
      );
      if (!animation) return;
      running.current.set(node, animation);
      void animation.finished
        .catch(() => {})
        .finally(() => {
          if (running.current.get(node) === animation) running.current.delete(node);
        });
    });
  }, [lastSequence, ready, ref]);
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
}
