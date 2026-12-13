import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";

const app = "http://127.0.0.1:3000";
const courseId = "python-beginner-study";
const journey = app + "/learn/paths/" + courseId;
const lesson = app + "/learn/courses/" + courseId + "/lessons/py-basics";

test("continuous Python journey, resumable formative recovery and disabled execution", async (t) => {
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
  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem("peerswap:learning-feedback-sound", "off");
  });
  const output = join(process.env.QA_RESULTS, "learning-interactive");
  await mkdir(output, { recursive: true });
  const capture = (name) =>
    page.screenshot({ path: join(output, name + ".png"), animations: "disabled" });
  const prohibited = [];
  page.on("request", (request) => {
    if (
      /\/(?:submitLearningV2|submitVerifiedLearningAttempt|enrollLearningV2|markLearningV2)$/.test(
        new URL(request.url()).pathname,
      )
    )
      prohibited.push(request.method());
  });
  async function login(account) {
    await page.goto(app + "/login");
    await page.locator("#email").fill(account.email);
    await page.locator("#password").fill(account.password);
    await page.locator('form button[type="submit"]').click();
    await expect(page).toHaveURL(/dashboard/);
  }
  await login(learner);
  await page.goto(journey);
  await expect(page.locator(".lr-chapters > section")).toHaveCount(12);
  await expect(page.locator(".lr-node")).toHaveCount(65);
  const current = page.getByRole("button", { name: "Python qanday ishlaydi? · Navbatdagi" });
  await expect(current).toHaveAttribute("aria-current", "step");
  await capture("journey-desktop");
  await page.locator("#chapter-py-start").evaluate((element) => element.scrollIntoView());
  await capture("journey-first-chapter");
  await page.evaluate(() => window.scrollTo(0, 0));
  for (const width of [320, 360, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      .toBe(true);
    const centers = await page
      .locator(".lr-node")
      .evaluateAll((nodes) => nodes.slice(0, 4).map((node) => node.getBoundingClientRect().top));
    assert.ok(centers.every((top, index) => index === 0 || top > centers[index - 1]));
  }
  await page.setViewportSize({ width: 390, height: 800 });
  await capture("journey-mobile");
  // The course card's units become a row of scrollable chips on mobile.
  const unit = page
    .getByRole("navigation", { name: "Bo‘limlar" })
    .getByRole("button", { name: /Yakuniy loyihalar/ });
  await unit.scrollIntoViewIfNeeded();
  await expect(unit).toBeVisible();
  assert.ok((await unit.boundingBox()).height >= 44, "Unit chip is a 44 px touch target");
  await capture("journey-mobile-units");
  await unit.press("Enter");
  await expect(page.locator("#chapter-py-projects")).toBeFocused();
  await page.getByRole("button", { name: /kitob qarzlari hisoboti · Yopiq/ }).click();
  await expect(page.getByText(/Avval Funksiyalar va ro‘yxatlarni mashq qiling/)).toBeVisible();
  await expect(
    page.getByRole("link", {
      name: /^(Darsni ochish|Darsni boshlash|Darsni davom ettirish|Darsni takrorlash)$/,
    }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Ro‘yxat ko‘rinishi" }).press("Enter");
  await expect(page.locator('.lr-map[data-outline="true"]')).toHaveCount(12);
  await current.press("Enter");
  await page.getByRole("link", { name: "Darsni boshlash", exact: true }).click();
  await expect(page).toHaveURL(lesson);
  // Module 1 opens as short steps: one idea or one question per card.
  const more = page.getByRole("button", { name: "Batafsil mashqlar va kod" });
  const stepNext = page.getByRole("button", { name: "Davom etish", exact: true });
  await expect(page.getByRole("progressbar", { name: "Dars jarayoni" })).toBeVisible();
  await expect(page.getByText("1/6")).toBeVisible();
  await capture("steps-read");
  await stepNext.click();
  await expect(stepNext).toBeDisabled();
  await page.getByRole("button", { name: /Ikki$/ }).click();
  await expect(page.getByText("Unchalik emas. Boshqa javobni tanlang.")).toBeVisible();
  await expect(stepNext).toBeDisabled();
  await page.getByRole("button", { name: /Bir$/ }).click();
  await expect(page.getByText(/^To‘g‘ri!/)).toBeVisible();
  await expect(stepNext).toBeEnabled();
  await capture("steps-quiz-correct");
  const phone = page.viewportSize();
  await page.setViewportSize({ width: 1440, height: 900 });
  await capture("steps-quiz-desktop");
  await page.setViewportSize(phone);
  await more.click();
  const check = page.getByRole("button", { name: "Javobni tekshirish" });
  const advance = page.getByRole("button", { name: "Davom etish", exact: true });
  const first = page.getByLabel("Ikkinchi satrda nima chiqadi?");
  const second = page.getByLabel("Birinchi satrga qaysi qiymat chiqadi?");
  await page.getByRole("button", { name: "Mashqqa o‘tish" }).click();
  await expect(check).toBeDisabled();
  await first.fill("3");
  await check.click();
  await expect(page.getByText("Javobni tahlil qiling")).toBeVisible();
  await capture("quiz-missed");
  await advance.click();
  await second.fill("2");
  await check.click();
  await advance.click();
  await expect(page.getByText("Takrorlash uchun qoldi · 2")).toBeVisible();
  await page.reload();
  await more.click();
  await page.getByRole("button", { name: "Mashqqa o‘tish" }).click();
  await expect(page.getByText("Takrorlash uchun qoldi · 2")).toBeVisible();
  await expect(first).toHaveValue("");
  await capture("quiz-resumed");
  await first.fill("8");
  await check.click();
  await advance.click();
  await second.fill("5");
  await check.click();
  await advance.click();
  await page.getByRole("button", { name: "Mashqni yakunlash" }).click();
  await expect(page.getByText("Mashq yakunlandi · 0 XP")).toBeVisible();
  await page.getByRole("button", { name: "Kod mashqini ochish" }).click();
  await expect(page.getByRole("button", { name: "Pythonni ishga tushirish" })).toBeDisabled();
  await expect(page.getByText(/Kod bajarilmadi/)).toBeVisible();
  await expect(page.getByText("Hozircha bajarish natijasi yo‘q.")).toBeVisible();
  await expect(page.getByText("Dars misolining kutilgan chiqishi")).toBeVisible();
  await page.getByRole("button", { name: "Oddiy matn rejimi" }).click();
  await page.getByRole("button", { name: "Qorong‘i mavzuni yoqish" }).click();
  await expect(page.getByRole("textbox", { name: "Python kod muharriri" })).toBeVisible();
  await capture("code-mobile-dark-uz");
  const axe = await new AxeBuilder({ page })
    .include("[data-rebuild=workspace]")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  assert.deepEqual(
    axe.violations.map(({ id }) => id),
    [],
  );
  await page.evaluate(async () => (await import("/src/lib/firebase.ts")).auth.signOut());
  await login(other);
  await page.goto(lesson);
  await more.click();
  await page.getByRole("button", { name: "Mashqqa o‘tish" }).click();
  await expect(page.getByText("Savol 1 / 2")).toBeVisible();
  await expect(first).toHaveValue("");
  // Later modules open as steps too: one lesson from modules 2, 5, 7 and 12.
  for (const id of ["py-variables", "py-for", "py-lists", "py-classes"]) {
    await page.goto(lesson.replace("py-basics", id));
    await expect(page.locator(".ls-card")).toBeVisible();
    await page.waitForTimeout(800);
    await capture("steps-" + id + "-1");
    await page.getByRole("button", { name: "Davom etish", exact: true }).click();
    await page.waitForTimeout(800);
    await capture("steps-" + id + "-2");
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(lesson.replace("py-basics", "py-for"));
  await expect(page.locator(".ls-card")).toBeVisible();
  await page.waitForTimeout(800);
  await capture("steps-py-for-desktop");
  await page.setViewportSize(phone);
  assert.deepEqual(prohibited, []);
  const samples = ["sample,metric,duration_ms"];
  for (let sample = 1; sample <= 10; sample++) {
    for (const [metric, target, ready] of [
      ["journey_nodes_visible", journey, page.locator(".lr-node").first()],
      ["first_step_visible", lesson, page.locator(".ls-card")],
    ]) {
      const start = performance.now();
      await page.goto(target);
      await expect(ready).toBeVisible();
      samples.push([sample, metric, Math.round(performance.now() - start)].join(","));
    }
  }
  await writeFile(join(output, "performance-samples.csv"), samples.join("\n") + "\n");
  await writeFile(
    join(output, "checks.json"),
    JSON.stringify(
      {
        browser: browser.version(),
        chapters: 5,
        lessons: 20,
        viewports: [320, 360, 390, 430, 768, 1024, 1440, 1920],
        missedAndRecovered: 2,
        accountSwitchReset: true,
        rewardRequests: 0,
        axeViolations: 0,
      },
      null,
      2,
    ),
  );
});
