"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.learningBinding = exports.learningTarget = void 0;
exports.learningError = learningError;
exports.assertLearningEnvironment = assertLearningEnvironment;
exports.learningXpActivation = learningXpActivation;
exports.learningDatabase = learningDatabase;
const app_1 = require("firebase-admin/app");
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
exports.learningBinding = Object.values(exports.learningTarget).join("|");
function learningError(code, reason) {
    return new https_1.HttpsError(code, "O‘rganish so‘rovini bajarib bo‘lmadi.", { reason });
}
function assertLearningEnvironment(env) {
    const fail = () => learningError("failed-precondition", "binding");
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
    if (env.PEERSWAP_LEARNING_XP !== "true")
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
//# sourceMappingURL=environment.js.map