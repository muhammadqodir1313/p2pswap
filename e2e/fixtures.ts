import { createRequire } from "node:module";
import type { Browser, BrowserContext, BrowserContextOptions, Page } from "@playwright/test";
import { expect } from "@playwright/test";

if (
  process.env["GCLOUD_PROJECT"] !== "demo-peerswap" ||
  process.env["FIRESTORE_EMULATOR_HOST"] !== "127.0.0.1:8080" ||
  process.env["FIREBASE_AUTH_EMULATOR_HOST"] !== "127.0.0.1:9099"
) {
  throw new Error("Refusing to run browser fixtures outside the local demo emulators.");
}
const browserBase = process.env["PEERSWAP_E2E_BASE_URL"] ?? "http://127.0.0.1:3000";
const browserOrigin = new URL(browserBase);
if (browserOrigin.hostname !== "127.0.0.1" || !["3000", "3001"].includes(browserOrigin.port))
  throw new Error("E2E browser origin must be a known loopback dev port.");
const loadFunctions = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp } = loadFunctions("firebase-admin/app");
const { getAuth } = loadFunctions("firebase-admin/auth");
const { getFirestore } = loadFunctions("firebase-admin/firestore");
const app = initializeApp({ projectId: "demo-peerswap" }, "browser-tests");
export const adminAuth = getAuth(app);
export const store = getFirestore(app);
export const password = "Local-test-3-3-only!";
export const blockedHosts: string[] = [];
export const browserErrors: string[] = [];

export async function isolatedContext(
  browser: Browser,
  device: Pick<
    BrowserContextOptions,
    "viewport" | "isMobile" | "hasTouch" | "deviceScaleFactor"
  > = {},
): Promise<BrowserContext> {
  const context = await browser.newContext({
    ...device,
    baseURL: browserBase,
    locale: "uz-UZ",
    timezoneId: "Asia/Tashkent",
  });
  context.setDefaultTimeout(20_000);
  await context.addCookies([{ name: "i18next", value: "uz", domain: "127.0.0.1", path: "/" }]);
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (
      ["127.0.0.1", "localhost"].includes(url.hostname) &&
      [browserOrigin.port, "5001", "8080", "9099"].includes(url.port)
    )
      return route.continue();
    blockedHosts.push(url.hostname);
    await route.abort("blockedbyclient");
  });
  await context.routeWebSocket(/.*/, (socket) => {
    const url = new URL(socket.url());
    if (["127.0.0.1", "localhost"].includes(url.hostname) && url.port === browserOrigin.port) {
      socket.connectToServer();
    } else {
      blockedHosts.push(url.hostname);
      socket.close();
    }
  });
  context.on("page", (page) => page.on("pageerror", (error) => browserErrors.push(error.message)));
  return context;
}

export async function register(page: Page, first: string, email: string) {
  await page.goto(`${browserBase}/signup`);
  const project = await page.evaluate(async () => {
    const modulePath = "/src/lib/firebase.ts";
    const { app, emulatorSettings } = await import(modulePath);
    return { projectId: app.options.projectId, host: emulatorSettings?.host };
  });
  expect(project).toEqual({ projectId: "demo-peerswap", host: "127.0.0.1" });
  await page.locator("#firstName").fill(first);
  await page.locator("#lastName").fill("E2E");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "Ro‘yxatdan o‘tish", exact: true }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
  await page.getByRole("button", { name: "Hozircha o‘tkazib yuborish", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  const user = await adminAuth.getUserByEmail(email);
  await expect
    .poll(async () => (await store.collection("profiles").doc(user.uid).get()).exists)
    .toBe(true);
  return user.uid as string;
}

export async function login(page: Page, email: string) {
  await page.goto(`${browserBase}/login`);
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.getByRole("button", { name: "Kirish", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

export async function profile(uid: string) {
  return (await store.collection("profiles").doc(uid).get()).data();
}

export async function review(page: Page) {
  await page
    .getByRole("button", { name: /Yakunlash va Baholash/ })
    .first()
    .click();
  const dialog = page.getByRole("dialog").filter({ hasText: "Sessiya yakuni va Baholash" });
  await dialog.getByRole("button", { name: "Baholashni yuborish", exact: true }).click();
  await expect(dialog).not.toBeVisible();
}

/** Security probes use the logged-in browser's real emulator token and REST rules enforcement. */
export async function patchFromBrowser(
  page: Page,
  path: string,
  field: string,
  value: string | boolean,
) {
  return page.evaluate(
    async ({ path, field, value }) => {
      const modulePath = "/src/lib/firebase.ts";
      const { auth } = await import(modulePath);
      const token = await auth.currentUser.getIdToken();
      const response = await fetch(
        `http://127.0.0.1:8080/v1/projects/demo-peerswap/databases/(default)/documents/${path}?updateMask.fieldPaths=${field}`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            fields: {
              [field]:
                typeof value === "boolean" ? { booleanValue: value } : { stringValue: value },
            },
          }),
        },
      );
      return response.status;
    },
    { path, field, value },
  );
}
