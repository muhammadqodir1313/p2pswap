import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { cppAnswers } from "../functions/lib/learning/expanded/cpp.js";
import { invokeLearning, learningFixture } from "../test/learning-emulator-fixture.mjs";

const root = "http://127.0.0.1:3000";
const release = "cpp-fundamentals-v2";
const cpp = root + "/learn/courses/cpp-fundamentals/lessons/cpp-output?release=" + release;
const web = root + "/learn/courses/web-fundamentals/lessons/web-pages";
const at = process.env.QA_RESULTS;
const launch = () => chromium.launch({ channel: "chrome", headless: true, chromiumSandbox: true });
const contextOptions = { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" };

async function login(page, learner) {
  await page.goto(root + "/login");
  await page.locator("#email").fill(learner.email);
  await page.locator("#password").fill(learner.password);
  await page.locator("form button[type=submit]").click();
  await expect(page).toHaveURL(/dashboard/);
}

async function english(context) {
  await context.addInitScript(() => {
    if (!localStorage.getItem("i18nextLng")) localStorage.setItem("i18nextLng", "en");
  });
}

async function screenshot(page, name) {
  const directory = join(at, "stabilized-screenshots");
  await mkdir(directory, { recursive: true });
  const redact = await page.addStyleTag({
    content:
      "[data-assessment-option], .learning-verified-question input:not([type]) { color: transparent !important; background: #798076 !important; border-radius: 3px; }",
  });
  try {
    const option = page.locator("[data-assessment-option]:visible").first();
    if (await option.count()) await expect(option).toHaveCSS("color", "rgba(0, 0, 0, 0)");
    await page.screenshot({ path: join(directory, name + ".png") });
  } finally {
    await redact.evaluate((style) => style.remove());
  }
}

test("authenticated quiz distinguishes selection, checking, error and verified outcomes with one sound per answer", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner();
  const session = await invokeLearning("getLearningSession", {}, learner);
  await invokeLearning(
    "enrollLearningCourse",
    { generation: session.result.generation, courseReleaseId: release },
    learner,
  );
  const browser = await launch();
  t.after(() => browser.close());
  const context = await browser.newContext(contextOptions);
  await english(context);
  await context.addInitScript(() => {
    const Native = window.AudioContext;
    window.feedbackAudio = { contexts: 0, tones: [], levels: [], ended: 0, disconnected: 0 };
    if (!Native) return;
    window.AudioContext = class extends Native {
      constructor(...args) {
        super(...args);
        window.feedbackAudio.contexts++;
      }
      createOscillator() {
        const node = super.createOscillator();
        const tone = {};
        const first = node.frequency.setValueAtTime.bind(node.frequency);
        node.frequency.setValueAtTime = (value, time) => {
          tone.start = value;
          return first(value, time);
        };
        const ramp = node.frequency.exponentialRampToValueAtTime.bind(node.frequency);
        node.frequency.exponentialRampToValueAtTime = (value, time) => {
          tone.end = value;
          return ramp(value, time);
        };
        const start = node.start.bind(node);
        node.start = (time) => {
          tone.scheduled = performance.now();
          window.feedbackAudio.tones.push(tone);
          return start(time);
        };
        const stop = node.stop.bind(node);
        node.stop = (time) => stop(time);
        const disconnect = node.disconnect.bind(node);
        node.disconnect = () => {
          window.feedbackAudio.disconnected++;
          return disconnect();
        };
        node.addEventListener("ended", () => window.feedbackAudio.ended++, { once: true });
        return node;
      }
      createGain() {
        const node = super.createGain();
        const ramp = node.gain.exponentialRampToValueAtTime.bind(node.gain);
        node.gain.exponentialRampToValueAtTime = (value, time) => {
          window.feedbackAudio.levels.push(value);
          return ramp(value, time);
        };
        return node;
      }
    };
  });
  const page = await context.newPage();
  const tones = () => page.evaluate(() => window.feedbackAudio.tones.length);
  const observed = [];
  await login(page, learner);
  await page.goto(cpp);
  const sound = page.getByRole("button", { name: "Learning feedback sound" });
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await screenshot(page, "07-sound-enabled");
  await page.getByRole("tab", { name: "Verified quiz", exact: true }).click();
  await page.getByRole("button", { name: "Start quiz", exact: true }).click();
  const form = page.locator("#verified-cpp-output-check");
  const action = () => form.getByRole("button", { name: "Check answer", exact: true });
  const status = form.locator(".assessment-feedback");
  const correct = ["a", "b", "c"].indexOf(cppAnswers["cpp-output"]);
  const wrong = (correct + 1) % 3;
  await form.getByRole("radio").nth(wrong).check();
  await expect(form.locator("[data-answer-outcome]")).toHaveCount(0);
  assert.equal(await tones(), 0);
  await action().click();
  await expect(status).toHaveText("Incorrect answer");
  const selected = form.locator("label[data-answer-outcome]");
  await expect(selected).toHaveCSS("background-color", "rgb(255, 241, 242)");
  await expect(selected).toHaveCSS("border-top-color", "rgb(165, 36, 53)");
  await expect(selected.locator('[data-answer-icon="cross"]')).toBeVisible();
  await expect(selected).toHaveCSS("animation-name", "none");
  await expect.poll(tones).toBe(1);
  await screenshot(page, "03-incorrect");
  const audit = await new AxeBuilder({ page })
    .include(".immersive-workspace")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  assert.deepEqual(
    audit.violations.map(({ id }) => id),
    [],
  );
  await page.getByRole("button", { name: /dark theme/i }).click();
  await expect(selected).toHaveCSS("background-color", "rgb(54, 26, 34)");
  await screenshot(page, "10-dark-incorrect");
  await page.setViewportSize({ width: 390, height: 740 });
  await page.getByRole("button", { name: "Activities", exact: true }).click();
  await expect(status).toBeVisible();
  await status.scrollIntoViewIfNeeded();
  await screenshot(page, "14-mobile-incorrect");
  await page.setViewportSize({ width: 1440, height: 900 });
  assert.equal(await tones(), 1);
  await page.getByRole("button", { name: "Review mistakes", exact: true }).click();
  await expect(page.getByText("Try this question again")).toBeVisible();
  await screenshot(page, "16-mistake-review");
  await page.getByRole("button", { name: "Review quiz", exact: true }).click();
  await form.getByRole("button", { name: "Try again", exact: true }).click();
  await expect(selected).toHaveCount(0);
  await screenshot(page, "06-retry");

  let unblock;
  const hold = new Promise((resolve) => {
    unblock = resolve;
  });
  const endpoint = "**/submitVerifiedLearningAttempt";
  await page.route(endpoint, async (route) => {
    await hold;
    await route.abort();
  });
  await form.getByRole("radio").nth(correct).check();
  await action().click();
  await expect(status).toHaveText("Checking…");
  await expect(form.getByRole("button", { name: "Checking…" })).toBeDisabled();
  await expect(selected).toHaveCount(0);
  await screenshot(page, "04-checking");
  unblock();
  await expect(status).toHaveAttribute("data-state", "error");
  await expect(selected).toHaveCount(0);
  assert.equal(await tones(), 1);
  await screenshot(page, "05-network-error");
  await page.unroute(endpoint);
  await form.getByRole("button", { name: "Resubmit answer" }).click();
  await expect(status).toHaveText("Correct answer");
  await expect(selected).toHaveCSS("background-color", "rgb(19, 49, 34)");
  await expect(selected.locator('[data-answer-icon="check"]')).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Lesson complete." })).toHaveCount(0);
  await expect.poll(tones).toBe(2);
  await screenshot(page, "09-dark-correct");
  await page.getByRole("button", { name: /light theme/i }).click();
  await expect(selected).toHaveCSS("background-color", "rgb(236, 253, 243)");
  await expect(selected).toHaveCSS("border-top-color", "rgb(17, 99, 54)");
  await screenshot(page, "02-correct");
  await screenshot(page, "12-english");
  await page.locator(".immersive-preferences select").selectOption("uz");
  await expect(status).toHaveText("To‘g‘ri javob");
  await screenshot(page, "11-uzbek");
  await page.locator(".immersive-preferences select").selectOption("en");
  await page.setViewportSize({ width: 390, height: 600 });
  await page.getByRole("button", { name: "Activities", exact: true }).click();
  await expect(status).toBeVisible();
  await status.scrollIntoViewIfNeeded();
  await screenshot(page, "13-mobile-correct");
  const audio = await page.evaluate(() => window.feedbackAudio);
  assert.equal(audio.contexts, 1);
  assert.deepEqual(
    audio.tones.map(({ start, end }) => (start < end ? "up" : "down")),
    ["down", "up"],
  );
  assert.ok(audio.levels.every((gain) => gain <= 0.065));
  await expect.poll(() => page.evaluate(() => window.feedbackAudio.disconnected)).toBe(2);
  observed.push({ contextCount: audio.contexts, tones: audio.tones, gainPeaks: audio.levels });
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  const complete = page.getByRole("dialog", { name: "Lesson complete." });
  await expect(complete).toBeVisible();
  await screenshot(page, "18-completion");
  await complete.getByRole("link", { name: "Back to journey" }).click();
  await expect(page.locator('.journey-node[data-state-kind="verified"]')).toHaveCount(1);
  await screenshot(page, "19-updated-journey");

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(cpp);
  await expect.poll(tones).toBe(0);
  await sound.focus();
  await page.keyboard.press("Space");
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await screenshot(page, "08-sound-disabled");
  await page.reload();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await expect.poll(tones).toBe(0);
  await page.getByRole("tab", { name: "Verified quiz", exact: true }).click();
  await page.getByRole("button", { name: "Start quiz", exact: true }).click();
  await expect(form.getByText(/Result verified/)).toBeVisible();
  assert.equal(await tones(), 0);
  await page.getByRole("tab", { name: "Practice", exact: true }).click();
  const practice = page.locator(".learning-activity").first();
  await practice.getByRole("textbox").first().fill("11");
  await practice.locator('button[type="submit"]').click();
  await expect(practice.getByText("Incorrect answer", { exact: true })).toBeVisible();
  await expect(practice.locator("[data-answer-outcome]")).toHaveCSS(
    "background-color",
    "rgb(255, 241, 242)",
  );
  assert.equal(await tones(), 0);
  await page.goto(root + "/learn/courses/sql-fundamentals/lessons/sql-select");
  const options = page.locator(".learning-activity").first();
  await options.getByRole("checkbox", { name: "title", exact: true }).check();
  await options.getByRole("checkbox", { name: "added_at", exact: true }).check();
  await options.locator('button[type="submit"]').click();
  await expect(options.locator("label[data-answer-outcome]")).toHaveCount(2);
  await expect(options.locator("label[data-answer-outcome]").first()).toHaveCSS(
    "background-color",
    "rgb(255, 241, 242)",
  );
  await options.getByRole("button", { name: "Try again", exact: true }).click();
  await options.getByRole("checkbox", { name: "added_at", exact: true }).uncheck();
  await options.getByRole("checkbox", { name: "copies", exact: true }).check();
  await options.locator('button[type="submit"]').click();
  await expect(options.locator("label[data-answer-outcome]").first()).toHaveCSS(
    "background-color",
    "rgb(236, 253, 243)",
  );
  assert.equal(await tones(), 0);
  await page.goto(root + "/learn/courses/interface-fundamentals/lessons/design-ui-ux");
  await expect(page.locator(".immersive-stage")).toBeVisible();
  await screenshot(page, "20-design-activity");
  await writeFile(join(at, "feedback-audio.json"), JSON.stringify(observed, null, 2));
});

