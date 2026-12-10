"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resumePublic = exports.resumeSetPublic = exports.resumeRemoveFile = exports.resumeDownload = exports.resumeUpload = exports.resumeSave = exports.resumeGet = void 0;
const https_1 = require("firebase-functions/v2/https");
const environment_1 = require("../learning/environment");
const service_1 = require("../learning/service");
const service_2 = require("./service");
// Emulator-only, like Classroom: the exact Learning emulator binding. Production needs a
// separate decision.
function callable(run) {
    return (0, https_1.onCall)({ region: environment_1.learningTarget.region, cors: environment_1.learningCors }, async ({ auth, data }) => {
        try {
            (0, environment_1.assertLearningEnvironment)(process.env);
            return await run((0, service_2.createResumeService)((0, environment_1.learningDatabase)()), data, () => (0, service_1.actorOf)(auth, false).uid);
        }
        catch (error) {
            if (error instanceof https_1.HttpsError)
                throw error;
            throw (0, environment_1.learningError)("unavailable", "backend");
        }
    });
}
exports.resumeGet = callable((s, _, uid) => s.get(uid()));
exports.resumeSave = callable((s, data, uid) => s.save(uid(), data));
exports.resumeUpload = callable((s, data, uid) => s.upload(uid(), data));
exports.resumeDownload = callable((s, _, uid) => s.download(uid()));
exports.resumeRemoveFile = callable((s, _, uid) => s.removeFile(uid()));
exports.resumeSetPublic = callable((s, data, uid) => s.setPublic(uid(), data));
/** Public: reads a published resume by its link; no sign-in. */
exports.resumePublic = callable((s, data) => s.view(data));
//# sourceMappingURL=callables.js.map