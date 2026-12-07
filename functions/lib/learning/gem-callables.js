"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.exchangeLearningGems = exports.spendLearningGems = exports.claimLearningGems = exports.getLearningGems = void 0;
const https_1 = require("firebase-functions/v2/https");
const environment_1 = require("./environment");
const gems_1 = require("./gems");
const service_1 = require("./service");
// Emulator-only Learning gem callables (docs/learning-economy/ADR.md).
function gemCallable(run) {
    return (0, https_1.onCall)({ region: environment_1.learningTarget.region, cors: /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/ }, async (request) => {
        try {
            (0, environment_1.assertLearningEnvironment)(process.env);
            const { uid } = (0, service_1.actorOf)(request.auth);
            const data = (request.data ?? {});
            return await run((0, gems_1.createGemService)((0, environment_1.learningDatabase)()), uid, data);
        }
        catch (error) {
            if (error instanceof https_1.HttpsError)
                throw error;
            throw (0, environment_1.learningError)("unavailable", "backend");
        }
    });
}
exports.getLearningGems = gemCallable((service, uid) => service.get(uid));
exports.claimLearningGems = gemCallable((service, uid) => service.claim(uid));
exports.spendLearningGems = gemCallable((service, uid, data) => service.spend(uid, data.kind, data.requestId));
exports.exchangeLearningGems = gemCallable((service, uid, data) => service.exchange(uid, data.points, data.requestId));
//# sourceMappingURL=gem-callables.js.map