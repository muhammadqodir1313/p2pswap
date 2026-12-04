import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { isolatedContext, register, adminAuth, password } from "./fixtures";

const confirmation =
  "Agar ushbu email bilan akkaunt mavjud bo‘lsa, parolni tiklash bo‘yicha ko‘rsatma yuboriladi.";

test("recovery: mobile keyboard validation, neutral responses, genuine reset, invalid/reused codes", async ({
  browser,
}) => {
  const context = await isolatedContext(browser, {
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  const email = `recovery-${Date.now()}@peerswap.test`;
  let uid: string | undefined;
  try {
    uid = await register(page, "Recovery", email);
    await page.getByRole("button", { name: "Chiqish", exact: true }).click();
    await page.goto("/login");
    await page.getByRole("link", { name: "Parolni unutdingizmi?" }).click();
    await expect(page).toHaveURL(/\/forgot-password$/);
    await page.getByRole("button", { name: "Tiklash havolasini yuborish" }).click();
    await expect(page.getByRole("alert")).toHaveText("Bu maydonni to‘ldiring.");
    await page.locator("#email").fill("not-an-email");
    await page.locator("#email").press("Enter");
    await expect(page.getByRole("alert")).toHaveText("Elektron pochta manzilini to‘g‘ri kiriting.");
    for (const address of [email, `unknown-${Date.now()}@peerswap.test`]) {
      await page.locator("#email").fill(address);
      await page.locator("#email").press("Enter");
      await expect(page.getByRole("status")).toHaveText(confirmation);
      await expect(page.locator("button[type=submit]")).toBeDisabled();
      await expect(page.locator("#email")).toHaveValue(address);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    expect(
      (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze())
        .violations,
    ).toEqual([]);
    await page.screenshot({ path: "e2e/artifacts/recovery/mobile.png" });
    // Codes stay only in process memory. Trace/video/screenshots of action URLs are disabled.
    const response = await context.request.get(
      "http://127.0.0.1:9099/emulator/v1/projects/demo-peerswap/oobCodes",
    );
    const records = (await response.json()).oobCodes as {
      email: string;
      oobCode: string;
      oobLink: string;
      requestType: string;
    }[];
    const action = records
      .filter((record) => record.email === email && record.requestType === "PASSWORD_RESET")
      .at(-1);
    expect(Boolean(action)).toBe(true);
    const actionUrl = new URL(action!.oobLink);
    expect(actionUrl.origin).toBe("http://127.0.0.1:9099");
    expect(actionUrl.pathname).toBe("/emulator/action");
    const newPassword = "Changed-local-only-9!";
    const outcome = await page.evaluate(
      async ({ code, email, newPassword }) => {
        const configPath = "/src/lib/firebase.ts";
        const sdkPath = "/node_modules/.vite/deps/firebase_auth.js";
        const { auth, emulatorSettings } = await import(configPath);
        if (emulatorSettings?.projectId !== "demo-peerswap") throw new Error("Emulator required.");
        const sdk = await import(sdkPath);
        const errorCode = async (operation: Promise<unknown>) => {
          try {
            await operation;
            return "unexpected-success";
          } catch (error) {
            return (error as { code: string }).code;
          }
        };
        const invalid = await errorCode(
          sdk.verifyPasswordResetCode(auth, "invalid-local-test-code"),
        );
        const valid = (await sdk.verifyPasswordResetCode(auth, code)) === email;
        const weak = await errorCode(sdk.confirmPasswordReset(auth, code, "x"));
        await sdk.confirmPasswordReset(auth, code, newPassword);
        const reused = await errorCode(sdk.verifyPasswordResetCode(auth, code));
        return { valid, invalid, weak, reused };
      },
      { code: action!.oobCode, email, newPassword },
    );
    expect(outcome).toEqual({
      valid: true,
      invalid: "auth/invalid-action-code",
      weak: "auth/weak-password",
      reused: "auth/invalid-action-code",
    });
    await page.getByRole("link", { name: "Kirish sahifasiga qaytish" }).click();
    await expect(page.locator("#password")).toBeVisible();
    await page.locator("#email").fill(email);
    await page.locator("#password").fill(password);
    await page.locator("#password").press("Enter");
    await expect(page.locator("[data-sonner-toast]")).toContainText("Email yoki parol noto‘g‘ri");
    await expect(page.locator("button[type=submit]")).toBeEnabled();
    await page.locator("#password").fill(newPassword);
    await page.locator("#password").press("Enter");
    await expect(page).toHaveURL(/\/dashboard$/);
    await page.reload();
    await expect(page.getByRole("button", { name: "Chiqish", exact: true })).toBeVisible();
  } finally {
    if (uid) await adminAuth.deleteUser(uid);
    await context.close();
  }
});

test("recovery: duplicate guard, network failure/deadline release loading, retry retains email", async ({
  browser,
}) => {
  const context = await isolatedContext(browser);
  const page = await context.newPage();
  try {
    await page.goto("/forgot-password");
    const email = `retry-${Date.now()}@peerswap.test`;
    await page.locator("#email").fill(email);
    await context.setOffline(true);
    await page.locator("#email").press("Enter");
    await expect(page.getByRole("alert")).toContainText("Internet aloqasini tekshirib");
    await expect(page.locator("button[type=submit]")).toBeEnabled();
    await expect(page.locator("#email")).toHaveValue(email);
    await context.setOffline(false);
    let requests = 0;
    let release: () => void = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route("**/accounts:sendOobCode*", async (route) => {
      requests++;
      await held;
      await route.continue();
    });
    await page.locator("button[type=submit]").click();
    await expect.poll(() => requests).toBe(1);
    await page.locator("form").evaluate((el) => {
      for (let i = 0; i < 5; i++)
        el.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    });
    expect(requests).toBe(1);
    await expect(page.locator("button[type=submit]")).toHaveAttribute("aria-busy", "true");
    // Exercise the actual bounded request, not an accelerated application clock.
    await expect(page.getByRole("alert")).toBeVisible({ timeout: 20000 });
    await expect(page.locator("button[type=submit]")).toBeEnabled();
    await expect(page.locator("#email")).toHaveValue(email);
    const finishedRequest = page.waitForResponse((response) =>
      response.url().includes("accounts:sendOobCode"),
    );
    release();
    await finishedRequest;
    await page.unroute("**/accounts:sendOobCode*");
    await page.locator("button[type=submit]").click();
    await expect(page.getByRole("status")).toHaveText(confirmation);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: "e2e/artifacts/recovery/desktop.png" });
  } finally {
    await context.close();
  }
});
