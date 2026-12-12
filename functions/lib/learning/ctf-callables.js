"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitLearningCtfFlag = exports.getLearningCtf = void 0;
const https_1 = require("firebase-functions/v2/https");
const environment_1 = require("./environment");
const ctf_1 = require("./ctf");
const service_1 = require("./service");
// Emulator-only cybersecurity CTF callables (docs/cyber-ctf/).
function ctfCallable(run) {
    return (0, https_1.onCall)({ region: environment_1.learningTarget.region, cors: environment_1.learningCors }, async (request) => {
        try {
            (0, environment_1.assertLearningEnvironment)(process.env);
            const { uid } = (0, service_1.actorOf)(request.auth);
            const data = (request.data ?? {});
            return await run((0, ctf_1.createCtfService)((0, environment_1.learningDatabase)()), uid, data);
        }
        catch (error) {
            if (error instanceof https_1.HttpsError)
                throw error;
            throw (0, environment_1.learningError)("unavailable", "backend");
        }
    });
}
exports.getLearningCtf = ctfCallable((service, uid) => service.get(uid));
exports.submitLearningCtfFlag = ctfCallable((service, uid, data) => service.submit(uid, data.challengeId, data.flag));
//# sourceMappingURL=ctf-callables.js.map