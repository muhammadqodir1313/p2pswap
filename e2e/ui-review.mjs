import { mkdir, writeFile } from "node:fs/promises";
import { demoConfig } from "../scripts/demo-config.mjs";
import { credentials, demoBrowser, readBackend, serviceCheck } from "../scripts/demo-tools.mjs";
import { expect as baseExpect } from "@playwright/test";
import assert from "node:assert/strict";
const expect = baseExpect.configure({ timeout: 20000 });
const config = demoConfig(),
  phase = process.argv.includes("--after") ? "after" : "before";
await serviceCheck(config);
const backend = await readBackend(config),
  state = await credentials(config),
  session = await demoBrowser(config);
const results = [],
  errors = [];
try {
  const peer = await backend.auth.getUserByEmail(state.users[1].email);
  const conv = (await backend.db.collection("private_conversations").limit(1).get()).docs[0]?.id;
  for (const width of phase === "before" ? [1440, 390] : [360, 390, 768, 1024, 1440]) {
    const dir = `e2e/artifacts/ui1/${phase}/${width}`;
    await mkdir(dir, { recursive: true });
    const ctx = await session.context(),
      p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.addInitScript(() => {
      window.__ui1cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries())
          if (!entry.hadRecentInput) window.__ui1cls += entry.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    await p.setViewportSize({ width, height: width < 600 ? 844 : 900 });
    for (const [name, path] of [
      ["landing", "/"],
      ["login", "/login"],
      ["signup", "/signup"],
    ]) {
      await p.goto(config.base + path);
      await expect(p.locator("h1").first()).toBeVisible();
      if (name === "landing")
        await expect(p.locator(".peer-atmosphere")).toHaveAttribute(
          "data-motion-running",
          /true|false/,
        );
      else await expect(p.locator("#email")).toBeEnabled();
      await p.waitForTimeout(1800);
      await p.screenshot({
        path: `${dir}/${name}.png`,
        fullPage: name !== "landing",
        caret: "initial",
      });
      results.push({
        width,
        name,
        overflow: await p.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        cls: await p.evaluate(() => window.__ui1cls),
      });
    }
    await p.goto(config.base + "/login");
    await p.locator("#email").fill(state.users[0].email);
    await p.locator("#password").fill(state.users[0].password);
    await p.getByRole("button", { name: "Kirish", exact: true }).click();
    await expect(p).toHaveURL(/dashboard/);
    for (const [name, path] of [
      ["discover", "/matches"],
      ["partner", "/partner?user=" + peer.uid],
      ["profile", "/profile"],
      ["chats", "/chats" + (conv ? "?conversation=" + conv : "")],
      ["notifications", "/chats?tab=notifications"],
    ]) {
      await p.goto(config.base + path);
      await expect(p.locator("main")).toBeVisible();
      if (name === "chats") await expect(p.locator("#chat-message")).toBeEnabled();
      else await expect(p.locator("h1").first()).toBeVisible();
      if (name === "profile") await expect(p.locator("#first")).toHaveValue(state.users[0].first);
      await p.waitForTimeout(1300);
      await p.screenshot({ path: `${dir}/${name}.png`, fullPage: true, caret: "initial" });
      results.push({
        width,
        name,
        overflow: await p.evaluate(() => document.documentElement.scrollWidth > innerWidth),
        cls: await p.evaluate(() => window.__ui1cls),
      });
    }
    await ctx.close();
  }
  await mkdir("e2e/artifacts/ui1", { recursive: true });
  await writeFile(
    `e2e/artifacts/ui1/${phase}.json`,
    JSON.stringify(
      { results, errors, external: session.external, financial: session.attempts },
      null,
      2,
    ),
  );
  console.log(
    JSON.stringify({ phase, shots: results.length, overflow: results.filter((r) => r.overflow) }),
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(session.external, []);
  assert.deepEqual(session.attempts, []);
  assert.ok(results.every((r) => !r.overflow));
} finally {
  await session.browser.close();
  await backend.close();
}
