// Explicitly authorized development-only QA. This runner creates ONE account per run.
// Never import emulator fixtures (they use Admin SDK and delete test accounts).
import assert from "node:assert/strict";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve, join, relative, isAbsolute } from "node:path";
import { tmpdir } from "node:os";
import { randomBytes } from "node:crypto";
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const project = "beaming-multiplexer-qsmzh";
const database = "ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1";
assert.equal(process.env.D42_APPROVED_DEVELOPMENT_PROJECT, project);
assert.equal(process.env.D42_CREATE_SYNTHETIC_ACCOUNT, "approved");
const root = resolve(process.argv[2] ?? "");
const sub = relative(tmpdir(), root);
assert.ok(sub && !isAbsolute(sub) && !sub.startsWith(".."), "Owned temporary app copy required");
const config = JSON.parse(await readFile(join(root, "firebase-applet-config.json"), "utf8"));
assert.equal(config.projectId, project);
assert.equal(config.firestoreDatabaseId, database);
const identityResponse = await fetch(
  "https://identitytoolkit.googleapis.com/v1/projects?key=" + encodeURIComponent(config.apiKey),
  { signal: AbortSignal.timeout(15000) },
);
assert.equal(identityResponse.status, 200);
assert.equal((await identityResponse.json()).projectId, config.messagingSenderId);
const out = join(root, "d42-evidence");
await mkdir(out, { recursive: true });
const inventory = JSON.parse(await readFile(join(out, "resources.json"), "utf8"));
assert.equal(inventory.project, project);
assert.equal(inventory.database, database);
assert.equal(inventory.accounts.length, 1, "Do not repeatedly create accounts");
const partner = inventory.accounts[0].uid;
const results = [],
  denied = [],
  hosts = new Set(),
  pageErrors = [];
