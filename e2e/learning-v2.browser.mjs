import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";
import { pilotRubrics } from "../scripts/learning-v2/private/pilot-rubrics.mjs";
import { pilot } from "../functions/lib/learning/v2-pilot.js";

const origin = "http://127.0.0.1:3000";
const enabled = process.env.VITE_LEARNING_V2 === "true";
const refined = enabled && process.env.VITE_LEARNING_V2_REFINEMENT !== "false";
// With the crafted Journey on, the HTML va CSS path opens in the shared Crafted Journey.
const craftedPath =
  refined &&
  process.env.VITE_LEARNING_REBUILD !== "false" &&
  process.env.VITE_LEARNING_INTERACTIVE === "true" &&
  process.env.VITE_LEARNING_JOURNEY_POLISH !== "false" &&
  process.env.VITE_LEARNING_JOURNEY_CRAFTED !== "false" &&
  process.env.VITE_LEARNING_HTML_CSS_JOURNEY !== "false";
const courseId = "web-layout-v2-pilot";
const workspace = (id) =>
  origin + "/learn/courses/" + courseId + "/lessons/" + id + "?release=web-layout-v2-pilot-r1";

test("Learning V2 owned pilot proves browser mastery, award states, accessibility, and compatibility", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  if (enabled)
    await fixture.db.doc("learning_v2_releases/" + pilot.id).set({
      schemaVersion: 2,
      digest: pilot.digest,
      status: "published",
    });
  const learner = await fixture.learner({ xpV2: enabled });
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
  const directory = join(process.env.QA_RESULTS, "learning-v2-screenshots");
  await mkdir(directory, { recursive: true });
  const capture = (name) =>
    page.screenshot({
      path: join(directory, name + ".png"),
      animations: "disabled",
      mask: [page.locator(".lv2-assessment select, .lv2-assessment .lv2-answer")],
      maskColor: "#565d55",
    });
  const timings = { gate: enabled, grades: [] };

  async function login(account) {
    await page.goto(origin + "/login");
    await page.locator("#email").fill(account.email);
    await page.locator("#password").fill(account.password);
    await page.locator('form button[type="submit"]').click();
    await expect(page).toHaveURL(/dashboard/);
  }
  await login(learner);
  for (const path of [
    "/scripts/learning-v2/private/pilot-rubrics.mjs",
    "/functions/src/learning/v2-pilot.ts?raw",
    "/functions/lib/learning/v2-pilot.js",
  ]) {
    const response = await page.request.get(origin + path);
    assert.ok(
      response.status() === 403 || response.status() === 404,
      "Private source served: " + path,
    );
  }
  const functionsBase = "http://127.0.0.1:5187/demo-peerswap-chat-ui/us-central1/";
  const progressEndpoint = functionsBase + "getLearningV2";
  const progressGate = Promise.withResolvers();
  if (refined) {
    await page.route(
      progressEndpoint,
      async (route) => {
        await progressGate.promise;
        await route.continue();
      },
      { times: 1 },
    );
  }
  const catalogStart = performance.now();
  await page.goto(origin + "/learn/catalog");
  if (!enabled) {
    await expect(
      page.getByRole("heading", { name: "Kurslar katalogi", exact: true }),
    ).toBeVisible();
    await expect(page.locator("#lv2-catalog-title, [data-lv2-balance]")).toHaveCount(0);
    timings.catalogMs = Math.round(performance.now() - catalogStart);
    await capture("00-v1-catalog");
    await page.goto(origin + "/learn/paths/web-foundations");
    await expect(
      page.getByRole("heading", { level: 1, name: "HTML va CSS asoslari" }),
    ).toBeVisible();
    await capture("00-v1-journey");
    await writeFile(
      join(process.env.QA_RESULTS, "learning-v2-browser-timings.json"),
      JSON.stringify(timings, null, 2),
    );
    return;
  }
  const balance = (amount) =>
    expect(page.locator('[data-lv2-balance="' + amount + '"]')).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "O‘rganish yo‘nalishlari", exact: true }),
  ).toBeVisible();
  if (refined) {
    try {
      await expect(page.locator(".lv2-facts [role=status]")).toHaveText("Natijalar yuklanmoqda…");
    } finally {
      progressGate.resolve();
    }
    await expect(page.locator(".lv2-facts [role=status]")).toHaveText("0/2");
  }
  await balance(0);
  timings.catalogMs = Math.round(performance.now() - catalogStart);
  await capture("01-v2-catalog");
  await page.getByLabel("Mavjudligi").selectOption("planned");
  await expect(page.getByRole("link", { name: "Kursni ko‘rish" })).toHaveCount(0);
  await page.getByLabel("Mavjudligi").selectOption("available");
  const overviewStart = performance.now();
  await page.getByRole("link", { name: "Kursni ko‘rish" }).click();
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Qulay va moslashuvchan boshqaruv elementlari",
      exact: true,
    }),
  ).toBeVisible();
  timings.overviewMs = Math.round(performance.now() - overviewStart);
  const masteryMeter = page.getByRole("progressbar", { name: "Tasdiqlangan o‘zlashtirish" });
  if (refined) {
    await page.route(
      progressEndpoint,
      (route) => (route.request().method() === "POST" ? route.abort() : route.continue()),
      { times: 1 },
    );
    await page.reload();
    const retry = page.getByRole("button", { name: "Natijalarni qayta yuklash" });
    await expect(page.getByText("Tasdiqlangan natijalar mavjud emas")).toBeVisible();
    await expect(masteryMeter).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Kursni boshlash" })).toBeDisabled();
    await retry.focus();
    await expect(retry).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(masteryMeter).toHaveAttribute("value", "0");
  }
  await capture("02-v2-overview");
  await page.getByRole("button", { name: "Kursni boshlash" }).click();
  const journeyStart = performance.now();
  await page.getByRole("link", { name: "O‘quv yo‘lini ochish" }).click();
  if (craftedPath) {
    await expect(page.locator("#pilot-journey-title")).toBeVisible();
    await expect(page.getByRole("button", { name: /· Navbatdagi$/ })).toHaveCount(1);
    await expect(page.getByRole("button", { name: /· Yopiq · Talab/ })).toHaveCount(1);
  } else {
    await expect(page.getByRole("heading", { name: "Sizning o‘quv yo‘lingiz" })).toBeVisible();
    await expect(page.getByText(/Yopiq · Talab/)).toBeVisible();
  }
  timings.journeyMs = Math.round(performance.now() - journeyStart);
  await capture("03-v2-journey");
  await page.goto(workspace("flex"));
  await expect(page.getByText(/Avval o‘zlashtiring/)).toBeVisible();
  await capture("11-v2-locked");
  const workspaceStart = performance.now();
  const edition = refined ? "&edition=web-layout-study-r2" : "";
  await page.goto(workspace("cascade") + edition);
  await expect(page.getByRole("heading", { name: "Nazariya va misol" })).toBeVisible();
  timings.workspaceMs = Math.round(performance.now() - workspaceStart);
  await capture("04-v2-theory");
  if (refined) {
    const cascade = page.locator('[data-visualization="cascade-selector-lab"]');
    await cascade.getByLabel("Tekshiriladigan element").selectOption("register");
    await expect(cascade).toContainText("#61449a");
    await capture("18-v2-cascade");
  }
  await page.getByRole("button", { name: "Mashqqa o‘tish" }).click();
  await expect(page.locator('iframe[sandbox=""]')).toBeVisible();
  await page.getByLabel("Mashq CSS kodi").fill(".controls button { color: teal; }");
  await page.getByRole("button", { name: "Ko‘rinishni yangilash" }).click();
  await capture("05-v2-guided");
  await page.getByRole("button", { name: "Bilim tekshiruviga o‘tish" }).click();
  await page.locator('input[value="type"]').check();
  const [wrongReply] = await Promise.all([
    page.waitForResponse(
      (response) =>
        response.url() === functionsBase + "submitLearningV2" &&
        response.request().method() === "POST",
      { timeout: 15000 },
    ),
    page.getByRole("button", { name: "Javobni tekshirish" }).click(),
  ]);
  assert.ok(wrongReply.ok());
  await expect(page.getByRole("heading", { name: "Javobni tuzating" })).toBeVisible();
  await balance(0);
  await capture("06-v2-correction");
  await page.getByRole("button", { name: "Qayta urinish", exact: true }).click();

  async function grade(id, xp, next = true) {
    const answers = pilotRubrics[id].answers;
    if ("selected" in answers)
      await page.locator('input[value="' + answers.selected + '"]').check();
    else {
      const values = Object.values(answers);
      for (let i = 0; i < values.length; i++)
        await page.locator("form.lv2-assessment select").nth(i).selectOption(values[i]);
    }
    const start = performance.now();
    await page.getByRole("button", { name: "Javobni tekshirish", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Javob tasdiqlandi" })).toBeVisible();
    await balance(xp);
    timings.grades.push({
      activityId: id,
      responseAndBalanceMs: Math.round(performance.now() - start),
    });
    if (next) await page.getByRole("button", { name: "Davom etish", exact: true }).click();
  }
  await grade("cascade-specificity", 0, false);
  await capture("16-v2-correct");
  await page.getByRole("button", { name: "Davom etish", exact: true }).click();
  await grade("cascade-order", 0);
  const practical = page.locator("form.lv2-assessment select");
  for (let index = 0; index < (await practical.count()); index++) {
    const correct = Object.values(pilotRubrics["cascade-practical"].answers)[index];
    const available = await practical
      .nth(index)
      .locator("option")
      .evaluateAll((options) => options.map((option) => option.value).filter(Boolean));
    await practical.nth(index).selectOption(available.find((value) => value !== correct));
  }
  await page.getByRole("button", { name: "Javobni tekshirish", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Javobni tuzating" })).toBeVisible();
  await expect(page.getByText("Tuzatish kerak", { exact: true }).first()).toBeVisible();
  await balance(0);
  await capture("17-v2-critical");
  await page.getByRole("button", { name: "Qayta urinish", exact: true }).click();
  await grade("cascade-practical", 3, false);
  await capture("07-v2-practical");
  await page.getByRole("button", { name: "Davom etish", exact: true }).click();
  await capture("12-v2-transfer");
  await grade("cascade-transfer", 5, false);
  const mastered = page.getByRole("heading", { name: "Dars o‘zlashtirildi" });
  await expect(mastered).toBeVisible();
  await mastered.scrollIntoViewIfNeeded();
  await capture("08-v2-mastery");
  await page.reload();
  await balance(5);
  await expect(
    page.getByRole("heading", { name: "Ixcham oraliq qoidasini tiklang" }),
  ).toBeVisible();
  await expect(page.locator(".lv2-award")).toHaveCount(0);
  await page.getByRole("button", { name: "Yo‘naltirilgan mashq", exact: false }).first().click();
  await expect(page.getByLabel("Mashq CSS kodi")).toHaveValue(".controls button { color: teal; }");
  await page.goto(workspace("flex") + edition);
  await expect(page.getByRole("heading", { name: "Nazariya va misol" })).toBeVisible();
  if (refined) {
    const flex = page.locator('[data-visualization="flex-wrap-lab"]');
    await flex.getByLabel("Idish kengligi").selectOption("340");
    await flex.getByLabel("Yordamni ko‘rinishda boshiga o‘tkazish").check();
    await expect(flex).toContainText("Yordam, Yozilish, Jadval");
    await capture("19-v2-flex");
  }
  await page.getByRole("button", { name: "Mashqqa o‘tish" }).click();
  await page.getByRole("button", { name: "Bilim tekshiruviga o‘tish" }).click();
  await grade("flex-width", 5);
  await grade("flex-source", 5);
  await grade("flex-practical", 8);
  await grade("flex-transfer", 10, false);
  await expect(page.getByRole("heading", { name: "Dars o‘zlashtirildi" })).toBeVisible();
  const axe = await new AxeBuilder({ page })
    .include(".lv2")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  assert.deepEqual(
    axe.violations.map(({ id }) => id),
    [],
  );
  await page.getByRole("tab", { name: "O‘rganish" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Ma’lumotnoma" })).toBeFocused();
  await expect(page.getByRole("heading", { name: "Ma’lumotnoma" })).toBeVisible();
  await capture("13-v2-reference");
  await page.getByRole("tab", { name: "Topshiriqlar" }).click();
  await expect(page.getByRole("heading", { name: "Tasdiqlangan topshiriqlar" })).toBeVisible();
  await capture("14-v2-submissions");
  await page.getByRole("tab", { name: "O‘rganish" }).click();
  await page.getByRole("button", { name: "Darsni takrorlash", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Takrorlash", exact: true })).toBeVisible();
  await balance(10);
  await capture("15-v2-review");
  if (refined) {
    await page.goto(workspace("flex") + edition + "&section=project");
    await expect(page.getByText("O‘quv loyihasi · 0 XP")).toBeVisible();
    await expect(page.locator(".lv2-project iframe")).toHaveAttribute("sandbox", "");
    await balance(10);
    await capture("20-v2-project");
    await page.goto(workspace("flex"));
    await expect(page.locator(".lv2-workspace")).toBeVisible();
    await expect(page.locator("[data-visualization]")).toHaveCount(0);
    await balance(10);
  }
  await page.getByRole("tab", { name: "Ma’lumotnoma" }).click();
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width <= 390 ? 460 : 900 });
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      "Overflow at " + width,
    );
  }
  await page.setViewportSize({ width: 390, height: 744 });
  await page.getByRole("button", { name: "Qorong‘i mavzuni yoqish" }).click();
  await expect(page.getByRole("heading", { name: "Ma’lumotnoma" })).toBeVisible();
  await capture("09-v2-mobile-dark-uz");
  if (refined) {
    await page.goto(origin + "/learn/courses/" + courseId);
    await expect(masteryMeter).toHaveAttribute("value", "2");
    await expect(page.getByText("Tasdiqlangan o‘zlashtirish: 2/2")).toBeVisible();
    await page.emulateMedia({ forcedColors: "active" });
    await expect(masteryMeter).toBeVisible();
    assert.notEqual(
      await masteryMeter.evaluate((element) => getComputedStyle(element).appearance),
      "none",
    );
    await page.emulateMedia({ forcedColors: null });
    await capture("21-v2-course-mobile-mastered");
  }
  await page.goto(origin + "/profile");
  await balance(10);
  await capture("10-v2-profile");
  await page.goto(origin + "/learn/catalog?legacy=true");
  await expect(page.getByRole("heading", { name: "Kurslar katalogi", exact: true })).toBeVisible();
  await page.evaluate(async () => (await import("/src/lib/firebase.ts")).auth.signOut());
  await login(await fixture.learner({ xpV2: true }));
  await page.goto(origin + "/learn/catalog");
  await balance(0);
  await writeFile(
    join(process.env.QA_RESULTS, "learning-v2-browser-timings.json"),
    JSON.stringify(timings, null, 2),
  );
});
