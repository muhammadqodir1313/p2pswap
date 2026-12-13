// Demo Day QA/operator workflow. Uses current source in a disposable backend, never functions/lib.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, cp, symlink, readFile, writeFile, copyFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { tmpdir, homedir } from "node:os";
import { createHash } from "node:crypto";
import { createServer } from "node:net";
import { runtime } from "./demo-tools.mjs";
import { demoConfig } from "./demo-config.mjs";
import { previousExport } from "./demo-backup.mjs";

const root = resolve(".");
const node24 = runtime(24),
  node22 = runtime(22);
const project = process.env.DEMO_PROJECT || `demo-peerswap-chat-demoday-readiness${Date.now()}`;
const config = demoConfig({ DEMO_PROJECT: project, LOCALAPPDATA: process.env.LOCALAPPDATA });
const serve = process.argv.includes("--serve");
const previous = await previousExport(config);
if (previous && !serve)
  throw Error(
    "A saved demo already exists. Use --serve to restore it or choose a fresh project for certification.",
  );
const workspace = await mkdtemp(join(tmpdir(), "peerswap-demo-day-"));
const artifact = resolve(
  process.env.DEMO_ARTIFACT || `e2e/artifacts/demo-day-readiness/${project}`,
);
await mkdir(artifact, { recursive: true });
const javaHome = process.env.JAVA_HOME || "C:/Program Files/JetBrains/PyCharm 2026.2.3/jbr";
const jar = join(homedir(), ".cache/firebase/emulators/cloud-firestore-emulator-v1.22.0.jar");
assert.equal(
  createHash("sha256")
    .update(await readFile(jar))
    .digest("hex"),
  "9b6498b7f62714d67f48f59b3818883cd682dbcd46b9f59511de81c97bb5166c",
);
for (const port of [3000, 8287, 9297, 5287, 4417, 4517, 9250])
  await new Promise((ok, fail) => {
    const server = createServer();
    server.once("error", fail);
    server.listen({ host: "127.0.0.1", port, exclusive: true }, () => server.close(ok));
  });
const env = {};
for (const key of ["SystemRoot", "WINDIR", "COMSPEC", "PATHEXT", "LOCALAPPDATA"])
  if (process.env[key]) env[key] = process.env[key];
Object.assign(env, {
  PATH: [dirname(node22), join(javaHome, "bin")].join(";"),
  JAVA_HOME: javaHome,
  HOME: workspace,
  USERPROFILE: workspace,
  APPDATA: workspace,
  TEMP: workspace,
  TMP: workspace,
  CLOUDSDK_CONFIG: workspace,
  XDG_CONFIG_HOME: workspace,
  FIREBASE_EMULATORS_PATH: dirname(jar),
  PLAYWRIGHT_BROWSERS_PATH: join(process.env.LOCALAPPDATA, "ms-playwright"),
  GOOGLE_APPLICATION_CREDENTIALS: join(workspace, "no-credentials.json"),
  GCE_METADATA_HOST: "127.0.0.1:1",
  HTTP_PROXY: "http://127.0.0.1:1",
  HTTPS_PROXY: "http://127.0.0.1:1",
  NO_PROXY: "127.0.0.1,localhost",
  DEMO_NODE22: node22,
  DEMO_NODE24: node24,
  DEMO_PROJECT: project,
  DEMO_ARTIFACT: artifact,
  GCLOUD_PROJECT: project,
  FIRESTORE_DATABASE_ID: "(default)",
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:8287",
  FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9297",
  CHAT_REQUESTS_EMULATOR_ENABLED: "true",
  VITE_FIREBASE_EMULATORS: "true",
  VITE_CHAT_WORKSPACE: "true",
  VITE_LOCAL_DEMO_PROJECT: project,
  CI: "true",
  npm_config_update_notifier: "false",
});
assert.equal(
  spawnSync(join(javaHome, "bin/java.exe"), ["-version"], {
    env,
    windowsHide: true,
    stdio: "ignore",
  }).status,
  0,
  "Existing Java required; no downloads",
);
const backend = join(workspace, "functions");
await mkdir(backend);
for (const entry of [
  "src",
  "scripts",
  "test",
  "package.json",
  "package-lock.json",
  "tsconfig.json",
])
  await cp(join(root, "functions", entry), join(backend, entry), { recursive: true });
