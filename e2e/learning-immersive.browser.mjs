import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture, invokeLearning } from "../test/learning-emulator-fixture.mjs";
import { cppAnswers } from "../functions/lib/learning/expanded/cpp.js";

const root = "http://127.0.0.1:3000";
const lesson = (course, id, search = "") =>
  root + "/learn/courses/" + course + "/lessons/" + id + search;
const cpp = lesson("cpp-fundamentals", "cpp-output", "?release=cpp-fundamentals-v2");

test("immersive lessons preserve verified progress and contain local browser execution", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner();
  const other = await fixture.learner();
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
  const diagnostics = { editors: [], timings: {}, blocked: [] };
  const workers = [];
  const workerDiagnostics = [];
  page.on("worker", (worker) => workers.push(new URL(worker.url()).pathname));
  page.on("response", (response) => {
    const path = new URL(response.url()).pathname;
    if (path.includes("sql.worker") || path.includes("sql-wasm"))
      workerDiagnostics.push({ path: path.split("/").at(-1), status: response.status() });
  });
  page.on("console", (entry) => {
    if (/sql\.worker|sql-wasm|WebAssembly/i.test(entry.text()))
      workerDiagnostics.push({ message: entry.text().slice(0, 350) });
  });
  t.after(async () => {
    await writeFile(
      join(process.env.QA_RESULTS, "immersive-worker-diagnostics.json"),
      JSON.stringify({ workers, workerDiagnostics }, null, 2),
    );
  });
  const output = join(process.env.QA_RESULTS, "immersive-screenshots");
  await mkdir(output, { recursive: true });
  const shot = (name) =>
    page.screenshot({
      path: join(output, name + ".png"),
      mask: [page.locator("[data-assessment-option]")],
      maskColor: "#7a8075",
    });
  const workspace = page.locator(".immersive-workspace");
  const right = page.locator(".immersive-stage");
  const editorTab = () => page.getByRole("tab", { name: "Kod muharriri", exact: true });
  const quizTab = () => page.getByRole("tab", { name: "Tasdiqlash testi", exact: true });
  async function login(user) {
    await page.goto(root + "/login");
    await page.locator("#email").fill(user.email);
    await page.locator("#password").fill(user.password);
    await page.locator("form button[type=submit]").click();
    await expect(page).toHaveURL(/dashboard/);
  }
  async function edit(code) {
    await page.locator(".immersive-monaco .view-lines").click({ position: { x: 40, y: 14 } });
    await page.keyboard.press("Control+a");
    await page.keyboard.insertText(code);
    await expect(page.locator(".immersive-monaco .view-lines")).toContainText(code.split("\n")[0]);
  }
  async function editor() {
    const start = performance.now();
    const mobile = page.locator(".immersive-mobile-nav");
    if ((await mobile.isVisible()) && !(await editorTab().isVisible()))
      await mobile.getByRole("button", { name: "Mashg‘ulotlar", exact: true }).click();
    await editorTab().click();
    await expect(page.locator("[data-editor-ready=true]")).toBeVisible({ timeout: 25000 });
    diagnostics.editors.push(Math.round(performance.now() - start));
  }
  async function visit(url) {
    const start = performance.now();
    await page.goto(url);
    await expect(workspace).toBeVisible();
    await expect(page.locator(".immersive-reading h2").first()).toBeVisible();
    return Math.round(performance.now() - start);
  }
  await page.goto(cpp);
  await expect(page).toHaveURL(/\/login/);
  await login(learner);
  diagnostics.timings.cppColdTheoryMs = await visit(cpp);
  await expect(page.locator(".peer-sidebar, .peer-bottom-nav")).toHaveCount(0);
  await expect(workspace.getByRole("heading", { level: 1 })).toBeFocused();
  await shot("02-immersive-desktop");
  await shot("04-lesson");
  const audit = await new AxeBuilder({ page })
    .include(".immersive-workspace")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    audit.violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)]),
    [],
  );
  const divider = page.getByRole("separator", { name: /O‘quv va mashg‘ulot panellari/ });
  const before = await divider.boundingBox();
  await divider.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(async () => (await divider.boundingBox()).x).toBeGreaterThan(before.x);
  const drag = await divider.boundingBox();
  await page.mouse.move(drag.x + drag.width / 2, drag.y + drag.height / 2);
  await page.mouse.down();
  await page.mouse.move(drag.x + 102, drag.y + drag.height / 2, { steps: 7 });
  await page.mouse.up();
  await expect.poll(async () => (await divider.boundingBox()).x).toBeGreaterThan(drag.x + 20);
  await shot("03-resized");
  await page.getByRole("tab", { name: "Qo‘llanma", exact: true }).click();
  await page.getByRole("searchbox").fill("o‘qilishi oson");
  await expect(page.locator(".immersive-reference")).toContainText("o‘qilishi oson");
  await shot("05-reference");
  await page.getByRole("tab", { name: "Dars", exact: true }).click();
  await editor();
  await shot("12-cpp-monaco");
  await edit("// Synthetic workspace draft");
  await page.reload();
  await editor();
  await expect(page.locator(".immersive-monaco .view-lines")).toContainText(
    "Synthetic workspace draft",
  );
  await page.getByRole("button", { name: "Kodni tiklash", exact: true }).click();
  const resetDialog = page.getByRole("dialog", { name: "Kodni tiklash" });
  await expect(resetDialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(resetDialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Kodni tiklash", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Kodni tiklash", exact: true }).click();
  await page.getByRole("button", { name: "Boshlang‘ich kodni tiklash", exact: true }).click();
  await expect(page.locator(".immersive-monaco .view-lines")).toContainText("iostream");
  await edit("// Synthetic draft for account switch");

  const generation = (await invokeLearning("getLearningSession", {}, learner)).result.generation;
  assert.ok(
    (
      await invokeLearning(
        "enrollLearningCourse",
        { generation, courseReleaseId: "cpp-fundamentals-v2" },
        learner,
      )
    ).result,
  );
  await page.reload();
  await quizTab().click();
  await expect(page.getByRole("button", { name: "Testni boshlash", exact: true })).toBeVisible();
  await shot("07-quiz-intro");
  await page.getByRole("button", { name: "Testni boshlash", exact: true }).click();
  const quiz = right.locator("#verified-cpp-output-check");
  await expect(quiz.getByRole("radio")).toHaveCount(3);
  await shot("08-active-quiz");
  const correct = ["a", "b", "c"].indexOf(cppAnswers["cpp-output"]);
  await quiz
    .getByRole("radio")
    .nth((correct + 1) % 3)
    .check();
  const submit = quiz.getByRole("button", { name: "Javobni tekshirish", exact: true });
  const attemptStarted = performance.now();
  await submit.click();
  await expect(quiz.getByText(/^(Javob noto‘g‘ri|Noto‘g‘ri javob)$/)).toBeVisible();
  diagnostics.timings.retryFeedbackMs = Math.round(performance.now() - attemptStarted);
  await shot("10-incorrect-feedback");
  await right.getByRole("button", { name: "Xatolarni ko‘rib chiqish", exact: true }).click();
  await expect(right.getByText("Savolni qayta yechib ko‘ring")).toBeVisible();
  await shot("11-mistakes");
  await right.getByRole("button", { name: "Testni ko‘rib chiqish", exact: true }).click();
  await quiz.getByRole("button", { name: "Qayta urinish", exact: true }).click();
  await quiz.getByRole("radio").nth(correct).check();
  const verification = "**/submitVerifiedLearningAttempt";
  await page.route(verification, (route) => route.abort());
  await submit.click();
  const resubmit = quiz.getByRole("button", { name: "Qayta yuborish", exact: true });
  await expect(resubmit).toBeEnabled();
  await expect(page.getByRole("dialog", { name: "Dars yakunlandi." })).toHaveCount(0);
  await page.unroute(verification);
  await resubmit.click();
  await expect(quiz.getByText("To‘g‘ri javob", { exact: true })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Dars yakunlandi." })).toHaveCount(0);
  await shot("09-correct-feedback");
  await right.getByRole("button", { name: "Xatolarni ko‘rib chiqish", exact: true }).click();
  await expect(right.getByText("Keyingi urinishda tuzatildi")).toBeVisible();
  await right.getByRole("button", { name: "Testni ko‘rib chiqish", exact: true }).click();
  await right.getByRole("button", { name: "Davom etish", exact: true }).click();
  const completion = page.getByRole("dialog", { name: "Dars yakunlandi." });
  await expect(completion).toBeVisible({ timeout: 15000 });
  await shot("18-completion");
  await completion
    .getByRole("button", { name: /^Darsni (takrorlash|ko‘rib chiqish|qayta ko‘rish)$/ })
    .click();
  await expect(right.getByRole("heading", { name: "Test natijalari", exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "Natijalar", exact: true }).click();
  await expect(page.locator(".immersive-submissions")).toContainText("2 ta tasdiqlangan urinish");
  await shot("06-submissions");
  await workspace.getByRole("link", { name: "O‘quv yo‘liga qaytish" }).click();
  await expect(page).toHaveURL(/cpp-foundations/);
  const passed = page.locator(".journey-node[data-state-kind=verified]");
  await expect(passed).toHaveCount(1);
  await shot("19-journey-after");
  await page.goBack();
  await expect(workspace).toBeVisible();
  await page.goForward();
  await expect(passed).toHaveCount(1);
  await passed.click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: /^Darsni (takrorlash|ko‘rib chiqish|qayta ko‘rish)$/ })
    .click();
  await expect(workspace).toBeVisible();
  await expect(page).toHaveURL(/cpp-output\?release=cpp-fundamentals-v2/);
  await workspace.getByRole("link", { name: "Keyingi darsga o‘tish", exact: true }).click();
  await expect(page).toHaveURL(
    /cpp-programming\?release=cpp-fundamentals-v2#verified-cpp-programming-check/,
  );

  const python = lesson("python-fundamentals", "py-variables");
  await visit(python);
  await editor();
  await shot("13-python-monaco");
  await visit(lesson("web-fundamentals", "web-pages"));
  await editor();
  const frame = page.frameLocator("iframe[title='Jonli ko‘rinish']");
  await expect(frame.getByRole("heading", { name: "Toolkit workshop" })).toBeVisible();
  await shot("14-html-preview");
  await context.route("https://preview-check.invalid/**", (route) => {
    diagnostics.blocked.push(new URL(route.request().url()).hostname);
    return route.abort();
  });
  await edit(
    '<h1>Preview isolation</h1><img src="https://preview-check.invalid/image" alt="Synthetic"><a href="https://preview-check.invalid" target="_top">Link</a><script>parent.postMessage("bad","*")</script><iframe src="https://preview-check.invalid/frame"></iframe><form action="https://preview-check.invalid"></form>',
  );
  await expect(frame.getByRole("heading", { name: "Preview isolation" })).toBeVisible();
  await expect(frame.locator("script, iframe, form, [src], [href]")).toHaveCount(0);
  assert.equal(await page.locator("iframe").evaluate((el) => el.contentDocument), null);
  assert.deepEqual(diagnostics.blocked, []);
  await page.getByRole("button", { name: "CSS", exact: true }).click();
  await expect(page.locator("[data-editor-ready=true]")).toBeVisible();
  await edit('@import "https://preview-check.invalid/style";');
  await expect(page.getByText(/Ko‘rinish to‘xtatildi/)).toBeVisible();
  await edit("body { color: rebeccapurple; }");
  await expect(frame.getByRole("heading", { name: "Preview isolation" })).toBeVisible();
  await page.getByRole("button", { name: "HTML", exact: true }).click();
  await expect(page.locator("[data-editor-ready=true]")).toBeVisible();
  await edit("<div>".repeat(32) + "Nested" + "</div>".repeat(32));
  await expect(page.getByText(/Ko‘rinish to‘xtatildi/)).toBeVisible();
  assert.deepEqual(diagnostics.blocked, []);

  await visit(lesson("sql-fundamentals", "sql-select"));
  await editor();
  const queryStarted = performance.now();
  await page.getByRole("button", { name: "So‘rovni bajarish" }).click();
  const sql = page.getByRole("region", { name: "SQL natijalari" });
  await expect(sql.getByText("4 ta qator · SQLite mashqi")).toBeVisible({ timeout: 15000 });
  diagnostics.timings.firstSqlMs = Math.round(performance.now() - queryStarted);
  await expect(sql.getByRole("cell", { name: "Clay", exact: true })).toBeVisible();
  await shot("15-sql");
  await edit("DELETE FROM books");
  await page.getByRole("button", { name: "So‘rovni bajarish" }).click();
  await expect(
    sql.getByText("Namunaviy jadvallarda qo‘llanadigan bitta SELECT so‘rovini yozing."),
  ).toBeVisible();
  await page.route("**/src/features/learning/workspace/sql.worker.ts*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 2200));
    await route.continue().catch(() => {});
  });
  await edit("SELECT title FROM books");
  await page.getByRole("button", { name: "So‘rovni bajarish" }).click();
  await page.getByRole("button", { name: "Bekor qilish", exact: true }).click();
  await expect(sql.getByText("So‘rov bekor qilindi. Jarayon to‘xtatildi.")).toBeVisible();
  await page.unroute("**/src/features/learning/workspace/sql.worker.ts*");
  await page.route("**/src/features/learning/workspace/sql.worker.ts*", (route) =>
    route.fulfill({ contentType: "text/javascript", body: 'postMessage({ status: "ready" });' }),
  );
  await page.getByRole("button", { name: "So‘rovni bajarish" }).click();
  await expect(sql.getByText("Vaqt tugadi, so‘rov jarayoni to‘xtatildi.")).toBeVisible();
  await page.unroute("**/src/features/learning/workspace/sql.worker.ts*");
  assert.ok(workers.some((url) => url.includes("sql.worker")));

  await visit(lesson("interface-fundamentals", "design-ui-ux"));
  await expect(editorTab()).toHaveCount(0);
  await shot("16-design");
  await visit(lesson("marketing-fundamentals", "marketing-conversion-rate"));
  await expect(editorTab()).toHaveCount(0);
  await shot("17-marketing");
  await visit(lesson("cpp-expenses", "calculate-expense", "?release=cpp-expenses-v2"));
  await expect(workspace).toBeVisible();
  diagnostics.timings.cppWarmTheoryMs = await visit(cpp);
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width === 320 ? 430 : 820 });
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 390, height: 740 });
  const studyBounds = await page.locator('[data-workspace-pane="study"]').boundingBox();
  assert.ok(studyBounds?.width >= 380 && studyBounds.x === 0);
  assert.ok(
    await workspace
      .locator(".immersive-education .immersive-scroll")
      .evaluate((panel) => panel.scrollWidth <= panel.clientWidth + 1),
  );
  await shot("20-mobile-workspace");
  await page.getByRole("button", { name: "Mashg‘ulotlar", exact: true }).click();
  const activityBounds = await page.locator('[data-workspace-pane="activity"]').boundingBox();
  assert.ok(activityBounds?.width >= 380 && activityBounds.x === 0);
  await quizTab().click();
  await page.getByRole("button", { name: "Testni boshlash" }).click();
  await shot("21-mobile-quiz");
  await editor();
  await shot("22-mobile-editor");
  await page.getByRole("button", { name: /Qorong‘i mavzu/i }).click();
  await shot("23-dark");
  await page.setViewportSize({ width: 390, height: 422 });
  await page.getByRole("tab", { name: "Mashq", exact: true }).click();
  const numeric = right.getByRole("textbox").first();
  await numeric.focus();
  await numeric.scrollIntoViewIfNeeded();
  await expect(numeric).toBeFocused();
  assert.ok(
    await numeric.evaluate((field) => {
      const dock = document.querySelector(".immersive-mobile-nav")?.getBoundingClientRect();
      const rect = field.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= (dock?.top ?? innerHeight);
    }),
  );
  await page.setViewportSize({ width: 390, height: 740 });
  await editor();
  await expect(page.getByRole("button", { name: "Mashg‘ulotlar", exact: true })).toBeVisible();
  await shot("24-uzbek");
  await page.evaluate(async () => (await import("/src/lib/firebase.ts")).auth.signOut());
  await expect(page).toHaveURL(/\/login/);
  await login(other);
  await visit(cpp);
  await editor();
  await expect(page.locator(".immersive-monaco .view-lines")).not.toContainText("Synthetic draft");
  await page.getByRole("button", { name: "Natijalar", exact: true }).click();
  await expect(page.getByText("Bu dars uchun tasdiqlangan natijalar hali yo‘q.")).toBeVisible();
  await writeFile(
    join(process.env.QA_RESULTS, "immersive-metrics.json"),
    JSON.stringify({ ...diagnostics, workers }, null, 2),
  );
});
