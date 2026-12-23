"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.classroomPreviewJoin = exports.classroomMemberAction = exports.classroomListMine = exports.classroomLearningAccess = exports.classroomLeave = exports.classroomJoin = exports.classroomGet = exports.classroomCreate = exports.classroomUnsubmit = exports.classroomTurnIn = exports.classroomSubmissionGet = exports.classroomReviewQueue = exports.classroomReview = exports.classroomDraftSave = exports.classroomComment = exports.classroomAssignmentState = exports.classroomAssignmentSave = exports.classroomAssignmentList = exports.classroomAssignmentGet = exports.classroomAttendanceSave = exports.classroomAttendanceList = exports.classroomArchive = exports.resumeUpload = exports.resumeSetPublic = exports.resumeSave = exports.resumeRemoveFile = exports.resumePublic = exports.resumeGet = exports.resumeDownload = exports.submitLearningCtfFlag = exports.getLearningCtf = exports.spendLearningGems = exports.getLearningGems = exports.exchangeLearningGems = exports.claimLearningGems = exports.warmLearning = exports.markLearningV2 = exports.cancelLearningV2 = exports.submitLearningV2 = exports.beginLearningV2 = exports.enrollLearningV2 = exports.getLearningV2 = exports.repairLearningXpSummary = exports.reconcileLearningXp = exports.getLearningXpSummary = exports.requestLearningErase = exports.submitVerifiedLearningAttempt = exports.beginVerifiedLearningAttempt = exports.enrollLearningCourse = exports.getLearningSession = void 0;
exports.completeSession = exports.PLAN_LIMITS = exports.confirmCalendarSessionAttendance = exports.getMyActivityCounts = exports.reportChatRequest = exports.acknowledgeChatNotification = exports.unblockChatUser = exports.blockChatUser = exports.cancelChatRequest = exports.rejectChatRequest = exports.acceptChatRequest = exports.createChatRequest = exports.deletePrivateMessage = exports.editPrivateMessage = exports.sendPrivateMessage = exports.initializeConversationReads = exports.markConversationRead = exports.exchangeSessionSignal = exports.classroomTeacherRequests = exports.classroomTeacherRequest = exports.classroomSimilarity = exports.classroomSetClassOnly = exports.classroomPurge = exports.classroomAdminAudit = exports.classroomAdminResolve = exports.classroomAdminFreeze = exports.classroomAdminReports = exports.classroomEraseMine = exports.classroomReport = exports.classroomDeleteCancel = exports.classroomDelete = exports.classroomFileDiscard = exports.classroomFileGet = exports.classroomFileUpload = exports.classroomTemplateDelete = exports.classroomTemplateList = exports.classroomTemplateSave = exports.classroomNotificationsRead = exports.classroomNotifications = exports.classroomPostList = exports.classroomPostDelete = exports.classroomPostSave = exports.classroomAssignmentCopy = exports.classroomExportCsv = exports.classroomGradebook = exports.classroomInviteCoteacher = exports.classroomUpdate = exports.classroomSetTeacher = exports.classroomRotateCode = exports.classroomRestore = void 0;
exports.accountDeletionSweep = exports.accountDeletionStatus = exports.accountDeletionCancel = exports.accountDeletionRequest = exports.adminResolveSession = exports.adminSetUserPlan = exports.cancelSubscription = exports.requestSubscriptionUpgrade = exports.autoResolveStaleSessions = exports.weeklyReset = exports.reportUser = exports.confirmSessionAttendance = exports.createSwapRequest = void 0;
exports.getChatDb = getChatDb;
exports.getDb = getDb;
exports.isCallerAdmin = isCallerAdmin;
exports.resolveSessionRoles = resolveSessionRoles;
exports.validateSessionForSettlement = validateSessionForSettlement;
exports.executeSessionSettlementTransaction = executeSessionSettlementTransaction;
exports.resolveAdminSession = resolveAdminSession;
const session_availability_1 = require("./session-availability");
const room_exchange_1 = require("./room-exchange");
const app_1 = require("firebase-admin/app");
const auth_1 = require("firebase-admin/auth");
const deletion_1 = require("./account/deletion");
const firestore_1 = require("firebase-admin/firestore");
const https_1 = require("firebase-functions/v2/https");
const scheduler_1 = require("firebase-functions/v2/scheduler");
const firebase_functions_1 = require("firebase-functions");
const node_crypto_1 = require("node:crypto");
const chat_1 = require("./chat");
const d4_qa_1 = require("./d4-qa");
const activity_counts_1 = require("./activity-counts");
var callables_1 = require("./learning/callables");
Object.defineProperty(exports, "getLearningSession", { enumerable: true, get: function () { return callables_1.getLearningSession; } });
Object.defineProperty(exports, "enrollLearningCourse", { enumerable: true, get: function () { return callables_1.enrollLearningCourse; } });
Object.defineProperty(exports, "beginVerifiedLearningAttempt", { enumerable: true, get: function () { return callables_1.beginVerifiedLearningAttempt; } });
Object.defineProperty(exports, "submitVerifiedLearningAttempt", { enumerable: true, get: function () { return callables_1.submitVerifiedLearningAttempt; } });
Object.defineProperty(exports, "requestLearningErase", { enumerable: true, get: function () { return callables_1.requestLearningErase; } });
Object.defineProperty(exports, "getLearningXpSummary", { enumerable: true, get: function () { return callables_1.getLearningXpSummary; } });
Object.defineProperty(exports, "reconcileLearningXp", { enumerable: true, get: function () { return callables_1.reconcileLearningXp; } });
Object.defineProperty(exports, "repairLearningXpSummary", { enumerable: true, get: function () { return callables_1.repairLearningXpSummary; } });
var v2_callables_1 = require("./learning/v2-callables");
Object.defineProperty(exports, "getLearningV2", { enumerable: true, get: function () { return v2_callables_1.getLearningV2; } });
Object.defineProperty(exports, "enrollLearningV2", { enumerable: true, get: function () { return v2_callables_1.enrollLearningV2; } });
Object.defineProperty(exports, "beginLearningV2", { enumerable: true, get: function () { return v2_callables_1.beginLearningV2; } });
Object.defineProperty(exports, "submitLearningV2", { enumerable: true, get: function () { return v2_callables_1.submitLearningV2; } });
Object.defineProperty(exports, "cancelLearningV2", { enumerable: true, get: function () { return v2_callables_1.cancelLearningV2; } });
Object.defineProperty(exports, "markLearningV2", { enumerable: true, get: function () { return v2_callables_1.markLearningV2; } });
// Not a callable: the host's own warm-up (functions/server.cjs).
var warm_up_1 = require("./learning/warm-up");
Object.defineProperty(exports, "warmLearning", { enumerable: true, get: function () { return warm_up_1.warmLearning; } });
var gem_callables_1 = require("./learning/gem-callables");
Object.defineProperty(exports, "claimLearningGems", { enumerable: true, get: function () { return gem_callables_1.claimLearningGems; } });
Object.defineProperty(exports, "exchangeLearningGems", { enumerable: true, get: function () { return gem_callables_1.exchangeLearningGems; } });
Object.defineProperty(exports, "getLearningGems", { enumerable: true, get: function () { return gem_callables_1.getLearningGems; } });
Object.defineProperty(exports, "spendLearningGems", { enumerable: true, get: function () { return gem_callables_1.spendLearningGems; } });
var ctf_callables_1 = require("./learning/ctf-callables");
Object.defineProperty(exports, "getLearningCtf", { enumerable: true, get: function () { return ctf_callables_1.getLearningCtf; } });
Object.defineProperty(exports, "submitLearningCtfFlag", { enumerable: true, get: function () { return ctf_callables_1.submitLearningCtfFlag; } });
var callables_2 = require("./resume/callables");
Object.defineProperty(exports, "resumeDownload", { enumerable: true, get: function () { return callables_2.resumeDownload; } });
Object.defineProperty(exports, "resumeGet", { enumerable: true, get: function () { return callables_2.resumeGet; } });
Object.defineProperty(exports, "resumePublic", { enumerable: true, get: function () { return callables_2.resumePublic; } });
Object.defineProperty(exports, "resumeRemoveFile", { enumerable: true, get: function () { return callables_2.resumeRemoveFile; } });
Object.defineProperty(exports, "resumeSave", { enumerable: true, get: function () { return callables_2.resumeSave; } });
Object.defineProperty(exports, "resumeSetPublic", { enumerable: true, get: function () { return callables_2.resumeSetPublic; } });
Object.defineProperty(exports, "resumeUpload", { enumerable: true, get: function () { return callables_2.resumeUpload; } });
var callables_3 = require("./classroom/callables");
Object.defineProperty(exports, "classroomArchive", { enumerable: true, get: function () { return callables_3.classroomArchive; } });
Object.defineProperty(exports, "classroomAttendanceList", { enumerable: true, get: function () { return callables_3.classroomAttendanceList; } });
Object.defineProperty(exports, "classroomAttendanceSave", { enumerable: true, get: function () { return callables_3.classroomAttendanceSave; } });
Object.defineProperty(exports, "classroomAssignmentGet", { enumerable: true, get: function () { return callables_3.classroomAssignmentGet; } });
Object.defineProperty(exports, "classroomAssignmentList", { enumerable: true, get: function () { return callables_3.classroomAssignmentList; } });
Object.defineProperty(exports, "classroomAssignmentSave", { enumerable: true, get: function () { return callables_3.classroomAssignmentSave; } });
Object.defineProperty(exports, "classroomAssignmentState", { enumerable: true, get: function () { return callables_3.classroomAssignmentState; } });
Object.defineProperty(exports, "classroomComment", { enumerable: true, get: function () { return callables_3.classroomComment; } });
Object.defineProperty(exports, "classroomDraftSave", { enumerable: true, get: function () { return callables_3.classroomDraftSave; } });
Object.defineProperty(exports, "classroomReview", { enumerable: true, get: function () { return callables_3.classroomReview; } });
Object.defineProperty(exports, "classroomReviewQueue", { enumerable: true, get: function () { return callables_3.classroomReviewQueue; } });
Object.defineProperty(exports, "classroomSubmissionGet", { enumerable: true, get: function () { return callables_3.classroomSubmissionGet; } });
Object.defineProperty(exports, "classroomTurnIn", { enumerable: true, get: function () { return callables_3.classroomTurnIn; } });
Object.defineProperty(exports, "classroomUnsubmit", { enumerable: true, get: function () { return callables_3.classroomUnsubmit; } });
Object.defineProperty(exports, "classroomCreate", { enumerable: true, get: function () { return callables_3.classroomCreate; } });
Object.defineProperty(exports, "classroomGet", { enumerable: true, get: function () { return callables_3.classroomGet; } });
Object.defineProperty(exports, "classroomJoin", { enumerable: true, get: function () { return callables_3.classroomJoin; } });
Object.defineProperty(exports, "classroomLeave", { enumerable: true, get: function () { return callables_3.classroomLeave; } });
Object.defineProperty(exports, "classroomLearningAccess", { enumerable: true, get: function () { return callables_3.classroomLearningAccess; } });
Object.defineProperty(exports, "classroomListMine", { enumerable: true, get: function () { return callables_3.classroomListMine; } });
Object.defineProperty(exports, "classroomMemberAction", { enumerable: true, get: function () { return callables_3.classroomMemberAction; } });
Object.defineProperty(exports, "classroomPreviewJoin", { enumerable: true, get: function () { return callables_3.classroomPreviewJoin; } });
Object.defineProperty(exports, "classroomRestore", { enumerable: true, get: function () { return callables_3.classroomRestore; } });
Object.defineProperty(exports, "classroomRotateCode", { enumerable: true, get: function () { return callables_3.classroomRotateCode; } });
Object.defineProperty(exports, "classroomSetTeacher", { enumerable: true, get: function () { return callables_3.classroomSetTeacher; } });
Object.defineProperty(exports, "classroomUpdate", { enumerable: true, get: function () { return callables_3.classroomUpdate; } });
Object.defineProperty(exports, "classroomInviteCoteacher", { enumerable: true, get: function () { return callables_3.classroomInviteCoteacher; } });
Object.defineProperty(exports, "classroomGradebook", { enumerable: true, get: function () { return callables_3.classroomGradebook; } });
Object.defineProperty(exports, "classroomExportCsv", { enumerable: true, get: function () { return callables_3.classroomExportCsv; } });
Object.defineProperty(exports, "classroomAssignmentCopy", { enumerable: true, get: function () { return callables_3.classroomAssignmentCopy; } });
Object.defineProperty(exports, "classroomPostSave", { enumerable: true, get: function () { return callables_3.classroomPostSave; } });
Object.defineProperty(exports, "classroomPostDelete", { enumerable: true, get: function () { return callables_3.classroomPostDelete; } });
Object.defineProperty(exports, "classroomPostList", { enumerable: true, get: function () { return callables_3.classroomPostList; } });
Object.defineProperty(exports, "classroomNotifications", { enumerable: true, get: function () { return callables_3.classroomNotifications; } });
Object.defineProperty(exports, "classroomNotificationsRead", { enumerable: true, get: function () { return callables_3.classroomNotificationsRead; } });
Object.defineProperty(exports, "classroomTemplateSave", { enumerable: true, get: function () { return callables_3.classroomTemplateSave; } });
Object.defineProperty(exports, "classroomTemplateList", { enumerable: true, get: function () { return callables_3.classroomTemplateList; } });
Object.defineProperty(exports, "classroomTemplateDelete", { enumerable: true, get: function () { return callables_3.classroomTemplateDelete; } });
Object.defineProperty(exports, "classroomFileUpload", { enumerable: true, get: function () { return callables_3.classroomFileUpload; } });
Object.defineProperty(exports, "classroomFileGet", { enumerable: true, get: function () { return callables_3.classroomFileGet; } });
Object.defineProperty(exports, "classroomFileDiscard", { enumerable: true, get: function () { return callables_3.classroomFileDiscard; } });
Object.defineProperty(exports, "classroomDelete", { enumerable: true, get: function () { return callables_3.classroomDelete; } });
Object.defineProperty(exports, "classroomDeleteCancel", { enumerable: true, get: function () { return callables_3.classroomDeleteCancel; } });
Object.defineProperty(exports, "classroomReport", { enumerable: true, get: function () { return callables_3.classroomReport; } });
Object.defineProperty(exports, "classroomEraseMine", { enumerable: true, get: function () { return callables_3.classroomEraseMine; } });
Object.defineProperty(exports, "classroomAdminReports", { enumerable: true, get: function () { return callables_3.classroomAdminReports; } });
Object.defineProperty(exports, "classroomAdminFreeze", { enumerable: true, get: function () { return callables_3.classroomAdminFreeze; } });
Object.defineProperty(exports, "classroomAdminResolve", { enumerable: true, get: function () { return callables_3.classroomAdminResolve; } });
Object.defineProperty(exports, "classroomAdminAudit", { enumerable: true, get: function () { return callables_3.classroomAdminAudit; } });
Object.defineProperty(exports, "classroomPurge", { enumerable: true, get: function () { return callables_3.classroomPurge; } });
Object.defineProperty(exports, "classroomSetClassOnly", { enumerable: true, get: function () { return callables_3.classroomSetClassOnly; } });
Object.defineProperty(exports, "classroomSimilarity", { enumerable: true, get: function () { return callables_3.classroomSimilarity; } });
Object.defineProperty(exports, "classroomTeacherRequest", { enumerable: true, get: function () { return callables_3.classroomTeacherRequest; } });
Object.defineProperty(exports, "classroomTeacherRequests", { enumerable: true, get: function () { return callables_3.classroomTeacherRequests; } });
const d4Qa = (0, d4_qa_1.d4QaEnvironment)(process.env);
const app = d4Qa
    ? (0, app_1.initializeApp)({
        projectId: "demo-peerswap-d4-qa",
        // Emulator-only owner token, never an ADC/service-account credential.
        credential: { getAccessToken: async () => ({ access_token: "owner", expires_in: 3600 }) },
    })
    : (0, app_1.initializeApp)();
