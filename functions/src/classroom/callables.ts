import { type CallableRequest, HttpsError, onCall } from "firebase-functions/v2/https";
import { onSchedule } from "firebase-functions/v2/scheduler";
import {
  assertLearningEnvironment,
  learningAuth,
  learningDatabase,
  learningCors,
  learningTarget,
} from "../learning/environment";
import { actorOf } from "../learning/service";
import { classroomError } from "./policy";
import { createClassroomService, type ClassroomService } from "./service";
import { createClassroomWorkService, type ClassroomWorkService } from "./work";
import { createClassroomExtrasService, type ClassroomExtrasService } from "./extras";
import { createClassroomFileService, type ClassroomFileService } from "./files";
import { createClassroomSafetyService, type ClassroomSafetyService } from "./safety";
import { setClassOnly, syncIfShielded } from "./class-only";
import { listAttendance, saveAttendance } from "./attendance";
import { checkSimilarity } from "./similarity";
import { learningAccess } from "../learning/claims";

/** Runs a Classroom action, then refreshes class-only protection for the group it touched. */
async function guarded<T>(data: unknown, action: Promise<T>): Promise<T> {
  const result = await action;
  const classId =
    (result as { classId?: unknown } | null)?.classId ?? (data as { classId?: unknown })?.classId;
  await syncIfShielded(learningDatabase(), { classId });
  return result;
}

// Classroom ("Guruh") callables, phase 1. Emulator-only: the exact Learning emulator binding
// plus the server flag PEERSWAP_CLASSROOM=true. Production needs a separate decision.

export function assertClassroomEnvironment(env: NodeJS.ProcessEnv) {
  assertLearningEnvironment(env);
  if (env.PEERSWAP_CLASSROOM !== "true") throw classroomError("failed-precondition", "disabled");
}

type Run = (
  service: ClassroomService,
  uid: string,
  data: unknown,
  request: CallableRequest,
) => Promise<unknown>;

function classroomCallable(run: Run) {
  return onCall({ region: learningTarget.region, cors: learningCors }, async (request) => {
    try {
      assertClassroomEnvironment(process.env);
      const { uid } = actorOf(request.auth, false);
      return await run(createClassroomService(learningDatabase()), uid, request.data, request);
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      throw classroomError("unavailable", "backend");
    }
  });
}

export const classroomCreate = classroomCallable((s, uid, data) => s.create(uid, data));
export const classroomUpdate = classroomCallable((s, uid, data) => s.update(uid, data));
export const classroomRotateCode = classroomCallable((s, uid, data) => s.rotateCode(uid, data));
export const classroomArchive = classroomCallable((s, uid, data) =>
  guarded(data, s.archive(uid, data)),
);
export const classroomRestore = classroomCallable((s, uid, data) =>
  guarded(data, s.restore(uid, data)),
);
export const classroomPreviewJoin = classroomCallable((s, uid, data) => s.previewJoin(uid, data));
export const classroomJoin = classroomCallable((s, uid, data) => guarded(data, s.join(uid, data)));
export const classroomLeave = classroomCallable((s, uid, data) =>
  guarded(data, s.leave(uid, data)),
);
export const classroomMemberAction = classroomCallable((s, uid, data) =>
  guarded(data, s.memberAction(uid, data)),
);
/** Phase 6: class-only mode (owner only); students are re-synced inside. */
export const classroomSetClassOnly = classroomCallable((_s, uid, data) =>
  setClassOnly(learningDatabase(), uid, data),
);
/** Phase 7: attendance (teachers save; everyone lists) and similarity hints (teachers). */
export const classroomAttendanceSave = classroomCallable((_s, uid, data) =>
  saveAttendance(learningDatabase(), uid, data),
);
export const classroomAttendanceList = classroomCallable((_s, uid, data) =>
  listAttendance(learningDatabase(), uid, data),
);
export const classroomSimilarity = classroomCallable((_s, uid, data) =>
  checkSimilarity(learningDatabase(), uid, data),
);
export const classroomListMine = classroomCallable((s, uid) => s.listMine(uid));
export const classroomGet = classroomCallable((s, uid, data) => s.get(uid, data));
export const classroomInviteCoteacher = classroomCallable((s, uid, data) =>
  s.inviteCoteacher(uid, data),
);
/** D1: only a server-set `admin` custom claim may approve teachers in the pilot. */
export const classroomSetTeacher = classroomCallable((s, uid, data, request) =>
  s.setTeacher({ uid, isAdmin: request.auth?.token.admin === true }, data),
);
/** Pilot readiness: a user asks to teach; admins list the requests and decide with setTeacher. */
export const classroomTeacherRequest = classroomCallable((s, uid, data) =>
  s.requestTeacher(uid, data),
);
export const classroomTeacherRequests = classroomCallable((s, _uid, data, request) =>
  s.teacherRequests({ isAdmin: request.auth?.token.admin === true }, data),
);
/** CLAIMS_PLAN.md option 3: moderators grant, revoke and list Learning access (`learningPilot`). */
export const classroomLearningAccess = classroomCallable((_s, uid, data, request) =>
  learningAccess(
    learningAuth(),
    learningDatabase(),
    { uid, isAdmin: request.auth?.token.admin === true },
    data,
  ),
);