async function startEditor(page) {
  await page.getByRole("tab", { name: "Code editor", exact: true }).click();
  await expect(page.locator("[data-editor-ready=true]")).toBeVisible({ timeout: 30000 });
}

test("synthetic multi-question navigation disregards late feedback and keeps the required step enforced", async (t) => {
  const browser = await launch();
  t.after(() => browser.close());
  const context = await browser.newContext(contextOptions);
  await context.addInitScript(() => {
    Object.defineProperty(window, "AudioContext", { configurable: true, value: undefined });
  });
  const page = await context.newPage();
  await page.route(root + "/learning-quiz-fixture", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><html lang="en"><title>Synthetic quiz fixture</title>
      <div id="fixture-root"></div>
      <script type="module" src="/@vite/client"></script>
      <script type="module">
        import RefreshRuntime from "/@react-refresh";
        RefreshRuntime.injectIntoGlobalHook(window);
        window.$RefreshReg$ = () => {};
        window.$RefreshSig$ = () => (value) => value;
        window.__vite_plugin_react_preamble_installed__ = true;
        await import("/e2e/fixtures/learning-workspace-quiz.tsx");
      </script></html>`,
    }),
  );
  await page.goto(root + "/learning-quiz-fixture");
  await page.getByRole("button", { name: "Start quiz" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  const required = page.locator("#verified-required");
  await expect(required).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue", exact: true })).toHaveCount(0);
  await required.getByRole("radio").nth(0).check();
  await required.getByRole("button", { name: "Check answer" }).click();
  await expect(required).toHaveAttribute("data-feedback", "checking");
  await page.getByRole("button", { name: "Previous question" }).click();
  await page.getByRole("button", { name: "Resolve as incorrect" }).click();
  await expect(page.locator("#verified-optional")).toBeVisible();
  await expect(page.getByText("Incorrect answer", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(required).toHaveAttribute("data-feedback", "selected");
  await expect(page.getByRole("button", { name: "Continue", exact: true })).toHaveCount(0);
  await required.getByRole("radio").nth(1).check();
  await required.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: "Resolve as correct" }).click();
  await expect(required.getByText("Correct answer", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByText("Fixture sequence finished")).toBeVisible();
});

async function edit(page, code) {
  await page.locator(".immersive-monaco .view-lines").click({ position: { x: 35, y: 12 } });
  await page.keyboard.press("Control+a");
  await page.keyboard.insertText(code);
  await expect(page.locator(".immersive-monaco .view-lines")).toContainText(code);
}

test("real Monaco locally loads HTML and CSS services and recovers an account-scoped draft in a new tab", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner();
  const other = await fixture.learner();
  const browser = await launch();
  t.after(() => browser.close());
  const context = await browser.newContext(contextOptions);
  await english(context);
  let page = await context.newPage();
  const workers = [];
  const failed = [];
  page.on("worker", (worker) => workers.push(new URL(worker.url()).pathname));
  page.on("console", (message) => {
    if (/Falling back to loading web worker|Could not create web worker/i.test(message.text()))
      failed.push(message.text());
  });
  t.after(async () => {
    await writeFile(join(at, "monaco-workers.json"), JSON.stringify({ workers, failed }, null, 2));
  });
  await login(page, learner);
  await page.goto(web);
  await startEditor(page);
  await edit(page, "<section><p>Draft sample</p><div>Second</div></section>");
  await expect
    .poll(
      () =>
        page.evaluate(async () =>
          (await import("/e2e/fixtures/learning-monaco-actions.ts")).formatHtml(),
        ),
      { timeout: 14000 },
    )
    .toBe(true);
  await expect.poll(() => workers.some((url) => url.includes("monaco-html.worker"))).toBe(true);
  await expect(page.locator(".immersive-monaco .view-line")).not.toHaveCount(1);
  await expect.poll(() => workers.some((url) => url.includes("/monaco.worker"))).toBe(true);
  await page.getByRole("button", { name: "CSS", exact: true }).click();
  await expect(page.locator("[data-editor-ready=true]")).toBeVisible();
  await edit(page, "main { colore: red; }");
  await expect.poll(() => workers.some((url) => url.includes("monaco-css.worker"))).toBe(true);
  await expect
    .poll(() =>
      page.evaluate(async () =>
        (await import("/e2e/fixtures/learning-monaco-actions.ts")).hasCssDiagnostic(),
      ),
    )
    .toBe(true);
  const source = page.locator(".immersive-monaco .view-lines");
  const boundary = () =>
    page.evaluate(async () =>
      (await import("/e2e/fixtures/learning-monaco-actions.ts")).cssUndoBoundary(),
    );
  await boundary();
  await source.click({ position: { x: 60, y: 12 } });
  await page.keyboard.press("End");
  await page.keyboard.type(" XYZ");
  await expect(source).toContainText("XYZ");
  assert.equal(await boundary(), true);
  await page.keyboard.press("Control+z");
  await expect(source).not.toContainText("XYZ");
  await page.keyboard.press("Control+y");
  await expect(source).toContainText("XYZ");
  await page.getByRole("button", { name: /dark theme/i }).click();
  await expect(page.locator(".immersive-monaco .monaco-editor")).toHaveClass(/vs-dark/);
  await page.setViewportSize({ width: 1024, height: 720 });
  await expect(source).toBeVisible();
  await screenshot(page, "15-monaco");
  assert.deepEqual(failed, []);
  await page.waitForFunction(() =>
    Object.keys(localStorage)
      .filter((key) => key.startsWith("peerswap:lesson-draft:v2:"))
      .some((key) => localStorage.getItem(key)?.includes("colore")),
  );
  await page.close();
  page = await context.newPage();
  await page.goto(web);
  await startEditor(page);
  await page.getByRole("button", { name: "CSS", exact: true }).click();
  await expect(page.locator(".immersive-monaco .view-lines")).toContainText("colore: red");
  await screenshot(page, "17-restored-draft");
  await page.evaluate(async () => (await import("/src/lib/firebase.ts")).auth.signOut());
  await expect(page).toHaveURL(/login/);
  assert.equal(
    await page.evaluate(
      () =>
        Object.keys(localStorage).filter((key) => key.startsWith("peerswap:lesson-draft:v2:"))
          .length,
    ),
    0,
  );
  await login(page, other);
  await page.goto(web);
  await startEditor(page);
  await page.getByRole("button", { name: "CSS", exact: true }).click();
  await expect(page.locator(".immersive-monaco .view-lines")).not.toContainText("colore: red");
  const fallback = await context.newPage();
  await fallback.route("**/src/features/learning/workspace/MonacoSource.tsx*", (route) =>
    route.abort(),
  );
  await fallback.goto(web);
  await fallback.getByRole("tab", { name: "Code editor", exact: true }).click();
  const textarea = fallback.locator(".immersive-source-text");
  await expect(textarea).toBeVisible();
  await textarea.fill("<h1>Fallback source</h1>");
  await expect(
    fallback.frameLocator("iframe").getByRole("heading", { name: "Fallback source" }),
  ).toBeVisible();
});
