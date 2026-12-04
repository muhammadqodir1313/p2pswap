// Local, credential-free checks only. No npm lifecycle hooks, build emit or deployment.
import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const output = join(
  "docs/evidence/d43h2-stage1",
  "checks-" + new Date().toISOString().replace(/[:.]/g, "-"),
);
await mkdir(output, { recursive: true });
const home = await mkdtemp(join(tmpdir(), "peerswap-stage1-checks-"));
const env = {};
for (const key of ["SystemRoot", "WINDIR", "COMSPEC", "PATHEXT", "PATH"])
  if (process.env[key]) env[key] = process.env[key];
Object.assign(env, {
  HOME: home,
  USERPROFILE: home,
  APPDATA: home,
  LOCALAPPDATA: home,
  TEMP: home,
  TMP: home,
  CI: "true",
  GCE_METADATA_HOST: "127.0.0.1:1",
  NODE_OPTIONS: "--import=" + pathToFileURL(resolve("test/helpers/stage1-transport.mjs")).href,
});
const runs = [
  ["backend-availability", ["--test", "functions/test/session-availability.test.mjs"]],
  [
    "root-unit",
    ["--experimental-strip-types", "--test", "test/weekly-points.test.mjs", "test/*.unit.test.mjs"],
  ],
  [
    "functions-types",
    [
      "node_modules/typescript/bin/tsc",
      "--noEmit",
      "--incremental",
      "false",
      "-p",
      "functions/tsconfig.json",
    ],
  ],
  ["frontend-types", ["node_modules/typescript/bin/tsc", "--noEmit", "--incremental", "false"]],
  [
    "e2e-types",
    [
      "node_modules/typescript/bin/tsc",
      "--noEmit",
      "--incremental",
      "false",
      "-p",
      "e2e/tsconfig.json",
    ],
  ],
  [
    "scoped-eslint",
    [
      "node_modules/eslint/bin/eslint.js",
      "functions/src/index.ts",
      "functions/src/session-availability.ts",
      "src/lib/functions.ts",
      "src/lib/calendar.ts",
      "src/lib/peerswap.ts",
      "functions/test/session-availability.test.mjs",
      "test/stage1-client.unit.test.mjs",
      "test/stage1-containment.emulator.mjs",
      "test/helpers/stage1-source.mjs",
      "test/helpers/stage1-transport.mjs",
      "scripts/d43h2-stage1-checks.mjs",
      "scripts/d43h2-stage1-emulator.mjs",
    ],
  ],
];
const results = [];
for (const [name, args] of runs) {
  const r = spawnSync(process.execPath, args, {
    cwd: process.cwd(),
    env,
    encoding: "utf8",
    windowsHide: true,
    timeout: 60000,
    maxBuffer: 4 * 1024 * 1024,
  });
  await writeFile(join(output, name + ".txt"), (r.stdout ?? "") + (r.stderr ?? ""));
  results.push({ name, args, exitCode: r.status, error: r.error?.code });
  console.log(name, r.status);
  await writeFile(
    join(output, "results.json"),
    JSON.stringify(
      {
        node: process.version,
        credentialsInherited: false,
        networkGuard: "loopback-8487-only; no emulator used by these checks",
        results,
      },
      null,
      2,
    ),
  );
}
console.log("Evidence:", output);
if (results.some((r) => r.exitCode !== 0)) process.exitCode = 1;