type WorkRun = (service: ClassroomWorkService, uid: string, data: unknown) => Promise<unknown>;

function workCallable(run: WorkRun) {
  return onCall({ region: learningTarget.region, cors: learningCors }, async (request) => {
    try {
      assertClassroomEnvironment(process.env);
      const { uid } = actorOf(request.auth, false);
      return await run(createClassroomWorkService(learningDatabase()), uid, request.data);
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      throw classroomError("unavailable", "backend");
    }
  });
}

// Phase 2: practical tasks, student work and human review.
export const classroomAssignmentSave = workCallable((s, uid, data) => s.save(uid, data));
export const classroomAssignmentState = workCallable((s, uid, data) => s.setState(uid, data));
export const classroomAssignmentList = workCallable((s, uid, data) => s.list(uid, data));
export const classroomAssignmentGet = workCallable((s, uid, data) => s.get(uid, data));
export const classroomDraftSave = workCallable((s, uid, data) => s.saveDraft(uid, data));
export const classroomTurnIn = workCallable((s, uid, data) => s.turnIn(uid, data));
export const classroomUnsubmit = workCallable((s, uid, data) => s.unsubmit(uid, data));
export const classroomSubmissionGet = workCallable((s, uid, data) => s.submission(uid, data));
export const classroomReviewQueue = workCallable((s, uid, data) => s.queue(uid, data));
export const classroomReview = workCallable((s, uid, data) => s.review(uid, data));
export const classroomComment = workCallable((s, uid, data) => s.comment(uid, data));

// Phase 4: grading, gradebook, CSV export (Pro) and copying tasks.
export const classroomGradebook = workCallable((s, uid, data) => s.gradebook(uid, data));
export const classroomExportCsv = workCallable((s, uid, data) => s.exportCsv(uid, data));
export const classroomAssignmentCopy = workCallable((s, uid, data) => s.copy(uid, data));

type ExtrasRun = (service: ClassroomExtrasService, uid: string, data: unknown) => Promise<unknown>;

function extrasCallable(run: ExtrasRun) {
  return onCall({ region: learningTarget.region, cors: learningCors }, async (request) => {
    try {
      assertClassroomEnvironment(process.env);
      const { uid } = actorOf(request.auth, false);
      return await run(createClassroomExtrasService(learningDatabase()), uid, request.data);
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      throw classroomError("unavailable", "backend");
    }
  });
}

