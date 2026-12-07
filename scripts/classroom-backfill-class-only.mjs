// Classroom phase 7: give every older profile the `class_only` field that Discover filters on.
// EMULATOR ONLY. Running it against a real project needs its own founder decision; until then
// this script refuses anything but a local Firestore emulator and a `demo-` project.
//
//   FIRESTORE_EMULATOR_HOST=127.0.0.1:8187 GCLOUD_PROJECT=demo-peerswap-chat-ui \
//     node scripts/classroom-backfill-class-only.mjs [--dry-run]
import { createRequire } from "node:module";

const host = process.env.FIRESTORE_EMULATOR_HOST ?? "";
const project = process.env.GCLOUD_PROJECT ?? "";
if (
  !/^(127\.0\.0\.1|localhost):\d+$/.test(host) ||
  !project.startsWith("demo-") ||
  process.env.GOOGLE_APPLICATION_CREDENTIALS
) {
  console.error("Refused: this backfill runs only against a local emulator with a demo- project.");
  process.exit(2);
}

const require = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { backfillClassOnly } = await import("../functions/lib/classroom/backfill.js");

const db = getFirestore(initializeApp({ projectId: project }));
const result = await backfillClassOnly(db, { dryRun: process.argv.includes("--dry-run") });
console.log(JSON.stringify(result));
