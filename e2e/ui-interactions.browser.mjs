import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { expect as baseExpect } from "@playwright/test";
import { demoConfig } from "../scripts/demo-config.mjs";
import { credentials, demoBrowser } from "../scripts/demo-tools.mjs";
import { demoName } from "../scripts/demo-fixtures.mjs";
const expect = baseExpect.configure({ timeout: 20000 }),
  config = demoConfig();
test("UI-1 public forms, stream pause and reduced-motion feedback remain usable", async () => {
  const s = await demoBrowser(config),
    p = s.page;
  try {
    await p.goto(config.base + "/");
    await expect(p.locator(".peer-light-stream")).toHaveCount(1);
    await expect(p.locator(".peer-atmosphere")).toHaveAttribute("data-motion-running", "true");
    const pulse = p.locator(".peer-stream-pulse").first();
    const offset = () => pulse.evaluate((e) => getComputedStyle(e).strokeDashoffset);
    const initial = await offset();
    await p.waitForTimeout(300);
    assert.notEqual(await offset(), initial);
    await p.locator(".peer-motion-toggle").click();
    await expect(p.locator(".peer-motion-toggle")).toHaveAttribute("aria-pressed", "true");
    const paused = await offset();
    await p.waitForTimeout(300);
    assert.equal(await offset(), paused);
    await p.locator(".peer-motion-toggle").click();
    await p.waitForTimeout(300);
    assert.notEqual(await offset(), paused);
    await p.goto(config.base + "/login");
    await p.emulateMedia({ colorScheme: "light" });
    await expect(p.locator(".peer-auth")).toHaveCSS("color-scheme", "dark");
    await p.getByRole("button", { name: "Kirish", exact: true }).click();
    assert.ok(
      await p.locator("#email").evaluate((e) => e.validationMessage.includes("to‘ldiring")),
    );
    await p.locator("#email").fill("ui-focus@example.test");
    await p.locator("#email").focus();
    await expect(p.locator("#email")).toHaveCSS("outline-style", "solid");
    await expect(p.locator("#email")).toHaveCSS("outline-width", "2px");
    await mkdir("e2e/artifacts/ui1/states", { recursive: true });
    await p.screenshot({
      path: "e2e/artifacts/ui1/states/normal-login-focus.png",
      fullPage: true,
      caret: "initial",
    });
    await p.locator("#password").fill("temporary-local-ui-check");
    await p.getByRole("button", { name: "Parolni ko‘rsatish", exact: true }).click();
    await expect(p.locator("#password")).toHaveAttribute("type", "text");
    await p.getByRole("button", { name: "Parolni yashirish", exact: true }).click();
    await expect(p.locator("#password")).toHaveAttribute("type", "password");
    await p.locator(".peer-motion-toggle").click();
    await expect(p.locator("#email")).toHaveValue("ui-focus@example.test");
    await p.getByRole("link", { name: "Parolni unutdingizmi?", exact: true }).click();
    await expect(p.locator("h1")).toBeVisible();
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.goto(config.base + "/signup");
    await expect(p.locator("h1")).toBeVisible();
    await expect(p.locator(".peer-motion-toggle")).toBeHidden();
    await expect(p.locator(".peer-stream-pulse").first()).toHaveCSS("display", "none");
    await mkdir("e2e/artifacts/ui1/states", { recursive: true });
    await p.screenshot({ path: "e2e/artifacts/ui1/states/reduced-signup.png", fullPage: true });
    assert.deepEqual(s.external, []);
    assert.deepEqual(s.attempts, []);
  } finally {
    await s.browser.close();
  }
});
test("UI-1 filtering, hover/press, keyboard dialogs, drafts and mobile navigation preserve behavior", async () => {
  const s = await demoBrowser(config),
    p = s.page,
    state = await credentials(config);
  try {
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.locator("#email").fill(state.users[0].email);
    await p.locator("#password").fill(state.users[0].password);
    await p.locator("#password").press("Enter");
    await expect(p).toHaveURL(/dashboard/);
    await expect(p.locator(".ui-filter-panel")).toBeVisible();
    await p.emulateMedia({ colorScheme: "dark" });
    await expect(p.locator(".peer-app")).toHaveCSS("color-scheme", "light");
    await p.locator(".ui-search-field input").fill("no-such-skill-ui1");
    await expect(p.locator(".ui-discovery-empty")).toBeVisible();
    const clear = p.getByRole("button", { name: "Filtrlarni tozalash", exact: true });
    await clear.click();
    const card = p.getByRole("article").filter({ hasText: demoName(state.users[1]) });
    await expect(card).toBeVisible();
    await card.hover();
    await p.waitForTimeout(250);
    assert.notEqual(await card.evaluate((e) => getComputedStyle(e).transform), "none");
    await clear.hover();
    await p.waitForTimeout(200);
    const hovered = await clear.evaluate((e) => getComputedStyle(e).transform);
    assert.notEqual(hovered, "none");
    await p.mouse.down();
    await p.waitForTimeout(120);
    assert.notEqual(await clear.evaluate((e) => getComputedStyle(e).transform), hovered);
    await p.mouse.up();
    await card.getByRole("link", { name: "Profilni ko‘rish" }).click();
    await expect(p.locator("h1")).toHaveText(demoName(state.users[1]));
    await p.getByRole("link", { name: "Chatga o‘tish", exact: true }).click();
    const composer = p.locator("#chat-message");
    await expect(composer).toBeEnabled();
    await composer.fill("Yuborilmagan UI sinov matni");
    const trigger = p.getByRole("button", { name: "Hamkor profilini ko‘rish", exact: true });
    await trigger.click();
    const dialog = p.getByRole("dialog");
    await expect(dialog).toBeVisible();
    for (let i = 0; i < 5; i++) {
      await p.keyboard.press("Tab");
      assert.ok(await dialog.evaluate((e) => e.contains(document.activeElement)));
    }
    await p.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(composer).toHaveValue("Yuborilmagan UI sinov matni");
    const menu = p.locator("summary[aria-label='Suhbat bo‘yicha amallar']");
    await menu.click();
    await menu.press("Escape");
    await expect(menu.locator("..")).not.toHaveAttribute("open", "");
    await p.setViewportSize({ width: 360, height: 800 });
    await expect(composer).toBeVisible();
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.getByRole("button", { name: "Chatlar ro‘yxatiga qaytish", exact: true }).click();
    await expect(p.locator(".peer-app-header nav")).toBeVisible();
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.goto(config.base + "/matches");
    await p.getByRole("article").first().hover();
    assert.equal(
      await p
        .getByRole("article")
        .first()
        .evaluate((e) => getComputedStyle(e).transform),
      "none",
    );
    await p.getByRole("button", { name: "Chiqish", exact: true }).click();
    await expect
      .poll(() =>
        p.evaluate(
          async () => (await import("/src/lib/firebase.ts")).auth.currentUser?.uid ?? null,
        ),
      )
      .toBeNull();
    await expect(p).toHaveURL(/\/(login)?$/);
    await p.goto(config.base + "/chats");
    await expect(p).toHaveURL(/login/);
    assert.deepEqual(errors, []);
    assert.deepEqual(s.external, []);
    assert.deepEqual(s.attempts, []);
  } finally {
    await s.browser.close();
  }
});
