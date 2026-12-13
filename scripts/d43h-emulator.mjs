// D4.3H only: reuse the unchanged approved listener policy for archived-policy reproduction.
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:net";
import {
  mkdtemp,
  mkdir,
  readFile,
  writeFile,
  copyFile,
  symlink,
  readdir,
  realpath,
} from "node:fs/promises";
import { join, resolve, dirname } from "node:path";
import { tmpdir } from "node:os";
import { randomBytes } from "node:crypto";
import { prepareCandidate, sha256 } from "./d43d-candidate.mjs";
import { sanitizedStartup } from "./d43e-listeners.mjs";
import {
  JAR_SHA256,
  FIXED_PORTS,
  inspectOwned,
  validateStableSnapshots,
  cleanupRecorded,
} from "./d43f-listener-policy.mjs";

const java = await realpath(process.env.D43H_JAVA || "missing-explicit-java");
const jar = await realpath(process.env.D43H_JAR || "missing-explicit-jar");
const keyConflicts = Object.keys(process.env).filter((k) =>
  /^(FIREBASE_|FIRESTORE_|GCLOUD_|GOOGLE_|CLOUDSDK_|VITE_FIREBASE|PEERSWAP_D4|CHAT_)/.test(k),
);
assert.deepEqual(keyConflicts, [], "Unexpected Firebase/credential/D4/chat environment override");
const output = join(
  "docs/evidence/d43h",
  new Date().toISOString().replace(/[:.]/g, "-") + "-" + randomBytes(3).toString("hex"),
);
await mkdir(output, { recursive: true });
const workspace = await mkdtemp(join(tmpdir(), "peerswap-d43h-"));
const evidence = {
  workflow: "D4.3H",
  createdUtc: new Date().toISOString(),
  workspace,
  jar,
  java,
  host: "127.0.0.1",
  ports: FIXED_PORTS,
  database: "(default)",
  credentialsInherited: false,
  phases: [],
};
async function persist() {
  await writeFile(join(output, "environment.json"), JSON.stringify(evidence, null, 2));
}
async function hash(path) {
  return sha256(await readFile(path));
}
const protectedPaths = [
  "firestore.rules",
  "firebase.json",
  ".firebaserc",
  "src/lib/firebase.ts",
  "src/lib/firebase-environment.ts",
  "src/lib/product-mode.ts",
  "scripts/d43d-emulator.mjs",
  "scripts/d43e-listeners.mjs",
  "scripts/d43e-diagnose.mjs",
  "scripts/d43f-emulator.mjs",
  "scripts/d43f-listener-policy.mjs",
  "functions/src/index.ts",
];
async function addProtected(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await addProtected(path);
    else if (entry.isFile()) protectedPaths.push(path);
  }
}
await addProtected("scripts/d4-qa");
const protectedHashes = Object.fromEntries(
  await Promise.all(protectedPaths.map(async (p) => [p, await hash(p)])),
);
async function verifyPreflight() {
  assert.equal(await hash(jar), JAR_SHA256, "Pinned JAR hash mismatch");
  assert.equal(await hash(java), evidence.javaSha256, "Java changed");
  assert.equal(
    await hash("firestore.rules"),
    "bc6ba75b541ff906b4da73b601b2d1e6437678bd8dd0799fd353aaf7c32192e6",
  );
  const baseline = await readFile("docs/evidence/d43g/active-source.rules", "utf8");
  const prepared = prepareCandidate(baseline);
  assert.equal(
    prepared.patch.candidateSha256,
    "3770c23c8d265d48c9dc099791999278bb6893f7515ab02061488512a6103fa9",
  );
  assert.equal(
    await readFile("rules-candidates/d43d-chat-blocks.rules", "utf8"),
    prepared.candidate,
  );
  for (const [path, wanted] of Object.entries(protectedHashes))
    assert.equal(await hash(path), wanted, `Protected file changed: ${path}`);
  return prepared.patch;
}
evidence.javaSha256 = await hash(java);
try {
  evidence.patch = await verifyPreflight();
  evidence.jarSha256 = JAR_SHA256;
  evidence.protectedHashes = protectedHashes;
  evidence.preflight = "passed";
} catch (error) {
  evidence.preflight = "failed";
  evidence.failure = error.message;
  await persist();
  throw error;
}
await symlink(resolve("node_modules"), join(workspace, "node_modules"), "junction");
await copyFile("docs/evidence/d43g/active-source.rules", join(workspace, "baseline.rules"));
await copyFile("rules-candidates/d43d-chat-blocks.rules", join(workspace, "candidate.rules"));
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
const powershell = join(env.SystemRoot, "System32/WindowsPowerShell/v1.0/powershell.exe");
const token = randomBytes(4).toString("hex");
await persist();
console.log(`D4.3H evidence: ${output}`);
try {
  for (const variant of ["baseline"]) {
    await verifyPreflight();
    // Dedicated H-only demo project; the Rules source is the point-in-time G archive.
    const project = `demo-peerswap-d43h-b-${token}`;
    assert.match(project, /^demo-peerswap-d43h-b-[a-f0-9]{8}$/);
    for (const port of FIXED_PORTS)
      await new Promise((ok, fail) => {
        const server = createServer();
        server.once("error", fail);
        server.listen({ host: "127.0.0.1", port, exclusive: true }, () => server.close(ok));
      });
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
      project,
      "--single_project_mode",
      "true",
      "--single_project_mode_error",
      "true",
      "--rules",
      join(workspace, variant + ".rules"),
    ];
    // The narrowly scoped command-line inspector deliberately refuses complex quoting.
    assert.ok(
      [java, ...args].every((a) => !/[\s"]/.test(a)),
      "Unsupported whitespace/quotes in explicit runtime paths",
    );
    const phase = {
      variant,
      project,
      database: "(default)",
      stage: "pre-spawn",
      snapshots: [],
      args: args.map((a) => a.replaceAll(workspace, "<workspace>").replace(jar, "<pinned-jar>")),
    };
    evidence.phases.push(phase);
    await persist();
    const spawnBefore = Date.now();
    const child = spawn(java, args, {
      cwd: workspace,
      env,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
    });
    const expected = {
      pid: child.pid,
      parentPid: process.pid,
      spawnBefore,
      spawnAfter: Date.now(),
      javaSha256: evidence.javaSha256,
    };
    phase.identity = expected;
    let spawnError;
    const log = [];
    child.on("error", (e) => {
      spawnError = e.code || "spawn-error";
    });
    child.stdout.on("data", (d) => log.push(d.toString()));
    child.stderr.on("data", (d) => log.push(d.toString()));
    try {
      phase.stage = "starting";
      await persist();
      let ready = false;
      const deadline = Date.now() + 30000;
      while (Date.now() < deadline) {
        assert.ok(!spawnError && child.exitCode === null, "Emulator exited or failed to spawn");
        try {
          const response = await fetch("http://127.0.0.1:8487/", {
            signal: AbortSignal.timeout(500),
          });
          await response.body?.cancel();
          if (response.status < 500) {
            ready = true;
            break;
          }
        } catch {
          /* readiness polling is loopback only; no restart */
        }
        await new Promise((ok) => setTimeout(ok, 200));
      }
      assert.ok(ready, "Emulator startup deadline");
      phase.stage = "pre-fixture-listeners";
      for (let i = 0; i < 2; i++) {
        const snapshot = inspectOwned({ powershell, env, expected, java, jar, args });
        phase.snapshots.push(snapshot);
        phase.startupOutput = sanitizedStartup(log.join(""), workspace);
        await persist();
        if (i === 0) {
          // Single-snapshot validation also fails before collecting a second unsafe snapshot.
          const { validateSnapshot } = await import("./d43f-listener-policy.mjs");
          validateSnapshot(snapshot, expected);
          await new Promise((ok) => setTimeout(ok, 300));
        }
      }
      phase.accepted = validateStableSnapshots(phase.snapshots, expected);
      phase.listenerGuard = "passed";
      await persist();
      await verifyPreflight();
      assert.equal(
        await hash(join(workspace, variant + ".rules")),
        variant === "baseline" ? evidence.patch.baselineSha256 : evidence.patch.candidateSha256,
      );
      phase.stage = "rules-and-sdk-tests";
      await persist();
      const resultPath = join(workspace, variant + "-results.json");
      const run = spawnSync(process.execPath, ["test/d43h-trust-boundary.emulator.mjs"], {
        cwd: process.cwd(),
        env: {
          ...env,
          GCLOUD_PROJECT: project,
          D43H_VARIANT: variant,
          D43H_RULES: join(workspace, variant + ".rules"),
          D43H_OUT: resultPath,
          D43H_WORKSPACE: workspace,
        },
        windowsHide: true,
        encoding: "utf8",
        timeout: 120000,
        maxBuffer: 2 * 1024 * 1024,
      });
      phase.testExit = run.status;
      await writeFile(
        join(output, variant + "-test-output.txt"),
        sanitizedStartup((run.stdout || "") + (run.stderr || ""), workspace),
      );
      try {
        await copyFile(resultPath, join(output, variant + "-results.json"));
      } catch {
        phase.resultsMissing = true;
      }
      phase.stage = "post-test-listeners";
      phase.snapshots.push(inspectOwned({ powershell, env, expected, java, jar, args }));
      await persist();
      validateStableSnapshots(phase.snapshots, expected);
      assert.equal(run.status, 0, "Rules/SDK suite failed; stop before next variant");
      phase.stage = "passed";
      console.log(run.stdout.trim());
    } catch (error) {
      phase.failure = error.message;
      await persist();
      throw error;
    } finally {
      if (child.exitCode === null && child.pid) {
        child.kill();
        await new Promise((ok) => {
          if (child.exitCode !== null || child.signalCode) return ok();
          const timer = setTimeout(ok, 5000);
          child.once("exit", () => {
            clearTimeout(timer);
            ok();
          });
        });
      }
      phase.startupOutput = sanitizedStartup(log.join(""), workspace);
      await writeFile(join(output, variant + "-startup-output.txt"), phase.startupOutput);
      const known = phase.snapshots.flatMap((s) => s.processes);
      const processes = [...new Map(known.map((p) => [p.pid, p])).values()];
      phase.cleanup = cleanupRecorded({
        powershell,
        env,
        processes,
        pid: child.pid,
        ports: [
          ...FIXED_PORTS,
          ...(phase.accepted
            ? [phase.accepted.dynamicPort]
            : phase.snapshots.flatMap((s) => s.listeners.map((l) => l.LocalPort))),
        ],
      });
      await persist();
      assert.deepEqual(phase.cleanup.remainingProcesses, [], "Owned-process cleanup not proven");
      assert.deepEqual(phase.cleanup.remainingListeners, [], "Listener cleanup not proven");
    }
  }
  evidence.result = "passed";
} catch (error) {
  evidence.result = "failed";
  evidence.failure = error.message;
  process.exitCode = 1;
} finally {
  evidence.finishedUtc = new Date().toISOString();
  await persist();
}
console.log(
  JSON.stringify({ result: evidence.result, failure: evidence.failure, evidence: output }),
);
