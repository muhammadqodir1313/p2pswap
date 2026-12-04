import { spawn } from "node:child_process";
import { mkdir, open } from "node:fs/promises";
import { setTimeout } from "node:timers/promises";

if (
  process.env.GCLOUD_PROJECT !== "demo-peerswap" ||
  process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8080" ||
  process.env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9099"
) {
  throw new Error("Browser tests require all local demo emulators.");
}
await mkdir("e2e/artifacts", { recursive: true });
const log = await open("e2e/artifacts/vite.log", "w");
const vite = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "3000", "--strictPort"],
  {
    env: { ...process.env, VITE_FIREBASE_EMULATORS: "true" },
    stdio: ["ignore", log.fd, log.fd],
    windowsHide: true,
  },
);
let result = 1;
try {
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt++) {
    if (vite.exitCode !== null) throw new Error("Vite exited; inspect e2e/artifacts/vite.log.");
    try {
      const response = await fetch("http://127.0.0.1:3000/signup", {
        signal: AbortSignal.timeout(3000),
      });
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {
      /* Wait for initial compilation. */
    }
    await setTimeout(500);
  }
  if (!ready) throw new Error("Vite did not become ready; inspect e2e/artifacts/vite.log.");
  const tests = spawn(
    process.execPath,
    ["node_modules/@playwright/test/cli.js", "test", "--config", "e2e/playwright.config.ts"],
    {
      env: process.env,
      stdio: "inherit",
      windowsHide: true,
    },
  );
  result = await new Promise((resolve) => tests.once("exit", (code) => resolve(code ?? 1)));
} finally {
  vite.kill();
  await log.close();
}
process.exitCode = result;