if (d4Qa)
    (0, d4_qa_1.assertD4QaIdentity)(app.options.projectId);
// Target project database id
const databaseId = process.env.FIRESTORE_DATABASE_ID || "ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1";
/** Both chat and legacy callables share one fail-closed database selector. */
function getChatDb() {
    return getDb();
}
function chatCallable(operation) {
    return (0, https_1.onCall)({ cors: true }, (request) => {
        // Fail before obtaining a database handle. Emulator, or peerswap-staging behind its own switch.
        // Fail before obtaining a database handle. No production enable switch in Phase 2.
        if (!(0, chat_1.chatEmulatorWritesEnabled)() && !(0, chat_1.chatStagingWritesEnabled)()) {
            throw new https_1.HttpsError("failed-precondition", "Chat so‘rovlari hozircha yoqilmagan.");
        }
        return (0, chat_1.createChatService)(getChatDb(), { enabled: true })(operation, request);
    });
}
exports.exchangeSessionSignal = (0, https_1.onCall)({ cors: true }, (request) => {
    if (!request.auth)
        throw new https_1.HttpsError("unauthenticated", "Avval hisobingizga kiring.");
    if (!(0, chat_1.chatEmulatorWritesEnabled)())
        throw new https_1.HttpsError("failed-precondition", "Sinov xonasi yopiq.");
    (0, room_exchange_1.assertRoomIdentity)(request.auth.uid, request.auth.token, process.env.GCLOUD_PROJECT);
    return (0, room_exchange_1.roomExchange)(getChatDb(), request.auth.uid, request.data, Date.now, request.auth.token.exp * 1000);
});
exports.markConversationRead = chatCallable("read");
exports.initializeConversationReads = chatCallable("initialize");
exports.sendPrivateMessage = chatCallable("send");
exports.editPrivateMessage = chatCallable("edit");
exports.deletePrivateMessage = chatCallable("delete");
exports.createChatRequest = chatCallable("create");
exports.acceptChatRequest = chatCallable("accept");
exports.rejectChatRequest = chatCallable("reject");
exports.cancelChatRequest = chatCallable("cancel");
exports.blockChatUser = chatCallable("block");
exports.unblockChatUser = chatCallable("unblock");
exports.acknowledgeChatNotification = chatCallable("acknowledge");
exports.reportChatRequest = chatCallable("report");
exports.getMyActivityCounts = (0, https_1.onCall)({
    region: activity_counts_1.activityRegion,
    cors: ["http://127.0.0.1:3000"],
    timeoutSeconds: 8,
    maxInstances: 2,
    concurrency: 4,
}, async (request) => {
    if (!request.auth)
        throw new https_1.HttpsError("unauthenticated", "Avval hisobingizga kiring.");
    (0, activity_counts_1.validateActivityInput)(request.data);
    if (!(0, chat_1.chatEmulatorWritesEnabled)() ||
        !(0, activity_counts_1.activityEnvironment)(process.env, app.options.projectId, request.rawRequest.headers.host)) {
        throw new https_1.HttpsError("failed-precondition", "Activity counters are disabled.");
    }
    (0, room_exchange_1.assertRoomIdentity)(request.auth.uid, request.auth.token, activity_counts_1.activityProject);
    return (0, activity_counts_1.admitActivityRead)(request.auth.uid, async () => {
        const db = getChatDb();
        if (db.databaseId !== "(default)") {
            throw new https_1.HttpsError("failed-precondition", "Unexpected activity database.");
        }
        return (0, activity_counts_1.readActivityCounts)(db, request.auth.uid);
    });
});
function getDb() {
    if (d4Qa) {
        (0, d4_qa_1.d4QaEnvironment)(process.env);
        const db = (0, firestore_1.getFirestore)(app);
        (0, d4_qa_1.assertD4QaIdentity)(app.options.projectId, db.databaseId);
        return db;
    }
    // Emulator fixtures deliberately use the default demo database, never the production named DB.
    if (process.env.FIRESTORE_EMULATOR_HOST) {
        if (!process.env.GCLOUD_PROJECT?.startsWith("demo-") ||
            !/^(127\.0\.0\.1|localhost):\d+$/.test(process.env.FIRESTORE_EMULATOR_HOST)) {
            throw new Error("Firestore emulator access requires a loopback host and a demo project.");
        }
        return (0, firestore_1.getFirestore)(app);
    }
    // The staging project (docs/deploy-plan/) has only the default database.
    if (process.env.PEERSWAP_LEARNING_TARGET === "staging" &&
        app.options.projectId === "peerswap-staging" &&
        databaseId === "(default)")
        return (0, firestore_1.getFirestore)(app);
    if (databaseId !== "ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1") {
        throw new https_1.HttpsError("failed-precondition", "Ma’lumotlar bazasi sozlamasi noto‘g‘ri.");
    }
    return (0, firestore_1.getFirestore)(app, databaseId);
}
// Keep the callable name so older clients receive the MVP-1 rejection.
exports.confirmCalendarSessionAttendance = (0, https_1.onCall)({ cors: true }, (request) => {
    (0, session_availability_1.requireSessionMutationAvailability)(request.auth);
});
// Plan weekly limits
exports.PLAN_LIMITS = {
    free: 3,
    premium: 15,
    pro: Infinity,
};
// Server-controlled administrator emails bootstrap list
const ADMIN_EMAILS = new Set(["farhodjonovichm1301@gmail.com"]);
/**
 * Server-side Admin Verification Helper
 * Strictly verifies admin authorization using server-controlled custom claims,
 * the admins collection document, or verified owner email fallback.
 * Automatically bootstraps admins/{uid} document for verified initial admins
 * to ensure consistency with Firestore Security Rules.
 */
