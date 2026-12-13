import { test, expect } from "@playwright/test";

type RevealProbe = Window & { __qaReveals: string[]; __qaTiming: unknown[] };
type CraftProbe = Window & { __craft: { hero: boolean; line: boolean; duration: unknown }[] };

if (process.env["PEERSWAP_WORKERS_CERTIFICATION"] !== "local")
  throw new Error("Landing checks require the guarded local Workers launcher.");

test.beforeEach(async ({ context }) => {
  await context.addCookies([{ name: "i18next", value: "uz", domain: "127.0.0.1", path: "/" }]);
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    return url.hostname === "127.0.0.1" && url.port === "8787"
      ? route.continue()
      : route.abort("blockedbyclient");
  });
  await context.routeWebSocket(/.*/, (socket) => socket.close());
});

test("landing palette, skill exchange and signup/login destinations", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Bilganingizni o‘rgating.");
  await expect(page.locator(".peer-landing")).toHaveCSS("background-color", "rgb(11, 11, 12)");
  await expect(page.locator(".peer-headline > span").last()).toHaveCSS(
    "color",
    "rgb(198, 244, 50)",
  );
  await expect(page.locator(".peer-hero-actions .peer-button-primary")).toHaveCSS(
    "background-color",
    "rgb(198, 244, 50)",
  );
  await expect(page.locator(".peer-hero-actions .peer-button-primary")).toHaveCSS(
    "color",
    "rgb(11, 11, 12)",
  );
  await expect(page.locator(".peer-workflow-node")).toHaveCount(4);
  await expect(page.locator(".peer-hero-actions .peer-button-primary")).toHaveAttribute(
    "href",
    "/signup",
  );
  await expect(page.locator(".peer-login")).toHaveAttribute("href", "/login");
  await expect
    .poll(() =>
      page
        .locator(".peer-headline > span")
        .first()
        .evaluate((el) => getComputedStyle(el).opacity),
    )
    .toBe("1");
  await page.screenshot({ path: "e2e/artifacts/landing/desktop.png" });
  expect(errors).toEqual([]);
});

test("Uzbek-only interface ignores stale preferences and preserves FAQs", async ({
  page,
  context,
}) => {
  await context.addCookies([{ name: "i18next", value: "ru", domain: "127.0.0.1", path: "/" }]);
  await page.addInitScript(() => localStorage.setItem("i18nextLng", "en"));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "uz");
  await expect(page.locator("h1")).toContainText("Bilganingizni o‘rgating.");
  await expect(page.locator(".peer-languages")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "English", exact: true })).toHaveCount(0);
  await expect(page.locator(".peer-faq details")).toHaveCount(7);
  await page.locator(".peer-faq summary").first().click();
  await expect(page.locator(".peer-faq details").first()).toHaveAttribute("open", "");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator(".peer-login").click();
  await expect(page.locator("#password")).toBeVisible();
  await expect(page.locator(".peer-landing")).toHaveCount(0);
});

test("reduced motion preserves content, focus and FAQ keyboard interaction", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("Bilganingizni o‘rgating.");
  expect(
    await page
      .locator(".peer-headline > span")
      .evaluateAll((nodes) => nodes.every((el) => getComputedStyle(el).opacity === "1")),
  ).toBe(true);
  await page.locator(".peer-faq summary").first().focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".peer-faq details").first()).toHaveAttribute("open", "");
  await page.keyboard.press("Enter");
  await expect(page.locator(".peer-faq details").first()).not.toHaveAttribute("open", "");
});

test("shared stream stays mounted while scrolling and pauses without resetting", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const scene = page.locator(".peer-landing");
  const stream = page.locator(".peer-stream-pulse").first();
  const offset = () => stream.evaluate((el) => getComputedStyle(el).strokeDashoffset);
  await expect(scene).toHaveAttribute("data-motion-running", "true");
  const before = await offset();
  await expect.poll(offset).not.toBe(before);
  await page.locator(".peer-motion-toggle").click();
  await expect(scene).toHaveAttribute("data-motion-running", "false");
  const paused = await offset();
  await page.waitForTimeout(180);
  expect(await offset()).toBe(paused);
  await page.locator(".peer-motion-toggle").click();
  await expect.poll(offset).not.toBe(paused);
  await page.locator(".peer-faq").scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute("data-motion-running", "true");
  await expect(page.locator(".peer-light-stream")).toHaveCount(1);
  await page.evaluate(() => scrollTo(0, 0));
  await expect(scene).toHaveAttribute("data-motion-running", "true");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(scene).toHaveAttribute("data-motion-running", "false");
  await expect(stream).toHaveCSS("animation-name", "none");
  await expect(page.locator(".peer-motion-toggle")).toBeHidden();
  for (const node of await page.locator(".peer-workflow-node").all())
    await expect(node).toBeVisible();
});

test("shared platform palette reaches login and signup with readable native controls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ["/login", "/signup"]) {
    await page.goto(route);
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(11, 11, 12)");
    await expect(page.locator(".surface-card")).toHaveCSS(
      "background-color",
      "rgba(11, 11, 12, 0.86)",
    );
    await expect(page.locator("button[type=submit]")).toHaveCSS(
      "background-color",
      "rgb(198, 244, 50)",
    );
    await expect(page.locator("button[type=submit]")).toHaveCSS("color", "rgb(11, 11, 12)");
    await expect(page.locator("#email")).toHaveCSS("background-color", "rgb(23, 23, 24)");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe(
      "dark",
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.keyboard.press("Tab");
    await page.locator("#email").focus();
    expect(await page.locator("#email").evaluate((el) => el.matches(":focus-visible"))).toBe(true);
    await expect(page.locator("button[type=submit]")).toBeEnabled();
  }
});

