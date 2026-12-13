import { HttpsError, onCall } from "firebase-functions/v2/https";
import {
  assertLearningEnvironment,
  learningDatabase,
  learningError,
  learningCors,
  learningTarget,
} from "./environment";
import { createCtfService } from "./ctf";
import { actorOf } from "./service";

type Body = { challengeId?: unknown; flag?: unknown };

// Emulator-only cybersecurity CTF callables (docs/cyber-ctf/).
function ctfCallable(
  run: (service: ReturnType<typeof createCtfService>, uid: string, data: Body) => Promise<unknown>,
) {
  return onCall({ region: learningTarget.region, cors: learningCors }, async (request) => {
    try {
      assertLearningEnvironment(process.env);
      const { uid } = actorOf(request.auth);
      const data = (request.data ?? {}) as Body;
      return await run(createCtfService(learningDatabase()), uid, data);
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      throw learningError("unavailable", "backend");
    }
  });
}

export const getLearningCtf = ctfCallable((service, uid) => service.get(uid));
export const submitLearningCtfFlag = ctfCallable((service, uid, data) =>
  service.submit(uid, data.challengeId, data.flag),
);