async function isCallerAdmin(auth, db) {
    if (!auth)
        return false;
    // 1. Custom token claim (primary server-controlled role)
    if (auth.token?.admin === true)
        return true;
    // 2. Admins collection document (server-controlled UID list)
    try {
        const adminDoc = await db.collection("admins").doc(auth.uid).get();
        if (adminDoc.exists)
            return true;
    }
    catch {
        // ignore
    }
    // 3. Server-controlled admin UID environment variable
    const adminUidsEnv = process.env.ADMIN_UIDS;
    if (adminUidsEnv) {
        const uids = adminUidsEnv.split(",").map((s) => s.trim());
        if (uids.includes(auth.uid))
            return true;
    }
    // 4. Initial admin bootstrap: verified email in server-controlled ADMIN_EMAILS set.
    // Auto-provisions admins/{uid} doc so Firestore Rules' exists(/admins/$(auth.uid))
    // immediately evaluates to true across client queries without split-brain authorization.
    if (auth.token?.email &&
        auth.token?.email_verified === true &&
        ADMIN_EMAILS.has(auth.token.email)) {
        try {
            await db.collection("admins").doc(auth.uid).set({
                uid: auth.uid,
                email: auth.token.email,
                role: "super_admin",
                bootstrapped_at: new Date().toISOString(),
            }, { merge: true });
        }
        catch (err) {
            firebase_functions_1.logger.warn("Could not auto-bootstrap admin document for verified admin email:", err);
        }
        return true;
    }
    return false;
}
/**
 * Resolves and validates participant roles for swap requests.
 * Strictly guarantees that learner and teacher map only to the two participants
 * and preserves direction (normal or inverted).
 */
