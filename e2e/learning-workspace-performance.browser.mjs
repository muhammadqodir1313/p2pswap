import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { chromium, expect } from "@playwright/test";
import { cppAnswers } from "../functions/lib/learning/expanded/cpp.js";
import { invokeLearning, learningFixture } from "../test/learning-emulator-fixture.mjs";

const root = "http://127.0.0.1:3000";
const release = "cpp-fundamentals-v2";
const lesson = "/learn/courses/cpp-fundamentals/lessons/cpp-output?release=" + release;
const resultPath = /\/submitVerifiedLearningAttempt$/;
const ms = (value) => Math.round(value);

test("samples authenticated workspace timings with five fresh Chrome contexts", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const output = join(process.env.QA_RESULTS, "workspace-performance");
  await mkdir(output, { recursive: true });
  const observations = [];
  const correct = ["a", "b", "c"].indexOf(cppAnswers["cpp-output"]);
  assert.ok(correct >= 0);
  for (let sample = 0; sample < 5; sample++) {
    const learner = await fixture.learner();
    const session = await invokeLearning("getLearningSession", {}, learner);
    const enrollment = await invokeLearning(
      "enrollLearningCourse",
      { generation: session.result.generation, courseReleaseId: release },
      learner,
    );
    assert.equal(enrollment.result.courseReleaseId, release);
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    try {
      await context.addInitScript(() => {
        document.addEventListener(
          "submit",
          (event) => {
            const form = event.target;
            if (!(form instanceof HTMLFormElement) || form.id !== "verified-cpp-output-check")
              return;
            const expected = window.__workspaceExpected
              ? /^(Result verified|Correct answer)/i
              : /^(Review your answer|Incorrect answer)/i;
            const measures = { submitted: performance.now(), origin: performance.timeOrigin };
            window.__workspaceSubmissionTiming = measures;
            const update = () => {
              const now = performance.now();
              if (
                measures.checking === undefined &&
                /Checking/i.test(form.querySelector('[type="submit"]')?.textContent ?? "")
              )
                measures.checking = now;
              if (
                measures.checking !== undefined &&
                Array.from(form.querySelectorAll('[role="status"]')).some((status) =>
                  expected.test(status.textContent?.trim() ?? ""),
                )
              ) {
                measures.feedback = now;
                observer.disconnect();
              }
            };
            const observer = new MutationObserver(update);
            observer.observe(form, { subtree: true, childList: true, attributes: true });
            setTimeout(() => observer.disconnect(), 18000);
          },
          true,
        );
      });
      const page = await context.newPage();
      await page.goto(root + "/login");
      await page.locator("#email").fill(learner.email);
      await page.locator("#password").fill(learner.password);
      await page.locator("form button[type=submit]").click();
      await expect(page).toHaveURL(/dashboard/);

      async function visit(path) {
        const started = performance.now();
        await page.goto(root + path);
        await expect(page.locator(".immersive-reading h2").first()).toBeVisible();
        return ms(performance.now() - started);
      }
      async function editor() {
        const tab = page.getByRole("tab", { name: "Kod muharriri", exact: true });
        const started = performance.now();
        await tab.click();
        await expect(page.locator("[data-editor-ready=true]")).toBeVisible({ timeout: 30000 });
        return ms(performance.now() - started);
      }
      function selectionStyle(form) {
        return form
          .locator("label")
          .filter({ has: page.locator("input:checked") })
          .first()
          .evaluate((option) => {
            const computed = getComputedStyle(option);
            return { background: computed.backgroundColor, border: computed.borderTopColor };
          });
      }
      async function answer(form, index, capture) {
        await form.getByRole("radio").nth(index).check();
        const selected = await selectionStyle(form);
        await page.evaluate((expected) => {
          window.__workspaceExpected = expected;
        }, index === correct);
        const operations = [];
        const watch = (request) => {
          const path = new URL(request.url()).pathname;
          if (request.method() !== "POST" || !/VerifiedLearningAttempt$/.test(path)) return;
          operations.push({ operation: path.split("/").at(-1), ...request.timing() });
        };
        page.on("requestfinished", watch);
        const response = page.waitForResponse((candidate) =>
          resultPath.test(new URL(candidate.url()).pathname),
        );
        const start = performance.now();
        await form.getByRole("button", { name: "Javobni tekshirish", exact: true }).click();
        const trusted = await response;
        assert.equal(trusted.status(), 200);
        await expect(
          form
            .getByRole("status")
            .filter({
              hasText:
                index === correct
                  ? /Natija tasdiqlandi|^To‘g‘ri javob/i
                  : /Javobni qayta ko‘rib chiqing|^Noto‘g‘ri javob|^Javob noto‘g‘ri/i,
            })
            .first(),
        ).toBeVisible();
        const feedbackObservedMs = ms(performance.now() - start);
        await trusted.finished();
        page.off("requestfinished", watch);
        if (capture)
          await page.screenshot({
            path: join(output, capture),
            mask: [page.locator("[data-assessment-option]")],
            maskColor: "#798076",
          });
        const feedbackStyle = await selectionStyle(form);
        const timing = await page.evaluate(() => window.__workspaceSubmissionTiming);
        const body = trusted.request().timing();
        const elapsedFromNetwork =
          timing.origin + timing.feedback - body.startTime - body.responseEnd;
        return {
          feedbackObservedMs,
          selected,
          feedbackStyle,
          checkingMs: timing.checking === undefined ? null : ms(timing.checking - timing.submitted),
          responseToFeedbackMs:
            Number.isFinite(elapsedFromNetwork) && body.responseEnd >= 0
              ? ms(elapsedFromNetwork)
              : null,
          resources: operations.map(({ operation, startTime, responseEnd }) => ({
            operation,
            startMs: ms(startTime - timing.origin - timing.submitted),
            durationMs: ms(responseEnd),
          })),
        };
      }
      const coldTheoryMs = await visit(lesson);
      const coldEditorMs = await editor();
      const warmTheoryMs = await visit(lesson);
      const warmEditorMs = await editor();
      await page.getByRole("tab", { name: "Tasdiqlash testi", exact: true }).click();
      await page.getByRole("button", { name: "Testni boshlash", exact: true }).click();
      const form = page.locator("#verified-cpp-output-check");
      const first = await answer(form, (correct + 1) % 3, sample === 0 && "first-incorrect.png");
      const retry = form.getByRole("button", { name: "Qayta urinish", exact: true });
      if (await retry.isVisible()) await retry.click();
      const second = await answer(form, correct, sample === 0 && "second-correct.png");
      await visit("/learn/courses/sql-fundamentals/lessons/sql-select");
      await editor();
      const startSql = performance.now();
      await page.getByRole("button", { name: "So‘rovni bajarish" }).click();
      await expect(page.getByText("4 ta qator · SQLite mashqi")).toBeVisible({ timeout: 15000 });
      const sqlMs = ms(performance.now() - startSql);
      observations.push({
        coldTheoryMs,
        warmTheoryMs,
        coldEditorMs,
        warmEditorMs,
        first,
        second,
        sqlMs,
      });
      await writeFile(join(output, "timings.json"), JSON.stringify(observations, null, 2) + "\n");
    } finally {
      await context.close();
    }
  }
});
