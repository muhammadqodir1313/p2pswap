import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { isolatedContext, register, adminAuth } from "./fixtures";

test("calm application geometry remains accessible at desktop and mobile", async ({ browser }) => {
  test.setTimeout(180_000);
  const context = await isolatedContext(browser);
  const page = await context.newPage();
  let uid: string | undefined;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    uid = await register(page, "Ko‘nikma", `richness-${Date.now()}@peerswap.test`);
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of [
        "dashboard",
        "profile",
        "matches",
        "sessions",
        "calendar",
        "subscription",
      ]) {
        await page.goto(`/${route}`);
        await expect(page.locator("h1")).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        );
        await expect(page.locator(".peer-light-stream")).toHaveCount(0);
        const result = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        expect(result.violations).toEqual([]);
        if (route === "dashboard") {
          await expect(page.locator(".peer-empty-mark").first()).toHaveAttribute(
            "aria-hidden",
            "true",
          );
        }
        if (route === "profile" && width === 390) {
          const textWidth = await page
            .locator(".peer-profile-header > .flex-1")
            .evaluate((el) => el.getBoundingClientRect().width);
          expect(textWidth).toBeGreaterThanOrEqual(180);
        }
        await page.screenshot({ path: `e2e/artifacts/scroll/refined-${route}-${width}.png` });
      }
    }
    expect(errors).toEqual([]);
  } finally {
    if (uid) await adminAuth.deleteUser(uid);
    await context.close();
  }
});