function resolveSessionRoles(callerUid, partnerId, learnerId, teacherId) {
    if (!partnerId || typeof partnerId !== "string" || !partnerId.trim()) {
        throw new https_1.HttpsError("invalid-argument", "Hamkor (partnerId) tanlanishi shart.");
    }
    if (partnerId === callerUid) {
        throw new https_1.HttpsError("invalid-argument", "O‘zingizga o‘zingiz so‘rov yubora olmaysiz.");
    }
    let finalLearnerId = callerUid;
    let finalTeacherId = partnerId;
    if (learnerId !== undefined || teacherId !== undefined) {
        const validNormal = learnerId === callerUid && teacherId === partnerId;
        const validInverted = learnerId === partnerId && teacherId === callerUid;
        if (validNormal) {
            finalLearnerId = callerUid;
            finalTeacherId = partnerId;
        }
        else if (validInverted) {
            finalLearnerId = partnerId;
            finalTeacherId = callerUid;
        }
        else {
            throw new https_1.HttpsError("invalid-argument", "O‘quvchi va o‘qituvchi faqat dars ishtirokchilari (so‘rov yuboruvchi va hamkor) bo‘lishi shart.");
        }
    }
    return { learnerId: finalLearnerId, teacherId: finalTeacherId };
}
/**
 * Validates session lifecycle status and participant role integrity for settlement.
 * Enforces status prerequisites (must be 'accepted', cannot be pending, cancelled, or disputed),
 * and verifies learner and teacher match the legitimate participants.
 */
function validateSessionForSettlement(session) {
    // Status validation: cannot settle pending, cancelled, or disputed sessions
    if (session.status === "pending") {
        throw new https_1.HttpsError("failed-precondition", "Kutilayotgan (pending) dars so‘rovi bo‘yicha davomat tasdiqlab bo‘lmaydi. Avval hamkor so‘rovni qabul qilishi shart.");
    }
    if (session.status === "cancelled") {
        throw new https_1.HttpsError("failed-precondition", "Bekor qilingan dars bo‘yicha davomat tasdiqlab bo‘lmaydi.");
    }
    if (session.status === "disputed" || session.no_show === true) {
        throw new https_1.HttpsError("failed-precondition", "Nizoli yoki no-show belgilangan dars bo‘yicha hisob-kitob qilib bo‘lmaydi.");
    }
    if (session.status !== "accepted") {
        throw new https_1.HttpsError("failed-precondition", `Faqat qabul qilingan (accepted) mashg‘ulotlar bo‘yicha hisob-kitob qilish mumkin (Joriy holat: ${session.status || "noma'lum"}).`);
    }
    const reqId = session.requester_id;
    const partId = session.partner_id;
    if (!reqId ||
        !partId ||
        typeof reqId !== "string" ||
        typeof partId !== "string" ||
        reqId === partId) {
        throw new https_1.HttpsError("invalid-argument", "Sessiya ishtirokchilari identifikatori noto‘g‘ri yoki to‘liq emas.");
    }
    // Preserve intended lesson direction:
    let learnerId = session.learner_id;
    let teacherId = session.teacher_id;
    if (!learnerId || !teacherId) {
        learnerId = learnerId || reqId;
        teacherId = teacherId || partId;
    }
    if (typeof learnerId !== "string" || typeof teacherId !== "string" || learnerId === teacherId) {
        throw new https_1.HttpsError("invalid-argument", "Sessiyada o‘quvchi yoki o‘qituvchi identifikatori noto‘g‘ri.");
    }
    // Strictly enforce that learner and teacher must map exactly to the two legitimate participants
    const isNormalDirection = learnerId === reqId && teacherId === partId;
    const isInvertedDirection = learnerId === partId && teacherId === reqId;
    if (!isNormalDirection && !isInvertedDirection) {
        throw new https_1.HttpsError("invalid-argument", "O‘quvchi va o‘qituvchi ushbu darsning haqiqiy ishtirokchilariga mos kelishi shart.");
    }
    return { learnerId, teacherId, reqId, partId };
}
/**
 * Helper to execute session confirmation and atomic completion transaction.
 * Deducts 1 PeerPoint from the learner, adds 1 to the teacher, sets status to 'completed'.
 * Strictly idempotent: will never deduct/add twice.
 * Concurrency-safe: simultaneous participant confirmations execute within the Firestore transaction,
 * ensuring no fully confirmed session is left permanently unsettled.
 */
async function executeSessionSettlementTransaction(db, sessionId, callerUid, options) {
    (0, session_availability_1.requireSessionMutationAvailability)(callerUid ? { uid: callerUid } : undefined);
    const sessionRef = db.collection("swap_sessions").doc(sessionId);
    return db.runTransaction(async (transaction) => {
        const sessionSnap = await transaction.get(sessionRef);
        if (!sessionSnap.exists) {
            throw new https_1.HttpsError("not-found", `Sessiya topilmadi (ID: ${sessionId})`);
        }
        const session = sessionSnap.data() || {};
        const nowIso = new Date().toISOString();
        // 1. Idempotency Check: if already completed or settled, return immediately without duplicate transfer
        if (session.status === "completed" || session.is_settled === true) {
            return {
                success: true,
                alreadyCompleted: true,
                bothConfirmed: true,
                settled: true,
                message: "Sessiya allaqachon muvaffaqiyatli yakunlangan va ballar o‘tkazilgan.",
                status: "completed",
            };
        }
        // Status validation & participant role integrity check
        const { learnerId, teacherId } = validateSessionForSettlement(session);
        const isRequester = callerUid ? session.requester_id === callerUid : false;
        const isPartner = callerUid ? session.partner_id === callerUid : false;
        // Only actual participants may confirm attendance
        if (options?.confirmCallerAttendance) {
            if (!isRequester && !isPartner) {
                throw new https_1.HttpsError("permission-denied", "Faqat mashg‘ulotning haqiqiy ishtirokchilari davomatni tasdiqlashi mumkin.");
            }
        }
        // Determine current confirmation status
        const reqConfirmed = options?.confirmCallerAttendance && isRequester ? true : session.requester_confirmed === true;
        const partConfirmed = options?.confirmCallerAttendance && isPartner ? true : session.partner_confirmed === true;
        // If not both confirmed yet, update caller's confirmation flag or fail completeSession
        if (!reqConfirmed || !partConfirmed) {
            if (options?.confirmCallerAttendance) {
                const updates = {
                    updated_at: nowIso,
                };
                if (isRequester) {
                    updates.requester_confirmed = true;
                    updates.requester_confirmed_at = nowIso;
                }
                else if (isPartner) {
                    updates.partner_confirmed = true;
                    updates.partner_confirmed_at = nowIso;
                }
                transaction.update(sessionRef, updates);
                return {
                    success: true,
                    alreadyCompleted: false,
                    bothConfirmed: false,
                    settled: false,
                    message: "Ishtirokingiz tasdiqlandi. Hamkor ham tasdiqlaganidan so‘ng PeerPointlar adolatli o‘tkaziladi.",
                };
            }
            else {
                // Direct completeSession call before dual confirmation
                throw new https_1.HttpsError("failed-precondition", "Dars hali ikkala ishtirokchi tomonidan to‘liq tasdiqlanmagan. Hisob-kitob amalga oshirilmadi.");
            }
        }
        // 2. Both participants have confirmed! Proceed to atomic settlement
        const learnerRef = db.collection("profiles").doc(learnerId);
        const teacherRef = db.collection("profiles").doc(teacherId);
        const [learnerSnap, teacherSnap] = await Promise.all([
            transaction.get(learnerRef),
            transaction.get(teacherRef),
        ]);
        if (!learnerSnap.exists) {
            throw new https_1.HttpsError("not-found", `O‘quvchi profili topilmadi (ID: ${learnerId})`);
        }
        if (!teacherSnap.exists) {
            throw new https_1.HttpsError("not-found", `O‘qituvchi profili topilmadi (ID: ${teacherId})`);
        }
        const learnerData = learnerSnap.data() || {};
        const teacherData = teacherSnap.data() || {};
        const learnerCoins = typeof learnerData.peercoins === "number" ? learnerData.peercoins : 0;
        const teacherCoins = typeof teacherData.peercoins === "number" ? teacherData.peercoins : 0;
        // 3. Reject if learner has 0 points
        if (learnerCoins <= 0) {
            throw new https_1.HttpsError("failed-precondition", "O‘quvchining balansi yetarli emas (0 PeerPoint). Darsni yakunlash uchun ball xarid qilish yoki o‘rgatish orqali ball to‘plash zarur.");
        }
        // 4. Atomic transaction mutations
        transaction.update(learnerRef, {
            peercoins: learnerCoins - 1,
            updated_at: nowIso,
        });
        transaction.update(teacherRef, {
            peercoins: teacherCoins + 1,
            updated_at: nowIso,
        });
        const sessionUpdates = {
            status: "completed",
            completed_at: nowIso,
            is_settled: true,
            settled_at: nowIso,
            points_transferred: 1,
            requester_confirmed: true,
            partner_confirmed: true,
            updated_at: nowIso,
        };
        if (options?.confirmCallerAttendance) {
            if (isRequester && !session.requester_confirmed) {
                sessionUpdates.requester_confirmed_at = nowIso;
            }
            if (isPartner && !session.partner_confirmed) {
                sessionUpdates.partner_confirmed_at = nowIso;
            }
        }
        transaction.update(sessionRef, sessionUpdates);
        // 5. Append ledger entry for audit trail
        const txRef = db.collection("point_transactions").doc();
        transaction.set(txRef, {
            id: txRef.id,
            session_id: sessionId,
            learner_id: learnerId,
            teacher_id: teacherId,
            points: 1,
            initiated_by: callerUid || "system",
            created_at: nowIso,
        });
        return {
            success: true,
            alreadyCompleted: false,
            bothConfirmed: true,
            settled: true,
            message: "Mashg‘ulot muvaffaqiyatli yakunlandi: O‘quvchidan 1 PeerPoint yechildi va O‘qituvchiga 1 PeerPoint o‘tkazildi.",
            status: "completed",
            learnerBalance: learnerCoins - 1,
            teacherBalance: teacherCoins + 1,
        };
    });
}
/**
 * 1. completeSession(sessionId): callable
 * Verifies both participants confirmed, runs Firestore transaction:
 * deducts 1 PeerPoint from learner, adds 1 to teacher, sets status "completed" and completed_at.
 * Idempotent (never pays twice), rejects if learner has 0 points.
 */
