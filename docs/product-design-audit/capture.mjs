import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";

test("product design inventory in contained Chrome", { timeout: 175000 }, async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner({ profile: { first_name: "Laylo", last_name: "Karimova", teach: ["UI/UX Dizayn"], learn: ["Python"] } });
  const peer = await fixture.learner({ profile: { first_name: "Aziz", last_name: "Rasulov", teach: ["Python"], learn: ["UI/UX Dizayn"], bio: "I can help beginners practice Python." } });
  const brandNew = await fixture.learner({ profile: { onboarding_status: "pending" } });
  const browser = await chromium.launch({ channel: "chrome", headless: true, chromiumSandbox: true });
  t.after(() => browser.close());
  const records = [];
  const output = join(process.env.QA_RESULTS, "product-audit");
  await mkdir(output, { recursive: true });
  const root = "http://127.0.0.1:3000";
  const course = "/learn/courses/python-beginner-study";
  const journey = "/learn/paths/python-beginner-study";
  async function newPage() {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    await context.addInitScript(() => {
      if (!localStorage.getItem("i18nextLng")) localStorage.setItem("i18nextLng", "en");
      localStorage.setItem("peerswap:learning-feedback-sound", "off");
    });
    return context.newPage();
  }
  const page = await newPage();
  async function capture(target, name) {
    await target.screenshot({
      path: join(output, name + ".png"),
      animations: "disabled",
      mask: [target.getByText(/@example\.test/), target.locator('input[type="email"], input[type="password"]')],
      maskColor: "#d8ddd8",
    });
    records.push({
      name,
      path: new URL(target.url()).pathname,
      viewport: target.viewportSize(),
      heading: (await target.locator("h1").allTextContents()).slice(0, 3),
      overflow: await target.evaluate(() => Math.max(0, document.documentElement.scrollWidth - innerWidth)),
    });
  }
  async function visit(name, path, ready = "h1") {
    await page.goto(root + path);
    await expect(page.locator(ready).first()).toBeVisible({ timeout: 6500 });
    await capture(page, name);
  }
  async function optional(name, action) {
    try { await action(); }
    catch (error) { records.push({ name, unavailable: error.name, reason: String(error.message).split("\n")[0].replaceAll(peer.uid, "[synthetic]") }); }
  }
  async function signIn(target, account) {
    await target.goto(root + "/login");
    await target.locator("#email").fill(account.email);
    await target.locator("#password").fill(account.password);
    await target.locator('form button[type="submit"]').click();
  }
  await visit("login", "/login", "#email");
  await optional("signup", () => visit("signup", "/signup", "form input"));
  await signIn(page, learner);
  await expect(page).toHaveURL(/dashboard/);
  for (const [name, path] of [["home", "/dashboard"], ["discover", "/matches"], ["chat-empty", "/chats"], ["calendar", "/calendar"], ["profile", "/profile"], ["catalog", "/learn/catalog"], ["course", course], ["journey", journey], ["notifications", "/chats?tab=notifications"]]) {
    await optional(name, () => visit(name, path, name === "journey" ? ".lr-node" : undefined));
  }
  await optional("peer", async () => {
    await page.goto(root + "/matches");
    const card = page.getByRole("article").filter({ hasText: "Aziz Rasulov" });
    await expect(card).toBeVisible({ timeout: 7000 });
    await capture(page, "discover-results");
    await page.goto(root + "/partner?user=" + encodeURIComponent(peer.uid));
    await expect(page.getByRole("heading", { name: "Aziz Rasulov" })).toBeVisible();
    await capture(page, "peer");
    await page.getByRole("link", { name: /start a chat|chat qilish/i }).first().click({ timeout: 7000 });
    await expect(page).toHaveURL(/\/chats/);
    await expect(page.locator("textarea").first()).toBeVisible({ timeout: 6500 });
    await capture(page, "chat-consent");
  });
  await optional("onboarding", async () => {
    const onboarding = await newPage();
    await signIn(onboarding, brandNew);
    await expect(onboarding).toHaveURL(/onboarding/);
    await expect(onboarding.locator("#onboarding-heading")).toBeVisible({ timeout: 8500 });
    await capture(onboarding, "onboarding");
    await onboarding.context().close();
  });
  await optional("journey-detail", async () => {
    await page.goto(root + journey);
    await page.locator(".lr-node").first().click();
    await capture(page, "journey-detail");
  });
  await optional("lesson-flow", async () => {
    await visit("theory", course + "/lessons/py-basics", "#python-learn");
    await page.getByRole("button", { name: "Continue to practice" }).click();
    await capture(page, "quiz");
    const check = page.getByRole("button", { name: "Check answer" });
    const advance = page.getByRole("button", { name: "Continue", exact: true });
    for (const [label, value] of [["What is printed on the second line?", "3"], ["What value appears on the first output line?", "5"], ["What is printed on the second line?", "8"]]) {
      await page.getByLabel(label).fill(value);
      await check.click();
      if (value === "3") await capture(page, "feedback");
      await advance.click();
    }
    await page.getByRole("button", { name: "Finish practice" }).click();
    await capture(page, "completion");
  });
  const axe = {};
  await optional("axe", async () => {
    for (const [name, path] of [["home", "/dashboard"], ["journey", journey]]) {
      await page.goto(root + path);
      await expect(page.locator("h1").first()).toBeVisible();
      const result = await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      axe[name] = result.violations.map(({ id, impact, nodes }) => ({ id, impact, count: nodes.length }));
    }
  });
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width <= 390 ? 800 : 900 });
    for (const [name, path] of [["home", "/dashboard"], ["journey", journey]]) {
      await optional(name + "-" + width, () => visit(name + "-" + width, path));
    }
  }
  await optional("mobile-dark-uz", async () => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(root + journey);
    await page.getByRole("button", { name: "Use dark theme" }).first().click();
    await page.getByLabel("Interface language").first().selectOption("uz");
    await expect(page.getByRole("heading", { name: /Python o‘quv yo‘lingiz/ })).toBeVisible();
    await capture(page, "mobile-dark-uz");
    await page.locator(".peer-more-trigger").click({ timeout: 5000 });
    await expect(page.locator(".peer-more-sheet")).toBeVisible();
    await capture(page, "mobile-more");
  });
  await optional("scheduling", async () => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(root + "/calendar");
    await page.locator(".cv-event").first().click({ timeout: 9500 });
    await expect(page.getByRole("dialog")).toBeVisible();
    await capture(page, "scheduling");
  });
  await optional("error", async () => {
    const errorPage = await newPage();
    await signIn(errorPage, { email: learner.email, password: "synthetic-invalid-password" });
    await expect(errorPage.locator("[data-sonner-toast]").first()).toBeVisible({ timeout: 7000 });
    await capture(errorPage, "login-error");
    await errorPage.context().close();
  });
  await optional("workspace", async () => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(root + course + "/lessons/py-basics");
    await page.getByRole("button", { name: /^(Code|Kod yozish)$/ }).click();
    await expect(page.getByRole("button", { name: /Run Python|Pythonni ishga tushirish/i })).toBeDisabled();
    await page.getByRole("button", { name: /Plain text mode|Oddiy matn rejimi/ }).click();
    await expect(page.getByRole("textbox", { name: /Python source editor|Python kod muharriri/ })).toBeVisible();
    await capture(page, "workspace-ready");
  });
  await writeFile(join(output, "observations.json"), JSON.stringify({ browser: browser.version(), records, axe }, null, 2));
});
