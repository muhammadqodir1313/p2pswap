// Grant or revoke the `learningPilot` or `admin` claim (docs/learning-production-binding/CLAIMS_PLAN.md).
// EMULATOR ONLY. A production run needs its own founder authorization; until then this script
// refuses anything but a local Auth and Firestore emulator with a `demo-` project.
//
//   FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9197 FIRESTORE_EMULATOR_HOST=127.0.0.1:8187 \
//   GCLOUD_PROJECT=demo-peerswap-chat-ui \
//     node scripts/learning-claims.mjs grant|revoke learningPilot|admin <uid-or-email> \
//       [--reason "..."] [--dry-run]
// Staging (founder, 13 December 2026): GCLOUD_PROJECT=peerswap-staging PEERSWAP_LEARNING_TARGET=staging
// GOOGLE_APPLICATION_CREDENTIALS=<staging service account>, with no emulator hosts set.
import { createRequire } from "node:module";

const loopback = /^(127\.0\.0\.1|localhost):\d+$/;
const project = process.env.GCLOUD_PROJECT ?? "";
const emulator =
  loopback.test(process.env.FIRESTORE_EMULATOR_HOST ?? "") &&
  loopback.test(process.env.FIREBASE_AUTH_EMULATOR_HOST ?? "") &&
  project.startsWith("demo-") &&
  !process.env.GOOGLE_APPLICATION_CREDENTIALS;
const staging =
  project === "peerswap-staging" &&
  process.env.PEERSWAP_LEARNING_TARGET === "staging" &&
  !!process.env.GOOGLE_APPLICATION_CREDENTIALS &&
  !process.env.FIRESTORE_EMULATOR_HOST &&
  !process.env.FIREBASE_AUTH_EMULATOR_HOST;
if (!emulator && !staging) {
  console.error("Refused: this script runs only against local emulators or peerswap-staging.");
  process.exit(2);
}

const [action, claim, who] = process.argv.slice(2);
const flag = (name) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};
if (!["grant", "revoke"].includes(action) || !["learningPilot", "admin"].includes(claim) || !who) {
  console.error(
    "Usage: grant|revoke learningPilot|admin <uid-or-email> [--reason text] [--dry-run]",
  );
  process.exit(1);
}

const require = createRequire(new URL("../functions/package.json", import.meta.url));
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore } = require("firebase-admin/firestore");
const { resolveUser, setClaim } = await import("../functions/lib/learning/claims.js");

const app = initializeApp({ projectId: project });
const auth = getAuth(app);
const uid = await resolveUser(auth, who);
const value = action === "grant";
if (process.argv.includes("--dry-run")) {
  const current = (await auth.getUser(uid)).customClaims ?? {};
  console.log(JSON.stringify({ uid, claim, value, changed: (current[claim] === true) !== value }));
} else {
  const reason = flag("--reason") ?? "operator";
  console.log(
    JSON.stringify(
      await setClaim(auth, getFirestore(app), { actor: "operator", uid, claim, value, reason }),
    ),
  );
}
