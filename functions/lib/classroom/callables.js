"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.classroomAdminReports = exports.classroomEraseMine = exports.classroomReport = exports.classroomDeleteCancel = exports.classroomDelete = exports.classroomFileDiscard = exports.classroomFileGet = exports.classroomFileUpload = exports.classroomTemplateDelete = exports.classroomTemplateList = exports.classroomTemplateSave = exports.classroomNotificationsRead = exports.classroomNotifications = exports.classroomPostList = exports.classroomPostDelete = exports.classroomPostSave = exports.classroomAssignmentCopy = exports.classroomExportCsv = exports.classroomGradebook = exports.classroomComment = exports.classroomReview = exports.classroomReviewQueue = exports.classroomSubmissionGet = exports.classroomUnsubmit = exports.classroomTurnIn = exports.classroomDraftSave = exports.classroomAssignmentGet = exports.classroomAssignmentList = exports.classroomAssignmentState = exports.classroomAssignmentSave = exports.classroomLearningAccess = exports.classroomTeacherRequests = exports.classroomTeacherRequest = exports.classroomSetTeacher = exports.classroomInviteCoteacher = exports.classroomGet = exports.classroomListMine = exports.classroomSimilarity = exports.classroomAttendanceList = exports.classroomAttendanceSave = exports.classroomSetClassOnly = exports.classroomMemberAction = exports.classroomLeave = exports.classroomJoin = exports.classroomPreviewJoin = exports.classroomRestore = exports.classroomArchive = exports.classroomRotateCode = exports.classroomUpdate = exports.classroomCreate = void 0;
exports.classroomPurge = exports.classroomAdminAudit = exports.classroomAdminResolve = exports.classroomAdminFreeze = void 0;
exports.assertClassroomEnvironment = assertClassroomEnvironment;
const https_1 = require("firebase-functions/v2/https");
const scheduler_1 = require("firebase-functions/v2/scheduler");
const environment_1 = require("../learning/environment");
const service_1 = require("../learning/service");
const policy_1 = require("./policy");
const service_2 = require("./service");
const work_1 = require("./work");
const extras_1 = require("./extras");
const files_1 = require("./files");
const safety_1 = require("./safety");
const class_only_1 = require("./class-only");
const attendance_1 = require("./attendance");
const similarity_1 = require("./similarity");
const claims_1 = require("../learning/claims");
/** Runs a Classroom action, then refreshes class-only protection for the group it touched. */
async function guarded(data, action) {
    const result = await action;
    const classId = result?.classId ?? data?.classId;
    await (0, class_only_1.syncIfShielded)((0, environment_1.learningDatabase)(), { classId });
    return result;
}
// Classroom ("Guruh") callables, phase 1. Emulator-only: the exact Learning emulator binding
// plus the server flag PEERSWAP_CLASSROOM=true. Production needs a separate decision.
function assertClassroomEnvironment(env) {
    (0, environment_1.assertLearningEnvironment)(env);
    if (env.PEERSWAP_CLASSROOM !== "true")
        throw (0, policy_1.classroomError)("failed-precondition", "disabled");
}
function classroomCallable(run) {
    return (0, https_1.onCall)({ region: environment_1.learningTarget.region, cors: environment_1.learningCors }, async (request) => {
        try {
            assertClassroomEnvironment(process.env);
            const { uid } = (0, service_1.actorOf)(request.auth, false);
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
exports.classroomArchive = classroomCallable((s, uid, data) => guarded(data, s.archive(uid, data)));
exports.classroomRestore = classroomCallable((s, uid, data) => guarded(data, s.restore(uid, data)));
exports.classroomPreviewJoin = classroomCallable((s, uid, data) => s.previewJoin(uid, data));
exports.classroomJoin = classroomCallable((s, uid, data) => guarded(data, s.join(uid, data)));
exports.classroomLeave = classroomCallable((s, uid, data) => guarded(data, s.leave(uid, data)));
exports.classroomMemberAction = classroomCallable((s, uid, data) => guarded(data, s.memberAction(uid, data)));
/** Phase 6: class-only mode (owner only); students are re-synced inside. */
exports.classroomSetClassOnly = classroomCallable((_s, uid, data) => (0, class_only_1.setClassOnly)((0, environment_1.learningDatabase)(), uid, data));
/** Phase 7: attendance (teachers save; everyone lists) and similarity hints (teachers). */
exports.classroomAttendanceSave = classroomCallable((_s, uid, data) => (0, attendance_1.saveAttendance)((0, environment_1.learningDatabase)(), uid, data));
exports.classroomAttendanceList = classroomCallable((_s, uid, data) => (0, attendance_1.listAttendance)((0, environment_1.learningDatabase)(), uid, data));
exports.classroomSimilarity = classroomCallable((_s, uid, data) => (0, similarity_1.checkSimilarity)((0, environment_1.learningDatabase)(), uid, data));
exports.classroomListMine = classroomCallable((s, uid) => s.listMine(uid));
exports.classroomGet = classroomCallable((s, uid, data) => s.get(uid, data));
exports.classroomInviteCoteacher = classroomCallable((s, uid, data) => s.inviteCoteacher(uid, data));
/** D1: only a server-set `admin` custom claim may approve teachers in the pilot. */
exports.classroomSetTeacher = classroomCallable((s, uid, data, request) => s.setTeacher({ uid, isAdmin: request.auth?.token.admin === true }, data));
/** Pilot readiness: a user asks to teach; admins list the requests and decide with setTeacher. */
exports.classroomTeacherRequest = classroomCallable((s, uid, data) => s.requestTeacher(uid, data));
exports.classroomTeacherRequests = classroomCallable((s, _uid, data, request) => s.teacherRequests({ isAdmin: request.auth?.token.admin === true }, data));
/** CLAIMS_PLAN.md option 3: moderators grant, revoke and list Learning access (`learningPilot`). */
exports.classroomLearningAccess = classroomCallable((_s, uid, data, request) => (0, claims_1.learningAccess)((0, environment_1.learningAuth)(), (0, environment_1.learningDatabase)(), { uid, isAdmin: request.auth?.token.admin === true }, data));
function workCallable(run) {
    return (0, https_1.onCall)({ region: environment_1.learningTarget.region, cors: environment_1.learningCors }, async (request) => {
        try {
            assertClassroomEnvironment(process.env);
            const { uid } = (0, service_1.actorOf)(request.auth, false);
            return await run((0, work_1.createClassroomWorkService)((0, environment_1.learningDatabase)()), uid, request.data);
        }
        catch (error) {
            if (error instanceof https_1.HttpsError)
                throw error;
            throw (0, policy_1.classroomError)("unavailable", "backend");
        }
    });
}
// Phase 2: practical tasks, student work and human review.
exports.classroomAssignmentSave = workCallable((s, uid, data) => s.save(uid, data));
exports.classroomAssignmentState = workCallable((s, uid, data) => s.setState(uid, data));
exports.classroomAssignmentList = workCallable((s, uid, data) => s.list(uid, data));
exports.classroomAssignmentGet = workCallable((s, uid, data) => s.get(uid, data));
exports.classroomDraftSave = workCallable((s, uid, data) => s.saveDraft(uid, data));
exports.classroomTurnIn = workCallable((s, uid, data) => s.turnIn(uid, data));
exports.classroomUnsubmit = workCallable((s, uid, data) => s.unsubmit(uid, data));
exports.classroomSubmissionGet = workCallable((s, uid, data) => s.submission(uid, data));
exports.classroomReviewQueue = workCallable((s, uid, data) => s.queue(uid, data));
exports.classroomReview = workCallable((s, uid, data) => s.review(uid, data));
exports.classroomComment = workCallable((s, uid, data) => s.comment(uid, data));
// Phase 4: grading, gradebook, CSV export (Pro) and copying tasks.
exports.classroomGradebook = workCallable((s, uid, data) => s.gradebook(uid, data));
exports.classroomExportCsv = workCallable((s, uid, data) => s.exportCsv(uid, data));
exports.classroomAssignmentCopy = workCallable((s, uid, data) => s.copy(uid, data));
function extrasCallable(run) {
    return (0, https_1.onCall)({ region: environment_1.learningTarget.region, cors: environment_1.learningCors }, async (request) => {
        try {
            assertClassroomEnvironment(process.env);
            const { uid } = (0, service_1.actorOf)(request.auth, false);
            return await run((0, extras_1.createClassroomExtrasService)((0, environment_1.learningDatabase)()), uid, request.data);
        }
        catch (error) {
            if (error instanceof https_1.HttpsError)
                throw error;
            throw (0, policy_1.classroomError)("unavailable", "backend");
        }
    });
}
// Phase 4: announcements and materials, the Classroom notification inbox, and templates.
exports.classroomPostSave = extrasCallable((s, uid, data) => s.savePost(uid, data));
exports.classroomPostDelete = extrasCallable((s, uid, data) => s.deletePost(uid, data));
exports.classroomPostList = extrasCallable((s, uid, data) => s.listPosts(uid, data));
exports.classroomNotifications = extrasCallable((s, uid) => s.notifications(uid));
exports.classroomNotificationsRead = extrasCallable((s, uid, data) => s.markRead(uid, data));
exports.classroomTemplateSave = extrasCallable((s, uid, data) => s.saveTemplate(uid, data));
exports.classroomTemplateList = extrasCallable((s, uid) => s.listTemplates(uid));
exports.classroomTemplateDelete = extrasCallable((s, uid, data) => s.deleteTemplate(uid, data));
function fileCallable(run) {
    return (0, https_1.onCall)({ region: environment_1.learningTarget.region, cors: environment_1.learningCors }, async (request) => {
        try {
            assertClassroomEnvironment(process.env);
            const { uid } = (0, service_1.actorOf)(request.auth, false);
            return await run((0, files_1.createClassroomFileService)((0, environment_1.learningDatabase)()), uid, request.data);
        }
        catch (error) {
            if (error instanceof https_1.HttpsError)
                throw error;
            throw (0, policy_1.classroomError)("unavailable", "backend");
        }
    });
}
// Phase 5: file attachments (backend-only storage, download through a checked callable).
exports.classroomFileUpload = fileCallable((s, uid, data) => s.upload(uid, data));
exports.classroomFileGet = fileCallable((s, uid, data) => s.read(uid, data));
exports.classroomFileDiscard = fileCallable((s, uid, data) => s.discard(uid, data));
function safetyCallable(run) {
    return (0, https_1.onCall)({ region: environment_1.learningTarget.region, cors: environment_1.learningCors }, async (request) => {
        try {
            assertClassroomEnvironment(process.env);
            const { uid } = (0, service_1.actorOf)(request.auth, false);
            return await run((0, safety_1.createClassroomSafetyService)((0, environment_1.learningDatabase)()), uid, request.data, request);
        }
        catch (error) {
            if (error instanceof https_1.HttpsError)
                throw error;
            throw (0, policy_1.classroomError)("unavailable", "backend");
        }
    });
}
const adminOf = (uid, request) => ({
    uid,
    isAdmin: request.auth?.token.admin === true,
});
// Phase 5: delete and restore, reporting, the admin freeze and audit read, and erasure.
exports.classroomDelete = safetyCallable((s, uid, data, request) => guarded(data, s.deleteGroup(uid, data, request.auth?.token.auth_time)));
exports.classroomDeleteCancel = safetyCallable((s, uid, data) => guarded(data, s.cancelDelete(uid, data)));
exports.classroomReport = safetyCallable((s, uid, data) => s.report(uid, data));
exports.classroomEraseMine = safetyCallable((s, uid, data, request) => s.eraseMine(uid, data, request.auth?.token.auth_time));
exports.classroomAdminReports = safetyCallable((s, uid, data, request) => s.adminReports(adminOf(uid, request).isAdmin, data));
exports.classroomAdminFreeze = safetyCallable((s, uid, data, request) => guarded(data, s.adminFreeze(adminOf(uid, request), data)));
exports.classroomAdminResolve = safetyCallable((s, uid, data, request) => s.adminResolve(adminOf(uid, request), data));
exports.classroomAdminAudit = safetyCallable((s, uid, data, request) => s.adminAudit(adminOf(uid, request).isAdmin, data));
/**
 * Daily purge (groups past their 30 days, stale uploads). It does nothing unless the Classroom
 * emulator environment and flag are present, so it never touches a real project.
 */
exports.classroomPurge = (0, scheduler_1.onSchedule)({ schedule: "every day 03:30", timeZone: "Asia/Tashkent", region: environment_1.learningTarget.region }, async () => {
    try {
        assertClassroomEnvironment(process.env);
    }
    catch {
        return;
    }
    await (0, safety_1.createClassroomSafetyService)((0, environment_1.learningDatabase)()).purgeDue();
});
//# sourceMappingURL=callables.js.map