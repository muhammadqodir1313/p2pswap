import { spawnSync } from "node:child_process";
import { dirname, resolve, delimiter } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const [major, minor] = process.versions.node.split(".").map(Number);
if (major < 24 || (major === 24 && minor < 12)) {
  throw new Error("Run frontend/E2E tooling using Node >=24.12 (recommended: .nvmrc).");
}
const functionsNode = process.env.PEERSWAP_FUNCTIONS_NODE;
if (!functionsNode || !existsSync(functionsNode)) {
  throw new Error("Set PEERSWAP_FUNCTIONS_NODE to the absolute path of a Node 22 executable.");
}
const version = spawnSync(functionsNode, ["--version"], { encoding: "utf8", windowsHide: true });
if (version.status !== 0 || !/^v22\./.test(version.stdout.trim())) {
  throw new Error("PEERSWAP_FUNCTIONS_NODE must run Node 22.");
}
const env = {
  ...process.env,
  PATH: `${dirname(functionsNode)}${delimiter}${process.env.PATH}`,
  GCLOUD_PROJECT: "demo-peerswap",
  FIRESTORE_DATABASE_ID: "(default)",
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:8080",
  FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
  VITE_FIREBASE_EMULATORS: "true",
  CI: "true",
  GOOGLE_APPLICATION_CREDENTIALS: "",
};
const build = spawnSync(functionsNode, ["node_modules/typescript/bin/tsc"], {
  cwd: resolve(root, "functions"),
  env,
  stdio: "inherit",
  windowsHide: true,
});
if (build.status !== 0) process.exit(build.status ?? 1);
// Firebase CLI and its Functions worker see Node 22; browser tooling sees Node 24+.
const result = spawnSync(
  functionsNode,
  [
    "node_modules/firebase-tools/lib/bin/firebase.js",
    "emulators:exec",
    "--config",
    "firebase.test.json",
    "--project",
    "demo-peerswap",
    "--only",
    "auth,firestore,functions",
    `"${process.execPath}" e2e/execute.mjs`,
  ],
  { cwd: root, env, stdio: "inherit", windowsHide: true },
);
process.exit(result.status ?? 1);
