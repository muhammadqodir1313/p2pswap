import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

// Static repository inspection only: no Firebase CLI, SDK, credentials, or network calls.
const json = async (path) =>
  JSON.parse(await readFile(new URL(`../${path}`, import.meta.url), "utf8"));
const [firebase, app, rootPackage, functionsPackage, rc] = await Promise.all([
  json("firebase.json"),
  json("firebase-applet-config.json"),
  json("package.json"),
  json("functions/package.json"),
  json(".firebaserc"),
]);
const rulesTargets = Array.isArray(firebase.firestore) ? firebase.firestore : [firebase.firestore];
const namedDatabaseTargeted = rulesTargets.some(
  (target) => target?.database === app.firestoreDatabaseId && target.rules === "firestore.rules",
);
const compiled = await readFile(new URL("../functions/lib/index.js", import.meta.url), "utf8");
const blockers = [];
if (rc.projects.production !== app.projectId || rc.projects.default) {
  blockers.push(
    "Production project alias must match the application and must not be an implicit default.",
  );
}
if (process.env.VITE_FIREBASE_EMULATORS === "true") {
  blockers.push("Emulator mode must be disabled for release verification and production builds.");
}
if (!namedDatabaseTargeted)
  blockers.push(
    "firebase.json does not explicitly target the application's named Firestore database for rules deployment.",
  );
if (
  !firebase.functions.every((entry) =>
    entry.predeploy?.some(
      (command) => command === 'npm --prefix "$RESOURCE_DIR" run prepare:deploy',
    ),
  )
) {
  blockers.push(
    "Production Functions deployment has no mandatory predeploy compilation hook; stale artifacts remain a release risk outside npm test.",
  );
}
let backendBuildVerified = false;
try {
  const require = createRequire(import.meta.url);
  const { verifyBackendBuild } = require("../functions/scripts/prepare-deploy.cjs");
  verifyBackendBuild(fileURLToPath(new URL("../functions", import.meta.url)));
  backendBuildVerified = true;
} catch (error) {
  blockers.push(`Backend deployment artifacts are unprepared or stale: ${error.message}`);
}
if (
  !compiled.includes("adminResolveSession") ||
  !compiled.includes("confirmCalendarSessionAttendance")
) {
  blockers.push("Compiled backend is missing a required settlement callable.");
}
blockers.push(
  "Historical production calendar inventory and attendance provenance are unverified; review an approved offline export before rollout.",
);
blockers.push(
  "Frontend hosting target, maintenance window, and rollback/roll-forward procedure require explicit release approval; the three deployments are not atomic.",
);
const result = {
  readOnly: true,
  networkAccess: false,
  deploymentAttempted: false,
  frontendNode: rootPackage.engines.node,
  functionsNode: functionsPackage.engines.node,
  namedDatabaseRulesTargeted: namedDatabaseTargeted,
  explicitProductionProjectAlias: rc.projects.production === app.projectId && !rc.projects.default,
  backendBuildVerified,
  compiledSettlementCallablesPresent:
    compiled.includes("adminResolveSession") &&
    compiled.includes("confirmCalendarSessionAttendance"),
  readiness: blockers.length ? "BLOCKED" : "READY_FOR_REVIEW",
  blockers,
};
process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
process.exitCode = blockers.length ? 1 : 0;