// Phase 4: announcements and materials, the Classroom notification inbox, and templates.
export const classroomPostSave = extrasCallable((s, uid, data) => s.savePost(uid, data));
export const classroomPostDelete = extrasCallable((s, uid, data) => s.deletePost(uid, data));
export const classroomPostList = extrasCallable((s, uid, data) => s.listPosts(uid, data));
export const classroomNotifications = extrasCallable((s, uid) => s.notifications(uid));
export const classroomNotificationsRead = extrasCallable((s, uid, data) => s.markRead(uid, data));
export const classroomTemplateSave = extrasCallable((s, uid, data) => s.saveTemplate(uid, data));
export const classroomTemplateList = extrasCallable((s, uid) => s.listTemplates(uid));
export const classroomTemplateDelete = extrasCallable((s, uid, data) =>
  s.deleteTemplate(uid, data),
);

type FileRun = (service: ClassroomFileService, uid: string, data: unknown) => Promise<unknown>;

function fileCallable(run: FileRun) {
  return onCall({ region: learningTarget.region, cors: learningCors }, async (request) => {
    try {
      assertClassroomEnvironment(process.env);
      const { uid } = actorOf(request.auth, false);
      return await run(createClassroomFileService(learningDatabase()), uid, request.data);
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      throw classroomError("unavailable", "backend");
    }
  });
}

// Phase 5: file attachments (backend-only storage, download through a checked callable).
export const classroomFileUpload = fileCallable((s, uid, data) => s.upload(uid, data));
export const classroomFileGet = fileCallable((s, uid, data) => s.read(uid, data));
export const classroomFileDiscard = fileCallable((s, uid, data) => s.discard(uid, data));

type SafetyRun = (
  service: ClassroomSafetyService,
  uid: string,
  data: unknown,
  request: CallableRequest,
) => Promise<unknown>;

function safetyCallable(run: SafetyRun) {
  return onCall({ region: learningTarget.region, cors: learningCors }, async (request) => {
    try {
      assertClassroomEnvironment(process.env);
      const { uid } = actorOf(request.auth, false);
      return await run(
        createClassroomSafetyService(learningDatabase()),
        uid,
        request.data,
        request,
      );
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      throw classroomError("unavailable", "backend");
    }
  });
}

const adminOf = (uid: string, request: CallableRequest) => ({
  uid,
  isAdmin: request.auth?.token.admin === true,
});

// Phase 5: delete and restore, reporting, the admin freeze and audit read, and erasure.
export const classroomDelete = safetyCallable((s, uid, data, request) =>
  guarded(data, s.deleteGroup(uid, data, request.auth?.token.auth_time)),
);
export const classroomDeleteCancel = safetyCallable((s, uid, data) =>
  guarded(data, s.cancelDelete(uid, data)),
);
export const classroomReport = safetyCallable((s, uid, data) => s.report(uid, data));
export const classroomEraseMine = safetyCallable((s, uid, data, request) =>
  s.eraseMine(uid, data, request.auth?.token.auth_time),
);
export const classroomAdminReports = safetyCallable((s, uid, data, request) =>
  s.adminReports(adminOf(uid, request).isAdmin, data),
);
export const classroomAdminFreeze = safetyCallable((s, uid, data, request) =>
  guarded(data, s.adminFreeze(adminOf(uid, request), data)),
);
export const classroomAdminResolve = safetyCallable((s, uid, data, request) =>
  s.adminResolve(adminOf(uid, request), data),
);
export const classroomAdminAudit = safetyCallable((s, uid, data, request) =>
  s.adminAudit(adminOf(uid, request).isAdmin, data),
);

/**
 * Daily purge (groups past their 30 days, stale uploads). It does nothing unless the Classroom
 * emulator environment and flag are present, so it never touches a real project.
 */
export const classroomPurge = onSchedule(
  { schedule: "every day 03:30", timeZone: "Asia/Tashkent", region: learningTarget.region },
  async () => {
    try {
      assertClassroomEnvironment(process.env);
    } catch {
      return;
    }
    await createClassroomSafetyService(learningDatabase()).purgeDue();
  },
);
