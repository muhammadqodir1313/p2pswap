// Write the course release controls Learning needs (docs/learning-release-publishing/).
// EMULATOR ONLY. A production run needs its own founder authorization; until then this script
// refuses anything but a local Firestore emulator with a `demo-` project. For production it would
// also need PEERSWAP_LEARNING_TARGET=production (the v1 digests include the project) and the
// named app database.
//
//   FIRESTORE_EMULATOR_HOST=127.0.0.1:8187 GCLOUD_PROJECT=demo-peerswap-chat-ui \
//     node scripts/learning-publish-releases.mjs [--dry-run]
// Staging (founder, 13 December 2026): GCLOUD_PROJECT=peerswap-staging PEERSWAP_LEARNING_TARGET=staging
// GOOGLE_APPLICATION_CREDENTIALS=<staging service account>, with no emulator hosts set.
import { createRequire } from "node:module";

const project = process.env.GCLOUD_PROJECT ?? "";
const emulator =
  /^(127\.0\.0\.1|localhost):\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST ?? "") &&
  project.startsWith("demo-") &&
  !process.env.GOOGLE_APPLICATION_CREDENTIALS &&
  !process.env.PEERSWAP_LEARNING_TARGET;
const staging =
  project === "peerswap-staging" &&
  process.env.PEERSWAP_LEARNING_TARGET === "staging" &&
  !!process.env.GOOGLE_APPLICATION_CREDENTIALS &&
  !process.env.FIRESTORE_EMULATOR_HOST;
if (!emulator && !staging) {
  console.error("Refused: this script runs only against a local emulator or peerswap-staging.");
  process.exit(2);
}

const require = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { publishReleases } = await import("../functions/lib/learning/releases.js");

const db = getFirestore(initializeApp({ projectId: project }));
const result = await publishReleases(db, { dryRun: process.argv.includes("--dry-run") });
console.log(JSON.stringify(result));
