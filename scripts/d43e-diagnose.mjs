// D4.3E: one baseline startup, no fixtures, no SDK test imports, no candidate startup.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { mkdtemp, readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";
import { randomBytes } from "node:crypto";
import { baselineSha256, sha256 } from "./d43d-candidate.mjs";
import { collectListenerEvidence, sanitizedStartup } from "./d43e-listeners.mjs";

const java = process.env.D43D_JAVA,
  jar = process.env.D43D_JAR;
assert.ok(java && jar, "Explicit existing Java and cached JAR required");
for (const key of [
  "GOOGLE_APPLICATION_CREDENTIALS",
  "FIREBASE_TOKEN",
  "GOOGLE_OAUTH_ACCESS_TOKEN",
  "FIREBASE_CONFIG",
  "FIRESTORE_EMULATOR_HOST",
  "GCLOUD_PROJECT",
  "PEERSWAP_D4_QA",
  "CHAT_REQUESTS_EMULATOR_ENABLED",
])
  assert.ok(!process.env[key], `Conflicting inherited ${key}`);
assert.equal(sha256(await readFile("docs/evidence/d43c/deployed-policy.txt")), baselineSha256);
assert.equal(
  sha256(await readFile(jar)),
  "9b6498b7f62714d67f48f59b3818883cd682dbcd46b9f59511de81c97bb5166c",
);
const output = "docs/evidence/d43e";
await mkdir(output, { recursive: true });
// Exclusive reservation makes this launcher refuse a second startup in this evidence directory.
await writeFile(
  join(output, "attempt-reservation.json"),
  JSON.stringify({ utc: new Date().toISOString(), maximumStarts: 1 }),
  { flag: "wx" },
);
const workspace = await mkdtemp(join(tmpdir(), "peerswap-d43e-"));
await copyFile("docs/evidence/d43c/deployed-policy.txt", join(workspace, "baseline.rules"));
const env = {};
for (const key of ["SystemRoot", "WINDIR", "COMSPEC", "PATHEXT"])
  if (process.env[key]) env[key] = process.env[key];
Object.assign(env, {
  PATH: [dirname(process.execPath), dirname(java)].join(";"),
  HOME: workspace,
  USERPROFILE: workspace,
  APPDATA: workspace,
  LOCALAPPDATA: workspace,
  TEMP: workspace,
  TMP: workspace,
  CLOUDSDK_CONFIG: workspace,
  XDG_CONFIG_HOME: workspace,
  GCE_METADATA_HOST: "127.0.0.1:1",
  CI: "true",
  FIRESTORE_DATABASE_ID: "(default)",
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:8487",
});
const evidence = {
  stage: "preflight",
  timestampUtc: new Date().toISOString(),
  project: `demo-peerswap-d43e-b-${randomBytes(4).toString("hex")}`,
  database: "(default)",
  workspace,
  ports: [8487, 8488, 9487],
  host: "127.0.0.1",
  baselineSha256,
  jarSha256: sha256(await readFile(jar)),
  credentialsInherited: false,
  fixtureWrites: 0,
  applicationTests: 0,
  maximumStarts: 1,
};
async function persist() {
  await writeFile(join(output, "startup.json"), JSON.stringify(evidence, null, 2));
}
const args = [
  `-Duser.home=${workspace}`,
  `-Djava.io.tmpdir=${workspace}`,
  "-jar",
  jar,
  "--host",
  "127.0.0.1",
  "--port",
  "8487",
  "--webchannel_port",
  "8488",
  "--websocket_port",
  "9487",
  "--project_id",
  evidence.project,
  "--single_project_mode",
  "true",
  "--single_project_mode_error",
  "true",
  "--rules",
  join(workspace, "baseline.rules"),
];
evidence.arguments = args.map((a) =>
  a.replaceAll(workspace, "<disposable-workspace>").replace(jar, "<verified-cached-emulator.jar>"),
);
await persist();
let child;
const log = [];
try {
  for (const port of evidence.ports)
    await new Promise((ok, fail) => {
      const server = createServer();
      server.once("error", fail);
      server.listen({ host: "127.0.0.1", port, exclusive: true }, () => server.close(ok));
    });
  child = spawn(java, args, {
    cwd: workspace,
    env,
    windowsHide: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
  evidence.pid = child.pid;
  evidence.parentPid = process.pid;
  evidence.stage = "spawned";
  child.on("error", (e) => {
    evidence.spawnError = e.code || "spawn-failed";
  });
  child.stdout.on("data", (d) => log.push(d.toString()));
  child.stderr.on("data", (d) => log.push(d.toString()));
  await persist();
  const deadline = Date.now() + 30000;
  let ready = false;
  while (Date.now() < deadline) {
    assert.equal(child.exitCode, null, "Emulator exited during startup");
    assert.ok(!evidence.spawnError, "Emulator spawn failed");
    try {
      const response = await fetch("http://127.0.0.1:8487/", { signal: AbortSignal.timeout(500) });
      await response.body?.cancel();
      if (response.status < 500) {
        ready = true;
        break;
      }
    } catch {
      /* bounded loopback readiness only; never relaunch */
    }
    await new Promise((ok) => setTimeout(ok, 200));
  }
  assert.ok(ready, "Startup readiness deadline");
  evidence.stage = "pre-fixture-listener-inspection";
  evidence.snapshot = collectListenerEvidence({
    powershell: join(env.SystemRoot, "System32/WindowsPowerShell/v1.0/powershell.exe"),
    env,
    pid: child.pid,
    parentPid: process.pid,
    ports: evidence.ports,
  });
  evidence.startupOutput = sanitizedStartup(log.join(""), workspace);
  await persist(); // Persist the full sanitized table BEFORE every assertion below.
  const { processes, listeners } = evidence.snapshot;
  assert.ok(
    processes.every((p) => p.sameOwnerAsInspector),
    "Process ownership unverified",
  );
  assert.ok(listeners.length > 0, "No owned listeners");
  assert.ok(
    listeners.every((s) => s.addressExpected),
    "Non-loopback listener; stop before fixtures",
  );
  assert.ok(
    listeners.every((s) => s.portExpected),
    "Unexpected listener; stop before fixtures",
  );
  evidence.result = "original-address-and-port-allowlist-passed";
} catch (error) {
  evidence.result = "startup-rejected";
  evidence.failure = error.message;
  process.exitCode = 1;
} finally {
  if (child?.pid && child.exitCode === null) {
    child.kill();
    await new Promise((ok) => {
      if (child.exitCode !== null) return ok();
      const timer = setTimeout(ok, 5000);
      child.once("exit", () => {
        clearTimeout(timer);
        ok();
      });
    });
    evidence.ownedJavaExit = { exitCode: child.exitCode, signal: child.signalCode };
  }
  evidence.finishedUtc = new Date().toISOString();
  evidence.startupOutput = sanitizedStartup(log.join(""), workspace);
  await writeFile(join(output, "startup-output.txt"), evidence.startupOutput);
  await persist();
}
console.log(
  JSON.stringify({
    result: evidence.result,
    failure: evidence.failure,
    pid: evidence.pid,
    evidence: join(output, "startup.json"),
  }),
);
