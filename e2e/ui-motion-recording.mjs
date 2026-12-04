import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { demoConfig } from "../scripts/demo-config.mjs";
import { demoBrowser } from "../scripts/demo-tools.mjs";
import { mvpNetworkGuard } from "./mvp-network-guard.mjs";
import { expect } from "@playwright/test";
const config = demoConfig(),
  session = await demoBrowser(config);
const screenshots = join(
  "e2e/artifacts/ui1/motion",
  new Date().toISOString().replace(/[:.]/g, "-"),
);
await mkdir(screenshots, { recursive: true });
const context = await session.browser.newContext({
  viewport: { width: 1440, height: 900 },
  serviceWorkers: "block",
});
const attempts = [];
await context.route("**/*", mvpNetworkGuard(attempts));
await context.routeWebSocket("**/*", (ws) => {
  if (new URL(ws.url()).origin === "ws://127.0.0.1:3000") ws.connectToServer();
  else ws.close();
});
const p = await context.newPage();
let frame = 0;
const capture = (label) =>
  p.screenshot({
    path: join(screenshots, `${String(++frame).padStart(2, "0")}-${label}-${Date.now()}.png`),
  });
try {
  await p.goto(config.base + "/");
  await p.waitForTimeout(1800);
  await capture("hero-rest");
  const cta = p.locator(".peer-hero .peer-button-primary");
  await cta.hover();
  await p.waitForTimeout(400);
  await capture("hero-hover");
  await cta.click({ delay: 130 });
  await expect(p.locator("#firstName")).toBeVisible();
  await p.waitForTimeout(700);
  await p.locator("#firstName").focus();
  await p.waitForTimeout(600);
  await capture("signup-focus");
  await p.getByRole("link", { name: "Kirish", exact: true }).click();
  await expect(p.locator("#email")).toBeVisible();
  await p.locator("#email").focus();
  await p.waitForTimeout(700);
  await capture("login-email-focus");
  await p.locator("#password").focus();
  await p.waitForTimeout(700);
  await capture("login-password-focus");
  await p.goto(config.base + "/");
  await p.waitForTimeout(1600);
  for (const y of [650, 1100, 1800, 2500, 1800, 1100, 650, 0]) {
    await p.evaluate((y) => scrollTo(0, y), y);
    await p.waitForTimeout(650);
    await capture(`scroll-${y}`);
  }
  await p.locator(".peer-motion-toggle").click();
  await p.waitForTimeout(600);
  await capture("motion-paused");
  await p.locator(".peer-motion-toggle").click();
  await p.waitForTimeout(700);
  await capture("motion-resumed");
  if (attempts.length) throw Error("Unexpected excluded RPC");
} finally {
  await context.close();
  await session.browser.close();
}
console.log(
  `Saved timestamped local UI-1 screenshots to ${screenshots}; video recording is disabled.`,
);
