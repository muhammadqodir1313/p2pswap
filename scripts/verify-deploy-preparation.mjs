import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import { dirname, resolve, delimiter } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

if (Number(process.versions.node.split(".")[0]) !== 22) {
  const node22 = process.env.PEERSWAP_FUNCTIONS_NODE;
  if (!node22)
    throw new Error(
      "Set PEERSWAP_FUNCTIONS_NODE to a Node 22 executable for offline deployment preparation.",
    );
  const result = spawnSync(node22, [fileURLToPath(import.meta.url)], {
    env: { ...process.env, PATH: `${dirname(node22)}${delimiter}${process.env.PATH}` },
    stdio: "inherit",
    windowsHide: true,
  });
  process.exit(result.status ?? 1);
}
const root = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(import.meta.url);
const configData = JSON.parse(await readFile(resolve(root, "firebase.json"), "utf8"));
const app = JSON.parse(await readFile(resolve(root, "firebase-applet-config.json"), "utf8"));
const rc = JSON.parse(await readFile(resolve(root, ".firebaserc"), "utf8"));
if (rc.projects.production !== app.projectId || rc.projects.default)
  throw new Error(
    "Explicit production alias is missing/mismatched, or a default project was configured.",
  );
// These two CLI modules only resolve local configuration and execute local hook commands.
// We never import or execute the Firebase deploy pipeline, API checks, or deployment entry point.
const { getFirestoreConfig } = require("firebase-tools/lib/firestore/fsConfig");
const targets = getFirestoreConfig(app.projectId, {
  config: { src: configData },
  rc,
  only: "firestore:rules",
});
if (
  targets.length !== 1 ||
  targets[0].database !== app.firestoreDatabaseId ||
  targets[0].database === "(default)"
) {
  throw new Error("Firebase CLI rules resolution does not match the intended named database.");
}
const { lifecycleHooks } = require("firebase-tools/lib/deploy/lifecycleHooks");
await lifecycleHooks("functions", "predeploy")(
  {},
  {
    projectId: "demo-peerswap",
    projectRoot: root,
    only: "functions",
    config: { projectDir: root, path: (p) => resolve(root, p), get: (key) => configData[key] },
  },
);
const { verifyBackendBuild } = require("../functions/scripts/prepare-deploy.cjs");
verifyBackendBuild(resolve(root, "functions"));
console.log(
  "Verified CLI named-database resolution and executed the actual predeploy hook locally. No deployment or Firebase API call performed.",
);
