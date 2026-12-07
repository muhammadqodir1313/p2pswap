const assert = require("node:assert/strict");
const { spawn, spawnSync } = require("node:child_process");
const { existsSync, openSync, closeSync, readFileSync, writeFileSync } = require("node:fs");
const { createServer } = require("node:http");
const { freemem } = require("node:os");
const { join } = require("node:path");
const { chromium } = require("playwright");
const host = require("./host.cjs");

const project = "demo-peerswap-chat-ui";
const base = "http://127.0.0.1:3000";
const callable = "http://127.0.0.1:5187/" + project + "/us-central1/getLearningSession";
const results = process.env.LEARNING_DEMO_EVIDENCE;
const node = process.env.LEARNING_DEMO_NODE24;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const local = (url, options) => fetch(url, { ...options, signal: AbortSignal.timeout(4000) });
const denied = [];

function evidence(name, data) {
  writeFileSync(join(results, name + ".json"), JSON.stringify(data, null, 2) + "\n");
}

function stopRequested() {
  const file = process.env.LEARNING_DEMO_STOP_FILE;
  return Boolean(file && existsSync(file));
}

async function addressInventory(vite) {
  const ownerFile = process.env.LEARNING_DEMO_OWNER_FILE;
  if (ownerFile) {
    const { pid } = JSON.parse(readFileSync(ownerFile, "utf8"));
    const rows = host.listeners();
    function owned(port, expected) {
      assert.ok(Number.isSafeInteger(expected) && expected > 0, "Missing owner for " + port);
      const sockets = rows.filter((row) => row.port === port);
      assert.ok(
        sockets.length &&
          sockets.every(
            ({ ip, id }) =>
              id === expected && ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(ip),
          ),
        "Unexpected listener on " + port + ": " + JSON.stringify(sockets),
      );
    }
    owned(3000, vite.pid);
    owned(4197, process.pid);
    owned(9197, pid);
    owned(5187, pid);
    owned(4400, pid);
    const hub = await local("http://127.0.0.1:4400/");
    assert.equal(hub.status, 200);
    assert.equal((await hub.json()).pid, pid);
    const reply = await local("http://127.0.0.1:4400/emulators");
    assert.equal(reply.status, 200);
    const emulators = await reply.json();
    for (const [service, port] of Object.entries({
      auth: 9197,
      firestore: 8187,
      functions: 5187,
    })) {
      assert.equal(emulators[service]?.host, "127.0.0.1");
      assert.equal(emulators[service]?.port, port);
    }
    owned(8187, emulators.firestore.pid);
    return rows;
  }

  // Retain the original process-parent check for the legacy PowerShell launcher.
  const ps = join(
    process.env.SystemRoot,
    "System32",
    "WindowsPowerShell",
    "v1.0",
    "powershell.exe",
  );
  const source =
    "$p=3000,8187,9197,5187,4197; $v=@(Get-NetTCPConnection -State Listen -LocalPort $p -ErrorAction SilentlyContinue | ForEach-Object { $i=Get-CimInstance Win32_Process -Filter ('ProcessId='+$_.OwningProcess); [pscustomobject]@{port=$_.LocalPort;ip=$_.LocalAddress;id=$i.ProcessId;parent=$i.ParentProcessId} }); ConvertTo-Json -InputObject $v -Compress";
  const run = spawnSync(ps, ["-NoProfile", "-NonInteractive", "-Command", source], {
    timeout: 14000,
    encoding: "utf8",
    windowsHide: true,
  });
  assert.equal(run.status, 0, "Could not verify listener process ownership.");
  const rows = JSON.parse(run.stdout);
  for (const port of [3000, 8187, 9197, 5187, 4197]) {
    const listeners = rows.filter((row) => row.port === port);
    assert.ok(
      listeners.length &&
        listeners.every((row) => ["127.0.0.1", "::ffff:127.0.0.1"].includes(row.ip)),
      "Unexpected listener on port " + port,
    );
  }
  const listener = (port) => rows.find((row) => row.port === port);
  assert.equal(listener(3000).id, vite.pid);
  assert.equal(listener(4197).id, process.pid);
  assert.equal(listener(9197).id, listener(5187).id);
  assert.equal(listener(8187).parent, listener(9197).id);
  return rows;
}

async function waitForStack(vite) {
  let last;
  const limit = Date.now() + 60000;
  do {
    try {
      assert.equal((await local(base + "/login")).status, 200);
      const auth = await local("http://127.0.0.1:9197/emulator/v1/projects/" + project + "/config");
      assert.equal(auth.status, 200);
      const result = await local(callable, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: '{"data":{}}',
      });
      assert.equal(result.status, 401);
      assert.equal((await result.json()).error.status, "UNAUTHENTICATED");
      return;
    } catch (error) {
      last = error;
    }
    await pause(500);
  } while (Date.now() < limit && vite.exitCode === null);
  throw new Error("Learning loopback stack unavailable.", { cause: last });
}

