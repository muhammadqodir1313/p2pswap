import { HttpsError, onCall } from "firebase-functions/v2/https";
import { learningKeys } from "./attempt-token";
import {
  assertLearningEnvironment,
  learningDatabase,
  learningError,
  learningTarget,
  learningXpActivation,
} from "./environment";
import { actorOf, createLearningService } from "./service";

type Operation = keyof ReturnType<typeof createLearningService>;

function learningCallable(operation: Operation) {
  return onCall(
    { region: learningTarget.region, cors: /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/ },
    async (request) => {
      try {
        assertLearningEnvironment(process.env);
        actorOf(request.auth);
        const keys = learningKeys(
          process.env.PEERSWAP_LEARNING_ACTIVE_KEY,
          process.env.PEERSWAP_LEARNING_KEYS,
        );
        return await createLearningService(learningDatabase(), keys, {
          xpActivation: learningXpActivation(process.env),
        })[operation](request);
      } catch (error) {
        if (error instanceof HttpsError) throw error;
        throw learningError("unavailable", "backend");
      }
    },
  );
}

export const getLearningSession = learningCallable("getSession");
export const enrollLearningCourse = learningCallable("enroll");
export const beginVerifiedLearningAttempt = learningCallable("begin");
export const submitVerifiedLearningAttempt = learningCallable("submit");
export const requestLearningErase = learningCallable("erase");
export const getLearningXpSummary = learningCallable("getXp");
export const reconcileLearningXp = learningCallable("reconcileXp");
export const repairLearningXpSummary = learningCallable("repairXp");