test("authentication background preserves fields across pause and reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 640 });
  for (const route of ["/login", "/signup"]) {
    await page.goto(route);
    await expect(page.locator(".peer-light-stream")).toHaveCount(1);
    await expect(page.locator(".peer-light-stream")).toHaveCSS("position", "fixed");
    await page.locator("#email").fill("motion-check@example.invalid");
    await page.locator("#password").fill("not-submitted");
    await page.locator(".peer-motion-toggle").click();
    await expect(page.locator(".peer-auth")).toHaveAttribute("data-motion-running", "false");
    await page.locator(".peer-motion-toggle").click();
    await expect(page.locator(".peer-auth")).toHaveAttribute("data-motion-running", "true");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(".peer-auth")).toHaveAttribute("data-motion-running", "false");
    await expect(page.locator("#email")).toHaveValue("motion-check@example.invalid");
    await expect(page.locator("#password")).toHaveValue("not-submitted");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
});

test("section reveals repeat in both directions without boundary flicker", async ({ page }) => {
  test.setTimeout(60_000); // Three real 600ms cycles plus browser/SSR checks; never seek the animation.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    (window as unknown as RevealProbe).__qaReveals = [];
    (window as unknown as RevealProbe).__qaTiming = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      if (this.matches(".peer-how > :first-child")) {
        (window as unknown as RevealProbe).__qaTiming.push(
          (options as KeyframeAnimationOptions).duration,
        );
        (window as unknown as RevealProbe).__qaReveals.push(
          (frames as Keyframe[])[0]!["translate"] as string,
        );
      }
      return animate.call(this, frames, options);
    };
  });
  await page.goto("/");
  await expect(page.locator(".peer-landing")).toHaveAttribute("data-motion-running", "true");
  await page.waitForTimeout(750);
  const group = page.locator(".peer-how > :first-child");
  const { top, bottom } = await group.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    return { top: rect.top + scrollY, bottom: rect.bottom + scrollY };
  });
  const frames = () => page.evaluate(() => (window as unknown as RevealProbe).__qaReveals);
  const move = async (y: number) => {
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(100);
  };
  for (let cycle = 0; cycle < 3; cycle++) {
    await move(top - 500);
    await expect.poll(frames).toHaveLength(cycle * 2 + 1);
    expect((await frames()).at(-1)).toBe("0 28px");
    await move(top - 502);
    await move(top - 498);
    expect(await frames()).toHaveLength(cycle * 2 + 1);
    await page.waitForTimeout(1000);
    await expect(group).toHaveCSS("opacity", "1");
    await move(bottom + 64);
    await move(bottom - 50);
    await expect.poll(frames).toHaveLength(cycle * 2 + 2);
    expect((await frames()).at(-1)).toBe("0 -28px");
    await move(0);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await move(top - 500);
  await expect(group).toHaveCSS("opacity", "1");
  await expect(group).toHaveCSS("translate", "none");
  expect(await frames()).toHaveLength(6);
  expect(await page.evaluate(() => (window as unknown as RevealProbe).__qaTiming)).toEqual([
    600, 600, 600, 600, 600, 600,
  ]);
});

test("password recovery hydrates with the shared background and Uzbek validation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/login");
  await page.getByRole("link", { name: "Parolni unutdingizmi?" }).click();
  await expect(page).toHaveURL(/\/forgot-password$/);
  await expect(page).toHaveTitle("Parolni tiklash — PeerSwap");
  await expect(page.locator(".peer-light-stream")).toHaveCount(1);
  await page.getByRole("button", { name: "Tiklash havolasini yuborish" }).click();
  await expect(page.getByRole("alert")).toHaveText("Bu maydonni to‘ldiring.");
  await page.locator("#email").fill("invalid");
  await page.locator("#email").press("Enter");
  await expect(page.getByRole("alert")).toHaveText("Elektron pochta manzilini to‘g‘ri kiriting.");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("link", { name: "Kirish sahifasiga qaytish" }).click();
  await expect(page.locator("#password")).toBeVisible();
});

test("authored hero pacing, bounded connector traces and slower stream", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    (window as unknown as CraftProbe).__craft = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      if (this.matches(".peer-headline > span, [data-hero-card], [data-exchange-line]")) {
        (window as unknown as CraftProbe).__craft.push({
          hero: this.matches(".peer-headline > span, [data-hero-card]"),
          line: this.hasAttribute("data-exchange-line"),
          duration: (options as KeyframeAnimationOptions).duration,
        });
      }
      return animate.call(this, frames, options);
    };
  });
  await page.goto("/");
  await expect
    .poll(() =>
      page.evaluate(
        () => (window as unknown as CraftProbe).__craft.filter((entry) => entry.hero).length,
      ),
    )
    .toBeGreaterThan(1);
  expect(
    await page.evaluate(() =>
      (window as unknown as CraftProbe).__craft
        .filter((entry) => entry.hero)
        .every((entry) => entry.duration === 800),
    ),
  ).toBe(true);
  const duration = await page
    .locator(".peer-stream-pulse")
    .first()
    .evaluate((el) => parseFloat(getComputedStyle(el).animationDuration));
  expect(duration).toBeCloseTo(8 / 0.7, 2);
  await page.locator(".peer-how").scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page.evaluate(() =>
        (window as unknown as CraftProbe).__craft.some(
          (entry) => entry.line && entry.duration === 1100,
        ),
      ),
    )
    .toBe(true);
  for (const svg of await page.locator(".peer-exchange-lines").all()) {
    await expect(svg).toHaveAttribute("aria-hidden", "true");
    await expect(svg).toHaveCSS("pointer-events", "none");
  }
});
