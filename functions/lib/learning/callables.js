"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.repairLearningXpSummary = exports.reconcileLearningXp = exports.getLearningXpSummary = exports.requestLearningErase = exports.submitVerifiedLearningAttempt = exports.beginVerifiedLearningAttempt = exports.enrollLearningCourse = exports.getLearningSession = void 0;
const https_1 = require("firebase-functions/v2/https");
const attempt_token_1 = require("./attempt-token");
const environment_1 = require("./environment");
const service_1 = require("./service");
function learningCallable(operation) {
    return (0, https_1.onCall)({ region: environment_1.learningTarget.region, cors: /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/ }, async (request) => {
        try {
            (0, environment_1.assertLearningEnvironment)(process.env);
            (0, service_1.actorOf)(request.auth);
            const keys = (0, attempt_token_1.learningKeys)(process.env.PEERSWAP_LEARNING_ACTIVE_KEY, process.env.PEERSWAP_LEARNING_KEYS);
            return await (0, service_1.createLearningService)((0, environment_1.learningDatabase)(), keys, {
                xpActivation: (0, environment_1.learningXpActivation)(process.env),
            })[operation](request);
        }
        catch (error) {
            if (error instanceof https_1.HttpsError)
                throw error;
            throw (0, environment_1.learningError)("unavailable", "backend");
        }
    });
}
exports.getLearningSession = learningCallable("getSession");
exports.enrollLearningCourse = learningCallable("enroll");
exports.beginVerifiedLearningAttempt = learningCallable("begin");
exports.submitVerifiedLearningAttempt = learningCallable("submit");
exports.requestLearningErase = learningCallable("erase");
exports.getLearningXpSummary = learningCallable("getXp");
exports.reconcileLearningXp = learningCallable("reconcileXp");
exports.repairLearningXpSummary = learningCallable("repairXp");
//# sourceMappingURL=callables.js.map