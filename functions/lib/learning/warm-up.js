"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.warmLearning = warmLearning;
const attempt_token_1 = require("./attempt-token");
const environment_1 = require("./environment");
const service_1 = require("./service");
const v2_service_1 = require("./v2-service");
/**
 * Runs the reads of a page's first two callables, getLearningSession and getLearningV2, for a
 * learner who does not exist. On a new Firestore connection the first read of each kind is about
 * a second slower, so a read of some other document does not help. Both services refuse the
 * missing profile after reading: nothing is written. About 26 document reads.
 */
async function warmLearning(db = (0, environment_1.learningDatabase)()) {
    const uid = "warm-up";
    const auth = {
        uid,
        token: {
            sub: uid,
            aud: environment_1.learningProject,
            iss: `https://securetoken.google.com/${environment_1.learningProject}`,
            learningPilot: true,
            firebase: { sign_in_provider: "custom", identities: {} },
        },
    };
    const keys = (0, attempt_token_1.learningKeys)(process.env.PEERSWAP_LEARNING_ACTIVE_KEY, process.env.PEERSWAP_LEARNING_KEYS);
    await Promise.allSettled([
        (0, service_1.createLearningService)(db, keys).getSession({ auth, data: {} }),
        (0, v2_service_1.createLearningV2Service)(db, keys).get({ auth, data: { generation: "0".repeat(32) } }),
    ]);
}
//# sourceMappingURL=warm-up.js.map