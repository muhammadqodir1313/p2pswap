import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { invokeLearning, learningFixture } from "../test/learning-emulator-fixture.mjs";
import { cppAnswers } from "../functions/lib/learning/expanded/cpp.js";

const origin = "http://127.0.0.1:3000";
const paths = ["cpp", "python", "web", "design", "sql", "marketing"];
const url = (id = "cpp") => origin + "/learn/paths/" + id + "-foundations";

test("shared genuine WebGL renders, idles, recovers and preserves accessible Journey interactions", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner();
  const browser = await chromium.launch({
    channel: "chrome",
    headless: false,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "no-preference",
  });
  await context.addInitScript(() => {
    if (!localStorage.getItem("i18nextLng")) localStorage.setItem("i18nextLng", "en");
    const nativeContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl2" && sessionStorage.getItem("journey-test-no-webgl")
        ? null
        : nativeContext.call(this, type, ...args);
    };
  });
  const page = await context.newPage();
  const output = join(process.env.QA_RESULTS, "screenshots-3d");
  await mkdir(output, { recursive: true });
  const shot = (name, options = {}) =>
    page.screenshot({ path: join(output, name + ".png"), ...options });
  const map = page.locator(".journey-map");
  const canvas = page.locator(".journey-scene");
  const nodes = map.locator(".journey-node");
  const module = map.locator(".journey-module").first();
  const first = nodes.first();
  const metrics = { visits: [], responsive: [], remounts: [] };
  const webgl = async () => {
    await expect
      .poll(
        async () => {
          const mode = await map.getAttribute("data-renderer");
          return mode === "css" ? "css:" + (await map.getAttribute("data-renderer-reason")) : mode;
        },
        { timeout: 20000 },
      )
      .toBe("webgl");
    await expect(canvas).toHaveCount(1);
    await expect(canvas).toHaveAttribute("data-active-slots", /^[1-9]/);
  };
  const stats = () => canvas.evaluate((element) => ({ ...element.dataset }));
  const ready = () => expect(page.locator(".journey-header .journey-action")).toBeVisible();
  const theme = async (dark) => {
    await page.evaluate(
      (mode) => {
        localStorage.setItem("peerswap:ui-theme", mode);
        window.dispatchEvent(new Event("peerswap:theme-change"));
      },
      dark ? "dark" : "light",
    );
    await expect(map).toHaveAttribute("data-journey-theme", dark ? "dark" : "light");
  };
  const audit = async (selector) => {
    const result = await new AxeBuilder({ page })
      .include(selector)
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      result.violations.map(({ id }) => id),
      [],
    );
  };
  const cdp = await context.newCDPSession(page);
  const clip = (element, margin = 8) =>
    element.boundingBox().then(({ x, y, width, height }) => ({
      x: Math.max(0, x - margin),
      y: Math.max(0, y - margin),
      width: width + 2 * margin,
      height: height + 2 * margin,
    }));

  await page.goto(origin + "/login");
  await page.locator("#email").fill(learner.email);
  await page.locator("#password").fill(learner.password);
  await page.locator("form button[type=submit]").click();
  await expect(page).toHaveURL(/dashboard/);
  for (const id of [...paths, "cpp", "cpp"]) {
    const start = performance.now();
    await page.goto(url(id));
    await expect(nodes).toHaveCount(paths.indexOf(id) < 3 ? 20 : 15);
    const controlsMs = Math.round(performance.now() - start);
    await ready();
    const actionMs = Math.round(performance.now() - start);
    await webgl();
    metrics.visits.push({
      id,
      controlsMs,
      actionMs,
      webglMs: Math.round(performance.now() - start),
      ...(await stats()),
    });
    assert.ok(
      await nodes.evaluateAll((elements) =>
        elements.every((el) => !el.textContent.trim() && el.getAttribute("aria-label")),
      ),
    );
    if (id !== "cpp") await shot("path-" + id);
  }
  const section = page.locator(".journey-layout");
  await expect(section.locator(".journey-context")).toBeVisible();
  await shot("02-desktop-light");
  await audit(".journey");
  await theme(true);
  await shot("03-desktop-dark");
  await theme(false);
  await first.scrollIntoViewIfNeeded();
  await expect(first).toHaveAttribute("data-webgl", "");
  await shot("05-recommended", { clip: await clip(first) });
  const available = nodes.nth(1);
  await available.scrollIntoViewIfNeeded();
  await expect(available).toHaveAttribute("data-webgl", "");
  await shot("04-available", { clip: await clip(available) });
  await expect
    .poll(async () => {
      const before = Number((await stats()).frames);
      await new Promise((resolve) => setTimeout(resolve, 250));
      return Number((await stats()).frames) - before;
    })
    .toBe(0);
  const idle = Number((await stats()).frames);
  await available.hover();
  await expect.poll(async () => Number((await stats()).frames)).toBeGreaterThan(idle);
  await shot("24-hover", { clip: await clip(available) });
  await page.mouse.move(4, 4);
  await first.focus();
  await page.keyboard.press("Enter");
  const preview = page.getByRole("dialog");
  await expect(preview).toBeVisible();
  await shot("11-desktop-preview");
  await page.keyboard.press("Escape");
  await expect(first).toBeFocused();
  const crest = module.locator(".journey-crest-visual");
  await crest.scrollIntoViewIfNeeded();
  await expect(crest).toHaveAttribute("data-webgl", "");
  await shot("07-milestone", { clip: await clip(crest) });
  await shot("08-module-transition");
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot("09-desktop-composition");
  const sidebar = section.locator(".journey-context");
  await sidebar.getByRole("link", { name: /Find a peer/ }).scrollIntoViewIfNeeded();
  await shot("10-sidebar", { clip: await clip(sidebar, 0) });
  metrics.scrollFrameIntervalsMs = await page.evaluate(async () => {
    const intervals = [];
    let last = await new Promise(requestAnimationFrame);
    for (let i = 0; i < 38; i++) {
      scrollBy(0, 22);
      const now = await new Promise(requestAnimationFrame);
      intervals.push(Math.round((now - last) * 100) / 100);
      last = now;
    }
    return intervals;
  });

  for (const width of [320, 390, 768, 1024, 1440, 1728]) {
    await page.setViewportSize({ width, height: width === 320 ? 460 : 900 });
    // Crossing the media query replaces the Popover trigger with a Sheet trigger.
    await expect(async () => {
      await nodes.last().scrollIntoViewIfNeeded({ timeout: 1500 });
    }).toPass({ timeout: 5000 });
    await expect(nodes.last()).toHaveAttribute("data-webgl", "");
    const size = await nodes.last().boundingBox();
    assert.ok(size?.width >= 44 && size.height >= 44);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const info = await stats();
    assert.ok(Number(info.activeSlots) <= 18 && Number(info.drawCalls) > 0);
    metrics.responsive.push({ width, ...info });
  }
  await page.setViewportSize({ width: 390, height: 744 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(async () => {
    await first.scrollIntoViewIfNeeded({ timeout: 1500 });
  }).toPass({ timeout: 5000 });
  await expect(page.locator(".peer-bottom-nav")).toBeVisible();
  await shot("12-mobile-light");
  await page.evaluate(() => window.scrollBy(0, 302));
  await expect(nodes.nth(2)).toHaveAttribute("data-webgl", "");
  await shot("25-mobile-flow");
  await page.evaluate(() => window.scrollTo(0, 0));
  await theme(true);
  await shot("13-mobile-dark");
  await first.click();
  await expect(preview).toHaveClass(/journey-preview-sheet/);
  await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { bottom: 34, bottomMax: 34 } });
  await expect(preview).toHaveCSS("padding-bottom", "51px");
  await shot("14-mobile-preview");
  await page.keyboard.press("Escape");
  await expect(first).toBeFocused();
  await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { bottom: 0, bottomMax: 0 } });
  await page.setViewportSize({ width: 1440, height: 900 });
  await theme(false);
  await page.locator("select").first().selectOption("uz");
  await expect(page.getByRole("button", { name: "O‘quv yo‘li", exact: true })).toBeVisible();
  await shot("18-uzbek");
  await page.locator("select").first().selectOption("en");
  await expect(page.getByRole("button", { name: "Journey", exact: true })).toBeVisible();
  await shot("19-english");

  const release = "cpp-fundamentals-v2";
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
  async function passLesson(lessonId) {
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
    assert.equal(
      (
        await invokeLearning(
          "submitVerifiedLearningAttempt",
          { attemptToken, answer: cppAnswers[lessonId] },
          learner,
        )
      ).result.outcome,
      "passed",
    );
  }
  await passLesson("cpp-structure");
  await page.reload();
  await webgl();
  const verified = map.locator('.journey-node[data-state-kind="verified"]');
  await expect(verified).toHaveCount(1);
  await expect(map.locator('.journey-connector[data-verified="true"]')).toHaveCount(0);
  await verified.scrollIntoViewIfNeeded();
  await expect(verified).toHaveAttribute("data-webgl", "");
  await shot("06-verified", { clip: await clip(verified) });
  await shot("16-out-of-order");
  for (const id of ["cpp-programming", "cpp-output", "cpp-types"]) await passLesson(id);
  await page.reload();
  await webgl();
  await expect(crest).toHaveAttribute("data-surface", "complete");
  await crest.scrollIntoViewIfNeeded();
  await expect(crest).toHaveAttribute("data-webgl", "");
  await shot("26-milestone-verified", { clip: await clip(crest) });
  await page.getByRole("button", { name: "Curriculum", exact: true }).click();
  await expect(canvas).toHaveCount(0);
  await shot("15-curriculum");
  const journeyButton = page.getByRole("button", { name: "Journey", exact: true });
  metrics.heapBeforeRemounts = await cdp.send("Runtime.getHeapUsage");
  for (let i = 0; i < 3; i++) {
    await journeyButton.click();
    await webgl();
    metrics.remounts.push(await stats());
    const previousContext = await canvas.evaluateHandle((element) => element.getContext("webgl2"));
    await page.getByRole("button", { name: "Curriculum", exact: true }).click();
    await expect(canvas).toHaveCount(0);
    await expect.poll(() => previousContext.evaluate((gl) => gl.isContextLost())).toBe(true);
    await previousContext.dispose();
  }
  metrics.heapAfterRemounts = await cdp.send("Runtime.getHeapUsage");
  await journeyButton.click();
  await webgl();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(first).toHaveAttribute("data-webgl", "");
  await canvas.evaluate((element) => {
    const gl = element.getContext("webgl2");
    const loss = gl?.getExtension("WEBGL_lose_context");
    if (!loss) throw new Error("Chrome did not expose context loss");
    loss.loseContext();
  });
  await expect(map).toHaveAttribute("data-renderer", "css");
  await expect(map).toHaveAttribute("data-renderer-reason", "context-lost");
  await expect(map.locator("[data-webgl]")).toHaveCount(0);
  await shot("17-fallback");
  await first.focus();
  await page.keyboard.press("Enter");
  await expect(preview).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(first).toBeFocused();
  await page.evaluate(() => sessionStorage.setItem("journey-test-no-webgl", "1"));
  await page.reload();
  await expect(map).toHaveAttribute("data-renderer-reason", "context-unavailable");
  await expect(verified).toHaveCount(4);
  await page.evaluate(() => sessionStorage.removeItem("journey-test-no-webgl"));
  await page.reload();
  await webgl();
  await expect(verified).toHaveCount(4);
  const sceneModule = "**/src/features/learning/JourneyScene.tsx*";
  await page.route(sceneModule, (route) => route.abort());
  await page.reload();
  await expect(map).toHaveAttribute("data-renderer-reason", "asset-load-error");
  await expect(canvas).toHaveCount(0);
  await expect(verified).toHaveCount(4);
  await page.unroute(sceneModule);
  await page.reload();
  await webgl();
  await expect(verified).toHaveCount(4);
  await writeFile(
    join(process.env.QA_RESULTS, "journey-3d-metrics.json"),
    JSON.stringify(metrics, null, 2) + "\n",
  );
});
