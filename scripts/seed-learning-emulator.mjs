import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

export const project = "demo-peerswap-chat-ui";

export function assertLearningFixtureTarget(env = process.env) {
  if (
    env.GCLOUD_PROJECT !== project ||
    env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8187" ||
    env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9197" ||
    env.GOOGLE_APPLICATION_CREDENTIALS ||
    (env.GOOGLE_CLOUD_PROJECT && env.GOOGLE_CLOUD_PROJECT !== project)
  )
    throw new Error("Learning fixtures require the isolated Auth and Firestore emulators.");
}

export async function seedLearningReleases(db) {
  assertLearningFixtureTarget();
  if (db.databaseId !== "(default)")
    throw new Error("Learning fixtures require the default demo database.");
  const { publishReleases } = await import("../functions/lib/learning/releases.js");
  // V2 controls are written by the demo session itself, only when V2 is on.
  await publishReleases(db, { v2: false });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  assertLearningFixtureTarget();
  const require = createRequire(new URL("../functions/package.json", import.meta.url));
  const { initializeApp, deleteApp } = require("firebase-admin/app");
  const { getFirestore } = require("firebase-admin/firestore");
  const app = initializeApp({ projectId: project }, "seed-learning-emulator");
  const db = getFirestore(app);
  try {
    await seedLearningReleases(db);
    console.log("Verified default demo learning release controls.");
  } finally {
    await db.terminate();
    await deleteApp(app);
  }
}