exports.completeSession = (0, https_1.onCall)({ cors: true }, async (request) => {
    (0, session_availability_1.requireSessionMutationAvailability)(request.auth);
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "Foydalanuvchi tizimga kirmagan.");
    }
    const { sessionId } = request.data || {};
    if (!sessionId || typeof sessionId !== "string") {
        throw new https_1.HttpsError("invalid-argument", "sessionId ko‘rsatilishi shart.");
    }
    const db = getDb();
    const sessionDoc = await db.collection("swap_sessions").doc(sessionId).get();
    if (!sessionDoc.exists) {
        throw new https_1.HttpsError("not-found", "Bunday mashg‘ulot topilmadi.");
    }
    const data = sessionDoc.data() || {};
    const callerUid = request.auth.uid;
    // Caller must be one of the participants or an admin
    const isParticipant = data.requester_id === callerUid || data.partner_id === callerUid;
    const isAdmin = await isCallerAdmin(request.auth, db);
    if (!isParticipant && !isAdmin) {
        throw new https_1.HttpsError("permission-denied", "Siz ushbu mashg‘ulot ishtirokchisi emassiz.");
    }
    return executeSessionSettlementTransaction(db, sessionId, callerUid);
});
/**
 * 2. Weekly limits: free = 3 lessons/week, premium = 15 PeerPoints/week, pro = unlimited.
 * Enforces atomic quota increment and strict participant role validation.
 */
