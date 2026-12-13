import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { readFile } from "node:fs/promises";
import { initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { chromium, expect } from "@playwright/test";
const project = "demo-peerswap-chat-ui";
if (
  process.env.GCLOUD_PROJECT !== project ||
  process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8187" ||
  process.env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9197"
)
  throw Error("Isolated emulators required");
const require = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp, deleteApp } = require("firebase-admin/app");
const app = initializeApp({ projectId: project });
const db = require("firebase-admin/firestore").getFirestore(app);
const auth = require("firebase-admin/auth").getAuth(app);
test("MVP discovery, profile persistence, partner navigation and excluded routes", async () => {
  const rules = await initializeTestEnvironment({
    projectId: project,
    firestore: {
      host: "127.0.0.1",
      port: 8187,
      rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8"),
    },
  });
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.route("**/*", (r) => {
    const u = new URL(r.request().url());
    return ["127.0.0.1", "localhost"].includes(u.hostname) || u.protocol === "data:"
      ? r.continue()
      : r.abort();
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const tag = randomUUID().slice(0, 8),
    email = `mvp-${tag}@example.test`,
    password = randomUUID();
  try {
    const own = await auth.createUser({ email, password });
    const base = {
      id: own.uid,
      first_name: "MVP",
      last_name: tag,
      bio: "Sinov",
      teach: ["React"],
      learn: ["SQL"],
      spokenLanguages: ["English"],
      is_active: true,
      is_demo: false,
      class_only: false,
      onboarding_status: "completed",
      plan: "free",
      peercoins: 10,
    };
    await db.doc(`profiles/${own.uid}`).set(base);
    const peer = `mvp_${tag}`;
    await db
      .doc(`profiles/${peer}`)
      .set({ ...base, id: peer, first_name: `Hamkor${tag}`, offeredLevels: { React: "advanced" } });
    const beginner = `beginner_${tag}`;
    await db.doc(`profiles/${beginner}`).set({
      ...base,
      id: beginner,
      first_name: `Boshlovchi${tag}`,
      offeredLevels: { React: "beginner" },
    });
    await page.goto("http://127.0.0.1:3000/login");
    await page.locator("#email").fill(email);
    await page.locator("#password").fill(password);
    await page.getByRole("button", { name: "Kirish", exact: true }).click();
    await expect(page).toHaveURL(/dashboard/);
    await page.getByRole("link", { name: "Hamkor topish", exact: true }).click();
    await expect(page).toHaveURL(/\/matches/);
    await page.getByRole("textbox", { name: "O‘rgatiladigan ko‘nikma" }).fill("React");
    const card = page.getByRole("article").filter({ hasText: `Hamkor${tag}` });
    const beginnerCard = page.getByRole("article").filter({ hasText: `Boshlovchi${tag}` });
    await expect(card).toBeVisible();
    await expect(beginnerCard).toBeVisible();
    await page.getByLabel("Ko‘nikma darajasi", { exact: true }).selectOption("advanced");
    await expect(card).toBeVisible();
    await expect(beginnerCard).toHaveCount(0);
    await card.getByRole("link", { name: "Profilni ko‘rish" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(`Hamkor${tag}`);
    await page.reload();
    await expect(page.getByText("React · Yuqori", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Chat qilish", exact: true })).toBeVisible();
    await mkdir("e2e/artifacts/mvp1b", { recursive: true });
    await page.screenshot({ path: "e2e/artifacts/mvp1b/desktop.png", fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.screenshot({ path: "e2e/artifacts/mvp1b/mobile.png", fullPage: true });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
    );
    await page.goto("http://127.0.0.1:3000/profile");
    await page.getByLabel("React — Ko‘nikma darajasi").selectOption("intermediate");
    await page.getByRole("button", { name: "Darajalarni saqlash" }).click();
    await expect
      .poll(async () => (await db.doc(`profiles/${own.uid}`).get()).data().offeredLevels?.React)
      .toBe("intermediate");
    await page.reload();
    await expect(page.getByLabel("React — Ko‘nikma darajasi")).toHaveValue("intermediate");
    await db.doc(`profiles/${own.uid}`).update({ onboarding_status: "pending" });
    await page.goto("http://127.0.0.1:3000/onboarding");
    await page.getByLabel("React — Ko‘nikma darajasi").selectOption("advanced");
    await page.getByLabel("Muloqot tili", { exact: true }).fill("English");
    await page.getByRole("button", { name: "Hozircha o‘tkazib yuborish" }).click();
    await expect(page).toHaveURL(/dashboard/);
    assert.equal(
      (await db.doc(`profiles/${own.uid}`).get()).data().offeredLevels.React,
      "advanced",
    );
    await page.reload();
    await expect(page).toHaveURL(/dashboard/);
    await page.goto("http://127.0.0.1:3000/calendar");
    await expect(page.getByRole("heading", { name: "Kalendar", exact: true })).toBeVisible();
    await expect(page.getByText("Faqat namuna · Haqiqiy dars band qilinmaydi")).toBeVisible();
    for (const route of ["sessions", "subscription", "admin"]) {
      await page.goto(`http://127.0.0.1:3000/${route}`);
      await expect(
        page.getByRole("heading", { name: "Bu bo‘lim hozircha mavjud emas" }),
      ).toBeVisible();
    }
    assert.equal((await db.doc(`profiles/${own.uid}`).get()).data().peercoins, 10);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await db.terminate();
    await deleteApp(app);
    await rules.cleanup();
  }
});
