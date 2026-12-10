// Universal Journey SQL pilot (docs/universal-journey-sql-pilot/).
// Part 1: unfinished Python ordering and debugging work survives tab switches, mobile rotation
// and the desktop/mobile layout change; explicit Reset restores the start; lesson and account
// switches never show another lesson's or learner's work.
// Part 2: the SQL path opens in the shared Crafted Journey from the catalog with all five modules
// on the map, and the other expanded courses open in the same Journey; previews, keyboard, Escape, the outline view, Resume from the server-verified progress
// source, a real SELECT in the existing SQL workspace and the way back to the Journey.
// Flags: profile "sql-pilot". Local practice awards nothing: the suite asserts that no reward or
// verified-attempt Function is called while practising, and that no request leaves loopback.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { invokeLearning, learningFixture } from "../test/learning-emulator-fixture.mjs";
import { sqlAnswers } from "../functions/lib/learning/expanded/sql.js";
import { scramble } from "../src/features/learning/course-ui/ordering.ts";
import {
  courseLesson,
  courseQuestions,
} from "../src/features/learning/content/python-course/course.ts";

const app = "http://127.0.0.1:3000";
const python = app + "/learn/courses/python-beginner-study/lessons/";
const sqlJourney = app + "/learn/paths/sql-foundations";
const sqlLesson = app + "/learn/courses/sql-fundamentals/lessons/";
const tags = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];
const runtimeAsset =
  /pyodide|python_stdlib|python\.worker|runner\/sandbox|sandbox-transport|CodeRunner|runner\/session/;
// Functions that change progress, rewards or enrollment. Practice must call none of them.
const writes = /\/(submit|begin|enroll|mark|cancel|award|reconcile|repair)\w*$/i;
const pilotLessons = ["sql-databases", "sql-rows-columns", "sql-keys"];

async function seedVerified(learner, lessonIds) {
  const release = "sql-fundamentals-v1";
  const { generation } = (await invokeLearning("getLearningSession", {}, learner)).result;
  assert.ok(
    (
      await invokeLearning(
        "enrollLearningCourse",
        { generation, courseReleaseId: release },
        learner,
      )
    ).result,
  );
  for (const lessonId of lessonIds) {
    const activityId = lessonId + "-check";
    const { attemptToken } = (
      await invokeLearning(
        "beginVerifiedLearningAttempt",
        {
          generation,
          courseReleaseId: release,
          activityId,
          activityVersionId: activityId + "-v1",
          lessonRevisionId: lessonId + "-v1",
        },
        learner,
      )
    ).result;
    const submitted = await invokeLearning(
      "submitVerifiedLearningAttempt",
      { attemptToken, answer: sqlAnswers[lessonId] },
      learner,
    );
    assert.equal(submitted.result.outcome, "passed", lessonId + " verified");
  }
}

