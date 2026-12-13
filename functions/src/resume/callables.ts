import { HttpsError, onCall } from "firebase-functions/v2/https";
import {
  assertLearningEnvironment,
  learningCors,
  learningDatabase,
  learningError,
  learningTarget,
} from "../learning/environment";
import { actorOf } from "../learning/service";
import { createResumeService } from "./service";

type Service = ReturnType<typeof createResumeService>;

// Emulator-only, like Classroom: the exact Learning emulator binding. Production needs a
// separate decision.
function callable<T>(run: (service: Service, data: unknown, uid: () => string) => Promise<T>) {
  return onCall({ region: learningTarget.region, cors: learningCors }, async ({ auth, data }) => {
    try {
      assertLearningEnvironment(process.env);
      return await run(
        createResumeService(learningDatabase()),
        data,
        () => actorOf(auth, false).uid,
      );
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      throw learningError("unavailable", "backend");
    }
  });
}

export const resumeGet = callable((s, _, uid) => s.get(uid()));
export const resumeSave = callable((s, data, uid) => s.save(uid(), data));
export const resumeUpload = callable((s, data, uid) => s.upload(uid(), data));
export const resumeDownload = callable((s, _, uid) => s.download(uid()));
export const resumeRemoveFile = callable((s, _, uid) => s.removeFile(uid()));
export const resumeSetPublic = callable((s, data, uid) => s.setPublic(uid(), data));
/** Public: reads a published resume by its link; no sign-in. */
export const resumePublic = callable((s, data) => s.view(data));
