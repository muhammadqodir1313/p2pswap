import { test, expect, type Page } from "@playwright/test";
import { isolatedContext, adminAuth, store, profile, login, password } from "./fixtures";
async function signup(page: Page) {
  const email = `questionnaire-${Date.now()}-${Math.random().toString(36).slice(2)}@peerswap.test`;
  await page.goto("/signup");
  await page.locator("#firstName").fill("Aziza");
  await page.locator("#lastName").fill("Sinov");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  await page.locator("button[type=submit]").click();
  await expect(page).toHaveURL(/\/onboarding$/);
  return { email, uid: (await adminAuth.getUserByEmail(email)).uid };
}
const skip = (page: Page) =>
  page.getByRole("button", { name: "Hozircha o‘tkazib yuborish", exact: true });
const next = (page: Page) => page.getByRole("button", { name: "Davom etish", exact: true });

test("onboarding: selection, normalization, refresh recovery, completion and profile editing", async ({
  browser,
}) => {
  const context = await isolatedContext(browser),
    page = await context.newPage();
  try {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const account = await signup(page);
    await page.getByRole("button", { name: "React", exact: true }).click();
    const search = page.getByRole("textbox", { name: "Ko‘nikma qidirish yoki yozish" });
    await search.fill("  react  ");
    await page.getByRole("button", { name: "Yangi ko‘nikma qo‘shish" }).click();
    await expect(page.getByRole("button", { name: "React", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await search.fill("  Raqamli   savodxonlik ");
    await page.getByRole("button", { name: "Yangi ko‘nikma qo‘shish" }).click();
    await page.reload();
    await expect(page.getByRole("button", { name: "React", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(
      page.getByRole("button", { name: "Raqamli savodxonlik ko‘nikmasini olib tashlash" }),
    ).toBeVisible();
    await page.waitForTimeout(350);
    await page.screenshot({ path: "e2e/artifacts/onboarding/onboarding-desktop.png" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({
      path: "e2e/artifacts/onboarding/onboarding-mobile.png",
      fullPage: true,
    });
    await next(page).click();
    await expect(page.getByRole("heading", { name: "Nimalarni o‘rganmoqchisiz?" })).toBeVisible();
    await page.getByRole("button", { name: "Python", exact: true }).click();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Nimalarni o‘rganmoqchisiz?" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Python", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.getByRole("button", { name: "Saqlash va boshlash", exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect.poll(async () => (await profile(account.uid)).onboarding_status).toBe("completed");
    expect((await profile(account.uid)).teach).toEqual(["React", "Raqamli savodxonlik"]);
    expect((await profile(account.uid)).learn).toEqual(["Python"]);
    await page.waitForTimeout(500);
    await page.screenshot({
      path: "e2e/artifacts/onboarding/dashboard-mobile.png",
      fullPage: true,
    });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.screenshot({ path: "e2e/artifacts/onboarding/dashboard-desktop.png" });
    await page.goto("/profile");
    await page
      .getByPlaceholder(/Masalan:/)
      .first()
      .fill("SQL");
    await page
      .getByPlaceholder(/Masalan:/)
      .first()
      .press("Enter");
    await expect.poll(async () => (await profile(account.uid)).teach.includes("SQL")).toBe(true);
    await page.getByPlaceholder("Masalan: Docker, Prompt Engineering…").fill("Docker");
    await page.getByPlaceholder("Masalan: Docker, Prompt Engineering…").press("Enter");
    await expect.poll(async () => (await profile(account.uid)).learn.includes("Docker")).toBe(true);
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Docker ko‘nikmasini olib tashlash" }),
    ).toBeVisible();
    await page.screenshot({ path: "e2e/artifacts/onboarding/profile-desktop.png" });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: "e2e/artifacts/onboarding/profile-mobile.png", fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.getByRole("button", { name: "Chiqish", exact: true }).click();
    await expect(page).toHaveURL(/\/(?:login)?$/);
    await login(page, account.email);
    await expect(page).toHaveURL(/\/dashboard$/);
  } finally {
    await context.close();
  }
});

test("onboarding: skip either step preserves selections and does not repeat", async ({
  browser,
}) => {
  for (const step of [0, 1]) {
    const context = await isolatedContext(browser),
      page = await context.newPage();
    try {
      await page.setViewportSize({ width: 390, height: 844 });
      const account = await signup(page);
      if (step === 1) {
        await page.getByRole("button", { name: "React", exact: true }).click();
        await next(page).click();
      }
      await skip(page).click();
      await expect(page).toHaveURL(/\/dashboard$/);
      const data = await profile(account.uid);
      expect(data.onboarding_status).toBe("skipped");
      expect(data.teach).toEqual(step === 1 ? ["React"] : []);
      await expect(page.getByRole("button", { name: "Profil eslatmasini yopish" })).toBeVisible();
      await page.getByRole("button", { name: "Profil eslatmasini yopish" }).click();
      await expect
        .poll(async () => (await profile(account.uid)).onboarding_prompt_dismissed)
        .toBe(true);
      await page.reload();
      await expect(page.getByRole("button", { name: "Profil eslatmasini yopish" })).toHaveCount(0);
      await page.getByRole("button", { name: "Chiqish", exact: true }).click();
      await expect(page).toHaveURL(/\/(?:login)?$/);
      await login(page, account.email);
      await expect(page).toHaveURL(/\/dashboard$/);
    } finally {
      await context.close();
    }
  }
});

test("onboarding: offline save failure keeps selections and permits retry", async ({ browser }) => {
  const context = await isolatedContext(browser),
    page = await context.newPage();
  try {
    const account = await signup(page);
    await page.getByRole("button", { name: "React", exact: true }).click();
    await context.setOffline(true);
    await next(page).click();
    await expect(page.getByRole("alert")).toContainText("Tanlovlaringiz saqlanib turibdi");
    await expect(next(page)).toBeEnabled();
    await context.setOffline(false);
    await next(page).click();
    await expect(page.getByRole("heading", { name: "Nimalarni o‘rganmoqchisiz?" })).toBeVisible();
    await skip(page).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    expect((await profile(account.uid)).teach).toEqual(["React"]);
  } finally {
    await context.close();
  }
});

test("onboarding: legacy users and stale non-Uzbek preferences are not forced through questionnaire", async ({
  browser,
}) => {
  const context = await isolatedContext(browser),
    page = await context.newPage();
  try {
    const email = `legacy-${Date.now()}@peerswap.test`,
      user = await adminAuth.createUser({ email, password });
    await store.collection("profiles").doc(user.uid).set({
      id: user.uid,
      first_name: "Eski",
      last_name: "Hisob",
      bio: "",
      teach: [],
      learn: [],
      plan: "free",
      peercoins: 10,
      weekly_lessons_used: 0,
      is_active: true,
      is_demo: false,
      created_at: new Date().toISOString(),
    });
    await context.addCookies([{ name: "i18next", value: "en", domain: "127.0.0.1", path: "/" }]);
    await page.addInitScript(() => localStorage.setItem("i18nextLng", "ru"));
    await login(page, email);
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "uz");
    await expect(page.getByRole("heading", { name: "Salom, Eski!" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Change interface language" })).toHaveCount(0);
    expect((await profile(user.uid)).onboarding_status).toBeUndefined();
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  } finally {
    await context.close();
  }
});

test("onboarding: profile provisioning interruption recovers without creating another account", async ({
  browser,
}) => {
  const context = await isolatedContext(browser),
    page = await context.newPage();
  try {
    await context.route("http://127.0.0.1:8080/**", (r) => r.abort());
    const account = await signup(page);
    await expect(page.getByRole("heading", { name: "Hisobingiz yaratildi" })).toBeVisible();
    expect((await adminAuth.getUserByEmail(account.email)).uid).toBe(account.uid);
    await context.unroute("http://127.0.0.1:8080/**");
    await page.evaluate(async () => {
      const modulePath = "/src/lib/firebase.ts";
      const f = await import(modulePath);
      const url = performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .find((n) => n.includes("firebase_firestore.js?"));
      if (url) {
        const sdk = await import(url);
        await sdk.disableNetwork(f.db);
        await sdk.enableNetwork(f.db);
      }
    });
    await page.getByRole("button", { name: "Profilni qayta tayyorlash" }).click();
    await expect(
      page.getByRole("heading", { name: "Qaysi ko‘nikmalaringizni boshqalarga o‘rgata olasiz?" }),
    ).toBeVisible({ timeout: 25000 });
    expect((await adminAuth.getUserByEmail(account.email)).uid).toBe(account.uid);
    await skip(page).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  } finally {
    await context.close();
  }
});
