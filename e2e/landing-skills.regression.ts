import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("LP2B glass surfaces keep mobile, transparency and high-contrast fallbacks", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Test both transparency branches independently of the host OS preference.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-reduced-transparency", value: "no-preference" },
      { name: "prefers-reduced-motion", value: "reduce" },
    ],
  });
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/");
  const board = page.locator(".peer-exchange-board.peer-workflow");
  await expect(board).toHaveCSS("backdrop-filter", "none");
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(board).toHaveCSS("backdrop-filter", /blur\(12px\)/);
  await cdp.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
  });
  await expect(board).toHaveCSS("backdrop-filter", "none");
  await expect(board).toHaveCSS("background-color", "rgb(21, 23, 19)");
  await cdp.detach();
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await expect(board).toHaveCSS("backdrop-filter", "none");
  await expect(board).toHaveCSS("box-shadow", "none");
  const card = page.locator(".peer-skill-card").first();
  await card.focus();
  await card.press("Space");
  await expect(card).toHaveAttribute("aria-pressed", "true");
  await expect(card).toBeFocused();
});

test("LP2B skill emblems preserve responsive controls and reduced-motion feedback", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    for (const label of [
      "Dasturlash",
      "Ma’lumotlar va vositalar",
      "Dizayn",
      "Tillar",
      "Marketing",
      "Sun’iy intellekt vositalari",
    ]) {
      await page.getByRole("button", { name: label, exact: true }).click();
      const card = page.locator(".peer-skill-card").first();
      await card.focus();
      await expect(card.locator(".peer-skill-emblem")).toHaveAttribute("aria-hidden", "true");
      await expect(card.locator(".peer-emblem-detail")).toHaveCSS("animation-name", "none");
      await card.press("Space");
      await expect(card).toHaveAttribute("aria-pressed", "true");
      await expect(card).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const card = page.locator(".peer-skill-card").first();
  await card.blur();
  await card.focus();
  await expect(card.locator(".peer-emblem-detail")).toHaveCSS(
    "animation-name",
    "peer-glyph-response",
  );
  // Changing the OS preference while focused must stop decorative motion immediately.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(card.locator(".peer-emblem-detail")).toHaveCSS("animation-name", "none");
});

test.beforeEach(async ({ context }) => {
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    return url.hostname === "127.0.0.1" && url.port === "8787" ? route.continue() : route.abort();
  });
  await context.routeWebSocket(/.*/, (socket) => socket.close());
});

test("LP2B keyboard search, Escape, reset and stable focus", async ({ page }) => {
  await page.goto("/");
  const input = page.getByRole("combobox");
  await input.focus();
  await expect(page.getByRole("option")).toHaveCount(6);
  await input.press("ArrowUp");
  await expect(input).toHaveAttribute("aria-activedescendant", /option-5$/);
  await input.press("Escape");
  await input.fill("nodejs");
  await input.press("ArrowDown");
  await expect(input).toHaveAttribute("aria-activedescendant", /option-0$/);
  await input.press("Enter");
  await expect(input).toHaveValue("Node.js");
  await expect(input).toBeFocused();
  await expect(input).toHaveAttribute("aria-expanded", "false");
  await input.press("ArrowUp");
  await input.press("Escape");
  await expect(input).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: "Ko‘nikma tanlovini tozalash" }).click();
  await expect(input).toHaveValue("");
  await expect(input).toBeFocused();
  await input.fill("not a skill");
  await expect(page.getByText("Bu nomga mos ko‘nikma topilmadi.", { exact: false })).toBeVisible();
  await input.press("Tab");
  await expect(input).not.toBeFocused();
});

test("LP2B 320px reflow and keyboard-only category/card controls", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  const category = page.getByRole("button", { name: "Dizayn", exact: true });
  await category.focus();
  await category.press("Space");
  await expect(category).toHaveAttribute("aria-pressed", "true");
  await expect(category).toHaveCSS("outline-style", "solid");
  const card = page.locator(".peer-skill-card").filter({ hasText: "Figma" });
  await card.focus();
  await card.press("Space");
  await expect(card).toHaveAttribute("aria-pressed", "true");
  await expect(card).toBeFocused();
  await expect(card).toHaveCSS("outline-style", "solid");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const targets = await page
    .locator(".peer-skill-categories button, .peer-skill-card, .peer-skill-clear")
    .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().height));
  expect(targets.every((height) => height >= 44)).toBe(true);
});

test("LP2B touch suggestion selection needs no hover", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    serviceWorkers: "block",
  });
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    return url.hostname === "127.0.0.1" && url.port === "8787" ? route.continue() : route.abort();
  });
  await context.routeWebSocket(/.*/, (socket) => socket.close());
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:8787/");
  const input = page.getByRole("combobox");
  await input.tap();
  await input.fill("python");
  await page.getByRole("option", { name: "Python", exact: true }).tap();
  await expect(input).toHaveValue("Python");
  await expect(input).toBeFocused();
  await expect(input).toHaveAttribute("aria-expanded", "false");
  await context.close();
});

