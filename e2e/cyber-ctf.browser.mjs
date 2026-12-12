// Cybersecurity CTF (docs/cyber-ctf/) on the local Learning emulator stack.
// Flags: VITE_LEARNING_V2 and VITE_LEARNING_CTF (see scripts/learning-demo/profiles.mjs).
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";
import { project } from "../scripts/seed-learning-emulator.mjs";

const origin = "http://127.0.0.1:3000";

async function call(method, data, actor) {
  const response = await fetch(`http://127.0.0.1:5187/${project}/us-central1/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${actor.idToken}` },
    body: JSON.stringify({ data }),
  });
  return response.json();
}

test("CTF: server-checked flags, points, rate limit and closed Rules", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner();
  assert.deepEqual((await call("getLearningCtf", {}, learner)).result, { solved: [], points: 0 });

  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const output = join(process.env.QA_RESULTS, "cyber-ctf");
  await mkdir(output, { recursive: true });
  const page = await (
    await browser.newContext({ viewport: { width: 1440, height: 900 } })
  ).newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  const shot = (name) => page.screenshot({ path: join(output, name + ".png"), fullPage: true });

  await page.goto(origin + "/login");
  await page.locator("#email").fill(learner.email);
  await page.locator("#password").fill(learner.password);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/dashboard/);

  // Catalogue entry point, then the list with the server score.
  await page.goto(origin + "/learn/catalog");
  await page.getByRole("link", { name: "Kiberxavfsizlik CTF" }).click();
  await expect(page).toHaveURL(/\/learn\/ctf$/);
  await expect(page.locator(".ctf-score")).toHaveText("0 / 1250 ball · 0 / 8 yechilgan", {
    timeout: 30000,
  });
  await shot("01-list");

  // Web: the flag hides in an HTML comment.
  await page.getByRole("link", { name: "Sahifa ortida: ochish" }).click();
  await page.getByRole("button", { name: "Sahifa kodini ko‘rish" }).click();
  const source = await page.getByLabel("Sahifa kodi").textContent();
  const flag = source.match(/PS\{[^}]+\}/)[0];
  const input = page.getByLabel("Flag", { exact: true });
  const check = page.getByRole("button", { name: "Tekshirish" });
  // Empty flag: nothing to send.
  await expect(check).toBeDisabled();
  await input.fill("PS{xato}");
  await expect(check).toBeEnabled({ timeout: 30000 });
  await check.click();
  await expect(page.getByRole("status")).toHaveText("Bu flag emas. Yana urinib ko‘ring.");
  await input.fill(flag);
  await check.click();
  await expect(page.getByRole("status")).toHaveText("To‘g‘ri! +100 ball.");
  await shot("02-web-source-solved");

  // Web: trusting a client cookie.
  await page.goto(origin + "/learn/ctf/web-cookie");
  await page.getByLabel("role", { exact: true }).fill("admin");
  const cookieFlag = await page.locator(".ctf-site code").textContent();
  await page.getByLabel("Flag", { exact: true }).fill(cookieFlag);
  await expect(page.getByRole("button", { name: "Tekshirish" })).toBeEnabled({ timeout: 30000 });
  await page.getByRole("button", { name: "Tekshirish" }).click();
  await expect(page.getByRole("status")).toHaveText("To‘g‘ri! +200 ball.");

  // Traffic: packet detail and the decoding tools render.
  await page.goto(origin + "/learn/ctf/traffic-http-login");
  await page.getByRole("button", { name: "8", exact: true }).click();
  await expect(page.getByLabel("8-paket tafsiloti")).toContainText("POST /login");
  await page.goto(origin + "/learn/ctf/crypto-base64");
  await page.getByLabel("Kirish matni").fill("UFN7YX0=");
  await expect(page.locator(".ctf-tools pre")).toHaveText("PS{a}");
  await shot("03-crypto-tools");
  // Axe runs here: the empty-sandbox iframe on the web pages blocks axe frame injection.
  const axe = await new AxeBuilder({ page }).include(".ctf-page").analyze();
  assert.deepEqual(
    axe.violations.map(({ id }) => id),
    [],
    "axe on a challenge page",
  );

  await page.goto(origin + "/learn/ctf");
  await expect(page.locator(".ctf-score")).toHaveText("300 / 1250 ball · 2 / 8 yechilgan", {
    timeout: 30000,
  });
  await shot("04-list-progress");

  // Lesson card links to its challenge.
  await page.goto(origin + "/learn/courses/cyber-fundamentals/lessons/cyber-incident");
  await expect(
    page.getByRole("link", { name: "Topshiriqni ochish: Tunda kim kirdi?" }),
  ).toBeVisible({ timeout: 30000 });

  // Server: replay is idempotent, points never leave the CTF.
  const again = (await call("submitLearningCtfFlag", { challengeId: "web-source", flag }, learner))
    .result;
  assert.deepEqual(again, { correct: true, alreadySolved: true });
  assert.deepEqual((await call("getLearningCtf", {}, learner)).result.points, 300);
  const bad = await call("submitLearningCtfFlag", { challengeId: "nope", flag }, learner);
  assert.equal(bad.error?.details?.reason, "challenge");

  // Rate limit: 30 attempts an hour.
  const other = await fixture.learner();
  for (let i = 0; i < 30; i++) {
    const body = await call(
      "submitLearningCtfFlag",
      { challengeId: "traffic-scan", flag: "PS{x}" },
      other,
    );
    assert.equal(body.result?.correct, false, "attempt " + i);
  }
  const limited = await call(
    "submitLearningCtfFlag",
    { challengeId: "traffic-scan", flag: "PS{x}" },
    other,
  );
  assert.equal(limited.error?.details?.reason, "ctf_rate");

  // Rules: learners cannot read or write CTF documents directly.
  for (const path of ["learning_ctf_solves/web-source", "learning_ctf_limits/x"]) {
    const url = `http://127.0.0.1:8187/v1/projects/${project}/databases/(default)/documents/profiles/${learner.uid}/${path}`;
    const read = await fetch(url, { headers: { Authorization: `Bearer ${learner.idToken}` } });
    assert.equal(read.status, 403, "read " + path);
    const write = await fetch(url, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${learner.idToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ fields: { points: { integerValue: "9999" } } }),
    });
    assert.equal(write.status, 403, "write " + path);
  }
  assert.deepEqual(errors, []);
});
