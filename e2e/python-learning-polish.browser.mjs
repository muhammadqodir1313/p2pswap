// Python learning polish (docs/python-learning-polish/): Journey connector geometry on all twelve
// modules, node states and compact previews, the split lesson workspace, interactive examples,
// code ordering, debugging, compact public tests, cancellation and timeout recovery, the
// formative completion panel, mobile views, themes, reduced motion and performance metrics.
// Flags: profile "polish" (crafted + interactive + runner). Formative only: nothing is graded,
// stored or rewarded; the suite asserts that no write or reward Function is called.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";
import {
  courseLesson,
  courseQuestions,
  pythonCourse,
} from "../src/features/learning/content/python-course/course.ts";

const app = "http://127.0.0.1:3000";
const course = app + "/learn/courses/python-beginner-study";
const journey = app + "/learn/paths/python-beginner-study";
const tags = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

test("Python learning polish in the browser", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner({ xpV2: true });
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const output = join(process.env.QA_RESULTS, "python-learning-polish");
  await mkdir(output, { recursive: true });
  const checks = [];
  const check = (name) => checks.push(name);
  const metrics = {};

  async function open(viewport, options = {}) {
    const context = await browser.newContext({ viewport, reducedMotion: "reduce", ...options });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    const remote = [];
    const functionCalls = [];
    page.on("request", (request) => {
      const url = new URL(request.url());
      if (/^https?:$/.test(url.protocol) && !["127.0.0.1", "localhost"].includes(url.hostname))
        remote.push(request.url());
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
  const shot = (page, name, full = false) =>
    page.screenshot({ path: join(output, name + ".png"), fullPage: full, animations: "disabled" });

  /** Every connector starts and ends on a node centre and stays inside its path box. */
  async function connectorReport(page) {
    return page.evaluate(() => {
      const near = (a, b) => Math.abs(a - b) <= 2.5;
      const card = document.querySelector(".lr-course")?.getBoundingClientRect();
      return [...document.querySelectorAll(".lr-path")].map((path) => {
        const box = path.getBoundingClientRect();
        const svg = path.querySelector(":scope > svg.cu-connectors");
        const nodes = [...path.querySelectorAll(":scope > ol > li > .lr-node")].map((node) => {
          const r = node.getBoundingClientRect();
          return {
            x: r.left - box.left - path.clientLeft + r.width / 2,
            y: r.top - box.top - path.clientTop + r.height / 2,
          };
        });
        const paths = svg ? [...svg.querySelectorAll("path")] : [];
        const problems = [];
        if (!svg) problems.push("no svg");
        if (paths.length !== Math.max(0, nodes.length - 1))
          problems.push(`paths ${paths.length} for ${nodes.length} nodes`);
        const s = svg?.getBoundingClientRect();
        if (
          s &&
          (s.left < box.left - 1 ||
            s.right > box.right + 1 ||
            s.top < box.top - 1 ||
            s.bottom > box.bottom + 1)
        )
          problems.push("svg outside its path box");
        if (
          s &&
          card &&
          s.right > card.left &&
          s.left < card.right &&
          s.bottom > card.top &&
          s.top < card.bottom
        )
          problems.push("svg overlaps the course card");
        paths.forEach((element, index) => {
          const numbers = element
            .getAttribute("d")
            .match(/-?\d+(\.\d+)?/g)
            .map(Number);
          const [x1, y1] = numbers;
          const [x2, y2] = numbers.slice(-2);
          const a = nodes[index];
          const b = nodes[index + 1];
          if (!a || !b || !near(x1, a.x) || !near(y1, a.y) || !near(x2, b.x) || !near(y2, b.y))
            problems.push(`segment ${index} does not join its nodes`);
          const bbox = element.getBBox();
          const width = Number(svg.getAttribute("width"));
          const height = Number(svg.getAttribute("height"));
          if (
            bbox.x < -1 ||
            bbox.y < -1 ||
            bbox.x + bbox.width > width + 1 ||
            bbox.y + bbox.height > height + 1
          )
            problems.push(`segment ${index} leaves the canvas`);
        });
        return {
          module: path.closest("[data-chapter]")?.getAttribute("data-chapter"),
          nodes: nodes.length,
          problems,
        };
      });
    });
  }

  // ======================= Journey =======================
  const desktop = await open({ width: 1440, height: 900 });
  const { page } = desktop;
  let started = Date.now();
  await page.goto(journey);
  await expect(page.locator(".lr-node")).toHaveCount(65);
  await expect(page.locator(".cu-connectors path")).toHaveCount(65 - 12);
  metrics.journeyRenderMs = Date.now() - started;
  assert.equal(
    await page.locator("iframe[data-learning-runner]").count(),
    0,
    "no Python on Journey",
  );
  for (const [name, width, height] of [
    ["1920", 1920, 1080],
    ["1440", 1440, 900],
    ["1024", 1024, 768],
    ["768", 768, 1024],
    ["390", 390, 844],
    ["320", 320, 640],
  ]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(150);
    const report = await connectorReport(page);
    assert.equal(report.length, 12, "all twelve modules have a path");
    assert.deepEqual(
      report.filter(({ problems }) => problems.length),
      [],
      `connectors at ${name}px`,
    );
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    assert.ok(overflow <= 0, `no horizontal overflow on Journey at ${name}px`);
    await page.locator("#chapter-py-start").evaluate((el) => el.scrollIntoView());
    await shot(page, `journey-${name}`);
  }
  check("Journey connectors join measured nodes and stay in their canvas: 12 modules × 6 widths");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator("#chapter-py-loops").evaluate((el) => el.scrollIntoView());
  await shot(page, "journey-1440-loops");

  // Node selection and compact preview (keyboard).
  const first = page.getByRole("button", { name: "Python qanday ishlaydi? · Navbatdagi" });
  await first.focus();
  await first.press("Enter");
  const preview = page.locator(".lr-node-preview:popover-open");
  await expect(preview.getByRole("heading")).toHaveText("Python qanday ishlaydi?");
  await expect(preview.locator(".lr-preview-goal")).toHaveText(/\S/);
  await expect(preview.locator(".lr-preview-kind")).toHaveText(/daqiqa$/);
  await expect(preview.locator(".lr-preview-state")).toHaveText("Navbatdagi");
  await expect(preview.getByRole("link", { name: "Darsni boshlash" })).toBeVisible();
  const box = await preview.boundingBox();
  assert.ok(box.width <= 280 && box.height <= 260, "preview stays compact");
  await shot(page, "journey-preview");
  await page.keyboard.press("Escape");
  check("node selection: compact preview with goal, duration, type, status and action");

  // Module navigation from the course card, Resume and the outline fallback.
  await page.locator(".lr-course-units button", { hasText: "Xatolarni boshqarish" }).click();
  await expect(page.locator("#chapter-py-errors")).toBeFocused();
  await expect(page.locator(".lr-course-continue")).toHaveAttribute("href", /lessons\/py-basics$/);
  await page.getByRole("button", { name: "Ro‘yxat ko‘rinishi" }).click();
  await expect(page.locator('.lr-map[data-outline="true"]')).toHaveCount(12);
  await expect(page.locator(".cu-connectors")).toHaveCount(0);
  await page.getByRole("button", { name: "Ro‘yxat ko‘rinishi" }).click();
  await expect(page.locator(".cu-connectors")).toHaveCount(12);
  check("module navigation, Resume target and list-view fallback");
  const journeyAxe = await new AxeBuilder({ page }).include(".lr-journey").withTags(tags).analyze();
  assert.deepEqual(
    journeyAxe.violations.map(({ id }) => id),
    [],
    "Journey: no Axe violations",
  );
  await page.getByRole("button", { name: "Qorong‘i mavzu", exact: true }).click();
  await page.locator("#chapter-py-collections").evaluate((el) => el.scrollIntoView());
  await shot(page, "journey-1440-dark");
  assert.deepEqual(
    (await connectorReport(page)).filter(({ problems }) => problems.length),
    [],
    "dark theme connectors",
  );
  await page.getByRole("button", { name: "Yorug‘ mavzu", exact: true }).click();
  check("Journey: Axe clean, dark theme");

  // ======================= Workspace (desktop) =======================
  const lesson = courseLesson("py-accumulate");
  started = Date.now();
  await page.goto(course + "/lessons/py-accumulate");
  await page.getByRole("button", { name: "Batafsil mashqlar va kod" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(lesson.title[0]);
  await expect(page.locator(".immersive-monaco[data-editor-ready]")).toBeVisible({
    timeout: 20000,
  });
  metrics.editorReadyMs = Date.now() - started;
  assert.equal(
    await page.locator("iframe[data-learning-runner]").count(),
    0,
    "no Python until Run",
  );
  const split = page.locator(".cu-split");
  await expect(split).toBeVisible();
  const editorBox = await page.locator(".immersive-monaco").boundingBox();
  assert.ok(editorBox.y < 300, `editor starts near the top (${Math.round(editorBox.y)}px)`);
  await shot(page, "workspace-learn-1440-full", true);
  // The whole split (lesson, editor, Run and Test) is on screen without scrolling the page.
  const splitBox = await split.boundingBox();
  assert.ok(
    splitBox.y + splitBox.height <= 900,
    `split fits the viewport (${splitBox.y + splitBox.height}px)`,
  );
  assert.ok(splitBox.width >= 1100, `split uses the page width (${splitBox.width}px)`);
  await shot(page, "workspace-learn-1440");
  // Independent scrolling: the lesson pane scrolls, the page does not.
  const pane = page.locator(".cu-pane-start");
  await pane.hover();
  await page.mouse.wheel(0, 400);
  await expect.poll(() => pane.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  assert.equal(await page.evaluate(() => scrollY), 0, "page itself does not scroll");
  // Keyboard resizing, persisted.
  const divider = page.getByRole("separator", { name: "Dars va muharrir kengligini o‘zgartirish" });
  const before = Number(await divider.getAttribute("aria-valuenow"));
  await divider.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(divider).toHaveAttribute("aria-valuenow", String(before + 8));
  await page.reload();
  await page.getByRole("button", { name: "Batafsil mashqlar va kod" }).click();
  await expect(divider).toHaveAttribute("aria-valuenow", String(before + 8));
  await page.keyboard.press("Home");
  await divider.focus();
  await page.keyboard.press("End");
  await expect(divider).toHaveAttribute("aria-valuenow", "70");
  await page.keyboard.press("Home");
  await expect(divider).toHaveAttribute("aria-valuenow", "30");
  await divider.dblclick();
  check("desktop split: editor near the top, independent scrolling, keyboard resize persisted");

  // Interactive example: edit, run real Python, compare, restore; the challenge draft is untouched.
  await page.getByRole("button", { name: "Misolni o‘zgartirib ishga tushirish" }).click();
  const example = page.locator(".cu-snippet[data-mode=example]");
  const exampleCode = example.getByLabel("Misol kodi");
  await expect(exampleCode).toHaveValue(lesson.example.source);
  await exampleCode.fill(lesson.example.source.replace(/\d+/, "100"));
  started = Date.now();
  await example.getByRole("button", { name: "Ishga tushirish" }).click();
  await expect(example.locator(".cu-feedback")).toContainText(
    /Natija (farq qiladi|asl misol bilan bir xil)/,
    {
      timeout: 60000,
    },
  );
  metrics.coldRunMs = Date.now() - started;
  await expect(example.locator(".cu-output[data-match]")).toHaveCount(1);
  await shot(page, "workspace-explore");
  await example.getByRole("button", { name: "Asl misolni tiklash" }).click();
  await expect(exampleCode).toHaveValue(lesson.example.source);
  started = Date.now();
  await example.getByRole("button", { name: "Ishga tushirish" }).click();
  await expect(example.locator(".cu-feedback")).toHaveText("Natija asl misol bilan bir xil.");
  metrics.warmRunMs = Date.now() - started;
  await page.getByRole("button", { name: "Oddiy matn rejimi" }).click();
  const editor = page.getByRole("textbox", { name: "Python kod muharriri" });
  await expect(editor).toHaveValue(lesson.challenge.starter);
  assert.equal(await page.locator("iframe[data-learning-runner]").count(), 1, "one shared sandbox");
  check("interactive example runs real Python, compares, restores; challenge draft untouched");

  // Knowledge check: one wrong answer (red), then correct answers, then the review (green).
  await page.getByRole("button", { name: "Mashqqa o‘tish" }).click();
  const answer = async (item, value) => {
    if (item.choices) await page.getByLabel(value, { exact: true }).check();
    else await page.locator("#python-prediction").fill(value);
    await page.getByRole("button", { name: "Javobni tekshirish" }).click();
  };
  const questions = courseQuestions("py-accumulate");
  const wrong = (item) =>
    item.choices ? item.choices.find((choice) => !item.answers.includes(choice)) : "notright";
  await answer(questions[0].question, wrong(questions[0].question));
  await expect(page.locator(".lv2-python-result")).toHaveAttribute("data-verdict", "retry");
  await expect(page.locator(".lv2-python-result")).toContainText("Javobni tahlil qiling");
  await shot(page, "feedback-incorrect");
  await page.getByRole("button", { name: "Davom etish", exact: true }).click();
  for (const { question } of questions.slice(1)) {
    await answer(question, question.answers[0]);
    await expect(page.locator(".lv2-python-result")).toHaveAttribute("data-verdict", "correct");
    await page.getByRole("button", { name: "Davom etish", exact: true }).click();
  }
  await expect(page.getByText(/Takrorlash uchun qoldi · 1/)).toBeVisible();
  await answer(questions[0].question, questions[0].question.answers[0]);
  await expect(page.locator(".lv2-python-result")).toContainText("To‘g‘ri · Mashq · 0 XP");
  await shot(page, "feedback-correct");
  await page.getByRole("button", { name: "Davom etish", exact: true }).click();
  check("quiz feedback: incorrect (red, review queue) and correct (green)");

  // Code ordering with keyboard buttons: one wrong check, then solved.
  const ordering = page.locator(".cu-ordering");
  await expect(ordering).toBeVisible();
  await ordering.getByRole("button", { name: "Tartibni tekshirish" }).click();
  await expect(ordering.locator(".cu-feedback")).toHaveAttribute("data-verdict", "retry");
  await expect(ordering.locator(".cu-feedback")).toContainText("Hali emas");
  await shot(page, "ordering-retry");
  const target = lesson.ordering.lines;
  for (let at = 0; at < target.length; at += 1) {
    const lines = await ordering.locator(".cu-code-line").allTextContents();
    let from = lines.findIndex((line, index) => index >= at && line === target[at]);
    while (from > at) {
      await ordering
        .locator("li")
        .nth(from)
        .getByRole("button", { name: /^Yuqoriga:/ })
        .click();
      from -= 1;
    }
  }
  await ordering.getByRole("button", { name: "Tartibni tekshirish" }).click();
  await expect(ordering.locator(".cu-feedback")).toHaveAttribute("data-verdict", "correct");
  await expect(ordering.locator(".cu-feedback pre")).toHaveText(lesson.ordering.output);
  await shot(page, "ordering-correct");
  check("code ordering: keyboard moves, incorrect then correct with explanation");

  // Debugging: the broken program runs for real, then the fix.
  const debug = page.locator(".cu-snippet[data-mode=debug]");
  await expect(debug.locator(".cu-chip")).toContainText("Sikl xatosi");
  await debug.getByRole("button", { name: "Ishga tushirish" }).click();
  await expect(debug.locator(".cu-feedback")).toHaveAttribute("data-verdict", "retry", {
    timeout: 30000,
  });
  await expect(debug.locator(".cu-feedback")).toContainText("Hali tuzatilmadi");
  await debug.getByRole("button", { name: "Ko‘rsatma" }).click();
  await expect(debug.locator(".cu-hint")).toBeVisible();
  await debug.getByLabel("Tuzatiladigan kod").fill(lesson.debug.fixed);
  await debug.getByRole("button", { name: "Ishga tushirish" }).click();
  await expect(debug.locator(".cu-feedback")).toHaveAttribute("data-verdict", "correct", {
    timeout: 30000,
  });
  await expect(debug.locator(".cu-feedback")).toContainText("Tuzatildi · Mashq · 0 XP");
  await shot(page, "debug-fixed");
  check("debugging: real run of the bug, hint, fix verified by output");

  // Public tests: starter fails (first failure open, passes collapsed), reference passes.
  await page.getByRole("button", { name: "Kod yozish", exact: true }).click();
  await expect(page.locator(".lr-challenge")).toBeVisible();
  const runner = page.locator("section.learning-runner");
  const testsButton = runner.locator('[data-runner-action="tests"]');
  const summary = runner.locator("[data-runner-summary]");
  const total = lesson.challenge.cases.length;
  await expect(runner.locator(".learning-runner-tests")).toContainText(`${total} ta ochiq test`);
  await testsButton.click();
  await expect(summary).toHaveText(new RegExp(`^${total} ta testdan \\d+ tasi o‘tdi\\.$`), {
    timeout: 60000,
  });
  await expect(summary).not.toHaveText(`${total} ta testdan ${total} tasi o‘tdi.`);
  const failed = runner.locator('.learning-runner-case[data-passed="false"]');
  await expect(failed.first().locator("details")).toHaveAttribute("open", "");
  await expect(failed.first().locator(".learning-runner-why")).toHaveText(/\S/);
  for (const passedCase of await runner
    .locator('.learning-runner-case[data-passed="true"] details')
    .all())
    assert.equal(await passedCase.getAttribute("open"), null, "passed cases stay collapsed");
  await expect(runner.locator(".learning-runner-progress > [data-state=failed]")).not.toHaveCount(
    0,
  );
  await shot(page, "tests-failing-1440");
  await editor.fill(lesson.challenge.solution);
  started = Date.now();
  await testsButton.click();
  await expect(summary).toHaveText(`${total} ta testdan ${total} tasi o‘tdi.`, { timeout: 60000 });
  metrics.testBatchMs = Date.now() - started;
  metrics.testCases = total;
  await expect(runner.locator(".learning-runner-progress > [data-state=passed]")).toHaveCount(
    total,
  );
  await expect(runner.locator(".learning-runner-case details[open]")).toHaveCount(0);
  await shot(page, "tests-passing-1440");
  check("public tests: compact results, first failure expanded, genuine pass after fix");

  // Cancellation and timeout recovery.
  await editor.fill("while True:\n    pass");
  await runner.locator('[data-runner-action="run"]').click();
  await expect(runner.locator('[data-runner-action="stop"]')).toBeVisible();
  await page.waitForTimeout(400);
  started = Date.now();
  await runner.locator('[data-runner-action="stop"]').click();
  await expect(runner.locator(".learning-runner-status")).toHaveText("Bajarish to‘xtatildi.");
  metrics.cancelMs = Date.now() - started;
  await editor.fill('print("tiklandi")');
  started = Date.now();
  await runner.locator('[data-runner-action="run"]').click();
  await expect(runner.locator(".learning-runner-console")).toHaveText("tiklandi\n", {
    timeout: 60000,
  });
  metrics.recoveryAfterCancelMs = Date.now() - started;
  await editor.fill("while True:\n    pass");
  started = Date.now();
  await runner.locator('[data-runner-action="run"]').click();
  await expect(runner.locator(".learning-runner-status")).toHaveText(/^Vaqt chegarasi/, {
    timeout: 20000,
  });
  metrics.timeoutMs = Date.now() - started;
  await editor.fill('print("yana")');
  await runner.locator('[data-runner-action="run"]').click();
  await expect(runner.locator(".learning-runner-console")).toHaveText("yana\n", { timeout: 60000 });
  check("cancellation and timeout recover to a working sandbox");

  // Completion panel (formative): built from this visit's real activity.
  await editor.fill(lesson.challenge.solution);
  await page.getByRole("button", { name: "Sinab ko‘ring", exact: true }).click();
  await page.getByRole("button", { name: "Mashqni yakunlash" }).click();
  const complete = page.locator(".cu-complete");
  await expect(complete).toBeVisible();
  await expect(complete.locator("dd").nth(0)).toHaveText("4/4");
  await expect(complete.locator("dd").nth(1)).toHaveText(`${total}/${total}`);
  await expect(complete.locator("dd").nth(2)).toHaveText("1");
  await expect(complete).toContainText("Server tasdiqlagan natija: Python uchun hozircha yo‘q");
  await expect(complete.getByRole("link", { name: "Keyingi darsga o‘tish" })).toHaveAttribute(
    "href",
    /py-break$/,
  );
  await expect(complete.getByRole("link", { name: "O‘quv yo‘liga qaytish" })).toBeVisible();
  await shot(page, "completion-1440");
  const workspaceAxe = await new AxeBuilder({ page }).include(".lr-ws").withTags(tags).analyze();
  assert.deepEqual(
    workspaceAxe.violations.map(
      ({ id, nodes }) => id + " " + nodes.map(({ target }) => target.join(" ")).join(", "),
    ),
    [],
    "workspace: no Axe violations",
  );
  check("completion: activities, public tests, reviewed mistakes, next lesson; Axe clean");

  // Dark theme and reduced motion versus motion.
  await page.getByRole("button", { name: "Qorong‘i mavzuni yoqish" }).click();
  await page.getByRole("button", { name: "Kod yozish", exact: true }).click();
  await shot(page, "workspace-code-1440-dark");
  await page.getByRole("button", { name: "Yorug‘ mavzuni yoqish" }).click();
  await page.getByRole("button", { name: "Sinab ko‘ring", exact: true }).click();
  assert.equal(await complete.evaluate((el) => getComputedStyle(el).animationName), "none");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.getByRole("button", { name: "O‘rganish", exact: true }).click();
  await page.getByRole("button", { name: "Sinab ko‘ring", exact: true }).click();
  assert.equal(await complete.evaluate((el) => getComputedStyle(el).animationName), "cu-pop");
  await page.emulateMedia({ reducedMotion: "reduce" });
  check("dark theme; animations off with reduced motion, on otherwise");

  // Drafts survive tab switches and reloads.
  await page.reload();
  await page.getByRole("button", { name: "Batafsil mashqlar va kod" }).click();
  await page.getByRole("button", { name: "Kod yozish", exact: true }).click();
  await page.getByRole("button", { name: "Oddiy matn rejimi" }).click();
  await expect(editor).toHaveValue(lesson.challenge.solution);
  check("challenge draft persists across reloads");
  assert.deepEqual(desktop.functionCalls, [], "no write or reward Function call: 0 XP, 0 gems");
  assert.deepEqual(desktop.remote, [], "no request leaves the local machine");
  assert.deepEqual(desktop.errors, []);
  check("zero rewards, no remote requests, no page errors (desktop)");
  await desktop.context.close();

  // ======================= Mobile =======================
  const mobile = await open({ width: 390, height: 844 }, { isMobile: true, hasTouch: true });
  const phone = mobile.page;
  await phone.goto(course + "/lessons/py-functions");
  await phone.getByRole("button", { name: "Batafsil mashqlar va kod" }).tap();
  await expect(phone.getByRole("heading", { level: 1 })).toBeVisible();
  const navHeight = await phone
    .locator(".lv2-python-nav")
    .first()
    .evaluate((el) => el.getBoundingClientRect().height);
  assert.ok(navHeight <= 56, `top bar is one compact row (${navHeight}px)`);
  for (const name of ["O‘rganish", "Sinab ko‘ring", "Kod yozish", "Natijalar"])
    await expect(phone.getByRole("button", { name, exact: true })).toBeVisible();
  await shot(phone, "mobile-learn-390");
  await phone.getByRole("button", { name: "Kod yozish", exact: true }).tap();
  await expect(phone.locator(".lr-challenge")).toBeVisible();
  await phone.getByRole("button", { name: "Oddiy matn rejimi" }).tap();
  const phoneEditor = phone.getByRole("textbox", { name: "Python kod muharriri" });
  await phoneEditor.fill('print("telefon")');
  await phone.locator('[data-runner-action="run"]').tap();
  await expect(phone.locator(".learning-runner-console")).toHaveText("telefon\n", {
    timeout: 60000,
  });
  await shot(phone, "mobile-code-390");
  await phone.locator('[data-runner-action="tests"]').tap();
  await expect(phone.getByRole("button", { name: "Natijalar", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(phone.locator("[data-runner-summary]")).toBeVisible({ timeout: 60000 });
  await expect(phoneEditor).toBeHidden();
  await shot(phone, "mobile-results-390", true);
  await phone.getByRole("button", { name: "O‘rganish", exact: true }).tap();
  await phone.getByRole("button", { name: "Kod yozish", exact: true }).tap();
  await expect(phoneEditor).toHaveValue('print("telefon")');
  await phone.setViewportSize({ width: 844, height: 390 });
  await expect(phoneEditor).toHaveValue('print("telefon")');
  await phone.setViewportSize({ width: 390, height: 844 });
  check(
    "mobile: compact bar, Learn/Practice/Code/Results, Run and Test, draft kept across tabs and rotation",
  );
  for (const [width, height] of [
    [320, 640],
    [390, 844],
    [768, 1024],
  ]) {
    await phone.setViewportSize({ width, height });
    for (const view of ["O‘rganish", "Sinab ko‘ring", "Kod yozish", "Natijalar"]) {
      await phone.getByRole("button", { name: new RegExp(`^${view}`) }).tap();
      const overflow = await phone.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      const culprits =
        overflow > 0
          ? await phone.evaluate(() =>
              [...document.querySelectorAll("body *")]
                .filter((el) => el.getBoundingClientRect().right > innerWidth + 0.5)
                .slice(-4)
                .map(
                  (el) =>
                    el.tagName +
                    "." +
                    el.className +
                    " " +
                    Math.round(el.getBoundingClientRect().right),
                ),
            )
          : [];
      if (overflow > 0) await shot(phone, `overflow-${width}`, true);
      assert.ok(
        overflow <= 0,
        `no horizontal overflow at ${width}px in ${view}: ${culprits.join(" | ")}`,
      );
    }
    // The last control stays above the emulator notice.
    const notice = await phone
      .locator(".firebase-emulator-warning")
      .boundingBox()
      .catch(() => null);
    if (notice) {
      await phone.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
      const last = await phone
        .locator(".lr-ws .lr-action, .lr-ws .lv2-button")
        .last()
        .boundingBox();
      if (last)
        assert.ok(
          last.y + last.height <= notice.y + 1,
          `controls clear the emulator notice at ${width}px`,
        );
    }
  }
  await phone.setViewportSize({ width: 320, height: 640 });
  await phone.getByRole("button", { name: "Kod yozish", exact: true }).tap();
  await shot(phone, "mobile-code-320");
  await phone.getByRole("button", { name: "Qorong‘i mavzuni yoqish" }).tap();
  await phone.setViewportSize({ width: 390, height: 844 });
  await shot(phone, "mobile-code-390-dark");
  await phone.getByRole("button", { name: "Yorug‘ mavzuni yoqish" }).tap();
  check(
    "mobile 320/390/768: no overflow in any view, controls clear the emulator notice, dark theme",
  );
  await phone.goto(journey);
  await expect(phone.locator(".lr-node").first()).toBeVisible();
  await phone.locator(".lr-node").first().tap();
  await expect(phone.locator(".lr-node-preview:popover-open")).toBeVisible();
  await shot(phone, "mobile-journey-390");
  assert.deepEqual(mobile.functionCalls, []);
  assert.deepEqual(mobile.remote, []);
  assert.deepEqual(mobile.errors, []);
  check("mobile Journey preview by touch; zero rewards, no remote requests");
  await mobile.context.close();

  await writeFile(join(output, "metrics.json"), JSON.stringify(metrics, null, 2));
  await writeFile(join(output, "summary.json"), JSON.stringify({ checks }, null, 2));
  console.log(JSON.stringify({ checks: checks.length, metrics }));
  assert.ok(pythonCourse.modules.length === 12);
});
