import { test, expect } from "@playwright/test";

type Entry = { frames: Keyframe[]; duration: number; delay: number; easing: string; card: boolean };
type Probe = Window & { __naturalMotion: Entry[] };

test.beforeEach(async ({ context }) => {
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    return url.hostname === "127.0.0.1" && url.port === "8787"
      ? route.continue()
      : route.abort("blockedbyclient");
  });
  await context.routeWebSocket(/.*/, (socket) => socket.close());
});

test("real wheel reveals use a continuous short entrance and individually staggered cards", async ({
  page,
}) => {
  await page.addInitScript(() => {
    (window as unknown as Probe).__naturalMotion = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      if (this.matches(".peer-how > .peer-section-heading, .peer-steps > .peer-step")) {
        const timing = options as KeyframeAnimationOptions;
        (window as unknown as Probe).__naturalMotion.push({
          frames: frames as Keyframe[],
          duration: Number(timing.duration),
          delay: timing.delay ?? 0,
          easing: timing.easing ?? "linear",
          card: this.matches(".peer-step"),
        });
      }
      return animate.call(this, frames, options);
    };
  });
  await page.goto("/");
  // Default SSR content is deliberately opaque. Wait for hydration and the
  // scheduled entrance before using opacity as the settled/readiness signal.
  await expect(page.locator(".peer-landing")).toHaveAttribute("data-motion-running", "true");
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
  await expect(page.locator(".peer-headline > span").first()).toHaveCSS("opacity", "1");
  const y = await page
    .locator(".peer-how > .peer-section-heading")
    .evaluate((el) => el.getBoundingClientRect().top + scrollY - innerHeight + 180);
  await page.mouse.move(1100, 650);
  await page.mouse.wheel(0, Math.max(100, y));
  await expect
    .poll(() => page.evaluate(() => (window as unknown as Probe).__naturalMotion.length))
    .toBeGreaterThan(0);
  // The authored entrance now starts at zero. Observe an actual advancing frame,
  // rather than mistaking the first scheduled frame for a stalled animation.
  await expect
    .poll(() =>
      page
        .locator(".peer-how > .peer-section-heading")
        .evaluate((el) => Number(getComputedStyle(el).opacity)),
    )
    .toBeGreaterThan(0);
  const mid = await page.locator(".peer-how > .peer-section-heading").evaluate((el) => ({
    opacity: Number(getComputedStyle(el).opacity),
    animations: el.getAnimations().length,
  }));
  expect(mid.animations).toBeGreaterThan(0);
  expect(mid.opacity).toBeGreaterThan(0);
  expect(mid.opacity).toBeLessThan(1);
  await page.mouse.wheel(0, 350);
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as Probe).__naturalMotion.filter((entry) => entry.card).length,
      ),
    )
    .toBe(3);
  const entries = await page.evaluate(() => (window as unknown as Probe).__naturalMotion);
  for (const entry of entries) {
    expect(entry.frames).toHaveLength(2);
    expect(entry.duration).toBe(600);
    expect(entry.easing).toBe("cubic-bezier(0.22, 1, 0.36, 1)");
    expect(entry.frames[0]!["translate"]).toBe("0 28px");
    expect(entry.frames[1]!["translate"]).toBe("0 0");
  }
  expect(entries.filter((entry) => entry.card).map((entry) => entry.delay)).toEqual([0, 90, 180]);
  await expect(page.locator(".peer-step").first()).toHaveCSS("opacity", "1");
  await page.screenshot({ path: "e2e/artifacts/natural-motion/desktop.png" });
});

test("reversing direction does not restart a visible group; offscreen re-entry remains smooth", async ({
  page,
}) => {
  await page.addInitScript(() => {
    (window as unknown as Probe).__naturalMotion = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      if (this.matches(".peer-how > .peer-section-heading"))
        (window as unknown as Probe).__naturalMotion.push({
          frames: frames as Keyframe[],
        } as Entry);
      return animate.call(this, frames, options);
    };
  });
  await page.goto("/");
  await expect(page.locator(".peer-landing")).toHaveAttribute("data-motion-running", "true");
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
  await expect(page.locator(".peer-headline > span").first()).toHaveCSS("opacity", "1");
  const group = page.locator(".peer-how > .peer-section-heading");
  const geometry = await group.evaluate((el) => ({
    top: el.getBoundingClientRect().top + scrollY,
    bottom: el.getBoundingClientRect().bottom + scrollY,
  }));
  const move = async (y: number) => {
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
  };
  const count = () => page.evaluate(() => (window as unknown as Probe).__naturalMotion.length);
  await move(geometry.top - 500);
  await expect.poll(count).toBe(1);
  await move(geometry.top - 498);
  await move(geometry.top - 503);
  expect(await count()).toBe(1);
  await expect(group).toHaveCSS("opacity", "1");
  await move(geometry.bottom + 80);
  await move(geometry.bottom - 80);
  await expect.poll(count).toBe(2);
  expect(
    await page.evaluate(
      () => (window as unknown as Probe).__naturalMotion.at(-1)?.frames[0]?.["translate"],
    ),
  ).toBe("0 -28px");
  await expect(group).toHaveCSS("opacity", "1");
});

test("mobile, keyboard focus and live reduced-motion preference keep content readable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator(".peer-step").first().focus();
  await expect(page.locator(".peer-step").first()).toHaveCSS("opacity", "1");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(".peer-faq summary").first().focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".peer-faq details").first()).toHaveAttribute("open", "");
  expect(
    await page
      .locator(".peer-section-heading, .peer-step, .peer-faq details")
      .evaluateAll((nodes) =>
        nodes.every(
          (node) => getComputedStyle(node).opacity === "1" && node.getAnimations().length === 0,
        ),
      ),
  ).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "e2e/artifacts/natural-motion/mobile.png" });
});

test("failed animation support and restored scroll leave every content group visible", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Element.prototype.animate = () => {
      throw new Error("Synthetic unavailable animation API");
    };
  });
  await page.goto("/");
  await page.locator(".peer-faq").scrollIntoViewIfNeeded();
  await page.reload();
  expect(
    await page
      .locator(".peer-section-heading, .peer-step, .peer-faq details")
      .evaluateAll((nodes) => nodes.every((node) => getComputedStyle(node).opacity === "1")),
  ).toBe(true);
  await expect(page.locator(".peer-faq summary").first()).toBeVisible();
});
