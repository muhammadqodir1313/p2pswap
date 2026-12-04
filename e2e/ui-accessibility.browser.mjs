import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
import { expect as baseExpect } from "@playwright/test";
import { demoConfig } from "../scripts/demo-config.mjs";
import { credentials, readBackend, demoBrowser, serviceCheck } from "../scripts/demo-tools.mjs";
const expect = baseExpect.configure({ timeout: 20000 });
const config = demoConfig();
test("UI-1 desktop/mobile active pages meet the automated accessibility checks", async () => {
  await serviceCheck(config);
  const state = await credentials(config),
    backend = await readBackend(config),
    session = await demoBrowser(config);
  const reports = [];
  try {
    const peer = await backend.auth.getUserByEmail(state.users[1].email);
    const conversation = (await backend.db.collection("private_conversations").limit(1).get())
      .docs[0].id;
    for (const width of [390, 1440]) {
      const ctx = await session.context(),
        p = await ctx.newPage();
      await p.setViewportSize({ width, height: 900 });
      await p.emulateMedia({ reducedMotion: "reduce" });
      async function audit(name, path) {
        await p.goto(config.base + path);
        await expect(
          name === "chats" ? p.locator("#chat-message") : p.locator("h1").first(),
        ).toBeVisible();
        await p.waitForTimeout(500);
        const result = await new AxeBuilder({ page: p })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze();
        reports.push({
          name,
          width,
          violations: result.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            help: v.help,
            nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
          })),
          incomplete: result.incomplete.map((v) => v.id),
        });
      }
      for (const [name, path] of [
        ["landing", "/"],
        ["login", "/login"],
        ["signup", "/signup"],
        ["recovery", "/forgot-password"],
      ])
        await audit(name, path);
      await p.goto(config.base + "/login");
      await p.locator("#email").fill(state.users[0].email);
      await p.locator("#password").fill(state.users[0].password);
      await p.locator("#password").press("Enter");
      await expect(p).toHaveURL(/dashboard/);
      for (const [name, path] of [
        ["discovery", "/matches"],
        ["partner", "/partner?user=" + peer.uid],
        ["profile", "/profile"],
        ["chats", "/chats?conversation=" + conversation],
        ["notifications", "/chats?tab=notifications"],
      ])
        await audit(name, path);
      await ctx.close();
    }
    await mkdir("e2e/artifacts/ui1", { recursive: true });
    await writeFile("e2e/artifacts/ui1/accessibility.json", JSON.stringify(reports, null, 2));
    const failures = reports.filter((r) => r.violations.length);
    assert.equal(failures.length, 0, JSON.stringify(failures));
    assert.deepEqual(session.external, []);
    assert.deepEqual(session.attempts, []);
  } finally {
    await session.browser.close();
    await backend.close();
  }
});
