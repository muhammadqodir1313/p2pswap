// Opt-in live DEVELOPMENT QA. Two creations maximum, reserved in a persistent non-secret inventory.
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve, relative, isAbsolute } from "node:path";
import { tmpdir, homedir } from "node:os";
import { randomBytes } from "node:crypto";
import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { firestoreOperations, permitsOperations } from "./d43b-policy.mjs";

const project = "beaming-multiplexer-qsmzh";
const database = "ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1";
assert.equal(process.env.D43B_APPROVED_PROJECT, project);
assert.equal(process.env.D43B_CREATE_ACCOUNTS, "maximum-two");
const root = resolve(process.argv[2] ?? "");
const sub = relative(tmpdir(), root);
assert.ok(sub && !isAbsolute(sub) && !sub.startsWith(".."));
const config = JSON.parse(await readFile(join(root, "firebase-applet-config.json"), "utf8"));
assert.equal(config.projectId, project);
assert.equal(config.firestoreDatabaseId, database);
assert.equal(config.messagingSenderId, "617480624840");
const verified = await fetch(
  "https://identitytoolkit.googleapis.com/v1/projects?key=" + encodeURIComponent(config.apiKey),
  { signal: AbortSignal.timeout(15000) },
);
assert.equal(verified.status, 200);
assert.equal((await verified.json()).projectId, config.messagingSenderId);
const resumeB = process.env.D43B_RESUME_UNCREATED_B === "approved";
const out = join(root, resumeB ? "d43b-resume-B-evidence" : "d43b-evidence");
await mkdir(out, { recursive: true });
const inventoryDir = join(
  process.env.LOCALAPPDATA || join(homedir(), "AppData", "Local"),
  "PeerSwap-QA",
);
await mkdir(inventoryDir, { recursive: true });
const inventoryPath = join(inventoryDir, "d43b-resources.json");
try {
  await writeFile(
    inventoryPath,
    JSON.stringify({ project, database, cap: 2, attempts: [], accounts: [] }, null, 2),
    { flag: "wx" },
  );
} catch (e) {
  if (e.code !== "EEXIST") throw e;
}
const inventory = JSON.parse(await readFile(inventoryPath, "utf8"));
assert.equal(inventory.project, project);
assert.equal(inventory.database, database);
if (resumeB) {
  assert.equal(inventory.attempts.length, 1);
  assert.equal(inventory.attempts[0].label, "A");
  assert.equal(inventory.accounts.length, 1);
  assert.equal(inventory.accounts[0].purpose, "Synthetic React partner profile");
} else assert.equal(inventory.attempts.length, 0, "Do not recreate accounts on retry");
const origin = "http://127.0.0.1:3000";
const results = [],
  diagnostics = [],
  network = [],
  consoleEvents = [],
  actors = [];