async function chromePreflight() {
  const browser = await chromium.launch({ proxyProbe: true });
  try {
    const context = await browser.newContext();
    const httpPage = await context.newPage();
    const http = await httpPage.goto("http://192.0.2.1/", { timeout: 6000 }).then(
      (reply) => reply?.status(),
      () => null,
    );
    await httpPage.close();
    const httpsPage = await context.newPage();
    const https = await httpsPage.goto("https://[2001:db8::1]/", { timeout: 6000 }).then(
      (reply) => reply?.status(),
      () => null,
    );
    await httpsPage.close();
    assert.ok((http === 403 || http === null) && https === null);
    assert.ok(
      denied.some((target) => target.includes("192.0.2.1")) &&
        denied.some((target) => target.includes("2001:db8::1")),
      "Deny proxy did not receive the synthetic probes.",
    );
    const page = await context.newPage();
    await page.goto(base + "/login");
    const ws = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const socket = new WebSocket("ws://192.0.2.1/learning");
          const timeout = setTimeout(() => {
            socket.close();
            resolve(false);
          }, 4500);
          socket.onopen = () => {
            clearTimeout(timeout);
            resolve(false);
          };
          socket.onclose = () => {
            clearTimeout(timeout);
            resolve(true);
          };
        }),
    );
    assert.equal(ws, true);
    const binding = await page
      .waitForFunction(
        async () => {
          try {
            const firebase = await import("/src/lib/firebase.ts");
            const learning = await import("/src/features/learning/persistence/api.ts");
            return {
              project: firebase.app.options.projectId,
              auth: firebase.auth.emulatorConfig,
              firestore: firebase.firestoreEmulatorEndpoint,
              database: firebase.emulatorSettings?.databaseId,
              key: learning.learningApi()?.key,
              sameApp: firebase.auth.app === firebase.app && firebase.db.app === firebase.app,
            };
          } catch {
            // Vite may reload the page while discovering a dependency in a cold cache.
            return null;
          }
        },
        undefined,
        { timeout: 18000, polling: 300 },
      )
      .then((value) => value.jsonValue());
    assert.equal(binding.project, project);
    assert.equal(binding.auth?.host, "127.0.0.1");
    assert.equal(binding.auth?.port, 9197);
    assert.equal(binding.firestore, "127.0.0.1:8187");
    assert.equal(binding.database, "(default)");
    assert.equal(binding.key, project + "|(default)|127.0.0.1|9197|8187|5187|us-central1");
    assert.equal(binding.sameApp, true);
    evidence("chrome-containment", { binding, http, https, websocketDenied: ws });
  } finally {
    await browser.close();
  }
}

function runScript(args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(node, args, {
      cwd: process.cwd(),
      stdio: options.stdio ?? "inherit",
      windowsHide: true,
    });
    const deadline = options.timeout ? setTimeout(() => child.kill(), options.timeout) : undefined;
    child.once("error", (error) => {
      clearTimeout(deadline);
      reject(error);
    });
    child.once("exit", (code, signal) => {
      clearTimeout(deadline);
      resolve({ code, signal });
    });
  });
}

