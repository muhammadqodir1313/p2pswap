import { type CallableRequest, HttpsError, onCall } from "firebase-functions/v2/https";
import {
  assertLearningEnvironment,
  learningDatabase,
  learningTarget,
} from "../learning/environment";
import { actorOf } from "../learning/service";
import { classroomError } from "./policy";
import { createClassroomService, type ClassroomService } from "./service";
import { createClassroomWorkService, type ClassroomWorkService } from "./work";
import { createClassroomExtrasService, type ClassroomExtrasService } from "./extras";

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
  return onCall(
    { region: learningTarget.region, cors: /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/ },
    async (request) => {
      try {
        assertClassroomEnvironment(process.env);
        const { uid } = actorOf(request.auth);
        return await run(createClassroomService(learningDatabase()), uid, request.data, request);
      } catch (error) {
        if (error instanceof HttpsError) throw error;
        throw classroomError("unavailable", "backend");
      }
    },
  );
}

export const classroomCreate = classroomCallable((s, uid, data) => s.create(uid, data));
export const classroomUpdate = classroomCallable((s, uid, data) => s.update(uid, data));
export const classroomRotateCode = classroomCallable((s, uid, data) => s.rotateCode(uid, data));
export const classroomArchive = classroomCallable((s, uid, data) => s.archive(uid, data));
export const classroomRestore = classroomCallable((s, uid, data) => s.restore(uid, data));
export const classroomPreviewJoin = classroomCallable((s, uid, data) => s.previewJoin(uid, data));
export const classroomJoin = classroomCallable((s, uid, data) => s.join(uid, data));
export const classroomLeave = classroomCallable((s, uid, data) => s.leave(uid, data));
export const classroomMemberAction = classroomCallable((s, uid, data) => s.memberAction(uid, data));
export const classroomListMine = classroomCallable((s, uid) => s.listMine(uid));
export const classroomGet = classroomCallable((s, uid, data) => s.get(uid, data));
export const classroomInviteCoteacher = classroomCallable((s, uid, data) =>
  s.inviteCoteacher(uid, data),
);
/** D1: only a server-set `admin` custom claim may approve teachers in the pilot. */
export const classroomSetTeacher = classroomCallable((s, uid, data, request) =>
  s.setTeacher({ uid, isAdmin: request.auth?.token.admin === true }, data),
);

type WorkRun = (service: ClassroomWorkService, uid: string, data: unknown) => Promise<unknown>;

function workCallable(run: WorkRun) {
  return onCall(
    { region: learningTarget.region, cors: /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/ },
    async (request) => {
      try {
        assertClassroomEnvironment(process.env);
        const { uid } = actorOf(request.auth);
        return await run(createClassroomWorkService(learningDatabase()), uid, request.data);
      } catch (error) {
        if (error instanceof HttpsError) throw error;
        throw classroomError("unavailable", "backend");
      }
    },
  );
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
  return onCall(
    { region: learningTarget.region, cors: /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/ },
    async (request) => {
      try {
        assertClassroomEnvironment(process.env);
        const { uid } = actorOf(request.auth);
        return await run(createClassroomExtrasService(learningDatabase()), uid, request.data);
      } catch (error) {
        if (error instanceof HttpsError) throw error;
        throw classroomError("unavailable", "backend");
      }
    },
  );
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
