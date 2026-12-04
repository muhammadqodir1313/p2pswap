import { useEffect, type RefObject } from "react";
import { setupScrollReveals } from "./scrollReveals";
import { landingMotion } from "./motionSettings";
import { setupScrollParallax } from "./scrollParallax";

/** Progressive enhancement: no CSS or inline style ever leaves content hidden. */
function motionScope(root: HTMLElement) {
  const animations = new Map<Element, Animation>();
  const cancel = (node?: HTMLElement) => {
    if (node) {
      animations.forEach((animation, element) => {
        if (element === node || node.contains(element)) {
          animation.cancel();
          animations.delete(element);
        }
      });
      return;
    }
    animations.forEach((animation) => animation.cancel());
    animations.clear();
  };
  const reveal = (node: HTMLElement, duration: number, delay: number, distance = 18) => {
    try {
      animations.get(node)?.cancel();
      const scale = node.matches(".peer-step, .peer-skill-card, .peer-point-visual") ? 0.96 : 1;
      const animation = node.animate(
        [
          { opacity: 0, translate: `0 ${distance}px`, scale },
          { opacity: 1, translate: "0 0", scale: 1 },
        ],
        { duration, delay, easing: landingMotion.ease, fill: "backwards" },
      );
      animations.set(node, animation);
      // A bounded connector trace shares the group's lifecycle; no new scroll observer.
      node.querySelectorAll<SVGPathElement>("[data-exchange-line]").forEach((path) => {
        animations.get(path)?.cancel();
        const trace = path.animate([{ strokeDashoffset: 1000 }, { strokeDashoffset: 0 }], {
          duration: landingMotion.line.duration,
          easing: landingMotion.ease,
          fill: "backwards",
        });
        animations.set(path, trace);
        void trace.finished
          .catch(() => {})
          .finally(() => {
            if (animations.get(path) === trace) animations.delete(path);
          });
      });
      void animation.finished
        .catch(() => {})
        .finally(() => {
          if (animations.get(node) === animation) animations.delete(node);
        });
    } catch {
      // Unsupported/failed initialization shows the original, fully visible DOM.
      cancel();
    }
  };
  const focus = (event: FocusEvent) => {
    if (!(event.target instanceof Node)) return;
    animations.forEach((animation, element) => {
      if (element.contains(event.target as Node)) animation.cancel();
    });
  };
  root.addEventListener("focusin", focus);
  return {
    reveal,
    cancel,
    dispose: () => {
      cancel();
      root.removeEventListener("focusin", focus);
    },
  };
}

export function useLandingMotion(
  rootRef: RefObject<HTMLElement | null>,
  ready: boolean,
  scene: string,
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!ready || !root || typeof root.animate !== "function") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scope = motionScope(root);
    let frame = 0;
    let started = false;
    let cardsObserver: IntersectionObserver | undefined;
    const start = () => {
      if (started || document.hidden || media.matches) return;
      started = true;
      // Start after the hydrated frame, rather than consuming the entrance in SSR paint.
      frame = requestAnimationFrame(() => {
        if (media.matches) return;
        const eyebrow = root.querySelector<HTMLElement>(".peer-hero-eyebrow");
        if (eyebrow) scope.reveal(eyebrow, landingMotion.hero.supporting, 0, 12);
        const lines = root.querySelectorAll<HTMLElement>(".peer-headline > span");
        lines.forEach((line, index) =>
          scope.reveal(line, landingMotion.hero.headline, Math.min(index * 70, 140), 18),
        );
        const description = root.querySelector<HTMLElement>(".peer-hero-description");
        const action = root.querySelector<HTMLElement>(".peer-hero-actions");
        if (description) scope.reveal(description, landingMotion.hero.supporting, 70, 14);
        const searchLabel = root.querySelector<HTMLElement>(".peer-skill-search > label");
        if (searchLabel) scope.reveal(searchLabel, 650, 70, 8);
        if (action) scope.reveal(action, landingMotion.hero.action, 140, 14);
        const revealCards = (offset: number) => {
          root.querySelectorAll<HTMLElement>("[data-hero-card]").forEach((card, index) => {
            scope.reveal(card, landingMotion.hero.visual, offset + Math.min(index * 70, 140), 18);
          });
        };
        const board = root.querySelector(".peer-exchange-board");
        // On phones the board follows the CTAs, so its entrance should wait for view.
        if (window.matchMedia("(max-width: 760px)").matches && board) {
          if (typeof IntersectionObserver !== "undefined") {
            cardsObserver = new IntersectionObserver(
              (entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) return;
                cardsObserver?.disconnect();
                if (!media.matches) revealCards(0);
              },
              { threshold: 0.18 },
            );
            cardsObserver.observe(board);
          }
        } else {
          revealCards(70);
        }
      });
    };
    const preferenceChanged = () => {
      if (media.matches) scope.cancel();
      else start();
    };
    start();
    document.addEventListener("visibilitychange", start);
    media.addEventListener("change", preferenceChanged);
    return () => {
      cancelAnimationFrame(frame);
      cardsObserver?.disconnect();
      document.removeEventListener("visibilitychange", start);
      media.removeEventListener("change", preferenceChanged);
      scope.dispose();
    };
  }, [rootRef, ready, scene]);

  useEffect(() => {
    const root = rootRef.current;
    if (!ready || !root || typeof root.animate !== "function") return;
    const scope = motionScope(root);
    const dispose = setupScrollReveals(root, scope);
    return () => {
      dispose();
      scope.dispose();
    };
  }, [rootRef, ready]);

  useEffect(() => {
    const root = rootRef.current;
    if (!ready || !root) return;
    return setupScrollParallax(root);
  }, [rootRef, ready]);
}
