import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";
import { initializeApp, deleteApp } from "firebase/app";
import {
  collection,
  collectionGroup,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  documentId,
  getDocFromServer,
  getDocsFromServer,
  getFirestore,
  limit,
  orderBy,
  query,
  setDoc,
  startAfter,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import { assertLearningFixtureTarget, project } from "../scripts/seed-learning-emulator.mjs";

assertLearningFixtureTarget();
const rules = await readFile(new URL("../firestore.rules", import.meta.url), "utf8");
const activeFence = { schemaVersion: 1, state: "active", generation: "a".repeat(32) };
const token = (extra = {}) => ({
  aud: project,
  iss: `https://securetoken.google.com/${project}`,
  learningPilot: true,
  firebase: { sign_in_provider: "password" },
  ...extra,
});

test("Learning Rules enforce owner reads, bounded pagination and unconditional client write denial", async (t) => {
  const env = await initializeTestEnvironment({
    projectId: project,
    firestore: { host: "127.0.0.1", port: 8187, rules },
  });
  t.after(() => env.cleanup());
  const a = randomUUID(),
    b = randomUUID(),
    admin = randomUUID();
  const prefix = `profiles/${a}/learning_enrollments`;
  const enrollment = `${prefix}/release-00`;
  const result = `${enrollment}/results/activity`;
  const privatePaths = [
    `profiles/${a}/learning_attempts/receipt`,
    `profiles/${a}/learning_limits/limit`,
    `learning_lifecycle/${a}`,
    "learning_releases/private-control",
  ];
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await Promise.all([
      setDoc(doc(db, `profiles/${a}`), { id: a, is_active: true }),
      setDoc(doc(db, `learning_lifecycle/${a}`), activeFence),
      setDoc(doc(db, `profiles/${admin}`), {
        id: admin,
        is_active: true,
        onboarding_status: "skipped",
      }),
      setDoc(doc(db, `learning_lifecycle/${admin}`), activeFence),
      setDoc(doc(db, `profiles/${admin}/learning_enrollments/admin-course`), { own: true }),
      setDoc(doc(db, result), { outcome: "retry" }),
      setDoc(doc(db, `${prefix}/orphan/results/activity`), { outcome: "retry" }),
      ...Array.from({ length: 21 }, (_, i) =>
        setDoc(doc(db, `${prefix}/release-${String(i).padStart(2, "0")}`), {
          status: "active",
          updatedAt: Timestamp.fromMillis(12345),
        }),
      ),
    ]);
  });
  const owner = env.authenticatedContext(a, token()).firestore();
  const outsider = env.authenticatedContext(b, token()).firestore();
  const ordinaryAdmin = env.authenticatedContext(admin, token({ admin: true })).firestore();
  const unauthorized = [
    outsider,
    ordinaryAdmin,
    env.unauthenticatedContext().firestore(),
    env.authenticatedContext(a, token({ learningPilot: false })).firestore(),
    env.authenticatedContext(a, token({ firebase: { sign_in_provider: "anonymous" } })).firestore(),
    env.authenticatedContext(a, token({ aud: "ordinary-live" })).firestore(),
    // The issuer must match the audience, even for the other reviewed project.
    env.authenticatedContext(a, token({ aud: "beaming-multiplexer-qsmzh" })).firestore(),
    env.authenticatedContext(a, token({ aud: "peerswap-staging" })).firestore(),
  ];
  for (const db of unauthorized) {
    await assertFails(getDocFromServer(doc(db, enrollment)));
    await assertFails(getDocFromServer(doc(db, result)));
    await assertFails(getDocsFromServer(query(collection(db, prefix), limit(20))));
  }
  await assertSucceeds(
    getDocFromServer(doc(ordinaryAdmin, `profiles/${admin}/learning_enrollments/admin-course`)),
  );
  // The production and staging bindings: their own audience and matching issuer are accepted.
  for (const project of ["beaming-multiplexer-qsmzh", "peerswap-staging"])
    await assertSucceeds(
      getDocFromServer(
        doc(
          env
            .authenticatedContext(
              a,
              token({ aud: project, iss: `https://securetoken.google.com/${project}` }),
            )
            .firestore(),
          enrollment,
        ),
      ),
    );
  await assertSucceeds(getDocFromServer(doc(owner, enrollment)));
  await assertSucceeds(getDocFromServer(doc(owner, result)));
  await assertFails(getDocFromServer(doc(owner, `${prefix}/orphan/results/activity`)));
  await assertSucceeds(
    getDocsFromServer(query(collection(owner, `${enrollment}/results`), limit(1))),
  );
  await assertFails(getDocsFromServer(collection(owner, prefix)));
  await assertFails(getDocsFromServer(query(collection(owner, prefix), limit(21))));
  await assertFails(
    getDocsFromServer(query(collection(owner, `${enrollment}/results`), limit(21))),
  );
  await assertFails(
    getDocsFromServer(query(collectionGroup(owner, "learning_enrollments"), limit(20))),
  );
  await assertFails(getDocsFromServer(query(collectionGroup(owner, "results"), limit(20))));
  const order = [orderBy("updatedAt", "desc"), orderBy(documentId(), "desc")];
  const first = await assertSucceeds(
    getDocsFromServer(query(collection(owner, prefix), ...order, limit(20))),
  );
  const next = await assertSucceeds(
    getDocsFromServer(
      query(collection(owner, prefix), ...order, startAfter(first.docs.at(-1)), limit(20)),
    ),
  );
  assert.equal(first.size, 20);
  assert.deepEqual(
    next.docs.map((d) => d.id),
    ["release-00"],
  );
  for (const db of [owner, outsider, ordinaryAdmin]) {
    for (const p of [...privatePaths, enrollment, result]) {
      await assertFails(setDoc(doc(db, p), { status: "completed" }));
      await assertFails(updateDoc(doc(db, p), { status: "completed" }));
      await assertFails(deleteDoc(doc(db, p)));
    }
    for (const p of privatePaths) await assertFails(getDocFromServer(doc(db, p)));
  }
  await assertFails(setDoc(doc(owner, `${prefix}/new-fake-release`), { status: "completed" }));
  for (const state of ["erasing", "accountClosed"]) {
    await env.withSecurityRulesDisabled((context) =>
      updateDoc(doc(context.firestore(), `learning_lifecycle/${a}`), { state }),
    );
    await assertFails(getDocFromServer(doc(owner, enrollment)));
    await assertFails(getDocsFromServer(query(collection(owner, prefix), limit(20))));
  }
});