await symlink(join(root, "functions/node_modules"), join(backend, "node_modules"), "junction");
await symlink(join(root, "node_modules"), join(workspace, "node_modules"), "junction");
await cp(join(root, "test/helpers"), join(workspace, "test/helpers"), { recursive: true });
async function check(node, args, cwd, file) {
  // Keep draining service output while a browser/test process runs.
  const run = spawn(node, args, { cwd, env, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
  const chunks = [];
  run.stdout.on("data", (d) => chunks.push(d.toString()));
  run.stderr.on("data", (d) => chunks.push(d.toString()));
  const timer = setTimeout(
    () =>
      spawnSync("taskkill", ["/PID", String(run.pid), "/T", "/F"], {
        windowsHide: true,
        stdio: "ignore",
      }),
    360000,
  );
  let status;
  try {
    status = await new Promise((ok, fail) => {
      run.once("error", fail);
      run.once("close", ok);
    });
  } finally {
    clearTimeout(timer);
    await writeFile(join(artifact, file), chunks.join(""));
  }
  assert.equal(status, 0, `${file} failed; inspect local evidence`);
}
await check(
  node22,
  [
    join(root, "functions/node_modules/typescript/bin/tsc"),
    "--project",
    join(backend, "tsconfig.json"),
  ],
  backend,
  "backend-build.txt",
);
await check(node22, ["--test", "functions/test/*.test.mjs"], workspace, "backend-tests.txt");
await check(
  node24,
  ["--test", "functions/test/session-availability.test.mjs"],
  workspace,
  "containment-tests.txt",
);
await copyFile(join(root, "firestore.rules"), join(workspace, "firestore.rules"));
const firebase = JSON.parse(await readFile(join(root, "firebase.demoday.json"), "utf8"));
firebase.functions = [{ source: "functions", codebase: "default", runtime: "nodejs22" }];
firebase.firestore.rules = "firestore.rules";
await writeFile(join(workspace, "firebase.json"), JSON.stringify(firebase));
await writeFile(
  join(artifact, "environment.json"),
  JSON.stringify(
    {
      project,
      database: "(default)",
      workspace,
      artifact,
      frontend: config.base,
      auth: config.hosts.FIREBASE_AUTH_EMULATOR_HOST,
      firestore: config.hosts.FIRESTORE_EMULATOR_HOST,
      functions: "127.0.0.1:5287",
      backendSource: "fresh disposable copy; original functions/lib preserved",
      credentialValuesIncluded: false,
      scope:
        "loopback configuration and browser external-request blocking; full OS offline isolation unverified",
    },
    null,
    2,
  ),
);
const children = [];
function start(node, args, cwd, name) {
  const child = spawn(node, args, {
    cwd,
    env,
    windowsHide: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
  const output = [];
  child.stdout.on("data", (d) => output.push(d.toString()));
  child.stderr.on("data", (d) => output.push(d.toString()));
  children.push({ child, output, name });
  return child;
}
let stopRequested = false;
let ready = false;
let snapshotSaved = false;
process.on("SIGINT", () => {
  stopRequested = true;
});
process.on("SIGTERM", () => {
  stopRequested = true;
});
try {
  start(
    node22,
    [
      join(root, "node_modules/firebase-tools/lib/bin/firebase.js"),
      "emulators:start",
      "--config",
      join(workspace, "firebase.json"),
      "--project",
      project,
      "--only",
      "auth,firestore,functions",
      ...(previous ? ["--import", previous] : []),
    ],
    workspace,
    "emulators",
  );
  start(
    node24,
    [
      join(root, "node_modules/vite/bin/vite.js"),
      "--host",
      "127.0.0.1",
      "--port",
      "3000",
      "--strictPort",
    ],
    root,
    "frontend",
  );
  for (let i = 0; i < 120; i++) {
    assert.ok(
      children.every(({ child }) => child.exitCode === null),
      "Owned service exited",
    );
    if (stopRequested) throw Error("Operator stopped rehearsal");
    try {
      const response = await fetch(
        `http://127.0.0.1:5287/${project}/us-central1/createChatRequest`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: '{"data":{}}',
          signal: AbortSignal.timeout(1500),
        },
      );
      const frontend = await fetch(config.base + "/login", { signal: AbortSignal.timeout(1500) });
      if (response.status === 401 && frontend.ok) {
        ready = true;
        break;
      }
    } catch {
      /* bounded readiness, never a real Firebase endpoint */
    }
    await new Promise((ok) => setTimeout(ok, 500));
  }
  assert.ok(ready, "Demo services failed readiness");
  console.log(`Ready: ${config.base}; project=${project}; artifacts=${artifact}`);
  if (serve) {
    if (previous) console.log("Restored the same demo project's private snapshot.");
    console.log(
      "Services remain local. Use the same DEMO_PROJECT with existing demo:prepare/demo:start --browser-only. Ctrl+C exports and stops only owned services.",
    );
    while (!snapshotSaved) {
      if (!stopRequested) {
        await new Promise((ok) => setTimeout(ok, 500));
        continue;
      }
      try {
        await check(node24, ["scripts/demo-backup.mjs"], root, "backup-output.txt");
        snapshotSaved = true;
      } catch {
        console.error(
          "Backup failed. Services are still running. Review backup-output.txt and retry Ctrl+C.",
        );
        stopRequested = false;
      }
    }
  } else {
    await check(
      node24,
      ["--test", "e2e/demo-day-readiness.browser.mjs"],
      root,
      "golden-path-output.txt",
    );
  }
} finally {
  if (ready && !snapshotSaved && !serve) {
    try {
      await check(node24, ["scripts/demo-backup.mjs"], root, "backup-output.txt");
    } catch {
      console.error(
        "Backup failed; retain private workspace and investigate before rehearsing again.",
      );
    }
  }
  for (const { child, output, name } of [...children].reverse()) {
    if (child.exitCode === null && !child.signalCode)
      spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
        windowsHide: true,
        stdio: "ignore",
      });
    await writeFile(join(workspace, name + ".log"), output.join(""));
  }
  console.log(
    `Stopped owned services. Private raw service logs retained in ${workspace}; no unrelated process was stopped.`,
  );
}
