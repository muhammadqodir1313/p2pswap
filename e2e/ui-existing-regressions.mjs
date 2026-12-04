import { spawn, spawnSync } from "node:child_process";
import { demoConfig, demoEnvironment } from "../scripts/demo-config.mjs";
import { runtime } from "../scripts/demo-tools.mjs";
// Existing tests own uniquely tagged synthetic records; no clears/deletes or remote targets.
const env = {
  ...demoEnvironment(demoConfig()),
  GCLOUD_PROJECT: "demo-peerswap-chat-ui",
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:8187",
  FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9197",
};
delete env.VITE_LOCAL_DEMO_PROJECT;
for (const port of [8187, 9197, 5187])
  await fetch("http://127.0.0.1:" + port + "/", { signal: AbortSignal.timeout(3000) });
const boundary = await fetch(
  "http://127.0.0.1:5187/demo-peerswap-chat-ui/us-central1/createChatRequest",
  {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ data: {} }),
  },
);
if (boundary.status !== 401) throw Error("Existing dedicated test Functions project not verified");
let occupied = false;
try {
  await fetch("http://127.0.0.1:3000/", { signal: AbortSignal.timeout(500) });
  occupied = true;
} catch {}
if (occupied) throw Error("Stop/export the owned demo manager first; never take over port 3000");
const child = spawn(
  runtime(24),
  ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "3000", "--strictPort"],
  { env, windowsHide: true, stdio: "ignore" },
);
try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try {
      await fetch("http://127.0.0.1:3000/login", { signal: AbortSignal.timeout(1000) });
      ready = true;
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  if (!ready) throw Error("Frontend startup failed");
  const files = process.argv.includes("--discovery-only")
    ? ["e2e/discovery.browser.mjs"]
    : [
        "e2e/discovery.browser.mjs",
        "e2e/chat-requests.browser.mjs",
        "e2e/chat-workspace-mvp.browser.mjs",
      ];
  for (const file of files) {
    const r = spawnSync(runtime(24), ["--test", "--test-reporter=tap", file], {
      env,
      windowsHide: true,
      stdio: "inherit",
    });
    if (r.status !== 0) throw Error("Existing browser regression failed: " + file);
  }
} finally {
  if (process.platform === "win32")
    spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
      windowsHide: true,
      stdio: "ignore",
    });
  else child.kill("SIGTERM");
}
