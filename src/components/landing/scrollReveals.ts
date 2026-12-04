import { landingMotion } from "./motionSettings";

type RevealMotion = {
  reveal: (node: HTMLElement, duration: number, delay: number, distance: number) => void;
  cancel: (node?: HTMLElement) => void;
};

/** Native scrolling + WAAPI. Content is visible by default, including when setup fails. */
export function setupScrollReveals(root: HTMLElement, motion: RevealMotion) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = window.matchMedia("(max-width: 760px)");
  const groups = new Map<
    HTMLElement,
    { armed: boolean; index: number; top: number; bottom: number }
  >();
  let frame = 0;
  let disposed = false;
  let direction = 1;
  let anchorY = window.scrollY;
  let resized = false;
  let geometryDirty = true;

  const collect = () => {
    // Animate content groups, never section/layout ancestors or individual inputs.
    // Stagger repeated cards/answers individually, not a whole grid plus its
    // children. Nested entrance transforms would compound and feel weightless.
    const nodes = new Set(
      root.querySelectorAll<HTMLElement>(
        ".peer-section > :not(.peer-steps):not(.peer-faq-list), .peer-steps > .peer-step, .peer-faq-list > details, .peer-explore-heading, .peer-skill-cards > .peer-skill-card",
      ),
    );
    groups.forEach((_, node) => {
      if (!nodes.has(node)) {
        motion.cancel(node);
        groups.delete(node);
        resizeObserver?.unobserve(node);
      }
    });
    nodes.forEach((node) => {
      if (groups.has(node)) return;
      groups.set(node, {
        armed: true,
        index: Array.from(node.parentElement!.children).indexOf(node),
        top: 0,
        bottom: 0,
      });
      resizeObserver?.observe(node);
    });
    geometryDirty = true;
  };

  const update = () => {
    frame = 0;
    if (disposed) return;
    const delta = window.scrollY - anchorY;
    // Accumulate real movement; ignore sub-6px trackpad noise and resize-only changes.
    if (!resized && Math.abs(delta) >= 6) direction = Math.sign(delta);
    if (resized || Math.abs(delta) >= 6) anchorY = window.scrollY;

    // Cache document bounds until content/size changes. Normal scrolling needs no
    // computed-style/layout reads across the card collection. Strip our transient
    // translate/scale when refreshing during an entrance.
    const y = window.scrollY;
    if (geometryDirty) {
      groups.forEach((state, node) => {
        const rect = node.getBoundingClientRect();
        const translate = getComputedStyle(node).translate.split(/\s+/);
        const offset = parseFloat(translate[1] ?? "0") || 0;
        const scaleInset = (node.offsetHeight - rect.height) / 2;
        state.top = rect.top + y - offset - scaleInset;
        state.bottom = rect.bottom + y - offset + scaleInset;
      });
      geometryDirty = false;
    }
    const bounds = Array.from(groups, ([node, state]) => ({
      node,
      state,
      top: state.top - y,
      bottom: state.bottom - y,
    }));
    bounds.forEach(({ node, state, top, bottom }) => {
      // Hysteresis: re-arm only when the entire group has left by 32px.
      if (bottom < -32 || top > window.innerHeight + 32) {
        state.armed = true;
        motion.cancel(node);
        return;
      }
      if (media.matches || resized) {
        motion.cancel(node);
        if (bottom > 0 && top < window.innerHeight) state.armed = false;
        return;
      }
      if (!state.armed || bottom <= 0 || top >= window.innerHeight - 12) return;
      state.armed = false;
      // Keyboard focus always wins; no animation may obscure an active control.
      if (node.contains(document.activeElement)) return;
      motion.reveal(
        node,
        landingMotion.section.duration,
        mobile.matches
          ? 0
          : Math.min(state.index * landingMotion.section.stagger, landingMotion.section.maxDelay),
        direction * landingMotion.section.distance,
      );
    });
    resized = false;
  };
  const schedule = () => {
    if (!disposed && !frame) frame = requestAnimationFrame(update);
  };
  const resize = () => {
    resized = true;
    geometryDirty = true;
    schedule();
  };
  // Observe size/content changes without rebuilding existing group state or keys.
  const resizeObserver =
    typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(resize);
  const mutationObserver = new MutationObserver(() => {
    collect();
    schedule();
  });
  collect();
  // Initial/restored content is already readable; size changes settle visible groups.
  resizeObserver?.observe(root);
  mutationObserver.observe(root, { childList: true, subtree: true });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pageshow", resize);
  media.addEventListener("change", resize);
  schedule();
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pageshow", resize);
    media.removeEventListener("change", resize);
    mutationObserver.disconnect();
    resizeObserver?.disconnect();
    motion.cancel();
    groups.clear();
  };
}
