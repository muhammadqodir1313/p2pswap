/** Decorative layers only. Cached layout, one scheduled frame, no React scroll state. */
export function setupScrollParallax(root: HTMLElement) {
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const layers = Array.from(
    root.querySelectorAll<HTMLElement | SVGElement>("[data-scroll-depth]"),
  ).map((node) => ({
    node,
    anchor: node.closest("section") ?? root,
    top: 0,
    height: 0,
    depth: Number(node.dataset["scrollDepth"]) || 24,
  }));
  let frame = 0;
  let dirty = true;
  const clear = () => layers.forEach(({ node }) => node.style.removeProperty("translate"));
  const update = () => {
    frame = 0;
    if (media.matches) {
      clear();
      return;
    }
    // The existing pause control also freezes decorative scroll motion.
    if (root.dataset["motionRunning"] === "false" || document.hidden) return;
    const y = scrollY,
      viewport = innerHeight;
    if (dirty) {
      layers.forEach((layer) => {
        const rect = layer.anchor.getBoundingClientRect();
        layer.top = rect.top + y;
        layer.height = rect.height;
      });
      dirty = false;
    }
    layers.forEach(({ node, top, height, depth }) => {
      const progress = Math.max(0, Math.min(1, (y + viewport - top) / (viewport + height)));
      node.style.translate = `0 ${((progress - 0.5) * depth).toFixed(3)}px`;
    });
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  const resize = () => {
    dirty = true;
    schedule();
  };
  const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(resize);
  observer?.observe(root);
  layers.forEach(({ anchor }) => observer?.observe(anchor));
  const attributes = new MutationObserver(schedule);
  attributes.observe(root, { attributes: true, attributeFilter: ["data-motion-running"] });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pageshow", resize);
  document.addEventListener("visibilitychange", schedule);
  media.addEventListener("change", schedule);
  schedule();
  return () => {
    cancelAnimationFrame(frame);
    observer?.disconnect();
    attributes.disconnect();
    clear();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pageshow", resize);
    document.removeEventListener("visibilitychange", schedule);
    media.removeEventListener("change", schedule);
  };
}
