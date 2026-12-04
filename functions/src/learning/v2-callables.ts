import { HttpsError, onCall } from "firebase-functions/v2/https";
import { learningKeys } from "./attempt-token";
import {
  assertLearningEnvironment,
  learningDatabase,
  learningError,
  learningTarget,
} from "./environment";
import { actorOf } from "./service";
import { createLearningV2Service } from "./v2-service";

type Operation = keyof ReturnType<typeof createLearningV2Service>;

function v2Callable(operation: Operation) {
  return onCall(
    { region: learningTarget.region, cors: /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/ },
    async (request) => {
      try {
        assertLearningEnvironment(process.env);
        if (process.env.PEERSWAP_LEARNING_V2 !== "true")
          throw learningError("failed-precondition", "learning_v2");
        actorOf(request.auth);
        const keys = learningKeys(
          process.env.PEERSWAP_LEARNING_ACTIVE_KEY,
          process.env.PEERSWAP_LEARNING_KEYS,
        );
        return await createLearningV2Service(learningDatabase(), keys)[operation](request);
      } catch (error) {
        if (error instanceof HttpsError) throw error;
        throw learningError("unavailable", "backend");
      }
    },
  );
}

export const getLearningV2 = v2Callable("get");
export const enrollLearningV2 = v2Callable("enroll");
export const beginLearningV2 = v2Callable("begin");
export const submitLearningV2 = v2Callable("submit");
export const cancelLearningV2 = v2Callable("cancel");
export const markLearningV2 = v2Callable("mark");
