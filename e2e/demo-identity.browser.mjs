import { test } from "node:test";
import assert from "node:assert/strict";
import { expect as baseExpect } from "@playwright/test";
import { demoConfig } from "../scripts/demo-config.mjs";
import { reconcileDemoIdentity, identitySnapshot } from "../scripts/demo-identity.mjs";
import { credentials, readBackend, demoBrowser } from "../scripts/demo-tools.mjs";
import { demoName } from "../scripts/demo-fixtures.mjs";
const expect = baseExpect.configure({ timeout: 20000 });
const config = demoConfig();
if (config.project !== "demo-peerswap-chat-demoday-final")
  throw Error("Identity regression requires the explicitly approved existing namespace");
test("existing identity reconciliation is idempotent and preserves every non-name field", async () => {
  const result = await reconcileDemoIdentity(config, config.project).catch((e) => {
    console.error(e.message);
    throw e;
  });
  assert.ok(result.changed.every((p) => !p.profile && !p.auth));
  assert.ok(Object.values(result.preserved).every(Boolean));
});
test("unchanged credentials open historical conversations with current partner names", async () => {
  const backend = await readBackend(config),
    session = await demoBrowser(config),
    state = await credentials(config);
  try {
    const before = await identitySnapshot(backend, config);
    const conversations = await backend.db.collection("private_conversations").get();
    assert.equal(conversations.size, 1);
    const id = conversations.docs[0].id;
    const messages = await backend.db.collection("private_conversations/" + id + "/messages").get();
    assert.ok(messages.size > 0);
    for (let i = 0; i < 2; i++) {
      const p = i ? await (await session.context()).newPage() : session.page;
      await p.goto(config.base + "/login");
      await p.locator("#email").fill(state.users[i].email);
      await p.locator("#password").fill(state.users[i].password);
      await p.getByRole("button", { name: "Kirish", exact: true }).click();
      await expect(p).toHaveURL(/dashboard/);
      await p.goto(config.base + "/chats?conversation=" + id);
      await expect(p.locator(".chat-thread-header")).toContainText(demoName(state.users[1 - i]));
      await expect(p.locator(".chat-row").first()).toContainText(demoName(state.users[1 - i]));
      for (const text of new Set(messages.docs.map((m) => m.data().text)))
        await expect(p.getByRole("log").getByText(text, { exact: true })).toHaveCount(
          messages.docs.filter((m) => m.data().text === text).length,
        );
      const user = await p.evaluate(async () => {
        const { auth } = await import("/src/lib/firebase.ts");
        return { uid: auth.currentUser.uid, name: auth.currentUser.displayName };
      });
      assert.equal(user.uid, before.uids[i]);
      assert.equal(user.name, demoName(state.users[i]));
      await p.screenshot({
        path: "e2e/artifacts/demoday-identity-update/existing-" + state.users[i].role + ".png",
        fullPage: true,
      });
      if (i === 1) {
        await p.setViewportSize({ width: 390, height: 844 });
        await expect(p.locator(".chat-thread-header")).toContainText(demoName(state.users[0]));
        assert.ok(
          await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          "mobile name does not create horizontal overflow",
        );
        await p.screenshot({
          path: "e2e/artifacts/demoday-identity-update/existing-mobile.png",
          fullPage: true,
        });
      }
    }
    const after = await identitySnapshot(backend, config);
    assert.ok(
      JSON.stringify(before) === JSON.stringify(after),
      "all existing non-name records and credential bytes retained",
    );
    assert.deepEqual(session.external, []);
    assert.deepEqual(session.attempts, []);
  } finally {
    await session.browser.close();
    await backend.close();
  }
});
