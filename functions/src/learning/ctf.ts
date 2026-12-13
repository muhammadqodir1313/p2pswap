import { createHash, timingSafeEqual } from "node:crypto";
import { type Firestore } from "firebase-admin/firestore";
import { learningError, learningTargetLoaded } from "./environment";
import { learningRefs, readAccess } from "./service";

// Cybersecurity CTF (docs/cyber-ctf/). CTF points are their own score: they never become XP,
// gems or PeerPoints and never leave the CTF page. Only flag hashes live here, because the repo is public.

export const ctfSalt = "peerswap-ctf-v1";

export const ctfChallenges = {
  "crypto-base64": {
    points: 100,
    hash: "2c80cb4aa11b9cc653c99d62d386713755e2bbd86d0ce5046a7aea7a352df717",
  },
  "crypto-caesar": {
    points: 150,
    hash: "be86dfb5cf8b61ce765333c7df75cd013e63673042181b10f5b72e8df8162613",
  },
  "logs-bruteforce": {
    points: 150,
    hash: "cbf5560550c1a924661a42d7eb08f6092ad3dd5bed45ef76919224f26da2897b",
  },
  "forensics-metadata": {
    points: 200,
    hash: "1787aa80052b69f184e571f146af204a8d119182764b789ea1cd8f12714db256",
  },
  "web-source": {
    points: 100,
    hash: "fa10042fb71dbd716431cbe82d8c2c1444630c2c984211a9753e519e72add966",
  },
  "web-cookie": {
    points: 200,
    hash: "084bab69f2298456beb053b4e6f2779c0ac2e850b0a6486614a463f32f5b9c8b",
  },
  "traffic-http-login": {
    points: 150,
    hash: "a11c991eb9862fbbe383915e15eb5f66a1d4e6654400c83069b1e742dc5f3b3f",
  },
  "traffic-scan": {
    points: 200,
    hash: "03e7ae1f1ea86e7a7104f7aa065722bfeb0e32bb604414755d8a86e3a32f0840",
  },
} as const;

export type CtfId = keyof typeof ctfChallenges;
export const ctfPolicy = { attemptsPerHour: 30, maxFlagLength: 80 } as const;

const ctfError = (reason: string) => learningError("failed-precondition", reason);
export const isCtfId = (value: unknown): value is CtfId =>
  typeof value === "string" && Object.prototype.hasOwnProperty.call(ctfChallenges, value);

/** Flags are case-insensitive and ignore surrounding spaces. */
export const normalizeFlag = (flag: string) => flag.trim().toLowerCase();

export const flagHash = (id: CtfId, flag: string) =>
  createHash("sha256")
    .update(ctfSalt + ":" + id + ":" + normalizeFlag(flag))
    .digest("hex");

export function checkFlag(id: CtfId, flag: unknown) {
  if (typeof flag !== "string" || flag.length === 0 || flag.length > ctfPolicy.maxFlagLength)
    throw learningError("invalid-argument", "flag");
  const expected = Buffer.from(ctfChallenges[id].hash, "hex");
  return timingSafeEqual(Buffer.from(flagHash(id, flag), "hex"), expected);
}

/** One counter document per UTC hour. */
export const hourKey = (at: number) => new Date(at).toISOString().slice(0, 13);

export function createCtfService(db: Firestore, clock = Date.now) {
  function enabled() {
    // Emulator only until production gets its own decision, like gems.
    if (process.env.PEERSWAP_LEARNING_CTF !== "true" || learningTargetLoaded !== "emulator")
      throw ctfError("ctf_disabled");
  }
  const refsOf = (uid: string) => {
    const refs = learningRefs(db, uid);
    return {
      refs,
      solves: refs.profile.collection("learning_ctf_solves"),
      limits: refs.profile.collection("learning_ctf_limits"),
    };
  };

  async function get(uid: string) {
    enabled();
    const { refs, solves } = refsOf(uid);
    return db.runTransaction(async (tx) => {
      await readAccess(tx, refs, uid);
      const docs = await tx.get(solves);
      const solved = docs.docs.map((doc) => doc.id).filter(isCtfId);
      const points = solved.reduce((sum, id) => sum + ctfChallenges[id].points, 0);
      return { solved, points };
    });
  }

  async function submit(uid: string, id: unknown, flag: unknown) {
    enabled();
    if (!isCtfId(id)) throw learningError("invalid-argument", "challenge");
    const { refs, solves, limits } = refsOf(uid);
    return db.runTransaction(async (tx) => {
      const access = await readAccess(tx, refs, uid);
      if (access && access.state !== "active") throw ctfError("generation");
      const now = clock();
      const counter = limits.doc(hourKey(now));
      const [solve, used] = await tx.getAll(solves.doc(id), counter);
      if (solve.exists) return { correct: true, alreadySolved: true };
      const count = used.exists ? used.get("count") : 0;
      if (!Number.isSafeInteger(count) || count >= ctfPolicy.attemptsPerHour)
        throw learningError("resource-exhausted", "ctf_rate");
      // Only the count is kept: wrong guesses are not stored.
      tx.set(counter, { count: count + 1 });
      const correct = checkFlag(id, flag);
      if (correct) tx.set(solves.doc(id), { points: ctfChallenges[id].points, solvedAt: now });
      return { correct, alreadySolved: false };
    });
  }

  return { get, submit };
}
