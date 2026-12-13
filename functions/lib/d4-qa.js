"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.d4QaEnvironment = d4QaEnvironment;
exports.validateD4CliConfiguration = validateD4CliConfiguration;
exports.assertD4QaIdentity = assertD4QaIdentity;
/** QA-only identity assertions; no credentials are discovered and no SDK is imported here. */
function d4QaEnvironment(env) {
    const enabled = env.PEERSWAP_D4_QA === "true";
    if (!enabled && env.GCLOUD_PROJECT !== "demo-peerswap-d4-qa")
        return false;
    if (!enabled ||
        env.GCLOUD_PROJECT !== "demo-peerswap-d4-qa" ||
        env.FIRESTORE_DATABASE_ID !== "(default)" ||
        env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8387" ||
        env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9397" ||
        env.GOOGLE_CLOUD_PROJECT ||
        env.GOOGLE_APPLICATION_CREDENTIALS)
        throw new Error("Invalid D4 QA backend environment.");
    if (env.FIREBASE_CONFIG)
        validateD4CliConfiguration(env.FIREBASE_CONFIG, env.FUNCTIONS_EMULATOR);
    return true;
}
/** The launcher still rejects inherited FIREBASE_CONFIG. This validates the pinned CLI's child injection. */
function validateD4CliConfiguration(value, functionsEmulator) {
    const fail = () => {
        throw new Error("Invalid D4 QA CLI configuration.");
    };
    if (functionsEmulator !== "true" || value.length > 1024)
        return fail();
    let config;
    try {
        config = JSON.parse(value);
    }
    catch {
        return fail();
    }
    if (!config ||
        Array.isArray(config) ||
        Object.keys(config).sort().join(",") !== "databaseURL,projectId,storageBucket" ||
        config.projectId !== "demo-peerswap-d4-qa" ||
        config.databaseURL !== "https://demo-peerswap-d4-qa.firebaseio.com" ||
        config.storageBucket !== "demo-peerswap-d4-qa.appspot.com")
        return fail();
    return true;
}
function assertD4QaIdentity(projectId, databaseId = "(default)") {
    if (projectId !== "demo-peerswap-d4-qa" || databaseId !== "(default)")
        throw new Error("D4 QA backend identity mismatch.");
}
//# sourceMappingURL=d4-qa.js.map