exports.createSwapRequest = (0, https_1.onCall)({ cors: true }, async (request) => {
    (0, session_availability_1.requireSessionMutationAvailability)(request.auth);
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "Tizimga kirishingiz lozim.");
    }
    const callerUid = request.auth.uid;
    const { partnerId, requesterTeaches, partnerTeaches, learnerId, teacherId, requestId } = request.data || {};
    if (requestId !== undefined &&
        (typeof requestId !== "string" || !/^[a-zA-Z0-9_-]{16,80}$/.test(requestId))) {
        throw new https_1.HttpsError("invalid-argument", "So‘rov identifikatori noto‘g‘ri.");
    }
    if (!partnerId || typeof partnerId !== "string" || !partnerId.trim()) {
        throw new https_1.HttpsError("invalid-argument", "Hamkor (partnerId) tanlanishi shart.");
    }
    if (partnerId === callerUid) {
        throw new https_1.HttpsError("invalid-argument", "O‘zingizga o‘zingiz so‘rov yubora olmaysiz.");
    }
    const db = getDb();
    const callerRef = db.collection("profiles").doc(callerUid);
    const partnerRef = db.collection("profiles").doc(partnerId);
    // Optional for old clients; retries of the same action share a transaction key.
    const retryRef = requestId
        ? db
            .collection("swap_sessions")
            .doc(`sess_${(0, node_crypto_1.createHash)("sha256").update(`${callerUid}:${requestId}`).digest("hex")}`)
        : null;
    return db.runTransaction(async (transaction) => {
        const previous = retryRef ? await transaction.get(retryRef) : null;
        const [callerSnap, partnerSnap] = await Promise.all([
            transaction.get(callerRef),
            transaction.get(partnerRef),
        ]);
        if (!callerSnap.exists) {
            throw new https_1.HttpsError("not-found", "Foydalanuvchi profili topilmadi.");
        }
        if (!partnerSnap.exists) {
            throw new https_1.HttpsError("not-found", "Hamkor profili topilmadi.");
        }
        const profile = callerSnap.data() || {};
        const plan = (profile.plan || "free");
        const limit = exports.PLAN_LIMITS[plan] ?? 3;
        const currentUsed = typeof profile.weekly_lessons_used === "number"
            ? profile.weekly_lessons_used
            : typeof profile.weekly_points_used === "number"
                ? profile.weekly_points_used
                : 0;
        if (previous?.exists) {
            const original = previous.data();
            if (original.requester_id !== callerUid || original.partner_id !== partnerId) {
                throw new https_1.HttpsError("invalid-argument", "Bu identifikator boshqa so‘rov uchun ishlatilgan.");
            }
            return {
                success: true,
                sessionId: previous.id,
                plan,
                weeklyLessonsUsed: currentUsed,
                remaining: limit === Infinity ? null : Math.max(0, limit - currentUsed),
                message: "Almashinuv so‘rovi avval saqlangan.",
            };
        }
        // Check weekly quota
        if (currentUsed >= limit) {
            let msg = "";
            if (plan === "free") {
                msg = `Free rejangiz bo‘yicha haftalik limitga (3 ta dars/hafta) yetdingiz. Ko‘proq almashinuvlar uchun Premium (15 ta) yoki Pro (cheksiz) tarifiga o‘ting.`;
            }
            else if (plan === "premium") {
                msg = `Premium rejangiz bo‘yicha haftalik limitga (15 ta PeerPoint/hafta) yetdingiz. Cheksiz darslar uchun Pro rejasiga obuna bo‘ling.`;
            }
            else {
                msg = `Haftalik limit tugadi.`;
            }
            throw new https_1.HttpsError("resource-exhausted", msg);
        }
        // Role mapping: strictly enforce that learner and teacher can ONLY be callerUid and partnerId
        const { learnerId: finalLearnerId, teacherId: finalTeacherId } = resolveSessionRoles(callerUid, partnerId, learnerId, teacherId);
        const sessionId = retryRef?.id ?? `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        const sessionRef = db.collection("swap_sessions").doc(sessionId);
        const nowIso = new Date().toISOString();
        // Increment weekly quota
        transaction.update(callerRef, {
            weekly_lessons_used: currentUsed + 1,
            weekly_points_used: currentUsed + 1,
            updated_at: nowIso,
        });
        // Create new session
        transaction.set(sessionRef, {
            id: sessionId,
            requester_id: callerUid,
            partner_id: partnerId,
            requester_teaches: requesterTeaches || "Kelishiladi",
            partner_teaches: partnerTeaches || "Kelishiladi",
            learner_id: finalLearnerId,
            teacher_id: finalTeacherId,
            status: "pending",
            requester_confirmed: false,
            partner_confirmed: false,
            created_at: nowIso,
            completed_at: null,
            is_settled: false,
            points_transferred: 0,
        });
        return {
            success: true,
            sessionId,
            plan,
            weeklyLessonsUsed: currentUsed + 1,
            remaining: limit === Infinity ? null : Math.max(0, limit - (currentUsed + 1)),
            message: "Almashinuv so‘rovi muvaffaqiyatli yuborildi.",
        };
    });
});
/**
 * Attendance and Confirmation Handler
 * Handles both participant attendance confirmation and No-Show abuse handling.
 * Concurrency-safe: atomically executes confirmation and settlement.
 */
exports.confirmSessionAttendance = (0, https_1.onCall)({ cors: true }, async (request) => {
    (0, session_availability_1.requireSessionMutationAvailability)(request.auth);
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "Tizimga kirishingiz lozim.");
    }
    const callerUid = request.auth.uid;
    const { sessionId, didAttend, isNoShow, reason } = request.data || {};
    if (!sessionId || typeof sessionId !== "string") {
        throw new https_1.HttpsError("invalid-argument", "sessionId kiritilishi shart.");
    }
    const db = getDb();
    const sessionRef = db.collection("swap_sessions").doc(sessionId);
    const nowIso = new Date().toISOString();
    // 3. Abuse handling: "no-show" option in the session flow
    if (didAttend === false || isNoShow === true) {
        const reportData = await db.runTransaction(async (transaction) => {
            const sessionSnap = await transaction.get(sessionRef);
            if (!sessionSnap.exists) {
                throw new https_1.HttpsError("not-found", "Sessiya topilmadi.");
            }
            const session = sessionSnap.data() || {};
            const isRequester = session.requester_id === callerUid;
            const isPartner = session.partner_id === callerUid;
            if (!isRequester && !isPartner) {
                throw new https_1.HttpsError("permission-denied", "Faqat mashg‘ulotning haqiqiy ishtirokchilari no-show xabar qilishi mumkin.");
            }
            // Cannot report no-show on completed or settled sessions
            if (session.status === "completed" || session.is_settled === true) {
                throw new https_1.HttpsError("failed-precondition", "Yakunlangan yoki hisob-kitob qilingan sessiya bo‘yicha no-show e’lon qilib bo‘lmaydi.");
            }
            // Cannot report no-show on cancelled sessions
            if (session.status === "cancelled") {
                throw new https_1.HttpsError("failed-precondition", "Bekor qilingan dars bo‘yicha no-show xabar qilib bo‘lmaydi.");
            }
            // Cannot report no-show on pending sessions (not yet accepted)
            if (session.status === "pending") {
                throw new https_1.HttpsError("failed-precondition", "Kutilayotgan (pending) so‘rov bo‘yicha no-show e’lon qilib bo‘lmaydi. Avval hamkor darsni qabul qilishi shart.");
            }
            // Idempotency: if already disputed, return gracefully
            if (session.status === "disputed" && session.no_show === true) {
                return {
                    alreadyDisputed: true,
                    partnerId: isRequester ? session.partner_id : session.requester_id,
                };
            }
            const partnerId = isRequester ? session.partner_id : session.requester_id;
            const reportId = `rep_noshow_${sessionId}_${callerUid}`;
            const reportRef = db.collection("reports").doc(reportId);
            transaction.update(sessionRef, {
                status: "disputed",
                no_show: true,
                no_show_reported_by: callerUid,
                no_show_reason: reason || "Hamkor mashg‘ulotga kelmadi (No-show)",
                no_show_at: nowIso,
                updated_at: nowIso,
            });
            // Atomically create the audit report document inside the same transaction
            transaction.set(reportRef, {
                id: reportId,
                reporter_id: callerUid,
                reported_user_id: partnerId,
                session_id: sessionId,
                reason: "no_show",
                details: reason || "Hamkor darsga qatnashmadi (No-show).",
                status: "pending",
                created_at: nowIso,
            }, { merge: true });
            return {
                alreadyDisputed: false,
                partnerId,
            };
        });
        return {
            success: true,
            noShowRecorded: !reportData.alreadyDisputed,
            alreadyDisputed: reportData.alreadyDisputed,
            status: "disputed",
            message: reportData.alreadyDisputed
                ? "No-show allaqachon belgilangan."
                : "No-show belgilandi. Balansingizdan hech qanday PeerPoint yechilmadi va ma’muriyatga xabar qilindi.",
        };
    }
    // Attendance confirmation (didAttend !== false)
    return executeSessionSettlementTransaction(db, sessionId, callerUid, {
        confirmCallerAttendance: true,
    });
});
/**
 * 3. Abuse handling: Report user callable
 * Writes to "reports" collection (which has admin-only read in firestore.rules)
 */
exports.reportUser = (0, https_1.onCall)({ cors: true }, async (request) => {
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "Tizimga kirishingiz lozim.");
    }
    const callerUid = request.auth.uid;
    const { reportedUserId, sessionId, reason, details } = request.data || {};
    if (typeof reportedUserId !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(reportedUserId)) {
        throw new https_1.HttpsError("invalid-argument", "Shikoyat qilinayotgan foydalanuvchi ko‘rsatilmagan.");
    }
    if ((sessionId && (typeof sessionId !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(sessionId))) ||
        (reason && !["no_show", "inappropriate_behavior", "cheating", "spam", "other"].includes(reason))) {
        throw new https_1.HttpsError("invalid-argument", "Shikoyat ma’lumotlari noto‘g‘ri.");
    }
    if (reportedUserId === callerUid) {
        throw new https_1.HttpsError("invalid-argument", "O‘zingizning ustingizdan shikoyat qila olmaysiz.");
    }
    const db = getDb();
    const reportId = `rep_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const nowIso = new Date().toISOString();
    const now = Date.now();
    const DAY = 24 * 60 * 60 * 1000;
    // Shares the 5/day cap with the chat-request report path (chat.ts).
    await db.runTransaction(async (t) => {
        const limiterRef = db.doc(`profiles/${callerUid}/chat_limits/reports`);
        const limiter = (await t.get(limiterRef)).data();
        const recent = (limiter?.createdMs || []).filter((ms) => ms > now - DAY);
        if (recent.length >= 5) {
            throw new https_1.HttpsError("resource-exhausted", "Bugungi shikoyatlar limiti tugadi.");
        }
        t.set(db.collection("reports").doc(reportId), {
            id: reportId,
            reporter_id: callerUid,
            reported_user_id: reportedUserId,
            session_id: sessionId || null,
            reason: reason || "inappropriate_behavior",
            details: details ? String(details).slice(0, 1000) : "Tafsilot ko‘rsatilmadi",
            status: "pending",
            created_at: nowIso,
        });
        t.set(limiterRef, { createdMs: [...recent, now] });
    });
    return {
        success: true,
        reportId,
        message: "Shikoyatingiz qabul qilindi. Ma’murlar tez orada ko‘rib chiqadi.",
    };
});
/**
 * 2. Scheduled weeklyReset (Monday 00:00 Asia/Tashkent).
 * Resets weekly_lessons_used and weekly_points_used to 0 for all users.
 */
