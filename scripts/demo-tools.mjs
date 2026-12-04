import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { chromium } from "@playwright/test";
import { demoEnvironment } from "./demo-config.mjs";
import { currentDemoCredentials } from "./demo-fixtures.mjs";
import { mvpNetworkGuard } from "../e2e/mvp-network-guard.mjs";
const shell = join(
  process.env.SystemRoot || "C:/Windows",
  "System32/WindowsPowerShell/v1.0/powershell.exe",
);
function secureTransform(value, encrypt) {
  if (process.platform !== "win32")
    throw Error("FAIL credentials: this demo uses Windows user DPAPI.");
  const code = encrypt
    ? "$v=[Console]::In.ReadToEnd(); ConvertFrom-SecureString (ConvertTo-SecureString $v -AsPlainText -Force)"
    : "$v=ConvertTo-SecureString ([Console]::In.ReadToEnd()); $p=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($v); try {[Runtime.InteropServices.Marshal]::PtrToStringBSTR($p)} finally {[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($p)}";
  const result = spawnSync(shell, ["-NoProfile", "-NonInteractive", "-Command", code], {
    input: value,
    encoding: "utf8",
    windowsHide: true,
    env: {
      ...process.env,
      PSModulePath: join(
        process.env.SystemRoot || "C:/Windows",
        "System32/WindowsPowerShell/v1.0/Modules",
      ),
    },
  });
  if (result.status !== 0)
    throw Error("FAIL credentials: DPAPI unavailable for this Windows user.");
  return result.stdout.trim();
}
export async function saveCredentials(config, state) {
  await mkdir(dirname(config.state), { recursive: true });
  await writeFile(config.state, secureTransform(JSON.stringify(state), true), {
    mode: 0o600,
    flag: "wx",
  });
}
export async function credentials(config) {
  if (!existsSync(config.state)) return null;
  const value = JSON.parse(secureTransform(await readFile(config.state, "utf8"), false));
  if (value.project !== config.project) throw Error("FAIL credential project mismatch");
  return currentDemoCredentials(value);
}
export function runtime(major) {
  const candidates = [
    process.env["DEMO_NODE" + major],
    join(tmpdir(), "peerswap-node" + major, "node_modules/node/bin/node.exe"),
    process.execPath,
  ].filter(Boolean);
  for (const path of candidates) {
    const r = spawnSync(path, ["--version"], { encoding: "utf8", windowsHide: true });
    if (r.status === 0 && r.stdout.startsWith("v" + major + ".")) return path;
  }
  throw Error(
    "FAIL runtime: set DEMO_NODE" + major + " to an installed Node " + major + " executable.",
  );
}
export async function readBackend(config) {
  Object.assign(process.env, demoEnvironment(config));
  const require = createRequire(new URL("../functions/package.json", import.meta.url));
  const { initializeApp, deleteApp } = require("firebase-admin/app");
  const app = initializeApp({ projectId: config.project }, "demo-read-" + Date.now());
  const db = require("firebase-admin/firestore").getFirestore(app);
  return {
    db,
    auth: require("firebase-admin/auth").getAuth(app),
    close: async () => {
      await db.terminate();
      await deleteApp(app);
    },
  };
}
export async function demoBrowser(config, headed = false) {
  const browser = await chromium.launch({ headless: !headed });
  const attempts = [],
    external = [];
  async function context() {
    const ctx = await browser.newContext({
      viewport: { width: 1365, height: 900 },
      serviceWorkers: "block",
    });
    const guard = mvpNetworkGuard(attempts);
    await ctx.route("**/*", (r) => {
      const u = new URL(r.request().url());
      if (!["localhost", "127.0.0.1"].includes(u.hostname) && u.protocol !== "data:")
        external.push(u.origin);
      return guard(r);
    });
    await ctx.routeWebSocket("**/*", (ws) => {
      if (new URL(ws.url()).origin === "ws://127.0.0.1:3000") ws.connectToServer();
      else {
        external.push(new URL(ws.url()).origin);
        ws.close();
      }
    });
    return ctx;
  }
  const ctx = await context(),
    page = await ctx.newPage();
  await page.goto(config.base + "/login");
  const { settings, enabled } = await page.evaluate(async () => {
    const firebase = await import("/src/lib/firebase.ts");
    return { settings: firebase.emulatorSettings, enabled: firebase.chatWorkspaceEnabled };
  });
  if (
    enabled !== true ||
    settings?.projectId !== config.project ||
    settings?.databaseId !== config.database ||
    settings?.authPort !== 9297 ||
    settings?.firestorePort !== 8287 ||
    settings?.functionsPort !== 5287
  ) {
    await browser.close();
    throw Error("FAIL frontend binding: stop old Vite, run demo:start with the same DEMO_PROJECT.");
  }
  return { browser, context, page, attempts, external };
}
export async function serviceCheck(config) {
  for (const port of [8287, 9297, 5287, 3000]) {
    try {
      await fetch("http://127.0.0.1:" + port + "/", { signal: AbortSignal.timeout(3000) });
    } catch {
      throw Error("FAIL port " + port + ": start demo services or resolve its port conflict.");
    }
  }
  const r = await fetch(
    "http://127.0.0.1:5287/" + config.project + "/us-central1/createChatRequest",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ data: {} }),
      signal: AbortSignal.timeout(5000),
    },
  );
  if (r.status !== 401)
    throw Error(
      "FAIL Functions project/callable binding: restart the dedicated emulator with the selected project.",
    );
}
