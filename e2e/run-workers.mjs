import { spawn, spawnSync } from "node:child_process";
import { open, mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { setTimeout } from "node:timers/promises";
import { createServer } from "node:net";

if (Number(process.versions.node.split(".")[0]) < 24)
  throw new Error("Workers certification requires the root Node 24 runtime.");
const config = JSON.parse(await readFile(".output/server/wrangler.json", "utf8"));
if (
  config.main !== "index.mjs" ||
  resolve(".output/server", config.assets?.directory ?? "") !== resolve(".output/public") ||
  config.assets?.binding !== "ASSETS" ||
  config.vars ||
  config.services ||
  config.unsafe ||
  config.kv_namespaces ||
  config.d1_databases ||
  config.r2_buckets
)
  throw new Error("Certification expects only the local worker and its dedicated ASSETS binding.");
// Fail on occupied ports before starting a child; never test another running service.
for (const port of [8787, 9231]) {
  await new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => server.close(resolve));
  });
}
await mkdir("e2e/artifacts/workers", { recursive: true });
const log = await open("e2e/artifacts/workers/wrangler.log", "w");
const env = {
  ...process.env,
  WRANGLER_SEND_METRICS: "false",
  CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: "false",
  CLOUDFLARE_API_TOKEN: "",
  CLOUDFLARE_API_KEY: "",
  CLOUDFLARE_EMAIL: "",
  CLOUDFLARE_ACCOUNT_ID: "",
  CF_API_TOKEN: "",
  CF_API_KEY: "",
  GOOGLE_APPLICATION_CREDENTIALS: "",
};
const worker = spawn(
  process.execPath,
  [
    "node_modules/wrangler/bin/wrangler.js",
    "dev",
    "--local",
    "--config",
    ".output/server/wrangler.json",
    "--ip",
    "127.0.0.1",
    "--port",
    "8787",
    "--inspector-port",
    "9231",
    "--persist-to",
    ".wrangler/certification",
    "--show-interactive-dev-session",
    "false",
  ],
  { env, stdio: ["ignore", log.fd, log.fd], windowsHide: true },
);
try {
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt++) {
    if (worker.exitCode !== null)
      throw new Error("Wrangler exited; inspect its ignored local log.");
    try {
      const response = await fetch("http://127.0.0.1:8787/login", {
        signal: AbortSignal.timeout(2000),
      });
      if (response.status === 200) {
        ready = true;
        break;
      }
    } catch {
      // Only loopback readiness probes; no provider or Firebase requests.
    }
    await setTimeout(250);
  }
  if (!ready) throw new Error("Local Workers runtime did not become ready.");
  const result = spawnSync(
    process.execPath,
    [
      "node_modules/@playwright/test/cli.js",
      "test",
      "--config",
      "e2e/workers.playwright.config.ts",
    ],
    {
      env: { ...env, PEERSWAP_WORKERS_CERTIFICATION: "local" },
      stdio: "inherit",
      windowsHide: true,
    },
  );
  process.exitCode = result.status ?? 1;
} finally {
  if (worker.exitCode === null) {
    if (process.platform === "win32") {
      // Stop only this launcher and its child process tree, including workerd.
      spawnSync("taskkill", ["/pid", String(worker.pid), "/T", "/F"], {
        windowsHide: true,
        stdio: "ignore",
      });
    } else worker.kill("SIGTERM");
  }
  await log.close();
}
