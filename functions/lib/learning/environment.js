"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.learningCors = exports.learningProject = exports.learningBinding = exports.learningTargetLoaded = exports.learningStagingTarget = exports.learningProductionTarget = exports.learningTarget = void 0;
exports.learningTargetName = learningTargetName;
exports.learningError = learningError;
exports.assertLearningEnvironment = assertLearningEnvironment;
exports.learningXpActivation = learningXpActivation;
exports.learningDatabase = learningDatabase;
exports.learningAuth = learningAuth;
const app_1 = require("firebase-admin/app");
const auth_1 = require("firebase-admin/auth");
const firestore_1 = require("firebase-admin/firestore");
const https_1 = require("firebase-functions/v2/https");
exports.learningTarget = {
    project: "demo-peerswap-chat-ui",
    database: "(default)",
    auth: "127.0.0.1:9197",
    firestore: "127.0.0.1:8187",
    functions: "127.0.0.1:5187",
    region: "us-central1",
    app: "peerswap-learning-emulator",
};
/**
 * The production binding (founder decision 7 December 2026, option A: Learning and Classroom
 * together). It is chosen only by `PEERSWAP_LEARNING_TARGET=production`; unset means the emulator,
 * exactly as before. Profiles live in the named database, so Learning and Classroom use it too.
 */
exports.learningProductionTarget = {
    project: "beaming-multiplexer-qsmzh",
    database: "ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1",
    region: "us-central1",
};
/**
 * The staging project (docs/deploy-plan/): a separate Firebase project on the no-cost plan whose
 * callables run on a plain Node server. Chosen only by `PEERSWAP_LEARNING_TARGET=staging`.
 */
exports.learningStagingTarget = {
    project: "peerswap-staging",
    database: "(default)",
    region: "us-central1",
};
/** The binding this environment asks for; anything but unset, emulator, production or staging is refused. */
function learningTargetName(env) {
    const raw = env.PEERSWAP_LEARNING_TARGET;
    if (raw === undefined || raw === "emulator")
        return "emulator";
    if (raw === "production" || raw === "staging")
        return raw;
    throw learningError("failed-precondition", "binding");
}
// Fixed when the process loads; a later environment that asks for another target is refused.
const requested = process.env.PEERSWAP_LEARNING_TARGET;
const loaded = requested === "production" || requested === "staging" ? requested : "emulator";
exports.learningTargetLoaded = loaded;
/** The real project this process serves, or undefined for the emulator. */
const remoteTarget = loaded === "production"
    ? exports.learningProductionTarget
    : loaded === "staging"
        ? exports.learningStagingTarget
        : undefined;
/** Attempt tokens and release digests are bound to the target they were made for. */
exports.learningBinding = Object.values(remoteTarget ?? exports.learningTarget).join("|");
exports.learningProject = (remoteTarget ?? exports.learningTarget).project;
/** Emulator: loopback pages only. Remote: like the app's other callables (auth is checked). */
exports.learningCors = remoteTarget
    ? true
    : /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/;
