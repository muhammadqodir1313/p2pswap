import { test, expect } from "@playwright/test";
import { isolatedContext, register, adminAuth } from "./fixtures";

test("auth regression: mobile keyboard submission, failure recovery, navigation and stable fields", async ({
  browser,
}) => {
  const context = await isolatedContext(browser);
  const page = await context.newPage();
  const email = `auth-regression-${Date.now()}@peerswap.test`;
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await register(page, "Regression", email);
    await expect(page).toHaveURL(/\/dashboard$/);
    await page.getByRole("button", { name: "Chiqish", exact: true }).click();
    await expect(page).toHaveURL(/\/(?:login)?$/);
    await page.goto("/login");
    await page.locator("#email").fill(email);
    await page.locator("#password").fill("intentionally-incorrect-local-test-value");
    await page.locator("#password").press("Enter");
    await expect(page.locator("[data-sonner-toast]")).toBeVisible();
    await expect(page.locator("button[type=submit]")).toBeEnabled();
    await expect(page.locator("#email")).toHaveValue(email);
    await page.locator(".peer-motion-toggle").click();
    await page.locator(".peer-motion-toggle").click();
    await expect(page.locator("#email")).toHaveValue(email);
    await page.locator('a[href="/signup"]').click();
    await expect(page.locator("#firstName")).toBeVisible();
    await page.locator('a[href="/login"]').click();
    await expect(page.locator("#email")).toBeEnabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  } finally {
    await adminAuth.deleteUser((await adminAuth.getUserByEmail(email)).uid);
    await context.close();
  }
});
