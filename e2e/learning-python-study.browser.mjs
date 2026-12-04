import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";

const app = "http://127.0.0.1:3000";
const base = app + "/learn/courses/python-beginner-study";
const title = (page, name) => page.getByRole("heading", { level: 1, name });

test("authenticated Python formative study, retry, local persistence and account isolation", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const owner = await fixture.learner({ xpV2: true });
  const other = await fixture.learner({ xpV2: true });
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
  });
  const page = await context.newPage();
  const output = join(process.env.QA_RESULTS, "python-study");
  await mkdir(output, { recursive: true });
  const capture = (name) =>
    page.screenshot({ path: join(output, name + ".png"), animations: "disabled", fullPage: true });
  const awards = [];
  page.on("request", (request) => {
    if (
      /\/(?:submitLearningV2|submitVerifiedLearningAttempt|enrollLearningV2)$/.test(
        new URL(request.url()).pathname,
      )
    )
      awards.push(request.method());
  });
  async function login(user) {
    await page.goto(app + "/login");
    await page.locator("#email").fill(user.email);
    await page.locator("#password").fill(user.password);
    await page.locator('form button[type="submit"]').click();
    await expect(page).toHaveURL(/dashboard/);
  }
  await login(owner);
  await page.goto(app + "/learn/catalog");
  await expect(title(page, "Learning tracks")).toBeVisible();
  await capture("catalog");
  await page.getByRole("link", { name: "Explore Python" }).click();
  await expect(title(page, "Python for beginners")).toBeVisible();
  await capture("course");
  await page.getByRole("link", { name: "Start Python" }).click();
  await expect(title(page, "What Python does")).toBeFocused();
  await expect(page.getByRole("button", { name: "Run Python" })).toBeDisabled();
  await expect(page.getByText(/A secure runner is required/)).toBeVisible();
  await capture("theory");
  const check = page.getByRole("button", { name: "Check answer" });
  const answer = page.getByLabel("What is printed on the second line?");
  await expect(check).toBeDisabled();
  await answer.fill("3");
  await check.click();
  await expect(page.getByText(/^Try again/)).toBeVisible();
  await capture("feedback");
  const hint = page.getByRole("button", { name: "Show a hint" });
  await hint.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Read the statements in order.")).toBeVisible();
  await page.getByRole("button", { name: "Next hint" }).click();
  await expect(page.getByText("Each print writes on its own line.")).toBeVisible();
  await capture("hints");
  await page.getByLabel("Python scratch editor").fill("print(8)");
  await answer.fill("8");
  await check.click();
  await expect(page.getByText("Correct · Formative · 0 XP")).toBeVisible();
  await capture("challenge");
  await page.getByRole("link", { name: "Course outline", exact: true }).click();
  await expect(page.getByText(/Practiced on this device · 1\/20/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Practiced on this device · 1\/20/)).toBeVisible();
  await page.getByRole("link", { name: "Resume practice" }).click();
  await expect(title(page, "Print and basic syntax")).toBeVisible();
  await page.getByRole("link", { name: "Previous lesson" }).click();
  await answer.fill("8");
  await check.click();
  await page.getByRole("link", { name: "Course outline", exact: true }).click();
  await expect(page.getByText(/Practiced on this device · 1\/20/)).toBeVisible();
  await page.goto(base + "/lessons/py-project");
  await expect(title(page, "Mini-project: a book loan report")).toBeVisible();
  await expect(page.getByText(/Check that input records stay intact/)).toBeVisible();
  await page.getByRole("radio", { name: "Atlas" }).check();
  await check.click();
  await expect(page.getByText("Correct · Formative · 0 XP")).toBeVisible();
  await capture("project");
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 860 });
    const readLayout = () =>
      page.evaluate(() => ({
        width: innerWidth,
        scroll: document.documentElement.scrollWidth,
        overflowing: [...document.querySelectorAll(".lv2-python *")]
          .filter((element) => element.getBoundingClientRect().right > innerWidth)
          .slice(0, 12)
          .map((element) => element.tagName + "." + element.className),
      }));
    try {
      await expect
        .poll(async () => {
          const layout = await readLayout();
          return layout.width === width && layout.scroll <= width;
        })
        .toBe(true);
    } catch (cause) {
      throw new Error("overflow at " + width + " " + JSON.stringify(await readLayout()), { cause });
    }
  }
  await page.setViewportSize({ width: 390, height: 780 });
  await page.getByLabel("Interface language").selectOption("uz");
  await expect(title(page, /Mini-loyiha/)).toBeVisible();
  await capture("mobile-uz");
  const axe = await new AxeBuilder({ page })
    .include(".lv2-python")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  assert.deepEqual(
    axe.violations.map(({ id }) => id),
    [],
  );
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.getByLabel("Python qoralama muharriri").focus();
  await expect(page.getByLabel("Python qoralama muharriri")).toBeFocused();
  await page.emulateMedia({ forcedColors: null, reducedMotion: "reduce" });
  await page.getByLabel("Interfeys tili").selectOption("en");

  const timings = [];
  await page.setViewportSize({ width: 1440, height: 900 });
  async function measure(sample, metric, action, ready) {
    const start = performance.now();
    await action();
    await expect(ready).toBeVisible();
    timings.push({ sample, metric, ms: Math.round(performance.now() - start) });
  }
  for (let sample = 1; sample <= 5; sample++) {
    await measure(
      sample,
      "catalog",
      () => page.goto(app + "/learn/catalog"),
      title(page, "Learning tracks"),
    );
    await measure(
      sample,
      "course",
      () => page.getByRole("link", { name: "Explore Python" }).click(),
      title(page, "Python for beginners"),
    );
    const workspaceStart = performance.now();
    await page.getByRole("link", { name: "Resume practice" }).click();
    await expect(title(page, "Print and basic syntax")).toBeVisible();
    timings.push({
      sample,
      metric: "workspace",
      ms: Math.round(performance.now() - workspaceStart),
    });
    await expect(page.locator("#python-learn + p")).toBeVisible();
    timings.push({ sample, metric: "theory", ms: Math.round(performance.now() - workspaceStart) });
    await measure(
      sample,
      "lesson-navigation",
      () => page.getByRole("link", { name: "Previous lesson" }).click(),
      title(page, "What Python does"),
    );
    await answer.fill("8");
    await measure(
      sample,
      "formative-feedback",
      () => check.click(),
      page.getByText("Correct · Formative · 0 XP"),
    );
  }
  await writeFile(join(output, "timings.json"), JSON.stringify(timings, null, 2));
  await page.evaluate(async () => (await import("/src/lib/firebase.ts")).auth.signOut());
  await login(other);
  await page.goto(base);
  await expect(page.getByText(/Practiced on this device · 0\/20/)).toBeVisible();
  assert.deepEqual(awards, []);
});
