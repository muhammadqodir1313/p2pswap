import { getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { Firestore, getFirestore } from "firebase-admin/firestore";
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

/**
 * The production binding (founder decision 7 December 2026, option A: Learning and Classroom
 * together). It is chosen only by `PEERSWAP_LEARNING_TARGET=production`; unset means the emulator,
 * exactly as before. Profiles live in the named database, so Learning and Classroom use it too.
 */
export const learningProductionTarget = {
  project: "beaming-multiplexer-qsmzh",
  database: "ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1",
  region: "us-central1",
} as const;

/**
 * The staging project (docs/deploy-plan/): a separate Firebase project on the no-cost plan whose
 * callables run on a plain Node server. Chosen only by `PEERSWAP_LEARNING_TARGET=staging`.
 */
export const learningStagingTarget = {
  project: "peerswap-staging",
  database: "(default)",
  region: "us-central1",
} as const;

export type LearningTargetName = "emulator" | "production" | "staging";

/** The binding this environment asks for; anything but unset, emulator, production or staging is refused. */
export function learningTargetName(env: NodeJS.ProcessEnv): LearningTargetName {
  const raw = env.PEERSWAP_LEARNING_TARGET;
  if (raw === undefined || raw === "emulator") return "emulator";
  if (raw === "production" || raw === "staging") return raw;
  throw learningError("failed-precondition", "binding");
}

// Fixed when the process loads; a later environment that asks for another target is refused.
const requested = process.env.PEERSWAP_LEARNING_TARGET;
const loaded: LearningTargetName =
  requested === "production" || requested === "staging" ? requested : "emulator";
export const learningTargetLoaded = loaded;

/** The real project this process serves, or undefined for the emulator. */
const remoteTarget =
  loaded === "production"
    ? learningProductionTarget
    : loaded === "staging"
      ? learningStagingTarget
      : undefined;

/** Attempt tokens and release digests are bound to the target they were made for. */
export const learningBinding = Object.values(remoteTarget ?? learningTarget).join("|");
export const learningProject = (remoteTarget ?? learningTarget).project;

/** Emulator: loopback pages only. Remote: like the app's other callables (auth is checked). */
export const learningCors: RegExp | true = remoteTarget
  ? true
  : /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/;

export function learningError(code: ConstructorParameters<typeof HttpsError>[0], reason: string) {
  return new HttpsError(code, "O‘rganish so‘rovini bajarib bo‘lmadi.", { reason });
}

function assertRemoteEnvironment(
  env: NodeJS.ProcessEnv,
  target: typeof learningProductionTarget | typeof learningStagingTarget,
) {
  const fail = () => learningError("failed-precondition", "binding");
  // A production run must not see a single emulator setting: a mixed environment is refused.
  if (
    env.PEERSWAP_LEARNING_EMULATOR !== undefined ||
    env.FUNCTIONS_EMULATOR === "true" ||
    env.FIRESTORE_EMULATOR_HOST ||
    env.FIREBASE_AUTH_EMULATOR_HOST ||
    env.PEERSWAP_LEARNING_FUNCTIONS_HOST ||
    env.GCLOUD_PROJECT !== target.project ||
    (env.GOOGLE_CLOUD_PROJECT && env.GOOGLE_CLOUD_PROJECT !== target.project) ||
    (env.FIRESTORE_DATABASE_ID && env.FIRESTORE_DATABASE_ID !== target.database) ||
    env.PEERSWAP_LEARNING_REGION !== target.region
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
      config.projectId !== target.project
    )
      throw fail();
  }
}

export function assertLearningEnvironment(env: NodeJS.ProcessEnv) {
  const fail = () => learningError("failed-precondition", "binding");
  const name = learningTargetName(env);
  if (name !== loaded) throw fail();
  if (name === "production") return assertRemoteEnvironment(env, learningProductionTarget);
  if (name === "staging") return assertRemoteEnvironment(env, learningStagingTarget);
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
  // XP stays emulator-only until production XP gets its own decision.
  if (env.PEERSWAP_LEARNING_XP !== "true" || loaded !== "emulator") return undefined;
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
  if (remoteTarget) {
    const app = getApps().find((candidate) => candidate.name === "[DEFAULT]") ?? initializeApp();
    if (app.options.projectId && app.options.projectId !== remoteTarget.project)
      throw learningError("failed-precondition", "binding");
    return getFirestore(app, remoteTarget.database);
  }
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

/** Admin Auth on the same app as `learningDatabase()` (the emulator app or the default app). */
export function learningAuth() {
  learningDatabase();
  const name = remoteTarget ? "[DEFAULT]" : learningTarget.app;
  const app = getApps().find((candidate) => candidate.name === name);
  if (!app) throw learningError("failed-precondition", "binding");
  return getAuth(app);
}
