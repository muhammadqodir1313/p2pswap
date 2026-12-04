import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { cppAnswers } from "../functions/lib/learning/expanded/cpp.js";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";
import { call, seedVerifiedHistory } from "../test/learning-xp-fixture.mjs";

const root = "http://127.0.0.1:3000";
const xpOn = process.env.VITE_LEARNING_XP === "true";
const cpp = "cpp-fundamentals-v2";
const cppUrl = "/learn/courses/cpp-fundamentals/lessons/cpp-output?release=" + cpp;
const design = "calculator-design-v2";
const designUrl = "/learn/courses/calculator-design/lessons/primary-action?release=" + design;

test("private XP learning, quiz, milestones and profile reflect real Firestore rewards", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner();
  const { generation } = await call("getLearningSession", {}, learner);
  if (xpOn)
    await seedVerifiedHistory(fixture, learner, generation, "cpp-fundamentals-v1", {
      "stock-remaining": {},
    });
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
    if (!localStorage.getItem("i18nextLng")) localStorage.setItem("i18nextLng", "en");
    window.xpTones = 0;
    window.quizXpAnimations = 0;
    const nativeAnimate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      if (this.classList.contains("learning-xp-quiz")) window.quizXpAnimations++;
      return nativeAnimate.apply(this, args);
    };
    if (!window.AudioContext) return;
    const Native = window.AudioContext;
    window.AudioContext = class extends Native {
      createOscillator() {
        const oscillator = super.createOscillator();
        const start = oscillator.start.bind(oscillator);
        oscillator.start = (at) => {
          window.xpTones++;
          start(at);
        };
        return oscillator;
      }
    };
  });
  const page = await context.newPage();
  const output = join(process.env.QA_RESULTS, "xp-screenshots");
  await mkdir(output, { recursive: true });
  const chip = (where) => page.locator(`[data-xp-placement="${where}"]`);
  const capture = async (name) => {
    const tag = await page.addStyleTag({
      content:
        "[data-assessment-option], input[type=email] { color:transparent !important; background:#798076 !important; border-radius:4px; }",
    });
    try {
      const first = page.locator("[data-assessment-option]:visible").first();
      if (await first.count()) await expect(first).toHaveCSS("color", "rgba(0, 0, 0, 0)");
      await page.screenshot({ path: join(output, name + ".png") });
    } finally {
      await tag.evaluate((style) => style.remove());
    }
  };
  const enroll = (release) =>
    call("enrollLearningCourse", { generation, courseReleaseId: release }, learner);
  const verify = (amount, where = "workspace") =>
    expect(chip(where).locator("[data-xp-balance]")).toHaveAttribute(
      "data-xp-balance",
      String(amount),
    );
  const timings = {};
  async function login(user) {
    await page.goto(root + "/login");
    await page.locator("#email").fill(user.email);
    await page.locator("#password").fill(user.password);
    await page.locator('form button[type="submit"]').click();
    await expect(page).toHaveURL(/dashboard/);
  }
  async function open(url, where, expected) {
    const started = performance.now();
    await page.goto(root + url);
    await verify(expected, where);
    timings[where] = Math.round(performance.now() - started);
  }
  async function startQuiz() {
    await page.getByRole("tab", { name: "Verified quiz" }).click();
    await page.getByRole("button", { name: "Start quiz" }).click();
  }
  await login(learner);
  if (!xpOn) {
    await page.goto(root + "/learn/catalog");
    await expect(page.getByRole("heading", { level: 1, name: "Learning catalog" })).toBeVisible();
    await expect(chip("learning")).toHaveCount(0);
    await page.goto(root + "/profile");
    await expect(
      page.getByRole("heading", { level: 1, name: "Profile", exact: true }),
    ).toBeVisible();
    await expect(chip("profile")).toHaveCount(0);
    await page.goto(root + cppUrl);
    await expect(page.locator(".immersive-workspace")).toBeVisible();
    await expect(chip("workspace")).toHaveCount(0);
    return;
  }
  let resume;
  const held = new Promise((resolve) => {
    resume = resolve;
  });
  const summaryRoute = "**/getLearningXpSummary";
  await page.route(summaryRoute, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto(root + "/learn/catalog");
  await expect(chip("learning")).toContainText("Loading XP");
  await expect(chip("learning").locator("[data-xp-balance]")).toHaveCount(0);
  resume();
  await verify(0, "learning");
  await page.unroute(summaryRoute);
  await capture("15-historical-pending");
  const addHistory = page.getByRole("button", { name: "Add previous learning XP" });
  await addHistory.focus();
  await expect(addHistory).toBeFocused();
  await page.keyboard.press("Enter");
  await verify(35, "learning");
  assert.equal(await page.evaluate(() => window.xpTones), 0);
  await open("/learn/catalog", "learning", 35);
  await capture("01-learning");
  await page.goto(root + "/learn/paths/cpp-foundations");
  await verify(35, "learning");
  await expect(page.locator(".journey-map")).toBeVisible();
  await capture("02-journey");
  await open("/profile", "profile", 35);
  await capture("04-profile");
  await enroll(cpp);
  await open(cppUrl, "workspace", 35);
  await capture("03-workspace");
  const audit = await new AxeBuilder({ page })
    .include(".learning-xp")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    audit.violations.map(({ id }) => id),
    [],
  );
  const sound = page.getByRole("button", { name: "Learning feedback sound" });
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  const practice = page.locator(".learning-activity").first();
  await practice.getByRole("textbox").first().fill("12");
  await practice.locator('button[type="submit"]').click();
  await expect(practice.getByText("Correct answer", { exact: true })).toBeVisible();
  await verify(35);
  await expect(page.locator(".learning-xp-quiz")).toHaveCount(0);
  await startQuiz();
  const cppForm = page.locator("#verified-cpp-output-check");
  const correct = ["a", "b", "c"].indexOf(cppAnswers["cpp-output"]);
  await cppForm
    .getByRole("radio")
    .nth((correct + 1) % 3)
    .check();
  await cppForm.getByRole("button", { name: "Check answer" }).click();
  await expect(cppForm.locator('[data-answer-outcome="incorrect"]')).toBeVisible();
  await expect(page.locator(".learning-xp-quiz")).toHaveCount(0);
  await verify(35);
  await capture("06-incorrect");
  await cppForm.getByRole("button", { name: "Try again", exact: true }).click();
  await cppForm.getByRole("radio").nth(correct).check();
  await cppForm.getByRole("button", { name: "Check answer" }).click();
  await expect(cppForm.locator('[data-answer-outcome="correct"]')).toBeVisible();
  await expect(page.locator(".learning-xp-quiz")).toContainText("+10 XP");
  await expect(page.locator(".learning-xp-quiz")).toHaveCSS("animation-name", "none");
  assert.equal(await page.evaluate(() => window.quizXpAnimations), 0);
  await verify(65);
  await capture("05-correct");
  await capture("24-reduced-motion");
  assert.equal(await page.evaluate(() => window.xpTones), 0);
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  const completion = page.locator(".learning-xp-completion");
  await expect(completion).toContainText("+30 XP");
  await capture("09-beginner");
  await page.getByRole("button", { name: "Review lesson" }).click();
  await page.reload();
  await verify(65);
  await startQuiz();
  await expect(cppForm.getByText(/Result verified/)).toBeVisible();
  await expect(page.locator(".learning-xp-quiz")).toHaveCount(0);
  await expect(page.locator("[data-xp-pulse]")).toHaveCount(0);
  assert.equal(await page.evaluate(() => window.xpTones), 0);
  await capture("08-repeat");
  await enroll(design);
  await page.goto(root + designUrl);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await verify(65);
  await startQuiz();
  const designForm = page.locator("#verified-invoice-action");
  const designOptions = designForm.getByRole("checkbox");
  await expect(designOptions).toHaveCount(3);
  const texts = await designForm.locator("label [data-assessment-option]").allTextContents();
  assert.equal(texts.length, 3);
  await designOptions.nth(0).check();
  await designOptions.nth(2).check();
  await designForm.getByRole("button", { name: "Check answer" }).click();
  await expect(page.locator(".learning-xp-quiz")).toContainText("+15 XP");
  await expect(page.locator(".learning-xp-quiz")).toContainText("First-attempt bonus");
  await expect.poll(() => page.evaluate(() => window.quizXpAnimations)).toBe(1);
  await page.getByRole("tab", { name: "Practice", exact: true }).click();
  await page.getByRole("tab", { name: "Verified quiz", exact: true }).click();
  assert.equal(await page.evaluate(() => window.quizXpAnimations), 1);
  await capture("07-first-attempt");
  const rendered = performance.now();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(completion).toContainText("+185 XP");
  timings.completionMs = Math.round(performance.now() - rendered);
  await expect(completion).toContainText("Module completed");
  await expect(completion).toContainText("Course completed");
  await capture("12-premium-completion");
  await capture("13-module");
  await capture("14-course");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 460 });
  const dialog = page.getByRole("dialog", { name: "Lesson complete." });
  await expect
    .poll(() =>
      dialog.evaluate((element) => {
        const { bottom, left, right, top } = element.getBoundingClientRect();
        return {
          bottom: bottom <= innerHeight,
          left: left >= 0,
          right: right <= innerWidth,
          top: top >= 0,
        };
      }),
    )
    .toEqual({ bottom: true, left: true, right: true, top: true });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole("button", { name: "Review lesson" }).click();
  await verify(250);
  await capture("17-light");
  await capture("20-english");
  await page.getByRole("button", { name: /dark theme/i }).click();
  await capture("18-dark");
  await page.locator(".immersive-preferences select").selectOption("uz");
  await expect(chip("workspace")).toContainText("O‘rganish XP");
  await capture("19-uzbek");
  await page.locator(".immersive-preferences select").selectOption("en");
  for (const difficulty of [10, 20]) {
    await page.evaluate(async (amount) => {
      const fixtureModule = await import("/e2e/fixtures/learning-xp-token.tsx");
      window.clearXpExample = fixtureModule.showXpExample(amount);
    }, difficulty);
    await expect(page.getByRole("dialog", { name: "Synthetic difficulty example" })).toContainText(
      "Difficulty bonus",
    );
    await capture(difficulty === 10 ? "10-intermediate-fixture" : "11-advanced-fixture");
    await page.evaluate(() => window.clearXpExample());
  }
  await page.setViewportSize({ width: 390, height: 710 });
  await verify(250);
  await capture("22-mobile-workspace");
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  for (const width of [320, 768, 1024, 1920, 390]) {
    await page.setViewportSize({ width, height: 710 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  await open("/learn/catalog", "learning", 250);
  await capture("21-mobile-learning");
  await open("/profile", "profile", 250);
  await capture("23-mobile-profile");
  await page.route(summaryRoute, (route) => route.abort());
  await page.reload();
  await expect(chip("profile")).toContainText("XP unavailable");
  await expect(chip("profile").locator("[data-xp-balance]")).toHaveCount(0);
  await capture("16-unavailable");
  await page.unroute(summaryRoute);
  const other = await fixture.learner();
  await page.evaluate(async () => (await import("/src/lib/firebase.ts")).auth.signOut());
  await login(other);
  await open("/profile", "profile", 0);
  await fixture.db.doc(`learning_lifecycle/${other.uid}`).update({ state: "erasing" });
  await page.reload();
  await expect(chip("profile")).toContainText("XP unavailable");
  await expect(chip("profile").locator("[data-xp-balance]")).toHaveCount(0);
  const ledger = await fixture.db.collection(`profiles/${learner.uid}/learning_xp_events`).get();
  assert.equal(
    ledger.docs.reduce((total, document) => total + document.get("total"), 0),
    250,
  );
  const weekly = await fixture.db.collection(`profiles/${learner.uid}/learning_xp_weeks`).get();
  assert.equal(
    weekly.docs.reduce((total, document) => total + document.get("xp"), 0),
    215,
  );
  await writeFile(
    join(process.env.QA_RESULTS, "xp-browser-timings.json"),
    JSON.stringify(timings, null, 2),
  );
});

test("measure five matched navigations and lesson completions under the selected XP gate", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const observations = [];
  for (let index = 0; index < 5; index++) {
    const learner = await fixture.learner();
    const { generation } = await call("getLearningSession", {}, learner);
    await call("enrollLearningCourse", { generation, courseReleaseId: design }, learner);
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    try {
      await context.addInitScript(() => localStorage.setItem("i18nextLng", "en"));
      const page = await context.newPage();
      await page.goto(root + "/login");
      await page.locator("#email").fill(learner.email);
      await page.locator("#password").fill(learner.password);
      await page.locator('form button[type="submit"]').click();
      await expect(page).toHaveURL(/dashboard/);
      const row = {};
      for (const [placement, url, selector] of [
        ["learning", "/learn/catalog", "h1"],
        ["workspace", designUrl, ".immersive-reading h2"],
        ["profile", "/profile", ".peer-app h1"],
      ]) {
        const start = performance.now();
        await page.goto(root + url);
        await expect(page.locator(selector).first()).toBeVisible();
        row[placement] = Math.round(performance.now() - start);
        if (xpOn) {
          await expect(
            page.locator(`[data-xp-placement="${placement}"] [data-xp-balance]`),
          ).toBeVisible();
          row[placement + "Xp"] = Math.round(performance.now() - start);
        }
      }
      await page.goto(root + designUrl);
      await page.getByRole("tab", { name: "Verified quiz" }).click();
      await page.getByRole("button", { name: "Start quiz" }).click();
      const form = page.locator("#verified-invoice-action");
      const options = form.getByRole("checkbox");
      await options.nth(0).check();
      await options.nth(2).check();
      await form.getByRole("button", { name: "Check answer" }).click();
      await expect(form.locator('[data-answer-outcome="correct"]')).toHaveCount(2);
      const completionStart = performance.now();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
      await expect(page.getByRole("dialog", { name: "Lesson complete." })).toBeVisible();
      row.completion = Math.round(performance.now() - completionStart);
      if (xpOn) {
        await expect(page.locator(".learning-xp-completion")).toContainText("+185 XP");
        row.completionXp = Math.round(performance.now() - completionStart);
      }
      observations.push(row);
    } finally {
      await context.close();
    }
  }
  await writeFile(
    join(process.env.QA_RESULTS, "xp-navigation-timings.json"),
    JSON.stringify({ enabled: xpOn, observations }, null, 2),
  );
});
