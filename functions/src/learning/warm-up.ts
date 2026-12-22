import type { CallableRequest } from "firebase-functions/v2/https";
import { learningKeys } from "./attempt-token";
import { learningDatabase, learningProject } from "./environment";
import { createLearningService } from "./service";
import { createLearningV2Service } from "./v2-service";

/**
 * Runs the reads of a page's first two callables, getLearningSession and getLearningV2, for a
 * learner who does not exist. On a new Firestore connection the first read of each kind is about
 * a second slower, so a read of some other document does not help. Both services refuse the
 * missing profile after reading: nothing is written. About 26 document reads.
 */
export async function warmLearning(db = learningDatabase()) {
  const uid = "warm-up";
  const auth = {
    uid,
    token: {
      sub: uid,
      aud: learningProject,
      iss: `https://securetoken.google.com/${learningProject}`,
      learningPilot: true,
      firebase: { sign_in_provider: "custom", identities: {} },
    },
  } as unknown as CallableRequest["auth"];
  const keys = learningKeys(
    process.env.PEERSWAP_LEARNING_ACTIVE_KEY,
    process.env.PEERSWAP_LEARNING_KEYS,
  );
  await Promise.allSettled([
    createLearningService(db, keys).getSession({ auth, data: {} }),
    createLearningV2Service(db, keys).get({ auth, data: { generation: "0".repeat(32) } }),
  ]);
}