test("explicit named demo database loads identical Learning Rules without opening the live project", async (t) => {
  const config = JSON.parse(await readFile(new URL("../firebase.json", import.meta.url), "utf8"));
  const database = config.firestore[0].database;
  assert.notEqual(database, "(default)");
  const response = await fetch(
    `http://127.0.0.1:8187/emulator/v1/projects/${project}/databases/${encodeURIComponent(database)}:securityRules`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rules: { files: [{ name: "firestore.rules", content: rules }] } }),
    },
  );
  assert.equal(response.status, 200, await response.text());
  const a = randomUUID(),
    b = randomUUID();
  function client(uid, claim) {
    const app = initializeApp({ projectId: project, apiKey: "local-learning-demo" }, randomUUID());
    t.after(() => deleteApp(app));
    const db = getFirestore(app, database);
    connectFirestoreEmulator(db, "127.0.0.1", 8187, {
      mockUserToken: claim === "owner" ? claim : { sub: uid, user_id: uid, ...token(claim) },
    });
    return db;
  }
  const writer = client("fixture", "owner");
  const owner = client(a, {}),
    peer = client(b, { admin: true });
  const enrollment = `profiles/${a}/learning_enrollments/named-course`;
  await setDoc(doc(writer, `profiles/${a}`), {
    id: a,
    is_active: true,
    onboarding_status: "completed",
  });
  await setDoc(doc(writer, `learning_lifecycle/${a}`), activeFence);
  await setDoc(doc(writer, enrollment), { status: "active" });
  await assertSucceeds(getDocFromServer(doc(owner, enrollment)));
  await assertFails(getDocFromServer(doc(peer, enrollment)));
  await assertFails(updateDoc(doc(owner, enrollment), { status: "completed" }));
});
