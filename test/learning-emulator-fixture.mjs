import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import { readFileSync, realpathSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import {
  assertLearningFixtureTarget,
  project,
  seedLearningReleases,
} from "../scripts/seed-learning-emulator.mjs";

export async function learningFixture() {
  assertLearningFixtureTarget();
  const require = createRequire(new URL("../functions/package.json", import.meta.url));
  const { initializeApp, deleteApp } = require("firebase-admin/app");
  const { getAuth } = require("firebase-admin/auth");
  const { getFirestore, Timestamp } = require("firebase-admin/firestore");
  const app = initializeApp({ projectId: project }, `learning-${randomUUID()}`);
  const auth = getAuth(app);
  const db = getFirestore(app);
  await seedLearningReleases(db);
  const inventoriedXpOwners = new Set();

  async function learner({
    capability = true,
    profile = {},
    skipProfile = false,
    xpV2 = false,
  } = {}) {
    assertLearningFixtureTarget();
    const email = `learning-${randomUUID()}@example.test`;
    const password = randomUUID();
    const { uid } = await auth.createUser({ email, password });
    if (capability) await auth.setCustomUserClaims(uid, { learningPilot: true });
    if (!skipProfile) {
      await db.doc(`profiles/${uid}`).set({
        id: uid,
        first_name: "Sinov",
        last_name: "O‘quvchi",
        is_active: true,
        is_demo: false,
        class_only: false,
        onboarding_status: "completed",
        plan: "free",
        peercoins: 10,
        teach: ["Dizayn"],
        learn: ["C++"],
        ...profile,
      });
    }
    const response = await fetch(
      "http://127.0.0.1:9197/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-peerswap-local-key",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, returnSecureToken: true }),
      },
    );
    if (!response.ok) throw new Error("Synthetic Auth sign-in failed.");
    const { idToken } = await response.json();
    const token = await auth.verifyIdToken(idToken);
    if (token.uid !== uid || token.aud !== project)
      throw new Error("Unexpected synthetic Auth project.");
    const synthetic = { uid, email, password, idToken, identity: { uid, token } };
    if (xpV2) {
      const session = await invokeLearning("getLearningSession", {}, synthetic);
      if (session.result?.state !== "active") throw new Error("Synthetic owner session refused.");
      await resetXp(synthetic, false);
      const result = await resetXp(synthetic, true);
      if (result.status !== "ready") throw new Error("Fresh XP owner requires an empty reset.");
    }
    return synthetic;
  }
  async function resetXp(owner, execute = false) {
    assertLearningFixtureTarget();
    const stage = process.env.LEARNING_DEMO_STAGE;
    if (
      process.env.PEERSWAP_LEARNING_V2 !== "true" ||
      process.env.FIRESTORE_DATABASE_ID !== "(default)" ||
      process.env.PEERSWAP_LEARNING_REGION !== "us-central1" ||
      process.env.PEERSWAP_LEARNING_FUNCTIONS_HOST !== "127.0.0.1:5187" ||
      !stage ||
      !/^peerswap-learning-demo-[a-z0-9]+$/i.test(basename(stage)) ||
      realpathSync(stage) !== realpathSync(resolve(process.cwd())) ||
      db.databaseId !== "(default)"
    )
      throw new Error("XP reset requires the disposable V2 Learning stage.");
    const ownership = JSON.parse(
      readFileSync(join(stage, "evidence", "loopback-ownership.json"), "utf8"),
    );
    if (
      ownership.project !== project ||
      ownership.rulesMatch !== true ||
      ![8187, 9197, 5187].every((port) =>
        ownership.listeners?.some(
          (listener) => listener.port === port && listener.ip === "127.0.0.1",
        ),
      )
    )
      throw new Error("XP reset requires verified owned loopback listeners and Rules.");
    const synthetic = await auth.getUser(owner.uid);
    if (
      synthetic.disabled ||
      synthetic.customClaims?.learningPilot !== true ||
      !/^learning-[a-f0-9-]{36}@example\.test$/.test(synthetic.email) ||
      synthetic.email !== owner.email
    )
      throw new Error("XP reset requires a synthetic fixture owner.");
    const { resetSyntheticXp } = await import("../functions/lib/learning/xp-v2-maintenance.js");
    if (execute === true && !inventoriedXpOwners.has(owner.uid))
      throw new Error("Inventory this synthetic XP owner before reset.");
    const result = await resetSyntheticXp(db, owner.uid, execute === true);
    if (execute !== true) inventoriedXpOwners.add(owner.uid);
    return result;
  }
  const close = async () => {
    await db.terminate();
    await deleteApp(app);
  };
  return { db, auth, Timestamp, learner, close, resetXp };
}

export async function invokeLearning(method, data, actor) {
  assertLearningFixtureTarget();
  if (
    ![
      "getLearningSession",
      "enrollLearningCourse",
      "beginVerifiedLearningAttempt",
      "submitVerifiedLearningAttempt",
      "requestLearningErase",
      "getLearningXpSummary",
      "reconcileLearningXp",
      "repairLearningXpSummary",
      "getLearningV2",
      "enrollLearningV2",
      "markLearningV2",
      "beginLearningV2",
      "submitLearningV2",
      "cancelLearningV2",
    ].includes(method)
  )
    throw new Error("Unknown test endpoint.");
  const response = await fetch(`http://127.0.0.1:5187/${project}/us-central1/${method}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(actor ? { Authorization: `Bearer ${actor.idToken}` } : {}),
    },
    body: JSON.stringify({ data }),
  });
  return response.json();
}
