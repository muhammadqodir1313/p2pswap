import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";

const app = "http://127.0.0.1:3000";
const base = app + "/learn/courses/python-beginner-study";
const title = (page, name) => page.getByRole("heading", { level: 1, name });

test("authenticated Python formative study, retry, local persistence and account isolation", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const owner = await fixture.learner({ xpV2: true });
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
  const page = await context.newPage();
  const output = join(process.env.QA_RESULTS, "python-study");
  await mkdir(output, { recursive: true });
  const capture = (name) =>
    page.screenshot({ path: join(output, name + ".png"), animations: "disabled", fullPage: true });
  const awards = [];
  page.on("request", (request) => {
    if (
      /\/(?:submitLearningV2|submitVerifiedLearningAttempt|enrollLearningV2)$/.test(
        new URL(request.url()).pathname,
      )
    )
      awards.push(request.method());
  });
  async function login(user) {
    await page.goto(app + "/login");
    await page.locator("#email").fill(user.email);
    await page.locator("#password").fill(user.password);
    await page.locator('form button[type="submit"]').click();
    await expect(page).toHaveURL(/dashboard/);
  }
  await login(owner);
  await page.goto(app + "/learn/catalog");
  await expect(title(page, "O‘rganish yo‘nalishlari")).toBeVisible();
  await capture("catalog");
  await page.getByRole("link", { name: "Python kursini ko‘rish" }).click();
  await expect(title(page, "Boshlovchilar uchun Python")).toBeVisible();
  await capture("course");
  await page.getByRole("link", { name: "Pythonni boshlash" }).click();
  await expect(title(page, "Python qanday ishlaydi?")).toBeFocused();
  await expect(page.getByRole("button", { name: "Pythonni ishga tushirish" })).toBeDisabled();
  await expect(page.getByText(/Xavfsiz bajarish muhiti kerak/)).toBeVisible();
  await capture("theory");
  const check = page.getByRole("button", { name: "Javobni tekshirish" });
  const answer = page.getByLabel("Ikkinchi satrda nima chiqadi?");
  await expect(check).toBeDisabled();
  await answer.fill("3");
  await check.click();
  await expect(page.getByText(/^Yana urinib ko‘ring/)).toBeVisible();
  await capture("feedback");
  const hint = page.getByRole("button", { name: "Ko‘rsatmani ochish" });
  await hint.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Satrlarni tartib bilan o‘qing.")).toBeVisible();
  await page.getByRole("button", { name: "Keyingi ko‘rsatma" }).click();
  await expect(page.getByText("Har bir print alohida satr chiqaradi.")).toBeVisible();
  await capture("hints");
  await page.getByLabel("Python qoralama muharriri").fill("print(8)");
  await answer.fill("8");
  await check.click();
  await expect(page.getByText("To‘g‘ri · Mashq · 0 XP")).toBeVisible();
  await capture("challenge");
  await page.getByRole("link", { name: "Kurs rejasi", exact: true }).click();
  await expect(page.getByText(/Shu qurilmada mashq qilingan · 1\/65/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Shu qurilmada mashq qilingan · 1\/65/)).toBeVisible();
  await page.getByRole("link", { name: "Mashqni davom ettirish" }).click();
  await expect(title(page, "Print va asosiy yozuv qoidalari")).toBeVisible();
  await page.getByRole("link", { name: "Oldingi dars" }).click();
  await answer.fill("8");
  await check.click();
  await page.getByRole("link", { name: "Kurs rejasi", exact: true }).click();
  await expect(page.getByText(/Shu qurilmada mashq qilingan · 1\/65/)).toBeVisible();
  await page.goto(base + "/lessons/py-project");
  await expect(title(page, "Mini-loyiha: kitob qarzlari hisoboti")).toBeVisible();
  await expect(page.getByText(/bo‘sh ma’lumotlar bilan qoidani qo‘lda tekshiring/)).toBeVisible();
  await page.getByRole("radio", { name: "Atlas" }).check();
  await check.click();
  await expect(page.getByText("To‘g‘ri · Mashq · 0 XP")).toBeVisible();
  await capture("project");
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 860 });
    const readLayout = () =>
      page.evaluate(() => ({
        width: innerWidth,
        scroll: document.documentElement.scrollWidth,
        overflowing: [...document.querySelectorAll(".lv2-python *")]
          .filter((element) => element.getBoundingClientRect().right > innerWidth)
          .slice(0, 12)
          .map((element) => element.tagName + "." + element.className),
      }));
    try {
      await expect
        .poll(async () => {
          const layout = await readLayout();
          return layout.width === width && layout.scroll <= width;
        })
        .toBe(true);
    } catch (cause) {
      throw new Error("overflow at " + width + " " + JSON.stringify(await readLayout()), { cause });
    }
  }
  await page.setViewportSize({ width: 390, height: 780 });
  await expect(title(page, /Mini-loyiha/)).toBeVisible();
  await capture("mobile-uz");
  const axe = await new AxeBuilder({ page })
    .include(".lv2-python")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  assert.deepEqual(
    axe.violations.map(({ id }) => id),
    [],
  );
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.getByLabel("Python qoralama muharriri").focus();
  await expect(page.getByLabel("Python qoralama muharriri")).toBeFocused();
  await page.emulateMedia({ forcedColors: null, reducedMotion: "reduce" });

  const timings = [];
  await page.setViewportSize({ width: 1440, height: 900 });
  async function measure(sample, metric, action, ready) {
    const start = performance.now();
    await action();
    await expect(ready).toBeVisible();
    timings.push({ sample, metric, ms: Math.round(performance.now() - start) });
  }
  for (let sample = 1; sample <= 5; sample++) {
    await measure(
      sample,
      "catalog",
      () => page.goto(app + "/learn/catalog"),
      title(page, "O‘rganish yo‘nalishlari"),
    );
    await measure(
      sample,
      "course",
      () => page.getByRole("link", { name: "Python kursini ko‘rish" }).click(),
      title(page, "Boshlovchilar uchun Python"),
    );
    const workspaceStart = performance.now();
    await page.getByRole("link", { name: "Mashqni davom ettirish" }).click();
    await expect(title(page, "Print va asosiy yozuv qoidalari")).toBeVisible();
    timings.push({
      sample,
      metric: "workspace",
      ms: Math.round(performance.now() - workspaceStart),
    });
    await expect(page.locator("#python-learn + p")).toBeVisible();
    timings.push({ sample, metric: "theory", ms: Math.round(performance.now() - workspaceStart) });
    await measure(
      sample,
      "lesson-navigation",
      () => page.getByRole("link", { name: "Oldingi dars" }).click(),
      title(page, "Python qanday ishlaydi?"),
    );
    await answer.fill("8");
    await measure(
      sample,
      "formative-feedback",
      () => check.click(),
      page.getByText("To‘g‘ri · Mashq · 0 XP"),
    );
  }
  await writeFile(join(output, "timings.json"), JSON.stringify(timings, null, 2));
  await page.evaluate(async () => (await import("/src/lib/firebase.ts")).auth.signOut());
  await login(other);
  await page.goto(base);
  await expect(page.getByText(/Shu qurilmada mashq qilingan · 0\/65/)).toBeVisible();
  assert.deepEqual(awards, []);
});
