import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";

const app = "http://127.0.0.1:3000";
const course = app + "/learn/courses/python-beginner-study";
const journey = app + "/learn/paths/python-beginner-study";
const widths = [320, 390, 768, 1024, 1440, 1920];
const baseline = process.env.VITE_LEARNING_JOURNEY_POLISH === "false";

test("Python Journey preview, chapter identity and responsive interaction", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner({ xpV2: true });
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem("peerswap:learning-feedback-sound", "off");
    if (!localStorage.getItem("i18nextLng")) localStorage.setItem("i18nextLng", "en");
  });
  const output = join(process.env.QA_RESULTS, "journey-polish");
  await mkdir(output, { recursive: true });
  const capture = (name) =>
    page.screenshot({ path: join(output, name + ".png"), animations: "disabled" });
  const node = (id) => page.locator(`button[popovertarget="py-preview-${id}"]`);
  const open = page.locator(".lr-node-preview:popover-open");
  const first = page.getByRole("button", { name: "What Python does · Up next" });
  const chapters = page.locator(".lr-chapters > section");
  const positions = () =>
    page.locator(".lr-node").evaluateAll((nodes) =>
      nodes.map((item) => {
        const { x, y, width, height } = item.getBoundingClientRect();
        return [x + scrollX, y + scrollY, width, height];
      }),
    );
  await page.goto(app + "/login");
  await page.locator("#email").fill(learner.email);
  await page.locator("#password").fill(learner.password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/dashboard/);
  await page.goto(journey);
  await expect(chapters).toHaveCount(5);
  await expect(page.locator(".lr-node")).toHaveCount(20);

  await page.locator("#chapter-py-start").evaluate((el) => el.scrollIntoView());
  await capture(baseline ? "before" : "after");
  const startingPositions = await positions();
  if (baseline) {
    await expect(
      page.getByText("Trace the order of instructions in a simple Python script."),
    ).toBeVisible();
    await page.getByRole("button", { name: /Print and basic syntax · Available/ }).click();
    assert.notDeepEqual(await positions(), startingPositions);
    await capture("before-selection");
  } else {
    await expect(page.locator(".lr-chapter-art")).toHaveCount(5);
    await expect(first).toHaveAttribute("aria-current", "step");
    await first.press("Enter");
    await expect(open).toBeVisible();
    await expect(open.getByRole("heading")).toHaveText("What Python does");
    await expect(open.locator("p")).toHaveCount(0);
    assert.deepEqual(await positions(), startingPositions);
    await capture("compact-preview");
    await page.keyboard.press("Tab");
    await expect(open.getByRole("link", { name: "Start lesson" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(open).toHaveCount(0);
    await expect(first).toBeFocused();
    const firstPrint = node("py-print");
    await first.click();
    await firstPrint.click();
    await expect(open).toHaveAttribute("id", "py-preview-py-print");
    await page.locator("#chapter-py-start").click();
    await expect(open).toHaveCount(0);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await first.scrollIntoViewIfNeeded();
      const before = await positions();
      await first.click();
      await expect(open).toBeVisible();
      const box = await open.boundingBox();
      const trigger = await first.boundingBox();
      assert.ok(box.x >= 0 && box.x + box.width <= width + 1);
      assert.ok(box.y >= 0 && box.y + box.height <= 801);
      assert.ok(box.width <= 225 && box.height <= 175);
      const adjacent =
        width <= 600
          ? box.y >= trigger.y + trigger.height || box.y + box.height <= trigger.y
          : box.x >= trigger.x + trigger.width || box.x + box.width <= trigger.x;
      assert.ok(adjacent, `Preview overlapped its trigger at ${width}px`);
      assert.deepEqual(await positions(), before);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        true,
      );
      if (width === 390) await capture("mobile-preview");
      await page.keyboard.press("Escape");
    }
    await page.setViewportSize({ width: 390, height: 700 });
    await first.tap();
    await firstPrint.tap();
    await expect(open).toHaveAttribute("id", "py-preview-py-print");
    await page.keyboard.press("Escape");
    await first.evaluate((element) => window.scrollBy(0, element.getBoundingClientRect().top - 8));
    await first.tap();
    await expect(open).toBeVisible();
    assert.ok(
      (await open.boundingBox()).y >=
        (await first.boundingBox()).y + (await first.boundingBox()).height,
    );
    await capture("mobile-edge");
    await page.keyboard.press("Escape");
    await page.setViewportSize({ width: 1440, height: 900 });
    await first.click();
    assert.equal(await open.evaluate((el) => getComputedStyle(el).animationName), "none");
    await capture("reduced-motion");
    await page.keyboard.press("Escape");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await first.click();
    assert.equal(
      await open.evaluate((el) => getComputedStyle(el).animationName),
      "journey-preview-in",
    );
    await page.keyboard.press("Escape");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.getByRole("button", { name: "Use dark theme" }).click();
    await page.locator("#chapter-py-data").evaluate((el) => el.scrollIntoView());
    await capture("chapter-dark");
    await page.getByLabel("Interface language").selectOption("uz");
    const project = node("py-project");
    await project.click();
    await expect(open.getByText("Mini-loyiha", { exact: true })).toBeVisible();
    await expect(open.getByText("Avval Funksiyalar va ro‘yxatlarni mashq qiling.")).toBeVisible();
    await expect(open.getByRole("link")).toHaveCount(0);
    await capture("locked-project-uz");
    await page.keyboard.press("Escape");
    await page.getByLabel("Interfeys tili").selectOption("en");
    await page.getByRole("button", { name: "Outline view" }).press("Enter");
    await expect(chapters.locator('.lr-map[data-outline="true"]')).toHaveCount(5);
    await expect(first.locator("+ span")).toContainText("What Python does");
    await first.press("Enter");
    const axe = await new AxeBuilder({ page })
      .include(".lr-journey")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    assert.deepEqual(
      axe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })),
      [],
    );
    await page.goto(course + "/lessons/py-combine");
    await page.getByRole("button", { name: "Continue to practice" }).click();
    await page.getByLabel("How many values count?").fill("2");
    await page.getByRole("button", { name: "Check answer" }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "Finish practice" }).click();
    await page.goto(journey);
    await expect(node("py-combine")).toHaveAttribute("data-state", "practiced");
    await first.click();
    await expect(open.getByRole("link", { name: "Continue lesson" })).toBeVisible();
    await node("py-combine").click();
    await expect(open.getByRole("link", { name: "Review lesson" })).toBeVisible();
    await project.click();
    await expect(open.getByRole("link", { name: "Start lesson" })).toHaveAttribute(
      "href",
      /py-project$/,
    );
    await capture("project-available");
  }
  await page.setViewportSize({ width: 390, height: 800 });
  const times = [];
  for (let index = 0; index < 10; index += 1) {
    const start = performance.now();
    await page.goto(journey);
    await expect(page.locator(".lr-node").first()).toBeVisible();
    times.push(Math.round(performance.now() - start));
  }
  await writeFile(
    join(output, "readiness.json"),
    JSON.stringify(
      { browser: browser.version(), baseline, viewport: [390, 800], samplesMs: times },
      null,
      2,
    ),
  );
});