let fatal = false;
const browser = await chromium.launch({ headless: true });
async function save() {
  await writeFile(inventoryPath, JSON.stringify(inventory, null, 2));
  await writeFile(join(out, "resources.json"), JSON.stringify(inventory, null, 2));
  await writeFile(
    join(out, "results.json"),
    JSON.stringify(
      { project, database, results, diagnostics, network, consoleEvents, fatal },
      null,
      2,
    ),
  );
}
function category(url) {
  if (url.hostname === "127.0.0.1") return "local-app";
  if (url.hostname === "firestore.googleapis.com")
    return url.pathname.includes("Listen")
      ? "firestore-listen"
      : url.pathname.includes("Write")
        ? "firestore-write-channel"
        : "firestore-rpc";
  return "firebase-auth";
}
async function makeActor(label) {
  const actor = {
    label,
    password: "Qa43B!" + randomBytes(20).toString("base64url"),
    email: `qa-d43b-${label.toLowerCase()}-${Date.now()}@peerswap.test`,
    uid: null,
    writePhase: true,
    signupAllowed: false,
    stage: "setup",
    epoch: 0,
  };
  actor.context = await browser.newContext({
    viewport: { width: 390, height: 900 },
    serviceWorkers: "block",
  });
  actor.page = await actor.context.newPage();
  actor.page.setDefaultTimeout(15000);
  actor.page.setDefaultNavigationTimeout(30000);
  actor.page.on("framenavigated", (f) => {
    if (f === actor.page.mainFrame()) actor.epoch++;
  });
  actor.page.on("console", (message) => {
    const text = message.text();
    if (
      /Firestore|Firebase/.test(text) &&
      /error|offline|unavailable|permission|transport/i.test(text)
    )
      consoleEvents.push({
        actor: label,
        stage: actor.stage,
        at: Date.now(),
        category: /transport|offline|unavailable/i.test(text)
          ? "transport-or-unavailable"
          : "sdk-error",
        code: text.match(/code[=: ]+([a-z-]+)/i)?.[1] ?? null,
      });
  });
  actor.page.on("pageerror", () =>
    consoleEvents.push({
      actor: label,
      stage: actor.stage,
      at: Date.now(),
      category: "uncaught-page-error",
    }),
  );
  actor.context.on("requestfailed", (request) =>
    network.push({
      actor: label,
      stage: actor.stage,
      at: Date.now(),
      category: category(new URL(request.url())),
      event: "failed",
      failure: request.failure()?.errorText?.match(/(?:ERR_[A-Z_]+|NS_[A-Z_]+)/)?.[0] ?? "other",
      epoch: actor.epoch,
    }),
  );
  actor.context.on("response", (response) => {
    if (response.status() >= 400)
      network.push({
        actor: label,
        stage: actor.stage,
        at: Date.now(),
        category: category(new URL(response.url())),
        event: "http-error",
        status: response.status(),
        epoch: actor.epoch,
      });
  });
  actor.page.on("response", async (response) => {
    if (!new URL(response.url()).pathname.endsWith("/accounts:signUp")) return;
    try {
      const value = await response.json();
      if (!value.localId) return;
      const claims = JSON.parse(Buffer.from(value.idToken.split(".")[1], "base64url").toString());
      assert.equal(claims.aud, project);
      assert.equal(claims.iss, `https://securetoken.google.com/${project}`);
      assert.notEqual(claims.admin, true);
      actor.uid = value.localId;
      inventory.accounts.push({
        uid: actor.uid,
        email: actor.email,
        profilePath: `profiles/${actor.uid}`,
        createdAt: new Date().toISOString(),
        purpose:
          label === "A"
            ? "Synthetic React partner profile"
            : "Authenticated viewer and regression QA",
      });
      await save();
    } catch {
      fatal = true;
    }
  });
  await actor.context.route("**/*", async (route) => {
    const request = route.request(),
      url = new URL(request.url());
    if (url.origin === origin) return route.continue();
    let allowed = false;
    if (["identitytoolkit.googleapis.com", "securetoken.googleapis.com"].includes(url.hostname)) {
      allowed =
        url.searchParams.get("key") === config.apiKey &&
        !/accounts:(delete|sendOobCode|resetPassword)/.test(url.pathname);
      if (url.pathname.endsWith("/accounts:signUp")) {
        allowed &&= actor.signupAllowed;
        actor.signupAllowed = false;
      }
      if (url.pathname.endsWith("/accounts:update")) allowed &&= actor.writePhase;
    } else if (url.hostname === "firestore.googleapis.com") {
      const resource = `projects/${project}/databases/${database}`;
      allowed =
        url.searchParams.get("database") === resource ||
        decodeURIComponent(url.pathname).startsWith(`/v1/${resource}/documents`);
      const operations = firestoreOperations(request.postData());
      if (operations.length)
        allowed &&=
          !!actor.uid &&
          permitsOperations(
            operations,
            `${resource}/documents/profiles/${actor.uid}`,
            actor.writePhase,
          );
    }
    if (allowed) return route.continue();
    fatal = true;
    network.push({
      actor: label,
      stage: actor.stage,
      at: Date.now(),
      category: category(url),
      event: "denied-target-or-write",
    });
    return route.abort();
  });
  actors.push(actor);
  return actor;
}
async function stage(actor, id, action) {
  assert.equal(fatal, false, "Safety guard failed; stop execution");
  actor.stage = id;
  const start = Date.now(),
    epoch = actor.epoch;
  const base = {
    id,
    actor: actor.label,
    uid: actor.uid,
    project,
    database,
    route: new URL(actor.page.url().startsWith("http") ? actor.page.url() : origin).pathname,
    viewport: actor.page.viewportSize(),
    startedAt: new Date().toISOString(),
  };
  try {
    const detail = await action();
    results.push({
      ...base,
      status: "passed",
      elapsedMs: Date.now() - start,
      navigated: epoch !== actor.epoch,
      detail,
    });
    return detail ?? { completed: true };
  } catch (e) {
    results.push({
      ...base,
      status: "failed",
      elapsedMs: Date.now() - start,
      navigated: epoch !== actor.epoch,
      errorClass: e.name,
      code: e.code ?? null,
    });
    // Do not capture password forms or tokens. Record safe DOM presence only.
    if (!/login|signup/.test(new URL(actor.page.url()).pathname)) {
      await actor.page
        .screenshot({
          path: join(out, `failure-${id.replaceAll(/[^a-zA-Z0-9_-]/g, "_")}.png`),
          animations: "disabled",
          timeout: 10000,
        })
        .catch(() => {});
    }
    return null;
  } finally {
    await save();
    console.log(`${results.at(-1).status}: ${id}`);
  }
}
async function who(actor) {
  const actual = await actor.page.evaluate(async () =>
    (await import("/e2e/d43b-reader.ts")).identity(),
  );
  assert.equal(actual.uid, actor.uid);
  return actual;
}
async function read(actor, queryId, partner) {
  const start = Date.now(),
    epoch = actor.epoch;
  const result = await actor.page.evaluate(
    async ({ queryId, partner, uids }) => {
      const reader = await import("/e2e/d43b-reader.ts");
      let timer;
      try {
        return await Promise.race([
          reader.read(queryId, partner, uids),
          new Promise((resolve) => {
            timer = setTimeout(
              () => resolve({ queryId, settled: false, success: false, code: "qa-deadline-30000" }),
              30000,
            );
          }),
        ]);
      } finally {
        clearTimeout(timer);
      }
    },
    { queryId, partner, uids: actors.map((a) => a.uid).filter(Boolean) },
  );
  diagnostics.push({
    ...result,
    actor: actor.label,
    uid: actor.uid,
    project,
    database,
    elapsedMs: Date.now() - start,
    stage: actor.stage,
    interruptedByNavigation: epoch !== actor.epoch,
    route: new URL(actor.page.url()).pathname,
    viewport: actor.page.viewportSize(),
  });
  await save();
  assert.equal(result.success, true, `Independent read failed: ${queryId}`);
  return result;
}
async function navigate(actor, path) {
  const committed = await stage(
    actor,
    `navigation-${path.split("?")[0]}-${actor.page.viewportSize().width}`,
    async () => {
      await actor.page.goto(origin + path, { waitUntil: "domcontentloaded" });
      return { committed: true };
    },
  );
  if (!committed) return false;
  const auth = await stage(actor, "auth-ready", () => who(actor));
  if (!auth) return false;
  const preparation = await stage(actor, "route-content-after-auth-preparation", async () => {
    // AppLoading itself renders an adaptive shell: navigation alone cannot prove preparation.
    if (path.startsWith("/partner"))
      await expect(actor.page.locator(".ui-partner-profile, main [role=alert]")).toBeVisible({
        timeout: 25000,
      });
    else if (path.startsWith("/profile"))
      await expect(actor.page.locator("#first")).toBeVisible({ timeout: 25000 });
    else await expect(actor.page.locator("main h1")).toBeVisible({ timeout: 25000 });
    return { routeContentVisible: true };
  });
  if (!preparation) return false;
  const shell = await stage(actor, "shell-ready", async () => {
    await expect(actor.page.locator(".peer-app--adaptive")).toBeVisible({ timeout: 25000 });
    assert.notEqual(new URL(actor.page.url()).pathname, "/onboarding");
    return { shellVisible: true };
  });
  return !!shell;
}
async function register(actor, offered, wanted, level, language) {
  assert.ok(inventory.attempts.length < 2);
  inventory.attempts.push({
    label: actor.label,
    email: actor.email,
    reservedAt: new Date().toISOString(),
    purpose: "Normal registration/onboarding only",
  });
  await save();
  await actor.page.goto(origin + "/signup");
  await expect(actor.page.locator("#firstName")).toBeEnabled({ timeout: 25000 });
  await actor.page.locator("#firstName").fill(`QA D43B ${actor.label}`);
  await actor.page.locator("#lastName").fill("Diagnostics");
  await actor.page.locator("#email").fill(actor.email);
  await actor.page.locator("#password").fill(actor.password);
  actor.signupAllowed = true;
  await actor.page.locator("button[type=submit]").click();
  await actor.page.waitForURL("**/onboarding", { timeout: 30000 });
  await expect.poll(() => actor.uid, { timeout: 5000 }).not.toBeNull();
  await who(actor);
  await expect(actor.page.getByRole("button", { name: offered, exact: true })).toBeVisible();
  await actor.page.getByRole("button", { name: offered, exact: true }).click();
  await actor.page.getByRole("combobox").selectOption(level);
  await actor.page.getByLabel("Muloqot tili", { exact: true }).fill(language);
  await actor.page.getByRole("button", { name: "Davom etish", exact: true }).click();
  await expect(actor.page.getByRole("heading", { name: "Nimalarni o‘rganmoqchisiz?" })).toBeVisible(
    { timeout: 25000 },
  );
  await actor.page.getByRole("button", { name: wanted, exact: true }).click();
  await actor.page.getByRole("button", { name: "Saqlash va boshlash", exact: true }).click();
  await actor.page.waitForURL("**/dashboard", { timeout: 30000 });
  await expect(actor.page.locator("main h1")).toContainText(`QA D43B ${actor.label}`, {
    timeout: 25000,
  });
  actor.writePhase = false;
  return { uid: actor.uid, normalOnboarding: true };
}
async function geometry(actor, id) {
  return stage(actor, id, async () => {
    const measure = () =>
      actor.page.evaluate(() => {
        const sidebar = document.querySelector(".peer-sidebar").getBoundingClientRect();
        const main = document.querySelector("main").getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          sidebar: sidebar.width,
          mainLeft: main.left,
          sidebarRight: sidebar.right,
          mobile: innerWidth < 1024,
        };
      });
    const first = await measure();
    await actor.page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
    const second = await measure();
    assert.deepEqual(second, first);
    assert.equal(second.overflow, false);
    if (!second.mobile) {
      assert.equal(second.sidebar, 240);
      assert.ok(second.mainLeft >= second.sidebarRight);
    }
    return second;
  });
}
async function screenshot(actor, name) {
  return stage(actor, "screenshot-" + name, async () => {
    await actor.page.screenshot({
      path: join(out, name + ".png"),
      fullPage: true,
      animations: "disabled",
      timeout: 15000,
    });
    return { captured: name };
  });
}
try {
  const a = await makeActor("A"),
    b = await makeActor("B");
  if (resumeB) {
    a.uid = inventory.accounts[0].uid;
    a.writePhase = false;
    await a.page.goto(origin + "/login");
    // The existing A profile is read as left by the first run. No login/reset/profile repair.
  } else {
    const registeredA = await stage(a, "register-onboard-A", () =>
      register(a, "React", "Figma", "intermediate", "O'zbekcha"),
    );
    assert.ok(registeredA && !fatal, "Stop without retrying account creation");
  }
  const registeredB = await stage(b, "register-onboard-B", () =>
    register(b, "Figma", "React", "beginner", "English"),
  );
  assert.ok(registeredB && !fatal, "Stop without retrying account creation");
  // Keep B on one settled page for independent reads: no navigation during these probes.
  const partner = await stage(b, "read-A-public-partner", () => read(b, "partner-profile", a.uid));
  const blocks = await stage(b, "read-B-owner-blocks", () => read(b, "owner-blocks", a.uid));
  if (partner) {
    assert.equal(partner.value.exists, true);
    assert.equal(partner.value.profile.id, a.uid);
  }
  if (blocks) assert.equal(blocks.value.count, 0);
  await stage(b, "read-directory-page", () => read(b, "directory-page", a.uid));
  await stage(b, "pure-filter-contract", async () => {
    const value = await b.page.evaluate(async () =>
      (await import("/e2e/d43b-reader.ts")).filterContract(),
    );
    assert.deepEqual(value, {
      kind: "in-memory",
      skill: 1,
      missingSkill: 0,
      exactLanguage: 1,
      differentLanguage: 0,
      level: 1,
      combined: 1,
      wrongCombined: 0,
    });
    return value;
  });
  for (const width of [375, 390, 768, 1023, 1024, 1440]) {
    await b.page.setViewportSize({ width, height: 900 });
    if (await navigate(b, "/partner?user=" + a.uid)) {
      await stage(b, `combined-partner-data-${width}`, async () => {
        await expect(b.page.locator("main h1")).toContainText("QA D43B A", { timeout: 30000 });
        await expect(b.page.locator(".ui-partner-profile")).toContainText("React");
        await expect(b.page.locator("main [role=alert]")).toHaveCount(0);
        await expect(b.page.locator(".peer-sidebar nav [aria-current=page]")).toContainText(
          "Hamkorlar",
        );
        return { partnerVisible: true };
      });
      await geometry(b, `partner-geometry-${width}`);
      await screenshot(b, `partner-${width}`);
    }
    if (await navigate(b, "/chats")) {
      await stage(b, `gated-chat-heading-${width}`, async () => {
        await expect(
          b.page.locator("main").getByRole("heading", { name: "Chatlar", level: 1, exact: true }),
        ).toBeVisible();
        await expect(b.page.locator("main")).toContainText("Chatlar hozircha mavjud emas.");
        assert.equal(await b.page.locator("main textarea").count(), 0);
      });
      await screenshot(b, `chat-gated-${width}`);
    }
  }
  for (const width of [1023, 1024, 1440]) {
    await b.page.setViewportSize({ width, height: 900 });
    if (!(await navigate(b, "/profile"))) continue;
    const own = await stage(b, `profile-query-settled-${width}`, () =>
      read(b, "own-profile", a.uid),
    );
    if (own)
      await stage(b, `profile-DOM-data-${width}`, async () => {
        assert.equal(own.value.onboarding, "completed");
        await expect(b.page.locator("#first")).toHaveValue("QA D43B B", { timeout: 20000 });
        await expect(b.page.locator(".peer-sidebar nav [aria-current=page]")).toContainText(
          "Profil",
        );
      });
    await geometry(b, `profile-geometry-${width}`);
    await screenshot(b, `profile-${width}`);
  }
  await b.page.setViewportSize({ width: 390, height: 900 });
  if (await navigate(b, "/matches")) {
    const settled = await stage(b, "discovery-queries-settled", async () => {
      const directory = await read(b, "directory-page", a.uid);
      const ownerBlocks = await read(b, "owner-blocks", a.uid);
      await expect(b.page.locator(".peer-person-row").filter({ hasText: "QA D43B A" })).toBeVisible(
        { timeout: 30000 },
      );
      return { directory, ownerBlocks };
    });
    if (settled) {
      const skill = b.page.locator("main input").first(),
        language = b.page.locator("main select").nth(0),
        level = b.page.locator("main select").nth(1);
      await stage(b, "discovery-skill", async () => {
        await skill.fill("React");
        await expect(
          b.page.locator(".peer-person-row").filter({ hasText: "QA D43B A" }),
        ).toBeVisible();
      });
      await stage(b, "discovery-empty-after-success", async () => {
        await skill.fill("NoSuchSkillD43B");
        await expect(b.page.locator(".ui-discovery-empty")).toBeVisible();
        await expect(b.page.locator("main [role=alert]")).toHaveCount(0);
      });
      await stage(b, "discovery-language-exact", async () => {
        await skill.fill("");
        await language.selectOption("O'zbekcha");
        await expect(
          b.page.locator(".peer-person-row").filter({ hasText: "QA D43B A" }),
        ).toBeVisible();
      });
      await stage(b, "discovery-level", async () => {
        await language.selectOption("");
        await level.selectOption("intermediate");
        await expect(
          b.page.locator(".peer-person-row").filter({ hasText: "QA D43B A" }),
        ).toBeVisible();
      });
      await stage(b, "discovery-combined", async () => {
        await skill.fill("React");
        await expect(
          b.page.locator(".peer-person-row").filter({ hasText: "QA D43B A" }),
        ).toBeVisible();
        await level.selectOption("beginner");
        await expect(
          b.page.locator(".peer-person-row").filter({ hasText: "QA D43B A" }),
        ).toHaveCount(0);
        await skill.fill("");
        await level.selectOption("");
      });
    }
    await screenshot(b, "discovery-390");
  }
  if (await navigate(b, "/chats")) {
    await stage(b, "more-button-focus-close-Escape", async () => {
      const trigger = b.page.getByRole("button", { name: /Ko‘proq/ });
      await trigger.focus();
      await b.page.keyboard.press("Enter");
      const dialog = b.page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      assert.equal(await dialog.evaluate((e) => e.contains(document.activeElement)), true);
      await dialog.getByRole("button", { name: "Yopish", exact: true }).click();
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
      await trigger.click();
      await b.page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
    });
    await stage(b, "axe-gated-chat-and-More", async () => {
      await expect(
        b.page.locator("main").getByRole("heading", { name: "Chatlar", level: 1, exact: true }),
      ).toBeVisible({ timeout: 25000 });
      const page = await new AxeBuilder({ page: b.page }).analyze();
      await b.page.getByRole("button", { name: /Ko‘proq/ }).click();
      const sheet = await new AxeBuilder({ page: b.page }).analyze();
      await writeFile(
        join(out, "axe.json"),
        JSON.stringify({ page: page.violations, sheet: sheet.violations }, null, 2),
      );
      await b.page.keyboard.press("Escape");
      assert.deepEqual(page.violations, []);
      assert.deepEqual(sheet.violations, []);
    });
    const loggedOut = await stage(b, "logout", async () => {
      await expect(b.page.locator("main h1")).toHaveText("Chatlar", { timeout: 25000 });
      await b.page.getByRole("button", { name: /Ko‘proq/ }).click();
      await b.page
        .getByRole("dialog")
        .getByRole("button", { name: "Chiqish", exact: true })
        .click();
      await b.page.waitForURL(
        (url) => url.origin === origin && ["/", "/login"].includes(url.pathname),
      );
      await b.page.goto(origin + "/profile");
      await b.page.waitForURL("**/login");
      const actual = await b.page.evaluate(async () =>
        (await import("/e2e/d43b-reader.ts")).identity(),
      );
      assert.equal(actual.uid, null);
    });
    const loggedIn =
      loggedOut &&
      (await stage(b, "login-existing-B", async () => {
        await expect(b.page.locator("#email")).toBeEnabled();
        await b.page.locator("#email").fill(b.email);
        await b.page.locator("#password").fill(b.password);
        await b.page.locator("button[type=submit]").click();
        await b.page.waitForURL("**/dashboard");
        await who(b);
        await expect(b.page.locator("main h1")).toContainText("QA D43B B", { timeout: 25000 });
      }));
    if (loggedIn)
      await stage(b, "reload-persistence-and-account-isolation", async () => {
        await b.page.reload({ waitUntil: "domcontentloaded" });
        await who(b);
        await expect(b.page.locator("main h1")).toContainText("QA D43B B", { timeout: 25000 });
        const actualA = await a.page.evaluate(async () =>
          (await import("/e2e/d43b-reader.ts")).identity(),
        );
        assert.equal(actualA.uid, resumeB ? null : a.uid);
        assert.notEqual(a.uid, b.uid);
        return { viewerB: b.uid, otherProfileA: a.uid, otherContextUid: actualA.uid };
      });
  }
} finally {
  await save();
  await browser.close();
  console.log(
    JSON.stringify({
      passed: results.filter((r) => r.status === "passed").length,
      failed: results.filter((r) => r.status === "failed").length,
      accounts: inventory.accounts.length,
      evidence: out,
      inventoryPath,
    }),
  );
  if (fatal || results.some((r) => r.status === "failed")) process.exitCode = 1;
}
