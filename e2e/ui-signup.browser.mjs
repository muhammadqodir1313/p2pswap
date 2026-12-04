import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { expect as baseExpect } from "@playwright/test";
import { demoConfig } from "../scripts/demo-config.mjs";
import { readBackend, demoBrowser, serviceCheck } from "../scripts/demo-tools.mjs";
const config = demoConfig(),
  expect = baseExpect.configure({ timeout: 20000 });
if (config.project !== "demo-peerswap-chat-demoday-ui1auth")
  throw Error("Use only the dedicated disposable UI-1 signup namespace");
test("UI-1 mobile signup, onboarding, logout and login failure/retry preserve authentication", async () => {
  await serviceCheck(config);
  const backend = await readBackend(config),
    session = await demoBrowser(config),
    p = session.page;
  const email = "ui1-" + randomUUID() + "@example.test",
    password = randomUUID() + "Aa1!";
  try {
    if (
      (await backend.auth.listUsers(1)).users.length ||
      (await backend.db.listCollections()).length
    )
      throw Error(
        "Signup namespace already occupied; preserve it and select a separately approved fresh test namespace",
      );
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(config.base + "/signup");
    await p.getByRole("button", { name: "Ro‘yxatdan o‘tish", exact: true }).click();
    assert.ok(
      await p.locator("#firstName").evaluate((e) => e.validationMessage.includes("to‘ldiring")),
    );
    await p.locator("#firstName").fill("UI");
    await p.locator("#lastName").fill("Sinov");
    await p.locator("#email").fill(email);
    await p.locator("#password").fill(password);
    await p.locator("#password").press("Enter");
    await expect(p).toHaveURL(/onboarding$/);
    await p.getByRole("button", { name: "Hozircha o‘tkazib yuborish", exact: true }).click();
    await expect(p).toHaveURL(/dashboard$/);
    await expect(p.locator(".ui-filter-panel")).toBeVisible();
    const user = await backend.auth.getUserByEmail(email),
      before = (await backend.db.doc("profiles/" + user.uid).get()).data();
    assert.equal(before.peercoins, 10);
    assert.equal(before.plan, "free");
    await p.getByRole("button", { name: "Chiqish", exact: true }).click();
    await expect(p).toHaveURL(/\/(login)?$/);
    await p.goto(config.base + "/login");
    await p.locator("#email").fill(email);
    await p.locator("#password").fill(randomUUID());
    await p.locator("#password").press("Enter");
    await expect(p.locator("[data-sonner-toast]").last()).toContainText(
      "Email yoki parol noto‘g‘ri",
    );
    await expect(p.getByRole("button", { name: "Kirish", exact: true })).toBeEnabled();
    await expect(p.locator("#email")).toHaveValue(email);
    await p.locator("#password").fill(password);
    await p.locator("#password").press("Enter");
    await expect(p).toHaveURL(/dashboard$/);
    await p.reload();
    await expect(p.locator(".ui-filter-panel")).toBeVisible();
    const after = (await backend.db.doc("profiles/" + user.uid).get()).data();
    assert.deepEqual(
      { balance: after.peercoins, usage: after.weekly_lessons_used, plan: after.plan },
      { balance: before.peercoins, usage: before.weekly_lessons_used, plan: before.plan },
    );
    assert.equal((await backend.db.collection("point_transactions").limit(1).get()).size, 0);
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(session.external, []);
    assert.deepEqual(session.attempts, []);
  } finally {
    await session.browser.close();
    await backend.close();
  }
});