exports.weeklyReset = (0, scheduler_1.onSchedule)({
    schedule: "0 0 * * 1",
    timeZone: "Asia/Tashkent",
}, async () => {
    if (!(0, session_availability_1.sessionScheduledWritesEnabled)()) {
        firebase_functions_1.logger.info("disabled_by_policy", { reason: "MVP1_FINANCIAL_SESSION_DISABLED" });
        return;
    }
    firebase_functions_1.logger.info("Executing scheduled weeklyReset for Asia/Tashkent (Monday 00:00)...");
    const db = getDb();
    const profilesSnap = await db.collection("profiles").get();
    if (profilesSnap.empty) {
        firebase_functions_1.logger.info("No profiles to reset.");
        return;
    }
    const nowIso = new Date().toISOString();
    let batch = db.batch();
    let count = 0;
    let totalUpdated = 0;
    for (const docSnap of profilesSnap.docs) {
        batch.update(docSnap.ref, {
            weekly_lessons_used: 0,
            weekly_points_used: 0,
            week_start: nowIso,
            updated_at: nowIso,
        });
        count++;
        totalUpdated++;
        if (count === 400) {
            await batch.commit();
            batch = db.batch();
            count = 0;
        }
    }
    if (count > 0) {
        await batch.commit();
    }
    firebase_functions_1.logger.info(`weeklyReset completed. Successfully reset ${totalUpdated} user profiles.`);
});
/**
 * 3. Scheduled function that auto-resolves single-sided confirmations after 48h
 * by flagging "needs_review" for admin.
 */
exports.autoResolveStaleSessions = (0, scheduler_1.onSchedule)({
    schedule: "0 */2 * * *", // every 2 hours
    timeZone: "Asia/Tashkent",
}, async () => {
    if (!(0, session_availability_1.sessionScheduledWritesEnabled)()) {
        firebase_functions_1.logger.info("disabled_by_policy", { reason: "MVP1_FINANCIAL_SESSION_DISABLED" });
        return;
    }
    firebase_functions_1.logger.info("Checking for single-sided confirmations older than 48 hours...");
    const db = getDb();
    // Find active sessions that are accepted or pending completion
    const sessionsSnap = await db
        .collection("swap_sessions")
        .where("status", "in", ["accepted"])
        .get();
    if (sessionsSnap.empty) {
        firebase_functions_1.logger.info("No active sessions to evaluate.");
        return;
    }
    const now = Date.now();
    const FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000;
    let flaggedCount = 0;
    for (const docSnap of sessionsSnap.docs) {
        const data = docSnap.data();
        const reqConf = data.requester_confirmed === true;
        const partConf = data.partner_confirmed === true;
        // Check single-sided confirmation
        const isSingleSided = (reqConf && !partConf) || (partConf && !reqConf);
        if (!isSingleSided)
            continue;
        const confirmedTimeStr = reqConf ? data.requester_confirmed_at : data.partner_confirmed_at;
        const confirmedTime = confirmedTimeStr ? new Date(confirmedTimeStr).getTime() : 0;
        if (confirmedTime > 0 && now - confirmedTime >= FORTY_EIGHT_HOURS_MS) {
            // Flag for admin review
            await docSnap.ref.update({
                status: "needs_review",
                review_reason: "Single-sided confirmation exceeded 48 hours without confirmation from partner",
                flagged_for_admin: true,
                flagged_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            });
            // Also create an admin task / report item
            const reportId = `autoflag_${docSnap.id}`;
            await db
                .collection("reports")
                .doc(reportId)
                .set({
                id: reportId,
                reporter_id: "system",
                reported_user_id: reqConf ? data.partner_id : data.requester_id,
                session_id: docSnap.id,
                reason: "unresponsive_partner_48h",
                details: `Foydalanuvchilardan biri darsni tasdiqlagan, biroq ikkinchi tomon 48 soat davomida javob bermadi. Ma’muriyat tekshiruvi zarur.`,
                status: "pending",
                created_at: new Date().toISOString(),
            }, { merge: true });
            flaggedCount++;
        }
    }
    firebase_functions_1.logger.info(`autoResolveStaleSessions completed. Flagged ${flaggedCount} stale sessions.`);
});
/**
 * Subscription Plan Upgrade Request Handler
 * Safely records a pending plan upgrade request without self-granting paid tiers.
 * Paid plans require verified payment gateway processing (Click / Payme) or admin authorization.
 */
