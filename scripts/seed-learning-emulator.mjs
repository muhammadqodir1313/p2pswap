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
  const { registry } = await import("../functions/lib/learning/publication.js");
  await db.runTransaction(async (tx) => {
    const entries = [...registry.values()];
    const snapshots = await tx.getAll(
      ...entries.map((entry) => db.doc(`learning_releases/${entry.id}`)),
    );
    for (const [index, snapshot] of snapshots.entries()) {
      const { digest } = entries[index];
      if (!snapshot.exists) {
        const status = ["cpp-fundamentals-v1", "interface-fundamentals-v1"].includes(
          entries[index].id,
        )
          ? "archived"
          : "published";
        tx.create(snapshot.ref, { schemaVersion: 1, manifestDigest: digest, status });
      } else if (snapshot.get("manifestDigest") !== digest || snapshot.get("schemaVersion") !== 1) {
        throw new Error("Existing learning release has a different manifest.");
      }
    }
  });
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