function learningError(code, reason) {
    return new https_1.HttpsError(code, "O‘rganish so‘rovini bajarib bo‘lmadi.", { reason });
}
function assertRemoteEnvironment(env, target) {
    const fail = () => learningError("failed-precondition", "binding");
    // A production run must not see a single emulator setting: a mixed environment is refused.
    if (env.PEERSWAP_LEARNING_EMULATOR !== undefined ||
        env.FUNCTIONS_EMULATOR === "true" ||
        env.FIRESTORE_EMULATOR_HOST ||
        env.FIREBASE_AUTH_EMULATOR_HOST ||
        env.PEERSWAP_LEARNING_FUNCTIONS_HOST ||
        env.GCLOUD_PROJECT !== target.project ||
        (env.GOOGLE_CLOUD_PROJECT && env.GOOGLE_CLOUD_PROJECT !== target.project) ||
        (env.FIRESTORE_DATABASE_ID && env.FIRESTORE_DATABASE_ID !== target.database) ||
        env.PEERSWAP_LEARNING_REGION !== target.region)
        throw fail();
    if (env.FIREBASE_CONFIG) {
        let config;
        try {
            config = JSON.parse(env.FIREBASE_CONFIG);
        }
        catch {
            throw fail();
        }
        if (!config ||
            typeof config !== "object" ||
            !("projectId" in config) ||
            config.projectId !== target.project)
            throw fail();
    }
}
function assertLearningEnvironment(env) {
    const fail = () => learningError("failed-precondition", "binding");
    const name = learningTargetName(env);
    if (name !== loaded)
        throw fail();
    if (name === "production")
        return assertRemoteEnvironment(env, exports.learningProductionTarget);
    if (name === "staging")
        return assertRemoteEnvironment(env, exports.learningStagingTarget);
    if (env.PEERSWAP_LEARNING_EMULATOR !== "true" ||
        env.FUNCTIONS_EMULATOR !== "true" ||
        env.GCLOUD_PROJECT !== exports.learningTarget.project ||
        (env.GOOGLE_CLOUD_PROJECT && env.GOOGLE_CLOUD_PROJECT !== exports.learningTarget.project) ||
        env.GOOGLE_APPLICATION_CREDENTIALS ||
        env.FIRESTORE_DATABASE_ID !== exports.learningTarget.database ||
        env.FIRESTORE_EMULATOR_HOST !== exports.learningTarget.firestore ||
        env.FIREBASE_AUTH_EMULATOR_HOST !== exports.learningTarget.auth ||
        env.PEERSWAP_LEARNING_FUNCTIONS_HOST !== exports.learningTarget.functions ||
        env.PEERSWAP_LEARNING_REGION !== exports.learningTarget.region)
        throw fail();
    if (env.FIREBASE_CONFIG) {
        let config;
        try {
            config = JSON.parse(env.FIREBASE_CONFIG);
        }
        catch {
            throw fail();
        }
        if (!config ||
            typeof config !== "object" ||
            !("projectId" in config) ||
            config.projectId !== exports.learningTarget.project)
            throw fail();
    }
}
function learningXpActivation(env) {
    // XP stays emulator-only until production XP gets its own decision.
    if (env.PEERSWAP_LEARNING_XP !== "true" || loaded !== "emulator")
        return undefined;
    assertLearningEnvironment(env);
    const raw = env.PEERSWAP_LEARNING_XP_ACTIVATED_AT;
    if (!raw || !/^\d{13}$/.test(raw))
        return undefined;
    const activation = Number(raw);
    return activation <= Date.now() ? activation : undefined;
}
class LearningEmulatorCredential {
    async getAccessToken() {
        return { access_token: "owner", expires_in: 3600 };
    }
}
const emulatorCredential = new LearningEmulatorCredential();
const databases = new WeakMap();
function learningDatabase() {
    assertLearningEnvironment(process.env);
    if (remoteTarget) {
        const app = (0, app_1.getApps)().find((candidate) => candidate.name === "[DEFAULT]") ?? (0, app_1.initializeApp)();
        if (app.options.projectId && app.options.projectId !== remoteTarget.project)
            throw learningError("failed-precondition", "binding");
        return (0, firestore_1.getFirestore)(app, remoteTarget.database);
    }
    const app = (0, app_1.getApps)().find((candidate) => candidate.name === exports.learningTarget.app) ??
        (0, app_1.initializeApp)({ projectId: exports.learningTarget.project, credential: emulatorCredential }, exports.learningTarget.app);
    if (app.options.projectId !== exports.learningTarget.project ||
        app.options.credential !== emulatorCredential)
        throw learningError("failed-precondition", "binding");
    let db = databases.get(app);
    if (!db) {
        // The Admin helper only accepts ADC or a certificate here. The Firestore SDK
        // can be bound directly to a demo transport without loading either one.
        db = new firestore_1.Firestore({
            projectId: app.options.projectId,
            databaseId: exports.learningTarget.database,
            host: exports.learningTarget.firestore,
            ssl: false,
        });
        databases.set(app, db);
    }
    if (db.databaseId !== exports.learningTarget.database)
        throw learningError("failed-precondition", "binding");
    return db;
}
/** Admin Auth on the same app as `learningDatabase()` (the emulator app or the default app). */
function learningAuth() {
    learningDatabase();
    const name = remoteTarget ? "[DEFAULT]" : exports.learningTarget.app;
    const app = (0, app_1.getApps)().find((candidate) => candidate.name === name);
    if (!app)
        throw learningError("failed-precondition", "binding");
    return (0, auth_1.getAuth)(app);
}
//# sourceMappingURL=environment.js.map