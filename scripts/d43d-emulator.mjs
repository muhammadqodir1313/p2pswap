// Explicit local Firestore-only workflow; not the paused D4/Sandbox launcher.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:net";
import { mkdtemp, readFile, writeFile, symlink, copyFile } from "node:fs/promises";
import { join, dirname, resolve } from "node:path";
import { tmpdir } from "node:os";
import { randomBytes } from "node:crypto";
import { sha256, prepareCandidate } from "./d43d-candidate.mjs";
import { collectListenerEvidence, sanitizedStartup } from "./d43e-listeners.mjs";
const java = process.env.D43D_JAVA,
  jar = process.env.D43D_JAR;
assert.ok(java && jar, "Explicit installed Java and cached Firestore JAR required; no downloads");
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
const baseline = await readFile("docs/evidence/d43c/deployed-policy.txt", "utf8");
const { candidate, patch } = prepareCandidate(baseline);
assert.equal(await readFile("rules-candidates/d43d-chat-blocks.rules", "utf8"), candidate);
const workspace = await mkdtemp(join(tmpdir(), "peerswap-d43d-"));
await symlink(resolve("node_modules"), join(workspace, "node_modules"), "junction");
await copyFile("docs/evidence/d43c/deployed-policy.txt", join(workspace, "baseline.rules"));
await copyFile("rules-candidates/d43d-chat-blocks.rules", join(workspace, "candidate.rules"));
const token = randomBytes(4).toString("hex");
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
  NODE_NO_WARNINGS: "1",
});
const evidence = {
  workspace,
  ports: [8487, 8488, 9487],
  host: "127.0.0.1",
  credentialsInherited: false,
  baselineSha256: patch.baselineSha256,
  candidateSha256: patch.candidateSha256,
  jarSha256: sha256(await readFile(jar)),
  phases: [],
};
console.log(`Disposable workspace: ${workspace}`);
async function vacant() {
  for (const port of evidence.ports)
    await new Promise((ok, fail) => {
      const s = createServer();
      s.once("error", fail);
      s.listen({ host: "127.0.0.1", port, exclusive: true }, () => s.close(ok));
    });
}
async function waitReady(child) {
  const until = Date.now() + 30000;
  while (Date.now() < until) {
    assert.equal(child.exitCode, null, "Emulator exited during startup");
    try {
      const r = await fetch("http://127.0.0.1:8487/", { signal: AbortSignal.timeout(500) });
      if (r.status < 500) return;
    } catch {
      /* bounded startup readiness only */
    }
    await new Promise((ok) => setTimeout(ok, 200));
  }
  throw Error("Emulator startup deadline");
}
try {
  for (const variant of ["baseline", "candidate"]) {
    await vacant();
    const project = `demo-peerswap-d43d-${variant === "baseline" ? "b" : "c"}-${token}`;
    const log = [];
    const child = spawn(
      java,
      [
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
        project,
        "--single_project_mode",
        "true",
        "--single_project_mode_error",
        "true",
        "--rules",
        join(workspace, variant + ".rules"),
      ],
      { cwd: workspace, env, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] },
    );
    child.stdout.on("data", (d) => log.push(d.toString()));
    child.stderr.on("data", (d) => log.push(d.toString()));
    const phase = { variant, project, database: "(default)", pid: child.pid, stage: "spawned" };
    evidence.phases.push(phase);
    try {
      await writeFile("docs/evidence/d43d/environment.json", JSON.stringify(evidence, null, 2));
      await waitReady(child);
      phase.stage = "pre-fixture-listener-inspection";
      phase.snapshot = collectListenerEvidence({
        powershell: join(env.SystemRoot, "System32/WindowsPowerShell/v1.0/powershell.exe"),
        env,
        pid: child.pid,
        parentPid: process.pid,
        ports: evidence.ports,
      });
      phase.startupOutput = sanitizedStartup(log.join(""), workspace);
      await writeFile("docs/evidence/d43d/environment.json", JSON.stringify(evidence, null, 2));
      assert.ok(
        phase.snapshot.processes.every((p) => p.sameOwnerAsInspector),
        "Process ownership unverified",
      );
      const listening = phase.snapshot.listeners;
      assert.ok(listening.length > 0);
      assert.ok(
        listening.every((s) => ["127.0.0.1", "::1"].includes(s.LocalAddress)),
        "Non-loopback listener; stop before fixtures",
      );
      assert.ok(
        listening.every((s) => evidence.ports.includes(s.LocalPort)),
        "Unexpected listener; stop before fixtures",
      );
      const resultPath = join(workspace, variant + "-results.json");
      const run = spawnSync(process.execPath, ["test/d43d-rules.emulator.mjs"], {
        cwd: process.cwd(),
        env: {
          ...env,
          GCLOUD_PROJECT: project,
          D43D_VARIANT: variant,
          D43D_RULES: join(workspace, variant + ".rules"),
          D43D_OUT: resultPath,
          D43D_WORKSPACE: workspace,
        },
        windowsHide: true,
        encoding: "utf8",
        timeout: 120000,
        maxBuffer: 2 * 1024 * 1024,
      });
      await writeFile(
        join(workspace, variant + "-test.log"),
        (run.stdout || "") + (run.stderr || ""),
      );
      Object.assign(phase, {
        stage: "tests-finished",
        testExit: run.status,
        resultPath,
      });
      console.log(run.stdout.trim());
      assert.equal(
        run.status,
        0,
        `Rules tests failed for ${variant}; see owned temporary evidence`,
      );
      await copyFile(resultPath, `docs/evidence/d43d/${variant}-results.json`);
    } finally {
      child.kill();
      await new Promise((ok) => {
        if (child.exitCode !== null) ok();
        else {
          const timer = setTimeout(ok, 5000);
          child.once("exit", () => {
            clearTimeout(timer);
            ok();
          });
        }
      });
      await writeFile(join(workspace, variant + "-emulator.log"), log.join(""));
    }
  }
} finally {
  await writeFile("docs/evidence/d43d/environment.json", JSON.stringify(evidence, null, 2));
}
console.log("Baseline and candidate suites complete; no remote deployment performed.");
