import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";

const app = "http://127.0.0.1:3000";
const course = app + "/learn/courses/python-beginner-study";
const journey = app + "/learn/paths/python-beginner-study";
const firstLesson = course + "/lessons/py-basics";
const heading = (page, name) => page.getByRole("heading", { level: 1, name });
const tags = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

test("rebuilt Python learning flow, local draft and study isolation", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner({ xpV2: true });
  const other = await fixture.learner({ xpV2: true });
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  await context.addInitScript(() => {
    localStorage.setItem("peerswap:learning-feedback-sound", "off");
  });
  const page = await context.newPage();
  const output = join(process.env.QA_RESULTS, "learning-rebuild");
  await mkdir(output, { recursive: true });
  const capture = (name) =>
    page.screenshot({ path: join(output, name + ".png"), animations: "disabled" });
  const rewardRequests = [];
  page.on("request", (request) => {
    if (
      /\/(?:submitLearningV2|submitVerifiedLearningAttempt|enrollLearningV2|markLearningV2)$/.test(
        new URL(request.url()).pathname,
      )
    )
      rewardRequests.push(request.method());
  });
  async function login(account, target = page) {
    await target.goto(app + "/login");
    await target.locator("#email").fill(account.email);
    await target.locator("#password").fill(account.password);
    await target.locator('form button[type="submit"]').click();
    await expect(target).toHaveURL(/dashboard/);
  }
  await login(learner);
  await page.goto(app + "/learn/catalog");
  await expect(heading(page, "O‘rganish yo‘nalishlari")).toBeVisible();
  await capture("catalog-desktop-light");
  await page.getByRole("link", { name: "Python kursini ko‘rish" }).click();
  await expect(heading(page, "Boshlovchilar uchun Python")).toBeVisible();
  await capture("python-course-desktop");
  await page.getByRole("link", { name: "O‘quv yo‘lini ko‘rish" }).click();
  await expect(heading(page, "Python o‘quv yo‘lingiz")).toBeVisible();
  const nextNode = page.getByRole("button", { name: "Python qanday ishlaydi? · Navbatdagi" });
  await expect(nextNode).toHaveAttribute("aria-pressed", "true");
  await capture("python-journey-current");
  await page.setViewportSize({ width: 390, height: 740 });
  await expect
    .poll(() =>
      page.evaluate(() => innerWidth === 390 && document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
  await page.locator(".lr-map").scrollIntoViewIfNeeded();
  await capture("python-journey-mobile");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("combobox", { name: "Modul" }).selectOption("py-projects");
  await page.getByRole("button", { name: /kitob qarzlari hisoboti · Yopiq/ }).click();
  await expect(
    page.getByText(/Loyihani ochish uchun Funksiyalar va ro‘yxatlar darsini mashq qiling/),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Darsni ochish" })).toHaveCount(0);
  await capture("python-journey-locked");
  await page.goto(course + "/lessons/py-project");
  await expect(heading(page, "Loyiha yopiq")).toBeVisible();
  await page.goto(journey);
  await page.getByRole("button", { name: "Ro‘yxat ko‘rinishi" }).press("Enter");
  await expect(page.locator(".lr-map")).toHaveAttribute("data-outline", "true");
  await nextNode.focus();
  await expect(nextNode).toBeFocused();
  await page.getByRole("link", { name: "Darsni ochish" }).click();
  await expect(heading(page, "Python qanday ishlaydi?")).toBeFocused();
  await expect(page.locator(".immersive-shell [data-rebuild=workspace]")).toBeVisible();
  await expect(page.getByText("Total orders: 9", { exact: true })).toBeVisible();
  await capture("workspace-theory-light");
  await page.getByRole("button", { name: "Mashqqa o‘tish" }).click();
  await expect(page.getByRole("heading", { name: "Sinab ko‘ring", exact: true })).toBeFocused();
  const answer = page.getByLabel("Ikkinchi satrda nima chiqadi?");
  const check = page.getByRole("button", { name: "Javobni tekshirish" });
  await expect(check).toBeDisabled();
  await answer.fill("3");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await check.hover();
  await page.mouse.down();
  await expect
    .poll(() => check.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe("none");
  await capture("button-pressed-state");
  await page.mouse.move(1, 1);
  await page.mouse.up();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await check.click();
  await expect(page.getByText(/^Yana urinib ko‘ring/)).toBeVisible();
  await capture("feedback-incorrect");
  await page.getByRole("button", { name: "Ko‘rsatmani ochish" }).press("Enter");
  await expect(page.getByText("Satrlarni tartib bilan o‘qing.")).toBeVisible();
  await capture("workspace-hint");
  await answer.fill("8");
  await check.press("Enter");
  await expect(page.getByText("To‘g‘ri · Mashq · 0 XP")).toBeVisible();
  await expect(page.getByRole("link", { name: "Keyingi darsga o‘tish" })).toHaveAttribute(
    "href",
    /py-print$/,
  );
  await capture("feedback-correct");
  await page.getByRole("button", { name: "Kod mashqini ochish" }).click();
  await expect(page.locator(".immersive-monaco[data-editor-ready]")).toBeVisible({
    timeout: 20000,
  });
  await expect(page.getByRole("button", { name: "Pythonni ishga tushirish" })).toBeDisabled();
  await expect(page.getByText(/Kod bajarilmadi/)).toBeVisible();
  await page.locator(".immersive-monaco .view-lines").click();
  // The editor opens with the challenge starter: replace it.
  await page.keyboard.press("Control+A");
  await page.keyboard.insertText("print(8)");
  await expect(page.getByText("Qoralama shu qurilmada saqlandi")).toBeVisible();
  await capture("workspace-monaco");
  await page.getByRole("button", { name: "Oddiy matn rejimi" }).click();
  const editor = page.getByRole("textbox", { name: "Python kod muharriri" });
  await expect(editor).toHaveValue("print(8)");
  await page.reload();
  await page.getByRole("button", { name: "Kod yozish", exact: true }).click();
  await page.getByRole("button", { name: "Oddiy matn rejimi" }).click();
  await expect(editor).toHaveValue("print(8)");
  await page.getByRole("link", { name: "Keyingi dars", exact: true }).click();
  await expect(heading(page, "Print va asosiy yozuv qoidalari")).toBeVisible();
  await page.goto(journey);
  await expect(
    page.getByRole("button", { name: "Python qanday ishlaydi? · Mashq qilingan" }),
  ).toBeVisible();
  await capture("python-journey-practiced");
  await page.goto(course + "/lessons/py-combine");
  await page.getByRole("button", { name: "Mashqqa o‘tish" }).click();
  await page.getByLabel("Nechta qiymat hisoblanadi?").fill("2");
  await check.click();
  await expect(page.getByText("To‘g‘ri · Mashq · 0 XP")).toBeVisible();
  // The rebuilt course continues with a project lesson; py-project is now the capstone.
  await expect(
    page.getByRole("link", { name: "Keyingi darsga o‘tish", exact: true }),
  ).toHaveAttribute("href", /proj-temperature$/);
  await page.goto(course + "/lessons/py-project");
  await expect(heading(page, "Mini-loyiha: kitob qarzlari hisoboti")).toBeVisible();
  await capture("workspace-project");
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 768 ? 460 : 850 });
    await expect
      .poll(() =>
        page.evaluate(
          (width) => innerWidth === width && document.documentElement.scrollWidth <= width,
          width,
        ),
      )
      .toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 700 });
  await page.getByRole("button", { name: "Qorong‘i mavzuni yoqish" }).click();
  await expect(heading(page, /Mini-loyiha/)).toBeVisible();
  await capture("workspace-project-mobile-dark-uz");
  const axe = await new AxeBuilder({ page })
    .include("[data-rebuild=workspace]")
    .withTags(tags)
    .analyze();
  assert.deepEqual(
    axe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })),
    [],
  );
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Oddiy matn rejimi" }).focus();
  await expect(page.getByRole("button", { name: "Oddiy matn rejimi" })).toBeFocused();
  await page.emulateMedia({ forcedColors: null, reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(app + "/learn/catalog");
  await expect(heading(page, "O‘rganish yo‘nalishlari")).toBeVisible();
  await capture("catalog-desktop-dark");
  const timings = [];
  for (let sample = 1; sample <= 10; sample++) {
    const measure = async (metric, action, ready) => {
      const start = performance.now();
      await action();
      await expect(ready).toBeVisible();
      timings.push({ sample, metric, ms: Math.round(performance.now() - start) });
    };
    await measure(
      "catalog",
      () => page.goto(app + "/learn/catalog"),
      heading(page, "O‘rganish yo‘nalishlari"),
    );
    await measure(
      "course",
      () => page.getByRole("link", { name: "Python kursini ko‘rish" }).click(),
      heading(page, "Boshlovchilar uchun Python"),
    );
    await measure(
      "journey",
      () => page.getByRole("link", { name: "O‘quv yo‘lini ko‘rish" }).click(),
      page.locator(".lr-node").first(),
    );
    await measure("first-theory", () => page.goto(firstLesson), page.locator("#python-learn + p"));
    await measure(
      "activity",
      () => page.getByRole("button", { name: "Mashqqa o‘tish" }).click(),
      answer,
    );
    await answer.fill("8");
    await measure(
      "formative-feedback",
      () => check.click(),
      page.getByText("To‘g‘ri · Mashq · 0 XP"),
    );
    await measure(
      "monaco",
      () => page.getByRole("button", { name: "Kod mashqini ochish" }).click(),
      page.locator(".immersive-monaco[data-editor-ready]"),
    );
    await measure(
      "lesson-navigation",
      () => page.getByRole("link", { name: "Keyingi dars", exact: true }).click(),
      heading(page, "Print va asosiy yozuv qoidalari"),
    );
  }
  const freshContexts = [];
  for (let sample = 1; sample <= 5; sample++) {
    const fresh = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    try {
      const target = await fresh.newPage();
      await login(learner, target);
      for (const [metric, url, ready] of [
        ["catalog", app + "/learn/catalog", heading(target, "O‘rganish yo‘nalishlari")],
        ["course", course, heading(target, "Boshlovchilar uchun Python")],
        ["first-theory", firstLesson, target.locator("#python-learn + p")],
      ]) {
        const start = performance.now();
        await target.goto(url);
        await expect(ready).toBeVisible();
        freshContexts.push({ sample, metric, ms: Math.round(performance.now() - start) });
      }
    } finally {
      await fresh.close();
    }
  }
  await writeFile(
    join(output, "timings.json"),
    JSON.stringify({ browser: browser.version(), timings, freshContexts }, null, 2),
  );
  await page.evaluate(async () => (await import("/src/lib/firebase.ts")).auth.signOut());
  await login(other);
  await page.goto(course);
  await expect(page.getByText(/Shu qurilmada mashq qilingan · 0\/65/)).toBeVisible();
  await page.goto(firstLesson);
  await page.getByRole("button", { name: "Kod yozish", exact: true }).click();
  await page.getByRole("button", { name: "Oddiy matn rejimi" }).click();
  // Another account never sees the first learner's draft, only the lesson's starter code.
  await expect(editor).toHaveValue(/^morning_orders = 3\n/);
  await expect(editor).not.toHaveValue(/print\(8\)/);
  assert.deepEqual(rewardRequests, []);
});