test("Universal Journey SQL pilot and Python practice memory", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const first = await fixture.learner({ xpV2: true });
  const second = await fixture.learner({ xpV2: true });
  const fresh = await fixture.learner({ xpV2: true });
  const returning = await fixture.learner({ xpV2: true });
  await seedVerified(returning, ["sql-databases", "sql-rows-columns"]);
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const output = join(process.env.QA_RESULTS, "universal-journey-sql-pilot");
  await mkdir(output, { recursive: true });
  const checks = [];
  const check = (name) => checks.push(name);

  async function signIn(page, learner) {
    await page.goto(app + "/login");
    await page.locator("#email").fill(learner.email);
    await page.locator("#password").fill(learner.password);
    await page.locator('form button[type="submit"]').click();
    await expect(page).toHaveURL(/dashboard/);
  }
  async function open(learner, viewport, options = {}) {
    const context = await browser.newContext({ viewport, reducedMotion: "reduce", ...options });
    const page = await context.newPage();
    const errors = [];
    const remote = [];
    const calls = [];
    const requests = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    page.on("request", (request) => {
      const url = new URL(request.url());
      requests.push(request.url());
      if (/^https?:$/.test(url.protocol) && !["127.0.0.1", "localhost"].includes(url.hostname))
        remote.push(request.url());
      if (/:5187\//.test(request.url())) calls.push(url.pathname);
    });
    await signIn(page, learner);
    return { context, page, errors, remote, calls, requests };
  }
  const shot = (page, name, full = false) =>
    page.screenshot({ path: join(output, name + ".png"), fullPage: full, animations: "disabled" });
  const tab = (page, name) => page.getByRole("button", { name, exact: true });

  // ======================= Part 1: Python practice memory =======================
  const lesson = courseLesson("py-accumulate");
  const start = scramble(lesson.ordering.lines, "order-py-accumulate").map(
    (index) => lesson.ordering.lines[index],
  );
  async function passQuiz(page) {
    await page.goto(python + "py-accumulate");
    await tab(page, "Sinab ko‘ring").click();
    for (const { question } of courseQuestions("py-accumulate")) {
      await page.locator("#python-prediction").fill(question.answers[0]);
      await page.getByRole("button", { name: "Javobni tekshirish" }).click();
      await expect(page.locator(".lv2-python-result")).toHaveAttribute("data-verdict", "correct");
      await page.getByRole("button", { name: "Davom etish", exact: true }).click();
    }
    await expect(page.locator(".cu-ordering")).toBeVisible();
  }
  const lines = (page) => page.locator(".cu-ordering .cu-code-line").allTextContents();
  const moveUp = (page, at) =>
    page
      .locator(".cu-ordering li")
      .nth(at)
      .getByRole("button", { name: /^Yuqoriga:/ })
      .click();
  async function solve(page) {
    const target = lesson.ordering.lines;
    for (let at = 0; at < target.length; at += 1) {
      const current = await lines(page);
      let from = current.findIndex((line, index) => index >= at && line === target[at]);
      while (from > at) await moveUp(page, from--);
    }
  }

  const desk = await open(first, { width: 1440, height: 900 });
  const { page } = desk;
  await passQuiz(page);
  assert.deepEqual(await lines(page), start, "ordering starts from the seeded scramble");
  await moveUp(page, 3);
  await moveUp(page, 2);
  const partial = await lines(page);
  assert.notDeepEqual(partial, start);
  await tab(page, "O‘rganish").click();
  await expect(page.locator(".cu-ordering")).toHaveCount(0);
  await tab(page, "Sinab ko‘ring").click();
  assert.deepEqual(await lines(page), partial, "partial order kept across Learn and back");
  const ordering = page.locator(".cu-ordering");
  await ordering.getByRole("button", { name: "Tartibni tekshirish" }).click();
  await expect(ordering.locator(".cu-feedback")).toHaveAttribute("data-verdict", "retry");
  await tab(page, "Kod yozish").click();
  await tab(page, "Sinab ko‘ring").click();
  await expect(ordering.locator(".cu-feedback")).toHaveAttribute("data-verdict", "retry");
  assert.deepEqual(await lines(page), partial, "checked order and its verdict kept");
  await moveUp(page, 1);
  await expect(ordering.locator(".cu-feedback")).not.toHaveAttribute("data-verdict", /.+/);
  await solve(page);
  await ordering.getByRole("button", { name: "Tartibni tekshirish" }).click();
  await expect(ordering.locator(".cu-feedback")).toHaveAttribute("data-verdict", "correct");
  await tab(page, "O‘rganish").click();
  await tab(page, "Sinab ko‘ring").click();
  await expect(ordering.locator(".cu-feedback")).toHaveAttribute("data-verdict", "correct");
  // Editing a correct answer clears its verdict and lets the learner check again.
  await moveUp(page, 1);
  await expect(ordering.locator(".cu-feedback")).not.toHaveAttribute("data-verdict", /.+/);
  await ordering.getByRole("button", { name: "Tartibni tekshirish" }).click();
  await expect(ordering.locator(".cu-feedback")).toHaveAttribute("data-verdict", "retry");
  await shot(page, "python-ordering-recheck");
  await ordering.getByRole("button", { name: "Qayta boshlash" }).click();
  assert.deepEqual(await lines(page), start, "Reset restores the starting order");
  await expect(ordering.locator(".cu-feedback")).not.toHaveAttribute("data-verdict", /.+/);
  check("ordering: partial order and verdict survive tab switches; re-check after edit; Reset");

  const debug = page.locator(".cu-snippet[data-mode=debug]");
  const editor = debug.getByLabel("Tuzatiladigan kod");
  await expect(editor).toHaveValue(lesson.debug.source);
  const edited = "# tekshiryapman\n" + lesson.debug.source;
  await editor.fill(edited);
  await debug.getByRole("button", { name: "Ko‘rsatma" }).click();
  await tab(page, "Kod yozish").click();
  await expect(debug).toHaveCount(0);
  await tab(page, "Sinab ko‘ring").click();
  await expect(editor).toHaveValue(edited);
  await expect(debug.locator(".cu-hint")).toBeVisible();
  await editor.fill(lesson.debug.fixed);
  await debug.getByRole("button", { name: "Ishga tushirish" }).click();
  await expect(debug.locator(".cu-feedback")).toHaveAttribute("data-verdict", "correct", {
    timeout: 60000,
  });
  await tab(page, "O‘rganish").click();
  await tab(page, "Sinab ko‘ring").click();
  await expect(editor).toHaveValue(lesson.debug.fixed);
  await expect(debug.locator(".cu-feedback")).toHaveAttribute("data-verdict", "correct");
  await expect(debug.locator(".cu-feedback")).toContainText("Tuzatildi · Mashq · 0 XP");
  // Edit the fixed program: the old verdict disappears and the new text can be run.
  await editor.fill(lesson.debug.fixed + "\nprint('yana')");
  await expect(debug.locator(".cu-feedback")).toHaveCount(0);
  await expect(debug.getByRole("button", { name: "Ishga tushirish" })).toBeEnabled();
  await debug.getByRole("button", { name: "Ishga tushirish" }).click();
  await expect(debug.locator(".cu-feedback")).toHaveAttribute("data-verdict", "retry", {
    timeout: 60000,
  });
  await shot(page, "python-debug-recheck");
  await debug.getByRole("button", { name: "Xatoli kodni qaytarish" }).click();
  await expect(editor).toHaveValue(lesson.debug.source);
  await expect(debug.locator(".cu-feedback")).toHaveCount(0);
  check(
    "debugging: edited text, hint and verdict survive tab switches; re-run after edit; restore",
  );

  // Another lesson in the same tab starts clean, and coming back starts a new visit.
  await moveUp(page, 3);
  await page.getByRole("link", { name: "Keyingi dars" }).click();
  await expect(page).toHaveURL(/py-break$/);
  await page.getByRole("link", { name: "Oldingi dars" }).click();
  await expect(page).toHaveURL(/py-accumulate$/);
  await tab(page, "Sinab ko‘ring").click();
  await expect(page.locator(".cu-ordering")).toBeVisible();
  assert.deepEqual(await lines(page), start, "a new lesson visit starts from the scramble");
  check("lesson switch: unfinished work does not follow the learner to another lesson visit");

  // Account switch in the same browser tab.
  await moveUp(page, 3);
  await editor.fill("# birinchi o‘quvchi\n" + lesson.debug.source);
  // The lesson workspace hides the app sidebar; sign out from the app navigation.
  let logout = page.locator(".peer-nav-logout:visible").first();
  if (!(await logout.count())) {
    await page.goto(app + "/dashboard");
    logout = page.locator(".peer-nav-logout:visible").first();
  }
  await logout.click();
  await expect(page).toHaveURL(new RegExp("^" + app + "/(login)?$"));
  await signIn(page, second);
  await passQuiz(page);
  assert.deepEqual(await lines(page), start, "second learner sees the starting order");
  await expect(
    page.locator(".cu-snippet[data-mode=debug]").getByLabel("Tuzatiladigan kod"),
  ).toHaveValue(lesson.debug.source);
  assert.equal(
    await page.evaluate(() => Object.keys(localStorage).some((key) => /ordering|debug/.test(key))),
    false,
    "practice memory is not written to the device",
  );
  check("account switch: the second learner never sees the first learner's practice");
  assert.deepEqual(
    desk.calls.filter((path) => writes.test(path)),
    [],
    "Python practice calls no write Function",
  );
  await desk.context.close();

  // Mobile: rotation and the move across the desktop breakpoint keep the work.
  const phone = await open(first, { width: 390, height: 844 }, { isMobile: true, hasTouch: true });
  await passQuiz(phone.page);
  await moveUp(phone.page, 3);
  const phoneOrder = await lines(phone.page);
  const phoneEditor = phone.page
    .locator(".cu-snippet[data-mode=debug]")
    .getByLabel("Tuzatiladigan kod");
  await phoneEditor.fill("# telefon\n" + lesson.debug.source);
  await phone.page.setViewportSize({ width: 844, height: 390 });
  await expect(phone.page.locator(".lr-ws")).toHaveAttribute("data-layout", "stack");
  assert.deepEqual(await lines(phone.page), phoneOrder, "landscape keeps the order");
  await expect(phoneEditor).toHaveValue("# telefon\n" + lesson.debug.source);
  await phone.page.setViewportSize({ width: 1024, height: 768 });
  await expect(phone.page.locator(".lr-ws")).toHaveAttribute("data-layout", "split");
  assert.deepEqual(await lines(phone.page), phoneOrder, "split layout keeps the order");
  await phone.page.setViewportSize({ width: 390, height: 844 });
  await tab(phone.page, "Kod yozish").tap();
  await tab(phone.page, "Sinab ko‘ring").tap();
  assert.deepEqual(await lines(phone.page), phoneOrder, "portrait again keeps the order");
  await expect(phoneEditor).toHaveValue("# telefon\n" + lesson.debug.source);
  await shot(phone.page, "python-mobile-after-rotation");
  check("mobile: rotation, breakpoint change and tab taps keep ordering and debugging work");
  await phone.context.close();

  // ======================= Part 2: SQL Journey =======================
  /** Every connector starts and ends on a node centre and stays inside its path box. */
  const connectorReport = (target) =>
    target.evaluate(() => {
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
          if (
            bbox.x < -1 ||
            bbox.y < -1 ||
            bbox.x + bbox.width > Number(svg.getAttribute("width")) + 1 ||
            bbox.y + bbox.height > Number(svg.getAttribute("height")) + 1
          )
            problems.push(`segment ${index} leaves the canvas`);
        });
        return { nodes: nodes.length, problems };
      });
    });
  const node = (target, id) => target.locator("#node-sql-preview-" + id);

  const learner = await open(fresh, { width: 1440, height: 900 });
  const sql = learner.page;
  // Entry through the normal catalog.
  await sql.goto(app + "/learn/catalog");
  const card = sql.locator("[data-journey-pilot=sql-foundations]");
  // The catalog lists every expanded course except Python and HTML va CSS, which have V2 cards.
  await expect(sql.locator("[data-journey-pilot]")).toHaveCount(8);
  await expect(card).toContainText("SQL asoslari");
  // No planned placeholders are left: every expanded course has a card.
  await expect(sql.locator(".lv2-track-index")).toHaveCount(0);
  await shot(sql, "sql-catalog");
  learner.requests.length = 0;
  let started = Date.now();
  await card.getByRole("link", { name: "O‘quv yo‘lini ochish" }).click();
  await expect(sql).toHaveURL(/\/learn\/paths\/sql-foundations$/);
  await expect(sql.locator(".lr-node")).toHaveCount(15);
  await expect(sql.locator(".cu-connectors path")).toHaveCount(10);
  const journeyMs = Date.now() - started;
  // Every module is on the map, the later ones included.
  await expect(sql.locator("[data-chapter=relationships] .lr-node")).toHaveCount(3);
  await expect(node(sql, "sql-select")).toHaveAttribute("data-state", "available");
  await expect(node(sql, "sql-databases")).toHaveAttribute("data-state", "current");
  await expect(node(sql, "sql-databases")).toHaveAttribute("aria-current", "step");
  const resume = sql.locator(".lr-course-continue");
  await expect(resume).toContainText("O‘rganishni boshlash");
  await expect(resume).toHaveAttribute("href", /\/lessons\/sql-databases$/);
  await expect(sql.locator(".lr-course-progress")).toContainText(
    "15 ta darsdan 0 tasi tasdiqlangan",
  );
  check("catalog → SQL Journey: 15 map nodes in five modules");

  // Preview by keyboard: Enter opens, Escape closes and focus stays on the node.
  await node(sql, "sql-rows-columns").focus();
  await sql.keyboard.press("Enter");
  const preview = sql.locator("#sql-preview-sql-rows-columns");
  await expect(preview).toBeVisible();
  await expect(preview.locator("h3")).toHaveText("Jadval, qator va ustun");
  await expect(preview.locator(".lr-preview-goal")).toHaveText(
    "Jadvalda bitta yozuv nimani ifodalashini va uning ustunlarini tushuntiring.",
  );
  await expect(preview.locator(".lr-preview-kind")).toContainText("9 daqiqa");
  await expect(preview.getByRole("link", { name: "Darsni boshlash" })).toHaveAttribute(
    "href",
    /\/learn\/courses\/sql-fundamentals\/lessons\/sql-rows-columns$/,
  );
  const size = await preview.boundingBox();
  assert.ok(size.width <= 280 && size.height <= 260, `compact preview ${JSON.stringify(size)}`);
  await shot(sql, "sql-journey-1440-preview");
  await sql.keyboard.press("Escape");
  await expect(preview).toBeHidden();
  await expect(node(sql, "sql-rows-columns")).toBeFocused();
  check("preview: title, one-sentence goal, authored duration, action; Enter/Escape and focus");

  const loaded = learner.requests.filter((request) => runtimeAsset.test(request));
  assert.deepEqual(loaded, [], "SQL Journey must not load the Python runtime");
  assert.ok(
    !learner.requests.some((request) => /sql\.worker|sql-wasm/.test(request)),
    "Journey does not start the SQL worker",
  );
  check("SQL Journey loads neither Pyodide nor the SQL worker");

  // Connectors at six widths, both themes.
  for (const [name, width, height] of [
    ["1920", 1920, 1080],
    ["1440", 1440, 900],
    ["1024", 1024, 768],
    ["768", 768, 1024],
    ["390", 390, 844],
    ["320", 320, 640],
  ]) {
    await sql.setViewportSize({ width, height });
    await sql.waitForTimeout(150);
    const report = await connectorReport(sql);
    assert.deepEqual(
      report,
      Array.from({ length: 5 }, () => ({ nodes: 3, problems: [] })),
      `five modules on the map, connectors at ${name}px`,
    );
    const overflow = await sql.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    assert.ok(overflow <= 0, `no horizontal overflow on SQL Journey at ${name}px`);
    await sql.locator("#chapter-relational-data").evaluate((el) => el.scrollIntoView());
    await shot(sql, `sql-journey-${name}`);
  }
  check("SQL connectors join measured nodes and stay in the map at 1920/1440/1024/768/390/320");
  await sql.setViewportSize({ width: 1440, height: 900 });
  const axe = async (label) => {
    const result = await new AxeBuilder({ page: sql })
      .include(".lv2-course-journey")
      .withTags(tags)
      .analyze();
    assert.deepEqual(
      result.violations.map(
        ({ id, nodes }) => id + " " + nodes.map(({ target }) => target.join(" ")).join(", "),
      ),
      [],
      label + ": no Axe violations",
    );
  };
  await axe("SQL Journey light");
  await sql.getByRole("button", { name: "Qorong‘i mavzu", exact: true }).click();
  await sql.waitForTimeout(150);
  assert.deepEqual(
    (await connectorReport(sql)).flatMap(({ problems }) => problems),
    [],
    "dark connectors",
  );
  await axe("SQL Journey dark");
  await shot(sql, "sql-journey-1440-dark");
  await sql.getByRole("button", { name: "Yorug‘ mavzu", exact: true }).click();
  check("SQL Journey: Axe clean in light and dark themes");

  // The outline view is the list alternative.
  const outline = sql.getByRole("button", { name: "Ro‘yxat ko‘rinishi" });
  await outline.click();
  await expect(outline).toHaveAttribute("aria-pressed", "true");
  await expect(sql.locator(".cu-connectors")).toHaveCount(0);
  await expect(sql.locator(".lr-map[data-outline=true] .lr-node")).toHaveCount(15);
  await shot(sql, "sql-journey-outline");
  await outline.click();
  check("outline view lists the pilot lessons without the map");

  // Reduced motion: the current-lesson cue does not bob; it does with motion allowed.
  const cue = sql.locator(".lr-node-cue");
  assert.equal(await cue.evaluate((el) => getComputedStyle(el).animationName), "none");
  await sql.emulateMedia({ reducedMotion: "no-preference" });
  assert.notEqual(await cue.evaluate((el) => getComputedStyle(el).animationName), "none");
  await sql.emulateMedia({ reducedMotion: "reduce" });
  check("reduced motion stops the Journey cue animation");

  // Open the lesson from the preview, run one SELECT in the existing SQL workspace, come back.
  await node(sql, "sql-rows-columns").click();
  started = Date.now();
  await preview.getByRole("link", { name: "Darsni boshlash" }).click();
  await expect(sql).toHaveURL(/\/lessons\/sql-rows-columns$/);
  await expect(sql.getByRole("heading", { name: "Jadval, qator va ustun" })).toBeVisible();
  const lessonMs = Date.now() - started;
  await sql.getByRole("tab", { name: "Kod muharriri" }).click();
  await sql.getByRole("button", { name: "So‘rovni bajarish" }).click();
  const rows = sql.locator(".immersive-output tbody tr");
  await expect(rows).toHaveCount(4, { timeout: 30000 });
  const table = await sql
    .locator(".immersive-output table")
    .evaluate((el) =>
      [...el.querySelectorAll("tr")].map((row) =>
        [...row.querySelectorAll("th, td")].map((cell) => cell.textContent),
      ),
    );
  assert.deepEqual(table, [
    ["title", "shelf"],
    ["Clay", "crafts"],
    ["Beam", "crafts"],
    ["Atlas", "maps"],
    ["Fern", "plants"],
  ]);
  await shot(sql, "sql-lesson-workspace-select");
  assert.deepEqual(
    learner.calls.filter((path) => writes.test(path)),
    [],
    "opening a lesson and running a query call no write Function",
  );
  assert.deepEqual(
    learner.requests.filter((request) => runtimeAsset.test(request)),
    [],
    "the SQL lesson does not load Pyodide",
  );
  check("SQL workspace: SELECT title, shelf FROM books returns the 4 synthetic rows; no writes");

  await sql.getByRole("link", { name: "O‘quv yo‘liga qaytish" }).click();
  await expect(sql).toHaveURL(/\/learn\/paths\/sql-foundations\?current=sql-fundamentals-v1/);
  await expect(node(sql, "sql-rows-columns")).toBeFocused();
  check("lesson → back to its Journey module with the lesson focused");

  // A later module opens its lesson from the map like the first ones.
  await node(sql, "sql-relationships").click();
  await sql
    .locator("#sql-preview-sql-relationships")
    .getByRole("link", { name: /^Darsni (boshlash|davom ettirish|takrorlash)$/ })
    .click();
  await expect(sql).toHaveURL(/\/learn\/courses\/sql-fundamentals\/lessons\/sql-relationships$/);
  await expect(
    sql.getByRole("heading", { name: "Jadvallar orasidagi munosabatlar" }),
  ).toBeVisible();
  // The second map module opens its lesson from the node preview.
  await sql.goto(sqlJourney);
  await node(sql, "sql-select").click();
  await sql.locator("#sql-preview-sql-select").getByRole("link").click();
  await expect(sql).toHaveURL(/\/learn\/courses\/sql-fundamentals\/lessons\/sql-select$/);
  await expect(sql.getByRole("heading", { name: "SELECT bilan ustunlarni tanlash" })).toBeVisible();
  await sql.goto(sqlLesson + "sql-left-join");
  await expect(
    sql.getByRole("heading", { name: "LEFT JOIN va yetishmagan qiymatlar" }),
  ).toBeVisible();
  await sql.goto(sqlJourney + "?current=sql-fundamentals-v1:sql-keys");
  await expect(node(sql, "sql-keys")).toBeFocused();
  check("lessons outside the pilot open by link and by direct URL; deep link focuses a node");
  // Every other expanded course opens in the same Crafted Journey.
  for (const [pathId, course, lessons] of [
    ["cpp-foundations", "cpp", 20],
    ["python-foundations", "python", 20],
    ["web-foundations", "web", 20],
    ["design-foundations", "design", 15],
    ["marketing-foundations", "marketing", 15],
    ["networks-foundations", "networks", 15],
    ["dsa-foundations", "dsa", 15],
    ["prompt-foundations", "prompt", 15],
    ["pm-foundations", "pm", 15],
  ]) {
    await sql.goto(app + "/learn/paths/" + pathId);
    await expect(sql.locator(`[data-course=${course}] .lr-node`)).toHaveCount(lessons);
    await expect(sql.locator(".lr-node[data-state=current]")).toHaveCount(1);
    await shot(sql, pathId + "-journey");
  }
  check(
    "C++, Python, HTML va CSS, design, marketing, networks, DSA, prompt engineering and project management open in the Crafted Journey",
  );
  assert.deepEqual(learner.remote, [], "no remote requests");
  assert.deepEqual(learner.errors, [], "no page errors");
  await learner.context.close();

  // Returning learner: real server-verified progress and Resume.
  const back = await open(returning, { width: 1440, height: 900 });
  await back.page.goto(sqlJourney);
  await expect(node(back.page, "sql-databases")).toHaveAttribute("data-state", "verified");
  await expect(node(back.page, "sql-rows-columns")).toHaveAttribute("data-state", "verified");
  await expect(node(back.page, "sql-keys")).toHaveAttribute("data-state", "current");
  const backResume = back.page.locator(".lr-course-continue");
  await expect(backResume).toContainText("O‘rganishni davom ettirish");
  await expect(backResume).toHaveAttribute("href", /\/lessons\/sql-keys$/);
  await expect(back.page.locator(".lr-course-progress")).toContainText(
    "15 ta darsdan 2 tasi tasdiqlangan",
  );
  await expect(back.page.locator(".cu-connectors path[data-reached]")).toHaveCount(2);
  await shot(back.page, "sql-journey-returning");
  await backResume.click();
  await expect(back.page).toHaveURL(/\/lessons\/sql-keys$/);
  // The course page offers the same Journey.
  await back.page.goto(app + "/learn/courses/sql-fundamentals");
  await back.page.getByRole("link", { name: "O‘quv yo‘li", exact: true }).click();
  await expect(back.page).toHaveURL(/\/learn\/paths\/sql-foundations$/);
  check("returning learner: verified nodes, Resume to sql-keys, course page → Journey");
  assert.deepEqual(back.remote, [], "no remote requests (returning)");
  await back.context.close();

  // Mobile: touch opens the preview, and the bottom navigation stays available.
  const mobile = await open(fresh, { width: 390, height: 844 }, { isMobile: true, hasTouch: true });
  await mobile.page.goto(sqlJourney);
  await node(mobile.page, "sql-keys").tap();
  const touchPreview = mobile.page.locator("#sql-preview-sql-keys");
  await expect(touchPreview).toBeVisible();
  await shot(mobile.page, "sql-journey-390-preview");
  await expect(mobile.page.locator(".peer-bottom-nav")).toBeVisible();
  await touchPreview.getByRole("link", { name: "Darsni boshlash" }).tap();
  await expect(mobile.page).toHaveURL(/\/lessons\/sql-keys$/);
  await shot(mobile.page, "sql-lesson-390");
  assert.deepEqual(mobile.remote, [], "no remote requests (mobile)");
  check("mobile: tap preview → lesson; bottom navigation visible");
  await mobile.context.close();

  await writeFile(
    join(output, "summary.json"),
    JSON.stringify({ checks, metrics: { journeyMs, lessonMs } }, null, 2),
  );
});
