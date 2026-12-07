// Component-fixture QA only: this does not certify authenticated Firebase integration.
// Build a source-only copy in an OS temporary peerswap-f6-build-* directory first.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { resolve, relative, basename, extname, isAbsolute } from "node:path";
import { readFile, readdir, writeFile, mkdir, realpath } from "node:fs/promises";
import { build } from "esbuild";
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const output = await realpath(resolve(process.argv[2] ?? ""));
const withinTemp = relative(tmpdir(), output);
if (
  !withinTemp ||
  isAbsolute(withinTemp) ||
  withinTemp.startsWith("..") ||
  !basename(output).startsWith("peerswap-f6-build-")
)
  throw Error("Supply an isolated OS-temporary peerswap-f6-build-* production build.");
const harness = resolve(output, "f6-harness");
await mkdir(harness, { recursive: true });
const source = (file) => JSON.stringify(resolve(output, "src", file).replaceAll("\\", "/"));
await build({
  stdin: {
    contents: `
      import React from "react";
      import {createRoot} from "react-dom/client";
      import {createRootRoute,createRoute,createRouter,RouterProvider,Outlet,Link} from "@tanstack/react-router";
      import {CalendarNotificationItems} from ${source("components/calendar-v2/CalendarNotificationItems")};
      import {DashboardCalendarAgenda} from ${source("components/calendar-v2/DashboardCalendarAgenda")};
      import {CalendarMockPage} from ${source("components/calendar-v2/CalendarMockPage")};
      import {parseCalendarTarget} from ${source("components/calendar-v2/calendar-deep-links")};
      import ${source("components/app-theme.css")};
      import ${source("components/ui-refinement.css")};
      const root=createRootRoute({component:()=> <><nav aria-label="Fixture"><Link to="/fixture">Test surfaces</Link></nav><Outlet/></>});
      const fixture=createRoute({getParentRoute:()=>root,path:"/fixture",component:()=> <main className="peer-app p-4"><h1>Isolated Calendar QA</h1><CalendarNotificationItems/><DashboardCalendarAgenda/></main>});
      const calendar=createRoute({getParentRoute:()=>root,path:"/calendar",validateSearch:parseCalendarTarget,component:()=> <CalendarMockPage target={calendar.useSearch()}/>});
      const router=createRouter({routeTree:root.addChildren([fixture,calendar])});
      createRoot(document.getElementById("root")).render(<RouterProvider router={router}/>);`,
    resolveDir: output,
    loader: "tsx",
  },
  bundle: true,
  outfile: resolve(harness, "fixture.js"),
  format: "esm",
  jsx: "automatic",
  alias: { "@": resolve(output, "src") },
  define: {
    "import.meta.env.DEV": "false",
    "import.meta.env.PROD": "true",
    "import.meta.env.SSR": "false",
    "import.meta.env": "{}",
    "process.env.NODE_ENV": '"production"',
  },
});
const styles = (await readdir(resolve(output, "dist/assets"))).find(
  (name) => name.startsWith("styles-") && name.endsWith(".css"),
);
assert.ok(styles, "Production stylesheet required");
const html = `<!doctype html><html lang="uz"><head><title>Calendar fixture QA</title><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/assets/${styles}"><link rel="stylesheet" href="/f6-harness/fixture.css"></head><body><div id="root"></div><script type="module" src="/f6-harness/fixture.js"></script></body></html>`;
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://127.0.0.1").pathname;
    if (["/fixture", "/calendar"].includes(path)) {
      res.setHeader("Content-Type", "text/html");
      res.end(html);
      return;
    }
    if (!/^\/(assets|f6-harness)\/[\w.-]+$/.test(path)) {
      res.writeHead(404).end();
      return;
    }
    const file = resolve(output, path.startsWith("/assets/") ? "dist" : ".", "." + path);
    res.setHeader("Content-Type", extname(file) === ".css" ? "text/css" : "text/javascript");
    res.end(await readFile(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const evidence = [];
const key = "peerswap:calendar-v2:mock:v1:fixture-person-0";
try {
  for (const width of [390, 768, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      serviceWorkers: "block",
      reducedMotion: "reduce",
      timezoneId: "America/Los_Angeles",
    });
    await context.route("**/*", (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
    );
    await context.routeWebSocket(/.*/, (socket) => socket.close());
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const button = (name) => page.getByRole("button", { name, exact: true });
    const dialog = () => page.getByRole("dialog");
    const event = () => page.locator(".cv-event").filter({ hasText: "Python" });
    const scan = async (name, selector) => {
      const result = await new AxeBuilder({ page }).include(selector).analyze();
      evidence.push({ width, name, violations: result.violations });
      assert.deepEqual(
        result.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })),
        [],
        name,
      );
    };
    await page.goto(origin + "/calendar");
    await event().waitFor();
    // Demo clock controls live in the collapsed "demo tools" panel.
    await page.locator(".cv-demo-tools > summary").click();
    // F6-01: source expressions must never become the screen reader label.
    assert.doesNotMatch(
      (await event().getAttribute("aria-label")) ?? (await event().textContent()),
      /id===|data\.viewer|\{id/,
    );
    // F6-02: local re-renders must preserve the user's chosen timeline position.
    await page.locator(".cv-scroll").evaluate((node) => (node.scrollTop = 180));
    await button("Namuna soati +15 daqiqa").click();
    await page.waitForTimeout(100);
    assert.equal(await page.locator(".cv-scroll").evaluate((node) => node.scrollTop), 180);
    await scan("calendar", ".calendar-v2");
    await page.screenshot({ path: resolve(output, `f6-calendar-${width}.png`), fullPage: true });
    const tabs = page.getByRole("tab");
    await tabs.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowLeft");
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
    await button("Slot qo‘shish").click();
    await scan("creation-dialog", "[role=dialog]");
    const bounds = await dialog().boundingBox();
    assert.ok(bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= width);
    assert.ok(bounds.y + bounds.height <= 900);
    await button("Namuna slotini yaratish").click();
    // The default time is still future (10:00 Tashkent), so publication succeeds.
    await dialog().waitFor({ state: "hidden" });
    await page.getByRole("tab", { name: "Siz uchun", exact: true }).click();
    await event().focus();
    await page.keyboard.press("Enter");
    await scan("booking-dialog", "[role=dialog]");
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press(i % 2 ? "Shift+Tab" : "Tab");
      assert.equal(await dialog().evaluate((node) => node.contains(document.activeElement)), true);
    }
    await page.keyboard.press("Escape");
    await dialog().waitFor({ state: "hidden" });
    assert.equal(await event().evaluate((node) => node === document.activeElement), true);
    await event().click();
    await button("Darsni band qilish").click();
    await button("Tasdiqlash").dblclick();
    await dialog().waitFor({ state: "hidden" });
    const readState = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);
    let stored = await readState();
    assert.equal(stored.bookings.filter((b) => b.slotId === "fixture-slot-python").length, 1);
    const first = stored.bookings.find((b) => b.slotId === "fixture-slot-python");
    await event().click();
    await button("Bandlovni bekor qilish").click();
    await button("Tasdiqlash").click();
    await dialog().waitFor({ state: "hidden" });
    await page.getByRole("tab", { name: "Siz uchun", exact: true }).click();
    await event().click();
    await button("Darsni band qilish").click();
    await button("Tasdiqlash").click();
    await dialog().waitFor({ state: "hidden" });
    stored = await readState();
    const second = stored.bookings.find((b) => b.slotId === first.slotId && b.status === "booked");
    assert.notEqual(second.id, first.id);
    assert.equal(second.generation, first.generation + 1);
    await event().click();
    assert.match(
      (await event().getAttribute("aria-label")) ?? (await event().textContent()),
      /O‘rganaman/,
    );
    await button("Vaqtni o‘zgartirishni taklif qilish").click();
    await button("Tasdiqlash").click();
    await expect(dialog().getByLabel("Sana", { exact: true })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    const errorId = await dialog()
      .getByLabel("Sana", { exact: true })
      .getAttribute("aria-describedby");
    assert.ok(errorId);
    await expect(page.locator(`[id="${errorId}"]`)).toHaveAttribute("role", "alert");
    await dialog().getByLabel("Sana", { exact: true }).fill("2026-11-14");
    await dialog().getByLabel("Boshlanish vaqti", { exact: true }).fill("11:00");
    await button("Tasdiqlash").click();
    await page.getByText("Vaqt takliflari tarixi", { exact: true }).waitFor();
    await page.keyboard.press("Escape");
    assert.match(
      (await event().getAttribute("aria-label")) ?? (await event().textContent()),
      /Vaqt o‘zgartirish taklifi/,
    );
    await event().click();
    await page
      .getByLabel("Namuna ishtirokchisi (haqiqiy hisob o‘zgarmaydi)", { exact: true })
      .selectOption("fixture-person-1");
    await button("Taklifni qabul qilish").click();
    await page.getByText("Qabul qilingan", { exact: false }).first().waitFor();
    await scan("lifecycle-dialog", "[role=dialog]");
    await page.keyboard.press("Escape");
    await page.getByRole("link", { name: "Test surfaces", exact: true }).click();
    const notices = page.locator("#calendar-notices").locator("..");
    const agenda = page.locator("#calendar-agenda").locator("../..");
    await notices.locator("select").first().selectOption("fixture-person-1");
    assert.equal(await agenda.getByRole("link").filter({ hasText: "Python" }).count(), 1);
    await scan("notices", "section[aria-labelledby=calendar-notices]");
    await scan("agenda", "section[aria-labelledby=calendar-agenda]");
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
    );
    await page.screenshot({ path: resolve(output, `f6-surfaces-${width}.png`), fullPage: true });
    const created = notices.locator("li").filter({ hasText: "Namuna darsi band qilindi." });
    for (const row of await created.all()) {
      await row.getByRole("button", { name: "O‘qildi deb belgilash", exact: true }).focus();
      await page.keyboard.press("Space");
      await row
        .getByRole("button", { name: "O‘qildi deb belgilash", exact: true })
        .waitFor({ state: "hidden" });
    }
    await agenda.getByRole("link").filter({ hasText: "Python" }).focus();
    await page.keyboard.press("Enter");
    await dialog().waitFor();
    assert.equal(new URL(page.url()).searchParams.get("booking"), second.id);
    await page.keyboard.press("Escape");
    const tools = page.locator(".cv-demo-tools");
    if (!(await tools.evaluate((node) => node.open))) await tools.locator("summary").click();
    for (let i = 0; i < 3; i++) await button("Namuna soati +24 soat").click();
    await event().click();
    await button("Dars yakunlanganini tasdiqlash").click();
    await page
      .getByLabel("Namuna ishtirokchisi (haqiqiy hisob o‘zgarmaydi)", { exact: true })
      .selectOption("fixture-person-1");
    await button("Dars yakunlanganini tasdiqlash").click();
    await page.getByText("Yakunlangan", { exact: true }).first().waitFor();
    await button("No-show haqida xabar berish").click();
    await button("Tasdiqlash").click();
    await page.getByText("Tasdiqlanmadi", { exact: true }).first().waitFor();
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
    );
    await page.screenshot({ path: resolve(output, `f6-dialog-${width}.png`) });
    await page.reload();
    await dialog().waitFor();
    // Deep link survives refresh; demo clock resets but stored evidence does not.
    stored = await readState();
    assert.equal(stored.confirmations.filter((c) => c.bookingId === second.id).length, 2);
    assert.ok(
      stored.notifications.find(
        (n) => n.eventType === "bookingCreated" && n.bookingId === second.id,
      ).readAt,
    );
    await page.keyboard.press("Escape");
    await page.goto(`${origin}/calendar?booking=${first.id}&generation=${first.generation}`);
    await page.getByText("Tarixiy bandlov", { exact: false }).waitFor();
    assert.equal(await dialog().locator("form,select").count(), 0);
    await page.keyboard.press("Escape");
    await page.goto(`${origin}/calendar?booking=booking_missing&generation=1`);
    await page.getByText("Bu dars havolasi topilmadi", { exact: false }).waitFor();
    assert.equal(await dialog().count(), 0);
    assert.deepEqual(errors, []);
    console.log(
      `PASS ${width}: creation, keyboard/focus, booking/cancel/rebook, reschedule, completion/no-show, mock notifications/agenda, links, persistence, overflow, Axe`,
    );
    await context.close();
  }
} finally {
  await writeFile(resolve(output, "f6-accessibility.json"), JSON.stringify(evidence, null, 2));
  await browser.close();
  await new Promise((done) => server.close(done));
}