const origin = "http://127.0.0.1:3000";
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 390, height: 900 },
  serviceWorkers: "block",
});
let violation = false;
await context.route("**/*", async (route) => {
  const u = new URL(route.request().url());
  if (u.origin === origin) return route.continue();
  hosts.add(u.hostname);
  let allowed = [
    "identitytoolkit.googleapis.com",
    "securetoken.googleapis.com",
    "firestore.googleapis.com",
  ].includes(u.hostname);
  if (u.hostname === "firestore.googleapis.com")
    allowed &&= decodeURIComponent(u.href).includes(`projects/${project}/databases/${database}`);
  else if (allowed) allowed = u.searchParams.get("key") === config.apiKey;
  if (allowed) return route.continue();
  denied.push({ host: u.hostname, path: u.pathname });
  violation = true;
  return route.abort();
});
const page = await context.newPage();
page.on("pageerror", (e) => pageErrors.push(e.name));
async function evidence() {
  await writeFile(
    join(out, "results.json"),
    JSON.stringify(
      {
        project,
        database,
        results,
        denied,
        hosts: [...hosts],
        pageErrors,
        violation,
        authenticated: true,
        mocked: false,
      },
      null,
      2,
    ),
  );
}
async function check(name, action) {
  assert.equal(violation, false, "Unexpected external target; stop QA");
  try {
    const detail = await action();
    results.push({ name, status: "passed", detail });
  } catch (e) {
    // Strip arbitrary error strings/URLs. Screenshots and named assertions give reproduction context.
    results.push({ name, status: "failed", error: e.name });
    await page.screenshot({
      path: join(out, `failure-${results.length}.png`),
      animations: "disabled",
    });
  }
  await evidence();
  console.log(`${results.at(-1).status}: ${name}`);
  assert.equal(violation, false, "Unexpected external target; stop QA");
}
async function ready(path) {
  await page.goto(origin + path);
  await expect(page.locator(".peer-app--adaptive")).toBeVisible({ timeout: 20000 });
  await expect
    .poll(() => page.locator("main").innerText(), { timeout: 20000 })
    .not.toMatch(/^\s*$|Sahifa yuklanmoqda/);
}
async function more() {
  await page.getByRole("button", { name: /Ko‘proq/ }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
}
const email = `qa-d42-partner-${Date.now()}@peerswap.test`;
const password = "Qa42!" + randomBytes(20).toString("base64url");
try {
  await page.goto(origin + "/dashboard");
  await page.waitForURL("**/login");
  results.push({ name: "Unauthenticated dashboard redirects to login", status: "passed" });
  await page.goto(origin + "/signup");
  await expect(page.locator("#firstName")).toBeEnabled();
  await page.locator("#firstName").fill("QA D42 Partner");
  await page.locator("#lastName").fill("Navigation");
  await page.locator("#email").fill(email);
  await page.locator("#password").fill(password);
  const signupResponse = page.waitForResponse((r) =>
    new URL(r.url()).pathname.endsWith("/accounts:signUp"),
  );
  await page.locator("button[type=submit]").click();
  const auth = await (await signupResponse).json();
  assert.ok(auth.localId, "Registration did not produce a QA account");
  inventory.accounts.push({ uid: auth.localId, email, label: "QA D42 Partner Navigation" });
  inventory.profiles.push("profiles/" + auth.localId);
  await writeFile(join(out, "resources.json"), JSON.stringify(inventory, null, 2));
  const claims = JSON.parse(Buffer.from(auth.idToken.split(".")[1], "base64url").toString());
  assert.equal(claims.aud, project);
  assert.equal(claims.iss, `https://securetoken.google.com/${project}`);
  await page.waitForURL("**/onboarding");
  await expect(page.getByRole("button", { name: "Figma", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Figma", exact: true }).click();
  await page.getByRole("combobox").selectOption("beginner");
  await page.getByLabel("Muloqot tili", { exact: true }).fill("Uzbek");
  await page.getByRole("button", { name: "Davom etish", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Nimalarni o‘rganmoqchisiz?" })).toBeVisible();
  await page.getByRole("button", { name: "React", exact: true }).click();
  await page.getByRole("button", { name: "Saqlash va boshlash", exact: true }).click();
  await page.waitForURL("**/dashboard");
  await expect(page.locator("h1")).toContainText("QA D42 Partner");
  results.push({ name: "Registration, token identity and two-step onboarding", status: "passed" });
  await evidence();

  const routes = [
    ["/dashboard", "home", "Bosh sahifa"],
    ["/matches", "discover", "Hamkorlar"],
    ["/chats", "chats", "Chatlar"],
    ["/chats?tab=notifications", "notifications", "Bildirishnomalar"],
    ["/profile", "profile", "Profil"],
    ["/calendar", "calendar", "Taqvim"],
    ["/partner?user=" + partner, "partner", "Hamkorlar"],
  ];
  for (const width of [375, 390, 768, 1023, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [path, id, label] of routes)
      await check(`${width}px ${id} direct route and navigation`, async () => {
        await ready(path);
        await expect(
          page.locator(width >= 1024 ? ".peer-sidebar" : ".peer-bottom-nav"),
        ).toBeVisible();
        const active = page.locator(".peer-sidebar nav a[aria-current=page]");
        await expect(active).toHaveCount(1);
        await expect(active).toContainText(label);
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
          false,
        );
        if (width >= 1024)
          assert.equal(
            await page.locator(".peer-sidebar").evaluate((e) => e.getBoundingClientRect().width),
            240,
          );
        if (id === "calendar")
          assert.equal(
            await page.locator(".peer-app").getAttribute("data-peer-theme"),
            "calendar-dark",
          );
        if (id === "partner") await expect(page.locator("main")).toContainText("QA D42");
        await page.screenshot({
          path: join(out, `${id}-${width}.png`),
          fullPage: true,
          animations: "disabled",
        });
        return {
          heading: await page.locator("main h1").allTextContents(),
          alerts: await page.locator("main [role=alert]").allTextContents(),
        };
      });
    if (width < 1024)
      await check(`${width}px More keyboard, focus and Calendar navigation`, async () => {
        await ready("/dashboard");
        assert.equal(
          await page
            .locator(".peer-bottom-nav a, .peer-bottom-nav > button, .peer-more-trigger")
            .count(),
          4,
        );
        const trigger = page.getByRole("button", { name: /Ko‘proq/ });
        await trigger.focus();
        await page.keyboard.press("Enter");
        await expect(page.getByRole("dialog")).toBeVisible();
        await page.keyboard.press("Tab");
        assert.equal(
          await page.getByRole("dialog").evaluate((e) => e.contains(document.activeElement)),
          true,
        );
        await page.keyboard.press("Escape");
        await expect(page.getByRole("dialog")).toBeHidden();
        await expect(trigger).toBeFocused();
        await more();
        await page.screenshot({ path: join(out, `more-${width}.png`), animations: "disabled" });
        await page
          .getByRole("dialog")
          .getByRole("link", { name: /Taqvim/ })
          .click();
        await page.waitForURL("**/calendar");
        await expect(page.getByRole("dialog")).toBeHidden();
      });
  }
  await check("Browser back and forward", async () => {
    await page.setViewportSize({ width: 390, height: 900 });
    await ready("/dashboard");
    await page
      .locator(".peer-bottom-nav")
      .getByRole("link", { name: "Hamkorlar", exact: true })
      .click();
    await page.waitForURL("**/matches");
    await page.goBack();
    await page.waitForURL("**/dashboard");
    await page.goForward();
    await page.waitForURL("**/matches");
  });
  await check("Chat gate is preserved for actual authenticated user", async () => {
    await ready("/chats");
    await expect(page.locator("main")).toContainText("Chatlar hozircha mavjud emas");
    assert.equal(await page.locator("main textarea").count(), 0);
  });
  await check("Authenticated discovery filter controls and empty state", async () => {
    await ready("/matches");
    const controls = await page.locator("main input, main select").evaluateAll((es) =>
      es.map((e) => ({
        tag: e.tagName,
        placeholder: e.getAttribute("placeholder"),
        label: e.getAttribute("aria-label"),
        options:
          e.tagName === "SELECT"
            ? [...e.options].map((o) => ({ value: o.value, text: o.text }))
            : [],
      })),
    );
    await writeFile(join(out, "discovery-controls.json"), JSON.stringify(controls, null, 2));
    await page.locator("main input").first().fill("NoSuchSkillD42Synthetic");
    await expect(page.locator(".ui-discovery-empty")).toBeVisible();
    await page.screenshot({ path: join(out, "discovery-empty-390.png"), animations: "disabled" });
    await page.locator("main input").first().fill("");
    for (const select of await page.locator("main select").all()) {
      const options = await select.locator("option").evaluateAll((es) => es.map((e) => e.value));
      if (options.length > 1) {
        await select.selectOption(options[1]);
        await expect(select).toHaveValue(options[1]);
        await select.selectOption(options[0]);
      }
    }
    return controls;
  });
  await check("Axe authenticated dashboard and More sheet", async () => {
    await ready("/dashboard");
    const shell = await new AxeBuilder({ page }).analyze();
    await more();
    const sheet = await new AxeBuilder({ page }).analyze();
    await writeFile(
      join(out, "axe.json"),
      JSON.stringify({ shell: shell.violations, sheet: sheet.violations }, null, 2),
    );
    await page.keyboard.press("Escape");
    assert.deepEqual(shell.violations, []);
    assert.deepEqual(sheet.violations, []);
  });
  await check("Reduced motion and sheet close control", async () => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await more();
    assert.equal(
      await page.locator(".peer-more-sheet").evaluate((e) => getComputedStyle(e).animationName),
      "none",
    );
    await page.getByRole("dialog").getByRole("button", { name: "Yopish", exact: true }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
  });
  await check("Actual sign-out, login and reload persistence", async () => {
    await ready("/dashboard");
    await more();
    await page.getByRole("dialog").getByRole("button", { name: "Chiqish", exact: true }).click();
    await page.waitForURL((url) => url.origin === origin && ["/", "/login"].includes(url.pathname));
    await page.goto(origin + "/dashboard");
    await page.waitForURL("**/login");
    await expect(page.locator("#email")).toBeEnabled();
    await page.locator("#email").fill(email);
    await page.locator("#password").fill(password);
    await page.locator("button[type=submit]").click();
    await page.waitForURL("**/dashboard");
    await page.reload();
    await expect(page.locator("h1")).toContainText("QA D42 Partner");
  });
} finally {
  await evidence();
  await browser.close();
  console.log(
    JSON.stringify({
      passed: results.filter((r) => r.status === "passed").length,
      failed: results.filter((r) => r.status === "failed").length,
      evidence: out,
    }),
  );
  if (violation || results.some((result) => result.status === "failed")) process.exitCode = 1;
}
