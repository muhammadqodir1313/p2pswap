// Python curriculum rebuild: course structure, challenge UI, real-runner tests on a representative
// sample of reference solutions, Journey layout at 390/768/1440 px, dark theme and accessibility.
// Flags: profile "runner" (scripts/learning-demo/profiles.mjs). Formative only: nothing is graded,
// stored or rewarded. Every reference solution is also run in Pyodide by the unit suite.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";
import {
  courseLesson,
  courseLessonIds,
  pythonCourse,
} from "../src/features/learning/content/python-course/course.ts";

const app = "http://127.0.0.1:3000";
const course = app + "/learn/courses/python-beginner-study";
const journey = app + "/learn/paths/python-beginner-study";
const tags = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];
// One lesson per kind of check: stdin, stdin + empty input, function checks, OOP and projects.
const sample = [
  "py-arithmetic",
  "py-functions",
  "py-list-loop",
  "py-counting",
  "py-validate-input",
  "py-inheritance",
  "proj-quiz",
  "proj-hotel",
];

test("Python curriculum in the browser", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner({ xpV2: true });
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const output = join(process.env.QA_RESULTS, "python-curriculum");
  await mkdir(output, { recursive: true });
  const checks = [];
  const check = (name) => checks.push(name);

  async function open(viewport, options = {}) {
    const context = await browser.newContext({ viewport, reducedMotion: "reduce", ...options });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    const remote = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (/^https?:$/.test(url.protocol) && !["127.0.0.1", "localhost"].includes(url.hostname))
        remote.push(request.url());
    });
    const functionCalls = [];
    page.on("request", (request) => {
      // getLearningSession is the read-only session lookup every Learning page makes.
      if (/:5187\//.test(request.url()) && !/\/getLearningSession$/.test(request.url()))
        functionCalls.push(request.url());
    });
    await page.goto(app + "/login");
    await page.locator("#email").fill(learner.email);
    await page.locator("#password").fill(learner.password);
    await page.locator('form button[type="submit"]').click();
    await expect(page).toHaveURL(/dashboard/);
    return { context, page, errors, remote, functionCalls };
  }

  const desktop = await open({ width: 1440, height: 900 });
  const { page } = desktop;

  // ---- Course outline: 12 modules and every lesson, in course order.
  await page.goto(course);
  const outline = page.locator(".lv2-python-modules");
  await expect(outline.locator("details")).toHaveCount(pythonCourse.modules.length);
  const hrefs = await outline
    .locator("a")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  assert.deepEqual(
    hrefs.map((href) => href.split("/").pop()),
    courseLessonIds,
    "outline lists every lesson in course order",
  );
  await expect(page.getByText(/Shu qurilmada mashq qilingan · 0\/65/)).toBeVisible();
  await page.screenshot({ path: join(output, "01-outline-1440.png"), fullPage: true });
  check("outline: 12 modules, 65 lessons in order");

  // ---- Learn tab of a new lesson: mistake note and the example output.
  await page.goto(course + "/lessons/py-slices");
  await page.getByRole("button", { name: "Batafsil mashqlar va kod" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    courseLesson("py-slices").title[0],
  );
  await page.getByText("Ko‘p uchraydigan xato").click();
  await expect(page.locator(".lr-theory-panel details p")).toHaveText(
    courseLesson("py-slices").mistake[0],
  );
  await expect(page.locator(".lr-example-output code")).toHaveText(
    courseLesson("py-slices").exampleOutput,
  );
  check("Learn: mistake note and example output");

  // ---- Knowledge check of a new lesson (formative, 0 XP).
  await page.getByRole("button", { name: "Sinab ko‘ring", exact: true }).click();
  const practice = courseLesson("py-slices").practice;
  if (practice.choices) await page.getByLabel(practice.answers[0], { exact: true }).check();
  else await page.locator("#python-prediction").fill(practice.answers[0]);
  await page.getByRole("button", { name: "Javobni tekshirish" }).click();
  await expect(page.locator(".lv2-python-result")).toContainText("To‘g‘ri");
  check("knowledge check answers a new lesson");

  // ---- Challenges through the real runner.
  for (const id of sample) {
    const lesson = courseLesson(id);
    const { challenge } = lesson;
    await page.goto(course + "/lessons/" + id);
    if (lesson.steps) await page.getByRole("button", { name: "Batafsil mashqlar va kod" }).click();
    await page.getByRole("button", { name: "Kod yozish", exact: true }).click();
    const panel = page.locator(".lr-challenge");
    await expect(panel.locator("p").first()).toHaveText(challenge.brief[0]);
    if (lesson.project)
      await expect(page.locator(".lr-project li")).toHaveCount(lesson.project.milestones.length);
    await page.getByRole("button", { name: "Oddiy matn rejimi" }).click();
    const editor = page.getByRole("textbox", { name: "Python kod muharriri" });
    await expect(editor).toHaveValue(challenge.starter);
    // Hints open one at a time; the reference solution appears only after the last hint.
    const hintButton = panel.getByRole("button", {
      name: /Kod ko‘rsatmasi|Keyingi kod ko‘rsatmasi/,
    });
    await expect(panel.getByText("Namunaviy yechimni ko‘rish")).toHaveCount(0);
    for (let n = 1; n <= challenge.hints.length; n += 1) {
      await hintButton.click();
      await expect(panel.locator("ol > li")).toHaveCount(n);
    }
    await expect(hintButton).toBeDisabled();
    await expect(panel.getByText("Namunaviy yechimni ko‘rish")).toBeVisible();

    const runner = page.locator("section.learning-runner");
    const tests = runner.locator('[data-runner-action="tests"]');
    const summary = runner.locator("[data-runner-summary]");
    const total = challenge.cases.length;
    await tests.click();
    await expect(summary).not.toHaveText(`${total} ta testdan ${total} tasi o‘tdi.`, {
      timeout: 60000,
    });
    await expect(summary).toHaveText(new RegExp(`^${total} ta testdan \\d+ tasi o‘tdi`));
    await editor.fill(challenge.solution);
    await tests.click();
    await expect(summary).toHaveText(`${total} ta testdan ${total} tasi o‘tdi.`, {
      timeout: 60000,
    });
    await expect(runner.locator('.learning-runner-case[data-passed="true"]')).toHaveCount(total);
    if (id === "py-functions" || id === "proj-hotel")
      await page.screenshot({ path: join(output, `02-challenge-${id}.png`), fullPage: true });
    check(`${id}: starter fails, reference passes (${total} tests)`);
  }
  const axe = await new AxeBuilder({ page })
    .include(".lv2-python-workbench")
    .withTags(tags)
    .analyze();
  assert.deepEqual(
    axe.violations.map(
      ({ id, nodes }) => id + " " + nodes.map(({ target }) => target.join(" ")).join(", "),
    ),
    [],
    "lesson workbench has no Axe violations",
  );
  check("Axe: 0 violations on the code activity");
  assert.deepEqual(
    desktop.functionCalls,
    [],
    "no write or reward Function call: 0 XP, 0 gems, no mastery",
  );
  assert.deepEqual(desktop.remote, [], "no request leaves the local machine");
  check("no rewards, no remote requests");

  // ---- Journey at three widths, light and dark.
  for (const [name, viewport] of [
    ["1440", { width: 1440, height: 900 }],
    ["768", { width: 768, height: 1024 }],
  ]) {
    await page.setViewportSize(viewport);
    await page.goto(journey);
    await expect(page.locator(".lr-node").first()).toBeVisible({ timeout: 20000 });
    const nodes = await page.locator(".lr-node").count();
    // The continuous Journey (interactive flag) shows every lesson; otherwise one module at a time.
    assert.ok(nodes === courseLessonIds.length || nodes === pythonCourse.modules[0].lessons.length);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    assert.ok(overflow <= 0, `no horizontal overflow at ${name} px`);
    await page.screenshot({ path: join(output, `03-journey-${name}.png`) });
    check(`Journey at ${name} px`);
  }
  const themeButton = page.getByRole("button", {
    name: /Qorong‘i mavzuni yoqish|Yorug‘ mavzuni yoqish/,
  });
  if (await themeButton.count()) {
    await page.goto(course + "/lessons/proj-hotel");
    await page.getByRole("button", { name: "Qorong‘i mavzuni yoqish" }).click();
    await page.getByRole("button", { name: "Kod yozish", exact: true }).click();
    await page.screenshot({ path: join(output, "04-dark-project.png"), fullPage: true });
    await page.getByRole("button", { name: "Yorug‘ mavzuni yoqish" }).click();
    check("dark and light theme on a project lesson");
  }
  assert.deepEqual(desktop.errors, []);
  await desktop.context.close();

  const mobile = await open({ width: 390, height: 844 }, { isMobile: true, hasTouch: true });
  await mobile.page.goto(journey);
  await expect(mobile.page.locator(".lr-node").first()).toBeVisible({ timeout: 20000 });
  await mobile.page.screenshot({ path: join(output, "05-journey-390.png") });
  await mobile.page.goto(course + "/lessons/proj-expenses");
  await mobile.page.getByRole("button", { name: "Kod yozish", exact: true }).tap();
  await expect(mobile.page.locator(".lr-challenge")).toBeVisible();
  const overflow = await mobile.page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  assert.ok(overflow <= 0, "no horizontal overflow at 390 px");
  await mobile.page.screenshot({ path: join(output, "06-mobile-project.png"), fullPage: true });
  assert.deepEqual(mobile.errors, []);
  check("mobile 390 px: Journey and project lesson");
  await mobile.context.close();

  await writeFile(join(output, "summary.json"), JSON.stringify({ checks }, null, 2));
  console.log(JSON.stringify({ checks: checks.length }));
});