exports.requestSubscriptionUpgrade = (0, https_1.onCall)({ cors: true }, async (request) => {
    (0, session_availability_1.requireSessionMutationAvailability)(request.auth);
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "Tizimga kirishingiz lozim.");
    }
    const callerUid = request.auth.uid;
    const callerEmail = request.auth.token?.email || "";
    const { plan } = request.data || {};
    if (plan !== "premium" && plan !== "pro") {
        throw new https_1.HttpsError("invalid-argument", "Faqat Premium yoki Pro tariflari uchun yangilanish so‘rovi yuborish mumkin.");
    }
    const db = getDb();
    const requestId = `subreq_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const nowIso = new Date().toISOString();
    await db.collection("subscription_requests").doc(requestId).set({
        id: requestId,
        user_id: callerUid,
        user_email: callerEmail,
        target_plan: plan,
        status: "pending_payment",
        created_at: nowIso,
        note: "Awaiting payment gateway integration (Click/Payme). Plan not activated.",
    });
    return {
        success: true,
        status: "pending_payment",
        targetPlan: plan,
        message: "To‘lov tizimlari (Click / Payme) integratsiyasi jarayonda. Qiziqishingiz qayd etildi, pullik xizmatlar rasman ochilgach sizga xabar beramiz.",
    };
});
/**
 * Cancel Paid Subscription (Downgrade to Free)
 * Allows a paid user (premium or pro) to safely downgrade to the free tier.
 * Cannot be used by clients to upgrade to paid tiers.
 */
exports.cancelSubscription = (0, https_1.onCall)({ cors: true }, async (request) => {
    (0, session_availability_1.requireSessionMutationAvailability)(request.auth);
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "Tizimga kirishingiz lozim.");
    }
    const callerUid = request.auth.uid;
    const db = getDb();
    const profileRef = db.collection("profiles").doc(callerUid);
    const snap = await profileRef.get();
    if (!snap.exists) {
        throw new https_1.HttpsError("not-found", "Foydalanuvchi profili topilmadi.");
    }
    const nowIso = new Date().toISOString();
    await profileRef.update({
        plan: "free",
        updated_at: nowIso,
    });
    return {
        success: true,
        plan: "free",
        message: "Tarifingiz Bepul (Free) rejasiga muvaffaqiyatli o‘tkazildi.",
    };
});
/**
 * Admin: Update User Plan
 * Strictly requires admin authorization.
 */
exports.adminSetUserPlan = (0, https_1.onCall)({ cors: true }, async (request) => {
    (0, session_availability_1.requireSessionMutationAvailability)(request.auth);
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "Tizimga kirishingiz lozim.");
    }
    const callerUid = request.auth.uid;
    const db = getDb();
    const isAdmin = await isCallerAdmin(request.auth, db);
    if (!isAdmin) {
        throw new https_1.HttpsError("permission-denied", "Ushbu amalni faqat administrator bajara oladi.");
    }
    const { targetUserId, plan } = request.data || {};
    if (!targetUserId || typeof targetUserId !== "string") {
        throw new https_1.HttpsError("invalid-argument", "Foydalanuvchi ID kiritilishi shart.");
    }
    if (plan !== "free" && plan !== "premium" && plan !== "pro") {
        throw new https_1.HttpsError("invalid-argument", "Noto‘g‘ri tarif turi ko‘rsatildi.");
    }
    const targetRef = db.collection("profiles").doc(targetUserId);
    const snap = await targetRef.get();
    if (!snap.exists) {
        throw new https_1.HttpsError("not-found", "Foydalanuvchi topilmadi.");
    }
    const nowIso = new Date().toISOString();
    await targetRef.update({
        plan,
        updated_at: nowIso,
    });
    return {
        success: true,
        userId: targetUserId,
        plan,
        message: `Foydalanuvchi tarifi ${plan.toUpperCase()} ga muvaffaqiyatli o‘zgartirildi.`,
    };
});
/**
 * Admin: Resolve Session Dispute or Stale Session
 * Handles administrative settlement or cancellation of sessions under dispute or review.
 * - Settle ('completed'): Atomically transfers PeerPoint from learner to teacher, creates immutable point transaction ledger record, marks session completed + is_settled: true, and resolves related reports.
 * - Cancel ('cancelled'): Cancels session without point transfer, resolves related reports.
 */
exports.adminResolveSession = (0, https_1.onCall)({ cors: true }, (request) => {
    (0, session_availability_1.requireSessionMutationAvailability)(request.auth);
    return resolveAdminSession(request, getDb());
});
// Keep the callable's actual authorization and transaction path injectable for offline tests.
async function resolveAdminSession(request, db) {
    (0, session_availability_1.requireSessionMutationAvailability)(request.auth);
    if (!request.auth) {
        throw new https_1.HttpsError("unauthenticated", "Tizimga kirishingiz lozim.");
    }
    const callerUid = request.auth.uid;
    const isAdmin = await isCallerAdmin(request.auth, db);
    if (!isAdmin) {
        throw new https_1.HttpsError("permission-denied", "Ushbu amalni faqat administrator bajara oladi.");
    }
    const { sessionId, resolution, reason } = request.data || {};
    if (!sessionId || typeof sessionId !== "string" || !sessionId.trim()) {
        throw new https_1.HttpsError("invalid-argument", "sessionId kiritilishi shart.");
    }
    if (resolution !== "completed" && resolution !== "cancelled") {
        throw new https_1.HttpsError("invalid-argument", "resolution faqat 'completed' yoki 'cancelled' bo‘lishi mumkin.");
    }
    const sessionRef = db.collection("swap_sessions").doc(sessionId);
    return db.runTransaction(async (transaction) => {
        const sessionSnap = await transaction.get(sessionRef);
        if (!sessionSnap.exists) {
            throw new https_1.HttpsError("not-found", `Sessiya topilmadi (ID: ${sessionId})`);
        }
        const session = sessionSnap.data() || {};
        const nowIso = new Date().toISOString();
        if (resolution === "completed") {
            // Idempotency: if already completed or settled, return immediately without duplicate transfer
            if (session.status === "completed" || session.is_settled === true) {
                return {
                    success: true,
                    alreadyCompleted: true,
                    settled: true,
                    status: "completed",
                    message: "Sessiya allaqachon yakunlangan va hisob-kitob qilingan.",
                };
            }
            if (session.status === "cancelled") {
                throw new https_1.HttpsError("failed-precondition", "Bekor qilingan darsni yakunlab bo‘lmaydi.");
            }
            if (session.status === "pending") {
                throw new https_1.HttpsError("failed-precondition", "Kutilayotgan so‘rov qabul qilinmasdan oldin yakunlab bo‘lmaydi.");
            }
            const { learnerId, teacherId } = resolveSessionRoles(session.requester_id, session.partner_id, session.learner_id, session.teacher_id);
            const learnerRef = db.collection("profiles").doc(learnerId);
            const teacherRef = db.collection("profiles").doc(teacherId);
            const [learnerSnap, teacherSnap] = await Promise.all([
                transaction.get(learnerRef),
                transaction.get(teacherRef),
            ]);
            if (!learnerSnap.exists) {
                throw new https_1.HttpsError("not-found", `O‘quvchi profili topilmadi (ID: ${learnerId})`);
            }
            if (!teacherSnap.exists) {
                throw new https_1.HttpsError("not-found", `O‘qituvchi profili topilmadi (ID: ${teacherId})`);
            }
            const learnerData = learnerSnap.data() || {};
            const teacherData = teacherSnap.data() || {};
            const learnerCoins = typeof learnerData.peercoins === "number" ? learnerData.peercoins : 0;
            const teacherCoins = typeof teacherData.peercoins === "number" ? teacherData.peercoins : 0;
            if (learnerCoins <= 0) {
                throw new https_1.HttpsError("failed-precondition", "O‘quvchining balansi yetarli emas (0 PeerPoint). Hisob-kitob amalga oshirilmadi.");
            }
            // Deduct from learner, add to teacher
            transaction.update(learnerRef, {
                peercoins: learnerCoins - 1,
                updated_at: nowIso,
            });
            transaction.update(teacherRef, {
                peercoins: teacherCoins + 1,
                updated_at: nowIso,
            });
            // Update session status
            transaction.update(sessionRef, {
                status: "completed",
                completed_at: nowIso,
                is_settled: true,
                settled_at: nowIso,
                points_transferred: 1,
                admin_resolved: true,
                admin_resolved_by: callerUid,
                admin_resolution_reason: reason || "Administrator tomonidan nizoli dars ko‘rib chiqildi va yakunlandi",
                flagged_for_admin: false,
                updated_at: nowIso,
            });
            // Append immutable ledger entry
            const txRef = db.collection("point_transactions").doc();
            transaction.set(txRef, {
                id: txRef.id,
                session_id: sessionId,
                learner_id: learnerId,
                teacher_id: teacherId,
                points: 1,
                initiated_by: `admin:${callerUid}`,
                type: "admin_dispute_resolution",
                created_at: nowIso,
            });
            return {
                success: true,
                alreadyCompleted: false,
                settled: true,
                status: "completed",
                message: "Dars administrator tomonidan muvaffaqiyatli yakunlandi va 1 PeerPoint o‘tkazildi.",
                learnerBalance: learnerCoins - 1,
                teacherBalance: teacherCoins + 1,
            };
        }
        else {
            // Resolution is 'cancelled'
            if (session.status === "completed" || session.is_settled === true) {
                throw new https_1.HttpsError("failed-precondition", "Yakunlangan va hisob-kitob qilingan sessiyani bekor qilib bo‘lmaydi.");
            }
            transaction.update(sessionRef, {
                status: "cancelled",
                admin_resolved: true,
                admin_resolved_by: callerUid,
                admin_resolution_reason: reason || "Administrator tomonidan bekor qilindi",
                flagged_for_admin: false,
                updated_at: nowIso,
            });
            return {
                success: true,
                alreadyCompleted: false,
                settled: false,
                status: "cancelled",
                message: "Mashg‘ulot administrator tomonidan bekor qilindi. Hech qanday PeerPoint yechilmadi.",
            };
        }
    });
}
// Account deletion (docs/account-deletion/PLAN.md). Off unless PEERSWAP_ACCOUNT_DELETION=true.
function accountDeletion() {
    if (process.env.PEERSWAP_ACCOUNT_DELETION !== "true")
        throw new https_1.HttpsError("failed-precondition", "Akkauntni o‘chirish hozircha yoqilmagan.", {
            reason: "disabled",
        });
    return (0, deletion_1.createAccountDeletionService)(getDb(), (0, auth_1.getAuth)(app));
}
function accountUid(request) {
    const uid = request.auth?.uid;
    if (!uid)
        throw new https_1.HttpsError("unauthenticated", "Avval tizimga kiring.");
    return uid;
}
exports.accountDeletionRequest = (0, https_1.onCall)({ cors: true }, (request) => accountDeletion().request(accountUid(request), request.data, request.auth?.token.auth_time));
exports.accountDeletionCancel = (0, https_1.onCall)({ cors: true }, (request) => accountDeletion().cancel(accountUid(request)));
exports.accountDeletionStatus = (0, https_1.onCall)({ cors: true }, (request) => accountDeletion().mine(accountUid(request)));
exports.accountDeletionSweep = (0, scheduler_1.onSchedule)({ schedule: "every day 04:00", timeZone: "Asia/Tashkent" }, async () => {
    if (process.env.PEERSWAP_ACCOUNT_DELETION !== "true")
        return;
    const results = await accountDeletion().sweep();
    firebase_functions_1.logger.info("accountDeletionSweep", { jobs: Object.keys(results).length });
});
//# sourceMappingURL=index.js.map