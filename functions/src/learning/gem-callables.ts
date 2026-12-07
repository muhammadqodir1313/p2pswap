import { HttpsError, onCall } from "firebase-functions/v2/https";
import {
  assertLearningEnvironment,
  learningDatabase,
  learningError,
  learningTarget,
} from "./environment";
import { createGemService } from "./gems";
import { actorOf } from "./service";

type Body = { points?: unknown; kind?: unknown; requestId?: unknown };

// Emulator-only Learning gem callables (docs/learning-economy/ADR.md).
function gemCallable(
  run: (service: ReturnType<typeof createGemService>, uid: string, data: Body) => Promise<unknown>,
) {
  return onCall(
    { region: learningTarget.region, cors: /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/ },
    async (request) => {
      try {
        assertLearningEnvironment(process.env);
        const { uid } = actorOf(request.auth);
        const data = (request.data ?? {}) as Body;
        return await run(createGemService(learningDatabase()), uid, data);
      } catch (error) {
        if (error instanceof HttpsError) throw error;
        throw learningError("unavailable", "backend");
      }
    },
  );
}

export const getLearningGems = gemCallable((service, uid) => service.get(uid));
export const claimLearningGems = gemCallable((service, uid) => service.claim(uid));
export const spendLearningGems = gemCallable((service, uid, data) =>
  service.spend(uid, data.kind, data.requestId),
);
export const exchangeLearningGems = gemCallable((service, uid, data) =>
  service.exchange(uid, data.points, data.requestId),
);
