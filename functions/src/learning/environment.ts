import { getApps, initializeApp, type App } from "firebase-admin/app";
import { Firestore } from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";

export const learningTarget = {
  project: "demo-peerswap-chat-ui",
  database: "(default)",
  auth: "127.0.0.1:9197",
  firestore: "127.0.0.1:8187",
  functions: "127.0.0.1:5187",
  region: "us-central1",
  app: "peerswap-learning-emulator",
} as const;

export const learningBinding = Object.values(learningTarget).join("|");

export function learningError(code: ConstructorParameters<typeof HttpsError>[0], reason: string) {
  return new HttpsError(code, "O‘rganish so‘rovini bajarib bo‘lmadi.", { reason });
}

export function assertLearningEnvironment(env: NodeJS.ProcessEnv) {
  const fail = () => learningError("failed-precondition", "binding");
  if (
    env.PEERSWAP_LEARNING_EMULATOR !== "true" ||
    env.FUNCTIONS_EMULATOR !== "true" ||
    env.GCLOUD_PROJECT !== learningTarget.project ||
    (env.GOOGLE_CLOUD_PROJECT && env.GOOGLE_CLOUD_PROJECT !== learningTarget.project) ||
    env.GOOGLE_APPLICATION_CREDENTIALS ||
    env.FIRESTORE_DATABASE_ID !== learningTarget.database ||
    env.FIRESTORE_EMULATOR_HOST !== learningTarget.firestore ||
    env.FIREBASE_AUTH_EMULATOR_HOST !== learningTarget.auth ||
    env.PEERSWAP_LEARNING_FUNCTIONS_HOST !== learningTarget.functions ||
    env.PEERSWAP_LEARNING_REGION !== learningTarget.region
  )
    throw fail();
  if (env.FIREBASE_CONFIG) {
    let config: unknown;
    try {
      config = JSON.parse(env.FIREBASE_CONFIG);
    } catch {
      throw fail();
    }
    if (
      !config ||
      typeof config !== "object" ||
      !("projectId" in config) ||
      config.projectId !== learningTarget.project
    )
      throw fail();
  }
}

export function learningXpActivation(env: NodeJS.ProcessEnv) {
  if (env.PEERSWAP_LEARNING_XP !== "true") return undefined;
  assertLearningEnvironment(env);
  const raw = env.PEERSWAP_LEARNING_XP_ACTIVATED_AT;
  if (!raw || !/^\d{13}$/.test(raw)) return undefined;
  const activation = Number(raw);
  return activation <= Date.now() ? activation : undefined;
}

class LearningEmulatorCredential {
  async getAccessToken() {
    return { access_token: "owner", expires_in: 3600 };
  }
}
const emulatorCredential = new LearningEmulatorCredential();
const databases = new WeakMap<App, Firestore>();

export function learningDatabase() {
  assertLearningEnvironment(process.env);
  const app =
    getApps().find((candidate) => candidate.name === learningTarget.app) ??
    initializeApp(
      { projectId: learningTarget.project, credential: emulatorCredential },
      learningTarget.app,
    );
  if (
    app.options.projectId !== learningTarget.project ||
    app.options.credential !== emulatorCredential
  )
    throw learningError("failed-precondition", "binding");
  let db = databases.get(app);
  if (!db) {
    // The Admin helper only accepts ADC or a certificate here. The Firestore SDK
    // can be bound directly to a demo transport without loading either one.
    db = new Firestore({
      projectId: app.options.projectId,
      databaseId: learningTarget.database,
      host: learningTarget.firestore,
      ssl: false,
    });
    databases.set(app, db);
  }
  if (db.databaseId !== learningTarget.database)
    throw learningError("failed-precondition", "binding");
  return db;
}
