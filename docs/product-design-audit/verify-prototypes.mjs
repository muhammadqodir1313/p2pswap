import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const output = new URL("./evidence/concepts/", import.meta.url);
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true, chromiumSandbox: true });
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1020 }, serviceWorkers: "block", reducedMotion: "reduce",
  });
  await context.route("**/*", (route) => route.request().url().startsWith("file:") ? route.continue() : route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(new URL("./DESIGN_REVIEW.html", import.meta.url).href);
  const choose = (control, value) => page.locator("#" + control).selectOption(value);
  const capture = async (name) => page.locator("#product").screenshot({
    path: decodeURIComponent(new URL(name + ".png", output).pathname).replace(/^\/(?=[A-Z]:)/i, ""),
    animations: "disabled",
  });
  const screens = ["home", "discover", "catalog", "journey", "workspace", "chat", "profile", "more", "components"];
  let renderedStates = 0;
  for (const direction of ["a", "b", "c"]) {
    await choose("direction", direction);
    for (const viewport of ["desktop", "mobile"]) {
      await choose("viewport", viewport);
      for (const screen of screens) {
        await choose("screen", screen);
        assert.ok(await page.locator(".main-content h2").first().isVisible());
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        assert.equal(await page.locator("#product").evaluate((element) => element.scrollWidth > element.clientWidth), false);
        renderedStates++;
        if ((direction === "c" && viewport === "desktop") || ["home", "journey", "more"].includes(screen))
          await capture([direction, viewport, screen].join("-"));
      }
    }
  }
  await choose("screen", "discover");
  await page.locator(".search input").fill("Aziz");
  assert.equal(await page.locator("#peer-results article:visible").count(), 1);
  await choose("screen", "journey");
  await page.locator("[data-step='3']").click();
  assert.match(await page.locator(".journey-grid aside").innerText(), /Locked/);
  await choose("language", "uz");
  assert.match(await page.locator(".main-content h2").innerText(), /Boshlang/);
  await capture("c-mobile-journey-uz");
  assert.deepEqual(errors, []);
  await writeFile(new URL("checks.json", output), JSON.stringify({
    browser: browser.version(), renderedStates, scriptErrors: errors.length, offline: true,
  }, null, 2) + "\n");
} finally {
  await browser.close();
}
