"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.markLearningV2 = exports.cancelLearningV2 = exports.submitLearningV2 = exports.beginLearningV2 = exports.enrollLearningV2 = exports.getLearningV2 = void 0;
const https_1 = require("firebase-functions/v2/https");
const attempt_token_1 = require("./attempt-token");
const environment_1 = require("./environment");
const service_1 = require("./service");
const v2_service_1 = require("./v2-service");
function v2Callable(operation) {
    return (0, https_1.onCall)({ region: environment_1.learningTarget.region, cors: /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/ }, async (request) => {
        try {
            (0, environment_1.assertLearningEnvironment)(process.env);
            if (process.env.PEERSWAP_LEARNING_V2 !== "true")
                throw (0, environment_1.learningError)("failed-precondition", "learning_v2");
            (0, service_1.actorOf)(request.auth);
            const keys = (0, attempt_token_1.learningKeys)(process.env.PEERSWAP_LEARNING_ACTIVE_KEY, process.env.PEERSWAP_LEARNING_KEYS);
            return await (0, v2_service_1.createLearningV2Service)((0, environment_1.learningDatabase)(), keys)[operation](request);
        }
        catch (error) {
            if (error instanceof https_1.HttpsError)
                throw error;
            throw (0, environment_1.learningError)("unavailable", "backend");
        }
    });
}
exports.getLearningV2 = v2Callable("get");
exports.enrollLearningV2 = v2Callable("enroll");
exports.beginLearningV2 = v2Callable("begin");
exports.submitLearningV2 = v2Callable("submit");
exports.cancelLearningV2 = v2Callable("cancel");
exports.markLearningV2 = v2Callable("mark");
//# sourceMappingURL=v2-callables.js.map