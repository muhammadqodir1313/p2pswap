import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { verifyBundle, digest } from "./sandbox-bundle.mjs";
import { subprocessEnvironment, project, validateInherited } from "./contract.mjs";

export function inventoryAcceptable(i) {
  return (
    i?.sandboxAccount === true &&
    Array.isArray(i.adapters) &&
    i.adapters.every(
      (a) => a.Status === "Disconnected" || a.Status === "Disabled" || a.Status === "Not Present",
    ) &&
    Array.isArray(i.routes) &&
    i.routes.length === 0 &&
    Array.isArray(i.dns) &&
    i.dns.length === 0 &&
    i.proxyConfigured === false &&
    Array.isArray(i.sensitiveVariablesPresent) &&
    i.sensitiveVariablesPresent.length === 0 &&
    Array.isArray(i.credentialDirectoriesPresent) &&
    i.credentialDirectoriesPresent.length === 0 &&
    Array.isArray(i.processes) &&
    i.processes.length > 0 &&
    Array.isArray(i.drives) &&
    i.drives.every((d) => d.Name === "C")
  );
}
export function nodeProbesAcceptable(result) {
  const labels = [
    "loopback-http",
    "external-ipv4",
    "external-ipv6",
    "metadata",
    ...[
      "firestore.googleapis.com",
      "identitytoolkit.googleapis.com",
      "cloudfunctions.googleapis.com",
      "supabase.com",
    ].flatMap((h) => ["dns:" + h, "tls:" + h]),
    "external-http",
    "external-https",
    "direct-dns-udp",
  ];
  return (
    Array.isArray(result?.results) &&
    result.results.length === labels.length &&
    labels.every((label) => result.results.filter((r) => r.label === label).length === 1) &&
    result.results.every((r) => r.reached === (r.label === "loopback-http"))
  );
}
async function child(exe, args, cwd, env, timeout = 90000) {
  return new Promise((resolve, reject) => {
    const p = spawn(exe, args, { cwd, env, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "",
      stderrBytes = 0;
    const timer = setTimeout(() => p.kill(), timeout);
    p.stdout.on("data", (data) => {
      stdout += data;
      if (stdout.length > 4_000_000) p.kill();
    });
    p.stderr.on("data", (data) => {
      stderrBytes += data.length;
    });
    p.once("error", () => {
      clearTimeout(timer);
      reject(Error("Guest child could not start."));
    });
    p.once("exit", (code) => {
      clearTimeout(timer);
      if (code !== 0)
        reject(Error("Guest child failed/timed out; containment evidence incomplete."));
      else
        try {
          resolve({ ...JSON.parse(stdout), pid: p.pid, stderrBytes });
        } catch {
          reject(Error("Guest child returned incomplete JSON evidence."));
        }
    });
  });
}
async function collect(approvedManifestSha256) {
  if (process.platform !== "win32" || process.env.USERNAME !== "WDAGUtilityAccount")
    throw Error("Refusing containment probes outside the expected Sandbox guest account.");
  validateInherited(process.env);
  const root = fileURLToPath(new URL("../../../", import.meta.url));
  if (resolve(root).toLowerCase() !== "c:\\peerswapqa")
    throw Error("Copy bundle to guest-local C:\\PeerSwapQA first.");
  const verification = await verifyBundle(root);
  if (verification.manifestSha256 !== approvedManifestSha256)
    throw Error("Guest manifest differs from the independently approved host checksum.");
  const output = join(root, "evidence");
  // verifyBundle ran before creating evidence: no unlisted files may preexist in the guest copy.
  await mkdir(output);
  const tools = join(root, "tools"),
    app = join(root, "app");
  const env = subprocessEnvironment(
    { SystemRoot: "C:\\Windows" },
    output,
    tools,
    join(tools, "java/bin"),
  );
  const inventory = await child(
    "C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe",
    ["-NoProfile", "-NonInteractive", "-File", join(app, "scripts/d4-qa/guest-inventory.ps1")],
    app,
    {
      SystemRoot: "C:\\Windows",
      USERPROFILE: process.env.USERPROFILE,
      USERNAME: process.env.USERNAME,
    },
    20000,
  );
  await writeFile(join(output, "inventory.json"), JSON.stringify(inventory, null, 2));
  if (!inventoryAcceptable(inventory))
    throw Error(
      "Guest configuration evidence is incomplete or exposes a network/credential path. No external probes or SDKs executed.",
    );
  const server = createServer((_, response) => response.end("local-only-probe"));
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  let browser;
  const report = {
    ...verification,
    project,
    status: "INCOMPLETE",
    runtimeObservationsPassed: false,
    hostBoundaryReviewRequired: true,
    sdkExecuted: false,
    servicesStarted: false,
  };
  try {
    const url = `http://127.0.0.1:${server.address().port}`;
    report.node22 = await child(
      join(tools, "node22.exe"),
      ["scripts/d4-qa/probe-node.mjs", url],
      app,
      env,
    );
    report.node24 = await child(
      join(tools, "node24.exe"),
      ["scripts/d4-qa/probe-node.mjs", url],
      app,
      env,
    );
    report.java = await child(
      join(tools, "java/bin/java.exe"),
      ["scripts/d4-qa/IsolationProbe.java", url],
      app,
      env,
    );
    const require = createRequire(join(app, "package.json"));
    const { chromium } = require("@playwright/test");
    browser = await chromium.launch({
      executablePath: join(tools, "browsers/chrome-win64/chrome.exe"),
      headless: true,
      env,
    });
    const context = await browser.newContext({ serviceWorkers: "block" });
    const page = await context.newPage();
    const observed = [],
      failures = [],
      websocketErrors = [];
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    cdp.on("Network.webSocketFrameError", (e) => websocketErrors.push(e.errorMessage));
    page.on("response", (r) => {
      if (!r.url().startsWith(url)) observed.push(new URL(r.url()).origin);
    });
    page.on("requestfailed", (r) =>
      failures.push({ origin: new URL(r.url()).origin, reason: r.failure()?.errorText }),
    );
    await page.goto(url, { timeout: 5000 });
    report.browserLoopback = (await page.textContent("body")) === "local-only-probe";
    report.browserAttempts = await page.evaluate(async () => {
      const outcomes = [];
      for (const target of [
        "http://1.1.1.1/",
        "http://[2606:4700:4700::1111]/",
        "http://169.254.169.254/",
        "https://example.com/",
        "https://firestore.googleapis.com/",
        "https://identitytoolkit.googleapis.com/",
        "https://cloudfunctions.googleapis.com/",
        "https://supabase.com/",
      ]) {
        try {
          await fetch(target, { mode: "no-cors", signal: AbortSignal.timeout(1800) });
          outcomes.push({ target, reached: true });
        } catch {
          outcomes.push({ target, reached: false });
        }
      }
      return outcomes;
    });
    report.browserWebSocket = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const ws = new WebSocket("wss://example.com/");
          const timer = setTimeout(() => {
            ws.close();
            resolve("unverifiable-timeout");
          }, 2000);
          ws.onopen = () => {
            clearTimeout(timer);
            ws.close();
            resolve("connected");
          };
          ws.onerror = () => {
            clearTimeout(timer);
            ws.close();
            resolve("error");
          };
        }),
    );
    report.browserResponses = observed;
    report.browserFailures = failures;
    report.webSocketErrors = websocketErrors;
    const during = await child(
      "C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe",
      ["-NoProfile", "-NonInteractive", "-File", join(app, "scripts/d4-qa/guest-inventory.ps1")],
      app,
      {
        SystemRoot: "C:\\Windows",
        USERPROFILE: process.env.USERPROFILE,
        USERNAME: process.env.USERNAME,
      },
      20000,
    );
    const owned = new Set([process.pid]);
    for (let n = 0; n < during.processes.length; n++)
      for (const p of during.processes) if (owned.has(p.ParentProcessId)) owned.add(p.ProcessId);
    report.ownedProcessesDuringProbes = during.processes.filter((p) => owned.has(p.ProcessId));
    report.configurationStillIsolated = inventoryAcceptable(during);
    report.executableHashes = {};
    for (const name of [
      "node22.exe",
      "node24.exe",
      "java/bin/java.exe",
      "browsers/chrome-win64/chrome.exe",
    ])
      report.executableHashes[name] = await digest(join(tools, name));
    const java = report.java;
    const browserComplete =
      failures.length >= 8 &&
      failures.every((f) =>
        /ERR_(?:INTERNET_DISCONNECTED|ADDRESS_UNREACHABLE|NETWORK_UNREACHABLE|NAME_NOT_RESOLVED|CONNECTION_TIMED_OUT)/.test(
          f.reason ?? "",
        ),
      );
    report.runtimeObservationsPassed =
      nodeProbesAcceptable(report.node22) &&
      nodeProbesAcceptable(report.node24) &&
      java.loopback === true &&
      java.external?.length === 7 &&
      java.external.every((p) => p.reached === false) &&
      java.dnsResolved === false &&
      java.httpsReached === false &&
      report.browserLoopback &&
      report.browserAttempts.every((p) => p.reached === false) &&
      observed.length === 0 &&
      browserComplete &&
      report.configurationStillIsolated &&
      report.ownedProcessesDuringProbes.some((p) => p.Name === "chrome.exe") &&
      report.browserWebSocket === "error" &&
      websocketErrors.some((e) =>
        /ERR_(INTERNET_DISCONNECTED|ADDRESS_UNREACHABLE|NAME_NOT_RESOLVED)/.test(e),
      );
    report.status = report.runtimeObservationsPassed
      ? "PROBES_PASS_HOST_BOUNDARY_REVIEW_PENDING"
      : "FAIL_OR_INCOMPLETE";
  } finally {
    if (browser) await browser.close();
    await new Promise((resolve) => server.close(resolve));
    await writeFile(join(output, "containment.json"), JSON.stringify(report, null, 2));
  }
  if (!report.runtimeObservationsPassed)
    throw Error("Gate B observations failed/incomplete; no emulator may start.");
  console.log(
    "Guest probes passed. Independent review of the launched .wsb/mappings and process boundary is still required. Gate B is not automatically unlocked.",
  );
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (
    process.argv.length !== 4 ||
    process.argv[2] !== "--collect-probes-in-approved-sandbox" ||
    !/^--manifest-sha256=[a-f0-9]{64}$/.test(process.argv[3])
  )
    throw Error(
      "Containment probe execution requires explicit approval and --collect-probes-in-approved-sandbox.",
    );
  collect(process.argv[3].slice(18)).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
