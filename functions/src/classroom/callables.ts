import { type CallableRequest, HttpsError, onCall } from "firebase-functions/v2/https";
import {
  assertLearningEnvironment,
  learningDatabase,
  learningTarget,
} from "../learning/environment";
import { actorOf } from "../learning/service";
import { classroomError } from "./policy";
import { createClassroomService, type ClassroomService } from "./service";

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
/** D1: only a server-set `admin` custom claim may approve teachers in the pilot. */
export const classroomSetTeacher = classroomCallable((s, uid, data, request) =>
  s.setTeacher({ uid, isAdmin: request.auth?.token.admin === true }, data),
);