test("LP2B shared selection survives category changes without moving focus", async ({ page }) => {
  await page.goto("/");
  const category = page.getByRole("button", { name: "Dizayn", exact: true });
  await category.click();
  const card = page.locator(".peer-skill-card").filter({ hasText: "Figma" });
  await card.click();
  await expect(card).toBeFocused();
  await expect(card).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("combobox")).toHaveValue("Figma");
  await page.getByRole("button", { name: "Tillar", exact: true }).click();
  await expect(page.locator(".peer-explore-selection")).toContainText("Figma");
  await expect(page.locator(".peer-explore-selection")).toContainText("Dizayn");
  await page.getByRole("button", { name: "Tanlovni tozalash", exact: true }).click();
  await expect(page.getByRole("combobox")).toHaveValue("");
  await expect(page.getByRole("button", { name: "Tanlovni tozalash", exact: true })).toBeDisabled();
});

for (const width of [360, 390, 768, 1024, 1440]) {
  test(`LP2B responsive ${width}px and accessible controls`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const input = page.getByRole("combobox");
    await input.fill("sql");
    await expect(page.locator(".peer-headline > span").first()).toHaveCSS("opacity", "1");
    const bounds = await page.locator(".peer-skill-popup").boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    await expect(page.getByRole("option", { name: "SQL JOIN", exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: testInfo.outputPath(`hero-${width}.png`) });
    await input.press("Escape");
    await page.locator("#peer-explore-heading").scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: testInfo.outputPath(`skills-${width}.png`) });
    const axe = await new AxeBuilder({ page })
      .include(".peer-skill-search")
      .include(".peer-explore")
      .analyze();
    expect(axe.violations).toEqual([]);
  });
}

test("LP2B reduced motion, local-only interactions and unchanged destinations", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("combobox")).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("i18nextLng"))).toBe("uz");
  const requests: { url: string; body: string }[] = [];
  page.on("request", (request) =>
    requests.push({ url: request.url(), body: request.postData() ?? "" }),
  );
  const before = await page.evaluate(() => ({
    local: { ...localStorage },
    session: { ...sessionStorage },
  }));
  await page.getByRole("combobox").fill("React");
  await page.getByRole("combobox").press("ArrowDown");
  await page.getByRole("combobox").press("Enter");
  await page.getByRole("button", { name: "Dizayn", exact: true }).click();
  await page.locator(".peer-skill-card").filter({ hasText: "Figma" }).click();
  // AuthProvider already calls testFirestoreConnection on mount. All remote
  // traffic is aborted above. Permit only its read transport, never a new
  // document target or a write/callable introduced by exploration interactions.
  for (const request of requests.filter(({ url }) =>
    /firestore|googleapis|cloudfunctions|supabase/.test(url),
  )) {
    expect(new URL(request.url).pathname).toBe("/google.firestore.v1.Firestore/Listen/channel");
    const payload = decodeURIComponent(request.body);
    const targets = payload.match(/\/documents\/[^"\\]+/g) ?? [];
    expect(targets.every((target) => target === "/documents/test/connection")).toBe(true);
  }
  expect(
    await page.evaluate(() => ({ local: { ...localStorage }, session: { ...sessionStorage } })),
  ).toEqual(before);
  await expect(page.locator(".peer-hero-actions a").first()).toHaveAttribute("href", "/signup");
  await expect(page.locator(".peer-login")).toHaveAttribute("href", "/login");
  await expect(page.locator("#peerpoints")).toHaveCount(0);
  await expect(page).toHaveTitle("PeerSwap — Bilim va ko‘nikma almashish");
  await expect(page.locator(".peer-faq details")).toHaveCount(3);
  await page.locator(".peer-faq summary").first().click();
  await expect(page.locator(".peer-faq details").first()).toHaveAttribute("open", "");
  await expect(page.locator(".peer-faq details").first()).toContainText("ommaviy beta ochilmagan");
  await expect(page.locator('meta[property="og:description"]')).not.toHaveAttribute(
    "content",
    /PeerPoint/,
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".peer-skill-card").first()).toHaveCSS("transform", "none");
});

test("LP2B static content survives disabled JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  await context.route("**/*", (route) =>
    new URL(route.request().url()).hostname === "127.0.0.1" ? route.continue() : route.abort(),
  );
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:8787/");
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator("#peer-explore-heading")).toBeVisible();
  await expect(page.locator(".peer-skill-card").first()).toBeVisible();
  await context.close();
});