async function main() {
  if (stopRequested()) return;
  assert.equal(process.env.GCLOUD_PROJECT, project);
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8187");
  assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST, "127.0.0.1:9197");
  const proxy = createServer((req, res) => {
    denied.push(req.url);
    res.writeHead(403).end("Learning demo denies off-host requests");
  });
  proxy.on("connect", (req, socket) => {
    denied.push(req.url);
    socket.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
  });
  proxy.on("connection", (socket) => socket.on("error", () => {}));
  await new Promise((resolve, reject) => {
    proxy.once("error", reject);
    proxy.listen(4197, "127.0.0.1", resolve);
  });
  const fd = openSync(join(results, "vite.log"), "w");
  const vite = spawn(
    node,
    [
      "node_modules/vite/bin/vite.js",
      "dev",
      "--config",
      "vite.learning-demo.config.mts",
      "--host",
      "127.0.0.1",
      "--port",
      "3000",
      "--strictPort",
    ],
    { stdio: ["ignore", fd, fd], windowsHide: true },
  );
  closeSync(fd);
  try {
    await waitForStack(vite);
    const listeners = await addressInventory(vite);
    if (stopRequested()) return;
    const coverage = await local(
      "http://127.0.0.1:8187/emulator/v1/projects/" + project + ":ruleCoverage",
    );
    const normalize = (s) => s.replaceAll("\r\n", "\n").trimEnd();
    const strings = (value) =>
      typeof value === "string"
        ? [normalize(value)]
        : value && typeof value === "object"
          ? Object.values(value).flatMap(strings)
          : [];
    assert.ok(
      coverage.ok &&
        strings(await coverage.json()).includes(normalize(readFileSync("firestore.rules", "utf8"))),
      "Firestore Rules did not match the staged source.",
    );
    evidence("loopback-ownership", { project, listeners, rulesMatch: true });
    await chromePreflight();
    if (stopRequested()) return;
    if (process.env.LEARNING_DEMO_MODE === "Verify") {
      const suites = [
        ...(process.env.VITE_LEARNING_V2 === "true"
          ? [
              "test/learning-xp-v2.http.mjs",
              "test/learning-v2.http.mjs",
              "e2e/learning-v2.browser.mjs",
            ]
          : []),
        ...(process.env.VITE_LEARNING_XP === "true"
          ? [
              "test/learning-xp.http.mjs",
              ...(process.env.VITE_LEARNING_WORKSPACE === "true"
                ? ["e2e/learning-xp.browser.mjs"]
                : []),
            ]
          : []),
        "test/learning-persistence.http.mjs",
        "test/learning-rules.test.mjs",
        ...(process.env.VITE_LEARNING_WORKSPACE === "true"
          ? ["e2e/learning-immersive.browser.mjs", "e2e/learning-workspace-feedback.browser.mjs"]
          : [
              process.env.VITE_LEARNING_JOURNEY === "true"
                ? "e2e/learning-journey.browser.mjs"
                : "e2e/learning-expansion.browser.mjs",
              ...(process.env.VITE_LEARNING_JOURNEY === "true" &&
              process.env.VITE_LEARNING_JOURNEY_3D !== "false"
                ? ["e2e/learning-journey-3d.browser.mjs"]
                : []),
              "e2e/learning-persistence.browser.mjs",
            ]),
        "e2e/discovery.browser.mjs",
        "e2e/chat-requests.browser.mjs",
      ];
      const requested = (process.env.LEARNING_DEMO_TESTS ?? "").split(",").filter(Boolean);
      const performanceSuite = "e2e/learning-workspace-performance.browser.mjs";
      const { allowedSuites } = await import("./profiles.mjs");
      const profiled = allowedSuites(process.env);
      assert.ok(
        requested.every(
          (test) =>
            suites.includes(test) ||
            profiled.includes(test) ||
            test === "e2e/learning-v2.browser.mjs" ||
            (process.env.VITE_LEARNING_V2 === "true" &&
              [
                "e2e/learning-v2-refinement-performance.browser.mjs",
                "e2e/learning-v2-reviewer.browser.mjs",
                "e2e/learning-v2-3d.browser.mjs",
                "e2e/learning-python-study.browser.mjs",
                "e2e/learning-rebuild.browser.mjs",
                ...(process.env.VITE_LEARNING_INTERACTIVE === "true"
                  ? ["e2e/learning-interactive.browser.mjs", "e2e/journey-polish.browser.mjs"]
                  : []),
              ].includes(test)) ||
            test === "test/learning-xp-performance.http.mjs" ||
            (process.env.VITE_LEARNING_WORKSPACE === "true" &&
              test === "e2e/learning-xp.browser.mjs") ||
            (process.env.VITE_LEARNING_WORKSPACE === "true" && test === performanceSuite),
        ),
        "Unknown Learning verification suite.",
      );
      for (const file of requested.length ? requested : suites) {
        if (stopRequested()) return;
        assert.ok(freemem() / 1048576 >= 900, "Memory is too low to start " + file);
        const name = file.split("/").at(-1);
        const fd = openSync(join(results, name + ".log"), "w");
        const result = await runScript(
          ["--test", "--test-concurrency=1", "--test-timeout=360000", "--test-force-exit", file],
          { stdio: ["ignore", fd, fd], timeout: 390000 },
        ).finally(() => closeSync(fd));
        evidence(name + ".exit", result);
        if (result.code !== 0) process.exitCode = 1;
      }
    } else {
      const result = await runScript(
        ["scripts/learning-demo/session.mjs"],
        process.env.LEARNING_DEMO_MODE === "Smoke" ? { timeout: 100000 } : {},
      );
      assert.equal(result.code, 0, "Learning demo session failed.");
    }
  } finally {
    if (vite.exitCode === null && vite.signalCode === null && vite.pid) {
      const closed = new Promise((resolve) => vite.once("exit", resolve));
      vite.kill();
      await closed;
    }
    proxy.closeAllConnections();
    await new Promise((resolve) => proxy.close(resolve));
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
