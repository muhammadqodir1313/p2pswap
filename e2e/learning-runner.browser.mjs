// Browser Python runner: execution, limits, cancellation, reset, isolation, public tests, lazy
// loading and mobile. Flags: VITE_LEARNING_V2, VITE_LEARNING_XP and
// VITE_LEARNING_RUNNER (scripts/learning-demo/profiles.mjs, profile "runner").
// Every program here is synthetic. Nothing is graded, stored or rewarded.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { learningFixture } from "../test/learning-emulator-fixture.mjs";

const app = "http://127.0.0.1:3000";
const course = app + "/learn/courses/python-beginner-study";
const lesson = course + "/lessons/py-arithmetic";
// The one-line flag module (runner/flags.ts) may load; the runtime, sandbox and runner UI must not.
const runtimeAsset =
  /pyodide|python_stdlib|python\.worker|runner\/sandbox|sandbox-transport|CodeRunner|runner\/session/;
const terminal =
  /^(Dastur tugadi|Dasturda xato bor|Vaqt chegarasi|Chiqish juda uzun|Xotira chegarasi|Bajarish to‘xtatildi|Bajarish muhiti yuklanmadi|Kod juda uzun)/;
const tags = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

/** Records every request that reaches it: learner code must never get here. */
async function beaconServer() {
  const hits = [];
  const server = createServer((request, response) => {
    hits.push(request.method + " " + request.url);
    response.setHeader("Access-Control-Allow-Origin", "*");
    response.end("leak");
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  return { hits, url: `http://127.0.0.1:${port}`, close: () => server.close() };
}

test("isolated browser Python runner", async (t) => {
  const fixture = await learningFixture();
  t.after(fixture.close);
  const learner = await fixture.learner({ xpV2: true });
  const beacon = await beaconServer();
  t.after(beacon.close);
  const secret = "canary-" + randomUUID();
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    chromiumSandbox: true,
  });
  t.after(() => browser.close());
  const output = join(process.env.QA_RESULTS, "learning-runner");
  await mkdir(output, { recursive: true });
  const metrics = {};
  const checks = [];
  const check = (name, value = true) => checks.push({ name, value });

  async function open(viewport, options = {}) {
    const context = await browser.newContext({ viewport, reducedMotion: "reduce", ...options });
    await context.addInitScript((value) => {
      // Init scripts also run in the sandbox frame, where storage access throws: app window only.
      if (window !== window.top) return;
      localStorage.setItem("peerswap:runner-canary", value);
      document.cookie = "runner_canary=" + value + "; path=/";
    }, secret);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    const requests = [];
    page.on("request", (request) => requests.push(request.url()));
    await page.goto(app + "/login");
    await page.locator("#email").fill(learner.email);
    await page.locator("#password").fill(learner.password);
    await page.locator('form button[type="submit"]').click();
    await expect(page).toHaveURL(/dashboard/);
    return { context, page, errors, requests };
  }

  // ---- Lazy loading: no Python runtime on Home, Discover, Catalog or Journey.
  const desktop = await open({ width: 1440, height: 900 });
  const { page } = desktop;
  for (const [name, url] of [
    ["home", app + "/"],
    ["dashboard", app + "/dashboard"],
    ["discover", app + "/matches"],
    ["catalog", app + "/learn/catalog"],
    ["journey", app + "/learn/paths/python-beginner-study"],
    ["course", course],
  ]) {
    desktop.requests.length = 0;
    await page.goto(url);
    await page.waitForLoadState("load");
    // Firestore keeps a channel open, so the page never reaches network idle.
    await page.waitForTimeout(3000);
    const loaded = desktop.requests.filter((request) => runtimeAsset.test(request));
    assert.deepEqual(loaded, [], name + " must not load the Python runtime");
    check("no runtime on " + name);
  }

  // ---- Lesson code activity.
  desktop.requests.length = 0;
  await page.goto(lesson);
  await page.getByRole("button", { name: "Batafsil mashqlar va kod" }).click();
  await page.getByRole("button", { name: "Kod yozish", exact: true }).click();
  const runner = page.locator("section.learning-runner");
  await expect(runner).toBeVisible({ timeout: 20000 });
  assert.equal(
    // Vite's `?import&url` modules only export a URL string; the runtime bytes must wait for Run.
    desktop.requests.filter(
      (request) => /pyodide\.asm|python_stdlib/.test(request) && !/[?&]import\b/.test(request),
    ).length,
    0,
    "showing the editor does not download the runtime before Run",
  );
  check("runtime not fetched before Run");
  await page.getByRole("button", { name: "Oddiy matn rejimi" }).click();
  const editor = page.getByRole("textbox", { name: "Python kod muharriri" });
  const status = runner.locator(".learning-runner-status");
  const consoleText = runner.locator(".learning-runner-console");
  const runButton = runner.locator('[data-runner-action="run"]');
  const functionCalls = [];
  page.on("request", (request) => {
    if (/:5187\//.test(request.url())) functionCalls.push(request.url());
  });

  async function run(code, stdin) {
    await editor.fill(code);
    if (stdin !== undefined) {
      const box = runner.getByLabel("Har bir qatorga bitta qiymat yozing", { exact: false });
      if (!(await box.isVisible())) await runner.getByText("input() uchun qiymatlar").click();
      await box.fill(stdin);
    }
    const clear = runner.getByRole("button", { name: "Tozalash" });
    if (await clear.isVisible()) await clear.click();
    const started = Date.now();
    await runButton.click();
    await expect(status).toHaveText(terminal, { timeout: 60000 });
    return {
      ms: Date.now() - started,
      status: (await status.textContent()) ?? "",
      text: (await consoleText.textContent()) ?? "",
    };
  }

  // Ordinary execution, cold then warm.
  const cold = await run('print("salom", 2 + 3)');
  assert.match(cold.status, /^Dastur tugadi/);
  assert.equal(cold.text.trim(), "salom 5");
  metrics.coldFirstRunMs = cold.ms;
  const warm = [];
  for (let index = 0; index < 5; index++) {
    const again = await run(`print(${index} * 7)`);
    assert.equal(again.text.trim(), String(index * 7));
    warm.push(again.ms);
  }
  metrics.warmRunMs = warm;
  assert.equal(await page.locator("iframe[data-learning-runner]").count(), 1, "one warm sandbox");
  check("ordinary execution and repeated warm runs");
  await page.screenshot({ path: join(output, "01-run-ok.png") });

  // Sandbox frame: opaque origin and a strict CSP, enforced by the browser, not by our scripts.
  const frameInfo = await page.evaluate(() => {
    const frame = document.querySelector("iframe[data-learning-runner]");
    return { sandbox: frame.getAttribute("sandbox"), contentDocument: frame.contentDocument };
  });
  assert.deepEqual(frameInfo, { sandbox: "allow-scripts", contentDocument: null });
  const sandboxFrame = page.frames().find((frame) => frame !== page.mainFrame());
  const inside = await sandboxFrame.evaluate(async (target) => {
    const attempt = async (fn) => {
      try {
        return "allowed:" + String(await fn());
      } catch (error) {
        return "blocked:" + (error && error.name);
      }
    };
    return {
      origin: self.origin,
      csp: document.querySelector('meta[http-equiv="Content-Security-Policy"]').content,
      fetch: await attempt(() => fetch(target + "/frame-fetch").then((r) => r.status)),
      localStorage: await attempt(() => localStorage.length),
      cookie: await attempt(() => document.cookie),
      parentDocument: await attempt(() => parent.document.title),
      parentStorage: await attempt(() => parent.localStorage.length),
      indexedDB: await attempt(
        () =>
          new Promise((resolve, reject) => {
            const request = indexedDB.open("probe");
            request.onsuccess = () => resolve("opened");
            request.onerror = () => reject(request.error);
          }),
      ),
    };
  }, beacon.url);
  assert.equal(inside.origin, "null");
  assert.match(inside.csp, /default-src 'none'/);
  assert.match(inside.csp, /connect-src 'none'/);
  for (const key of ["fetch", "localStorage", "parentDocument", "parentStorage", "indexedDB"])
    assert.match(inside[key], /^blocked:/, key + " must be blocked in the sandbox frame");
  assert.ok(!inside.cookie.includes(secret), "no app cookie in the sandbox frame");
  check("sandbox frame: opaque origin, CSP, no storage, cookies, parent or network");

  // Learner code: network, packages, storage, credentials and app APIs.
  const probe = await run(`
try:
    from pyodide.code import run_js
    run_js("1")
    print("run_js open")
except Exception as error:
    print("run_js blocked:" + type(error).__name__)
# Worst case: reach the worker's JavaScript global through any JS proxy and evaluate code there.
from pyodide.ffi import to_js
Function = to_js([]).constructor.constructor
def js(expr):
    try:
        return str(Function("return (" + expr + ")")())
    except Exception as error:
        return "blocked:" + type(error).__name__
print("origin", js("self.origin"))
for name in ["fetch", "XMLHttpRequest", "WebSocket", "EventSource", "importScripts", "indexedDB",
             "caches", "localStorage", "sessionStorage", "document", "parent", "firebase", "Worker"]:
    print(name, js("typeof self['" + name + "']"))
print("import", js("import('${beacon.url}/esm.js').then(() => 'loaded', () => 'refused'), 'started'"))
try:
    import micropip
    print("micropip yes")
except ImportError:
    print("micropip no")
try:
    import numpy
    print("numpy yes")
except ImportError:
    print("numpy no")
try:
    from pyodide.http import open_url
    open_url("${beacon.url}/open-url")
    print("open_url yes")
except Exception:
    print("open_url blocked")
try:
    import urllib.request
    urllib.request.urlopen("${beacon.url}/urllib", timeout=1)
    print("urllib yes")
except Exception:
    print("urllib blocked")
import os
print("env", sorted(k for k in os.environ if "FIREBASE" in k or "TOKEN" in k or "KEY" in k))
`);
  assert.match(probe.status, /^Dastur tugadi/);
  const lines = Object.fromEntries(
    probe.text
      .trim()
      .split("\n")
      .map((line) => line.split(/ (.*)/s).slice(0, 2)),
  );
  assert.equal(
    lines.origin,
    "null",
    "learner code reached the worker global, which has an opaque origin",
  );
  assert.equal(lines.import, "started");
  for (const name of [
    "fetch",
    "XMLHttpRequest",
    "WebSocket",
    "EventSource",
    "importScripts",
    "indexedDB",
    "caches",
    "localStorage",
    "sessionStorage",
    "document",
    "parent",
    "firebase",
    "Worker",
  ])
    assert.equal(lines[name], "undefined", name + " must be unavailable to learner code");
  assert.equal(lines.micropip, "no");
  assert.equal(lines.numpy, "no");
  assert.equal(lines.open_url, "blocked");
  assert.equal(lines.urllib, "blocked");
  assert.equal(lines.env, "[]");
  assert.ok(!probe.text.includes(secret));
  await page.waitForTimeout(1500);
  assert.deepEqual(beacon.hits, [], "no request from the sandbox reached the network");
  await writeFile(join(output, "isolation-probe.txt"), probe.text);
  check("learner code: no network, packages, storage, DOM, Firebase or credentials");

  // Errors.
  const syntax = await run("print(1");
  assert.match(syntax.status, /^Dasturda xato bor/);
  assert.match(syntax.text, /SyntaxError/);
  const runtime = await run("x = 1\nprint(x / 0)");
  assert.match(runtime.text, /File "main.py", line 2/);
  assert.match(runtime.text, /ZeroDivisionError: division by zero/);
  assert.ok(!runtime.text.includes("pyodide/"), "runtime frames are trimmed");
  check("syntax and runtime errors");
  await page.screenshot({ path: join(output, "02-runtime-error.png") });

  // Deterministic stdin, echoed like a terminal; running out of input raises EOFError.
  const echo = await run('name = input("Ism: ")\nprint("Salom,", name)', "Lola");
  assert.equal(echo.text.trim(), "Ism: Lola\nSalom, Lola");
  const eof = await run("input()\ninput()", "faqat bitta");
  assert.match(eof.text, /EOFError/);
  check("deterministic stdin");
  await runner.getByLabel("Har bir qatorga bitta qiymat yozing", { exact: false }).fill("");

  // Infinite loop: the page-side limit discards the sandbox; the next run boots a fresh one.
  const loop = await run("while True:\n    pass");
  assert.match(loop.status, /^Vaqt chegarasi/);
  metrics.timeoutMs = loop.ms;
  assert.ok(loop.ms < 9000, "the loop is stopped near the 5 s limit");
  assert.equal(await page.locator("iframe[data-learning-runner]").count(), 0);
  const recovered = await run('print("tiklandi")');
  assert.equal(recovered.text.trim(), "tiklandi");
  metrics.recoveryRunMs = recovered.ms;
  check("infinite loop timeout and recovery");

  // Output flood.
  const flood = await run('while True:\n    print("x" * 100)');
  assert.match(flood.status, /^Chiqish juda uzun/);
  assert.ok(flood.text.length <= 20_200, "output is capped at 20 000 characters");
  check("output flood capped");

  // Memory ceiling.
  const memory = await run("data = bytearray(600 * 1024 * 1024)\nprint(len(data))");
  assert.match(memory.status, /^(Xotira chegarasi|Dasturda xato bor)/);
  assert.match(memory.text, /MemoryError/);
  check("memory ceiling");

  // Stop: cancellation discards the busy sandbox.
  await run('print("isitish")');
  await editor.fill("while True:\n    pass");
  await runner.getByRole("button", { name: "Tozalash" }).click();
  await runButton.click();
  const stop = runner.locator('[data-runner-action="stop"]');
  await expect(stop).toBeVisible();
  await page.waitForTimeout(800);
  const stopStarted = Date.now();
  await stop.click();
  await expect(status).toHaveText("Bajarish to‘xtatildi.");
  metrics.cancelMs = Date.now() - stopStarted;
  assert.equal(await page.locator("iframe[data-learning-runner]").count(), 0);
  const afterStop = await run('print("yana")');
  assert.equal(afterStop.text.trim(), "yana");
  check("Stop cancels a running program");
  await page.screenshot({ path: join(output, "03-after-stop.png") });

  // Isolation: every run starts from the boot state, so one program cannot affect the next.
  await run("import sys\nsys.peerswap_marker = 1");
  const kept = await run('import sys\nprint(hasattr(sys, "peerswap_marker"))');
  assert.equal(kept.text.trim(), "False", "module attributes do not survive between runs");
  await run("import builtins, json\nbuiltins.len = lambda value: 99\njson.dumps = None");
  const restored = await run("import json\nprint(len([1, 2]), json.dumps([1]))");
  assert.equal(restored.text.trim(), "2 [1]", "builtins and stdlib modules are restored");
  await run("import difflib\nimport sys\nsys.path.append('/tmp/x')");
  const modules = await run('import sys\nprint("difflib" in sys.modules, "/tmp/x" in sys.path)');
  assert.equal(modules.text.trim(), "False False", "imported modules and sys.path are reset");
  // python-learning-polish: the in-memory file system and working directory are reset too.
  await run(
    'import os\nopen("leftover.txt", "w").write("x")\nos.makedirs("/tmp/peerswap_dir/a", exist_ok=True)\nos.chdir("/tmp")',
  );
  const files = await run(
    'import os\nprint(os.path.exists("leftover.txt"), os.path.exists("/tmp/peerswap_dir"), os.getcwd() != "/tmp")',
  );
  assert.equal(files.text.trim(), "False False True", "files, folders and cwd do not survive");
  check("each run starts from a clean interpreter state");
  await runner.locator('[data-runner-action="reset"]').click();
  await expect(status).toHaveText(/^Muhit tiklandi/);
  assert.equal(await page.locator("iframe[data-learning-runner]").count(), 0);
  const fresh = await run('import sys\nprint(hasattr(sys, "peerswap_marker"))');
  assert.equal(fresh.text.trim(), "False", "reset gives a clean runtime");
  check("Reset environment");

  // Formative public tests.
  const solution = [
    'pictures = int(input("Rasmlar soni: "))',
    'per_page = int(input("Sahifaga: "))',
    "print(pictures // per_page)",
    "print(pictures % per_page)",
    "print((pictures + per_page - 1) // per_page)",
  ].join("\n");
  const testsButton = runner.locator('[data-runner-action="tests"]');
  await run('print("eski natija")');
  await editor.fill(solution);
  await testsButton.click();
  await expect(consoleText).not.toContainText("eski natija");
  await expect(status).toHaveText(/^Testlar tugadi/, { timeout: 30000 });
  check("tests clear the previous console output");
  await expect(runner.locator("[data-runner-summary]")).toHaveText("3 ta testdan 3 tasi o‘tdi.", {
    timeout: 30000,
  });
  await expect(runner.locator('.learning-runner-case[data-passed="true"]')).toHaveCount(3);
  await page.screenshot({ path: join(output, "04-tests-pass.png"), fullPage: true });
  await editor.fill(
    solution.replace("(pictures + per_page - 1) // per_page", "pictures // per_page"),
  );
  await testsButton.click();
  await expect(runner.locator("[data-runner-summary]")).toHaveText("3 ta testdan 1 tasi o‘tdi.", {
    timeout: 30000,
  });
  const firstCase = runner.locator(".learning-runner-case").first();
  await expect(firstCase).toHaveAttribute("data-passed", "false");
  await expect(firstCase.locator("dd").nth(1)).toHaveText("4\n4\n5");
  await expect(firstCase.locator("dd").nth(2)).toHaveText("4\n4\n4");
  await editor.fill("print(undefined_name)");
  await testsButton.click();
  await expect(runner.locator("[data-runner-summary]")).toHaveText("3 ta testdan 0 tasi o‘tdi.", {
    timeout: 30000,
  });
  await expect(firstCase).toContainText("NameError");
  await page.screenshot({ path: join(output, "05-tests-fail.png"), fullPage: true });
  check("public tests: pass, expected-vs-actual mismatch, error");

  assert.deepEqual(functionCalls, [], "running and testing code calls no Function");
  check("no Function call (0 XP, no mastery, no receipts, no gems)");

  const axe = await new AxeBuilder({ page })
    .include("section.learning-runner")
    .withTags(tags)
    .analyze();
  assert.deepEqual(
    axe.violations.map(
      ({ id, nodes }) => id + " " + nodes.map(({ target }) => target.join(" ")).join(", "),
    ),
    [],
    "runner has no Axe violations",
  );
  check("Axe: 0 violations in the runner");
  // The draft is kept on the device across runs.
  await expect(page.getByText("Qoralama shu qurilmada saqlandi")).toBeVisible();
  assert.deepEqual(desktop.errors, []);
  await desktop.context.close();

  // ---- Integrity: a modified runtime file fails closed and no sandbox is created.
  const tampered = await open({ width: 1280, height: 800 });
  await tampered.context.route(/pyodide\.asm.*\.wasm/, async (route) => {
    const response = await route.fetch();
    const body = Buffer.from(await response.body());
    body[body.length - 1] ^= 1;
    await route.fulfill({ response, body });
  });
  await tampered.page.goto(lesson);
  await tampered.page.getByRole("button", { name: "Batafsil mashqlar va kod" }).click();
  await tampered.page.getByRole("button", { name: "Kod yozish", exact: true }).click();
  await tampered.page.getByRole("button", { name: "Oddiy matn rejimi" }).click();
  await tampered.page.getByRole("textbox", { name: "Python kod muharriri" }).fill('print("x")');
  await tampered.page.locator('[data-runner-action="run"]').click();
  await expect(tampered.page.locator(".learning-runner-status")).toHaveText(
    /^Bajarish muhiti yuklanmadi/,
    { timeout: 60000 },
  );
  assert.equal(await tampered.page.locator("iframe[data-learning-runner]").count(), 0);
  await expect(tampered.page.locator(".learning-runner-console")).toHaveText("");
  check("tampered runtime fails closed");
  await tampered.context.close();

  // ---- Mobile.
  const mobile = await open({ width: 390, height: 844 }, { isMobile: true, hasTouch: true });
  await mobile.page.goto(lesson);
  await mobile.page.getByRole("button", { name: "Batafsil mashqlar va kod" }).click();
  await mobile.page.getByRole("button", { name: "Kod yozish", exact: true }).tap();
  await mobile.page.getByRole("button", { name: "Oddiy matn rejimi" }).tap();
  await mobile.page.getByRole("textbox", { name: "Python kod muharriri" }).fill('print("telefon")');
  await mobile.page.locator('[data-runner-action="run"]').tap();
  await expect(mobile.page.locator(".learning-runner-status")).toHaveText(/^Dastur tugadi/, {
    timeout: 60000,
  });
  await expect(mobile.page.locator(".learning-runner-console")).toHaveText("telefon\n");
  for (const action of ["run", "reset", "tests"]) {
    const box = await mobile.page.locator(`[data-runner-action="${action}"]`).boundingBox();
    assert.ok(box && box.height >= 44, action + " is a 44 px touch target");
  }
  const overflow = await mobile.page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  assert.ok(overflow <= 0, "no horizontal overflow at 390 px");
  await mobile.page.locator('[data-runner-action="tests"]').tap();
  await expect(mobile.page.locator("[data-runner-summary]")).toHaveText(/3 ta testdan 0 tasi/, {
    timeout: 30000,
  });
  await mobile.page.screenshot({ path: join(output, "06-mobile.png"), fullPage: true });
  assert.deepEqual(mobile.errors, []);
  check("mobile 390 px");
  await mobile.context.close();

  await writeFile(join(output, "summary.json"), JSON.stringify({ metrics, checks }, null, 2));
  console.log(JSON.stringify({ metrics, checks: checks.length }));
});
