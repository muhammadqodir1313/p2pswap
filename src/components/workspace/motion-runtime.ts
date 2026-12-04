/** Presentation only: animation completion never controls a business action. */
export const workspaceMotion = {
  page: 380,
  card: 400,
  stagger: 75,
  staggerCap: 225,
  message: 240,
  indicator: 320,
  exit: 160,
  ease: "cubic-bezier(0.2, 0.75, 0.2, 1)",
  settle: "cubic-bezier(0.22, 0.9, 0.24, 1)",
  out: "cubic-bezier(0.4, 0, 1, 1)",
} as const;
export function playMotion(node: Element, frames: Keyframe[], options: KeyframeAnimationOptions) {
  if (typeof node.animate !== "function") return undefined;
  try {
    const animation = node.animate(frames, { fill: "backwards", ...options });
    void animation.finished.catch(() => {});
    return animation;
  } catch {
    return undefined;
  }
}
/** Only explicit user dismissal: disposable inert visual, never a security-driven removal. */
export function dismissVisual(node: HTMLElement | null, kind: "dismiss" | "page" = "dismiss") {
  if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = node.getBoundingClientRect(),
    computed = getComputedStyle(node);
  const copy = node.cloneNode(true) as HTMLElement;
  if (kind === "page") {
    copy.classList.add("peer-app", "peer-app--mvp");
    copy.dataset["workspace"] = "true";
    copy.dataset["peerTheme"] =
      node.closest<HTMLElement>(".peer-app")?.dataset["peerTheme"] ?? "app-light";
    document.querySelectorAll<HTMLElement>('[data-motion-snapshot="page"]').forEach((old) => {
      old.getAnimations().forEach((animation) => animation.cancel());
      old.remove();
    });
  }
  for (const item of [copy, ...copy.querySelectorAll<HTMLElement>("*")]) {
    item.removeAttribute("id");
    item.removeAttribute("autofocus");
    item.removeAttribute("role");
  }
  for (const name of [
    "--background",
    "--foreground",
    "--card",
    "--card-foreground",
    "--popover",
    "--popover-foreground",
    "--primary",
    "--primary-foreground",
    "--primary-ink",
    "--secondary",
    "--secondary-foreground",
    "--muted",
    "--muted-foreground",
    "--accent",
    "--accent-foreground",
    "--border",
    "--input",
    "--ring",
  ])
    copy.style.setProperty(name, computed.getPropertyValue(name));
  copy.inert = true;
  copy.setAttribute("aria-hidden", "true");
  copy.dataset["motionSnapshot"] = kind;
  copy.style.cssText += `;position:fixed;inset:auto;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;margin:0;translate:none;transform:none;animation:none;pointer-events:none;z-index:51;font-family:${computed.fontFamily};`;
  if (kind === "page") copy.style.padding = "0";
  document.body.append(copy);
  const animation = playMotion(
    copy,
    kind === "page"
      ? [
          { opacity: computed.opacity, translate: "0 0" },
          { opacity: 0, translate: "0 -6px" },
        ]
      : [
          { opacity: computed.opacity, scale: "1" },
          { opacity: 0, scale: ".98" },
        ],
    { duration: workspaceMotion.exit, easing: workspaceMotion.out },
  );
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const remove = () => {
    animation?.cancel();
    copy.remove();
    media.removeEventListener("change", reduce);
  };
  const reduce = () => {
    if (media.matches) remove();
  };
  media.addEventListener("change", reduce);
  if (animation) void animation.finished.catch(() => {}).finally(remove);
  else remove();
}
