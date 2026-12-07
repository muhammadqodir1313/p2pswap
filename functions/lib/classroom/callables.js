"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.classroomSetTeacher = exports.classroomGet = exports.classroomListMine = exports.classroomMemberAction = exports.classroomLeave = exports.classroomJoin = exports.classroomPreviewJoin = exports.classroomRestore = exports.classroomArchive = exports.classroomRotateCode = exports.classroomUpdate = exports.classroomCreate = void 0;
exports.assertClassroomEnvironment = assertClassroomEnvironment;
const https_1 = require("firebase-functions/v2/https");
const environment_1 = require("../learning/environment");
const service_1 = require("../learning/service");
const policy_1 = require("./policy");
const service_2 = require("./service");
// Classroom ("Guruh") callables, phase 1. Emulator-only: the exact Learning emulator binding
// plus the server flag PEERSWAP_CLASSROOM=true. Production needs a separate decision.
function assertClassroomEnvironment(env) {
    (0, environment_1.assertLearningEnvironment)(env);
    if (env.PEERSWAP_CLASSROOM !== "true")
        throw (0, policy_1.classroomError)("failed-precondition", "disabled");
}
function classroomCallable(run) {
    return (0, https_1.onCall)({ region: environment_1.learningTarget.region, cors: /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/ }, async (request) => {
        try {
            assertClassroomEnvironment(process.env);
            const { uid } = (0, service_1.actorOf)(request.auth);
            return await run((0, service_2.createClassroomService)((0, environment_1.learningDatabase)()), uid, request.data, request);
        }
        catch (error) {
            if (error instanceof https_1.HttpsError)
                throw error;
            throw (0, policy_1.classroomError)("unavailable", "backend");
        }
    });
}
exports.classroomCreate = classroomCallable((s, uid, data) => s.create(uid, data));
exports.classroomUpdate = classroomCallable((s, uid, data) => s.update(uid, data));
exports.classroomRotateCode = classroomCallable((s, uid, data) => s.rotateCode(uid, data));
exports.classroomArchive = classroomCallable((s, uid, data) => s.archive(uid, data));
exports.classroomRestore = classroomCallable((s, uid, data) => s.restore(uid, data));
exports.classroomPreviewJoin = classroomCallable((s, uid, data) => s.previewJoin(uid, data));
exports.classroomJoin = classroomCallable((s, uid, data) => s.join(uid, data));
exports.classroomLeave = classroomCallable((s, uid, data) => s.leave(uid, data));
exports.classroomMemberAction = classroomCallable((s, uid, data) => s.memberAction(uid, data));
exports.classroomListMine = classroomCallable((s, uid) => s.listMine(uid));
exports.classroomGet = classroomCallable((s, uid, data) => s.get(uid, data));
/** D1: only a server-set `admin` custom claim may approve teachers in the pilot. */
exports.classroomSetTeacher = classroomCallable((s, uid, data, request) => s.setTeacher({ uid, isAdmin: request.auth?.token.admin === true }, data));
//# sourceMappingURL=callables.js.map