// Synthetic Stage 1 Rules execution. No application initializer, Admin SDK or live credentials.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { externalAttempts } from "./helpers/stage1-transport.mjs";
const project = process.env.GCLOUD_PROJECT;
assert.match(project ?? "", /^demo-peerswap-stage1-b-[a-f0-9]{8}$/);
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8487");
assert.equal(process.env.FIRESTORE_DATABASE_ID, "(default)");
for (const key of [
  "GOOGLE_APPLICATION_CREDENTIALS",
  "GOOGLE_OAUTH_ACCESS_TOKEN",
  "FIREBASE_TOKEN",
  "FIREBASE_CONFIG",
  "CHAT_REQUESTS_EMULATOR_ENABLED",
])
  assert.ok(!process.env[key], key);
const { initializeTestEnvironment } = await import("@firebase/rules-unit-testing");
const sdk = await import("firebase/firestore");
const {
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  collection,
  where,
  limit,
  Timestamp,
  serverTimestamp,
} = sdk;
sdk.setLogLevel("silent");
const results = [];
let env;
async function check(id, fn, expected = "allow") {
  try {
    let timer;
    try {
      await Promise.race([
        fn(),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error("Case timeout: " + id)), 8000);
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
    results.push({ id, expected, status: "passed", actual: expected });
  } catch (e) {
    results.push({ id, expected, status: "failed", code: e.code ?? e.name, message: e.message });
  }
  await writeFile(
    process.env.D43H_OUT,
    JSON.stringify(
      { project, database: "(default)", compiled: !!env, results, externalAttempts },
      null,
      2,
    ),
  );
  console.log("case", results.length, id, results.at(-1).status);
}
async function denied(promise) {
  try {
    await promise;
  } catch (e) {
    assert.equal(e.code, "permission-denied");
    return;
  }
  assert.fail("Unexpected allowed operation");
}
const profile = (id) => ({
  id,
  first_name: "Synthetic",
  last_name: "Owner",
  bio: "",
  teach: [],
  learn: [],
  plan: "free",
  peercoins: 10,
  weekly_lessons_used: 0,
  is_active: true,
  is_demo: false,
  onboarding_status: "pending",
});
const start = () => Timestamp.fromMillis(Date.now() + 3600_000),
  end = () => Timestamp.fromMillis(Date.now() + 7200_000);
const availability = (id, patch = {}) => ({
  id,
  owner_id: "owner",
  partner_id: null,
  kind: "teach",
  skill: "TypeScript",
  description: "Synthetic only",
  is_online: true,
  starts_at: start(),
  ends_at: end(),
  status: "open",
  peerpoint_cost: 1,
  created_at: serverTimestamp(),
  owner_done: false,
  partner_done: false,
  ...patch,
});
const slot = {
  owner_id: "owner",
  partner_id: "peer",
  kind: "teach",
  skill: "TypeScript",
  description: "Legacy",
  is_online: true,
  starts_at: "2026-11-20T05:00:00Z",
  ends_at: "2026-11-20T06:00:00Z",
  status: "confirmed",
  peerpoint_cost: 1,
  owner_done: false,
  partner_done: false,
};
try {
  env = await initializeTestEnvironment({
    projectId: project,
    firestore: {
      host: "127.0.0.1",
      port: 8487,
      rules: await readFile(process.env.D43H_RULES, "utf8"),
    },
  });
  const owner = env.authenticatedContext("owner").firestore(),
    peer = env.authenticatedContext("peer").firestore(),
    other = env.authenticatedContext("other").firestore(),
    admin = env.authenticatedContext("admin", { admin: true }).firestore(),
    anon = env.unauthenticatedContext().firestore();
  await env.withSecurityRulesDisabled(async (c) => {
    const db = c.firestore();
    for (const uid of ["owner", "peer"]) await setDoc(doc(db, "profiles", uid), profile(uid));
    await setDoc(doc(db, "swap_sessions", "existing"), {
      requester_id: "owner",
      partner_id: "peer",
      learner_id: "owner",
      teacher_id: "peer",
      status: "accepted",
      is_settled: false,
    });
    for (const status of [
      "open",
      "requested",
      "confirmed",
      "in_progress",
      "cancelled",
      "completed",
    ])
      await setDoc(doc(db, "calendar_slots", status), {
        ...slot,
        status,
        partner_id: status === "open" ? null : "peer",
      });
    await setDoc(doc(db, "point_transactions", "existing"), {
      learner_id: "owner",
      teacher_id: "peer",
      points: 1,
    });
    await setDoc(doc(db, "subscription_requests", "existing"), {
      user_id: "owner",
      status: "pending_payment",
    });
    await setDoc(doc(db, "chat_requests", "request"), {
      senderId: "owner",
      recipientId: "peer",
      status: "pending",
    });
    await setDoc(doc(db, "private_conversations", "conversation"), {
      participantIds: ["owner", "peer"],
      consent: "accepted",
    });
    await setDoc(doc(db, "private_conversations", "conversation", "messages", "message"), {
      senderId: "owner",
      text: "Synthetic",
    });
    await setDoc(doc(db, "profiles", "owner", "chat_blocks", "peer"), {
      peerUid: "peer",
      blocked: true,
    });
    for (const [id, patch] of [
      ["ambiguous", { booking_history: ["old"] }],
      ["requested", { status: "requested", partner_id: "peer" }],
      ["cancelled", { status: "cancelled" }],
      ["malformed", { starts_at: "not-a-timestamp" }],
    ])
      await setDoc(
        doc(db, "calendar_mvp_availability", id),
        availability(id, { created_at: Timestamp.now(), ...patch }),
      );
  });
  for (const [label, db] of [
    ["owner", owner],
    ["peer", peer],
    ["admin", admin],
  ]) {
    await check(
      `${label}: deny session create`,
      () =>
        denied(
          setDoc(doc(db, "swap_sessions", `new_${label}`), {
            requester_id: label,
            partner_id: "other",
            status: "pending",
          }),
        ),
      "deny",
    );
    for (const patch of [
      { status: "accepted" },
      { status: "cancelled" },
      { requester_confirmed: true },
      { partner_confirmed: true },
      { learner_id: "other" },
      { is_settled: true },
    ])
      await check(
        `${label}: deny session ${JSON.stringify(patch)}`,
        () => denied(updateDoc(doc(db, "swap_sessions", "existing"), patch)),
        "deny",
      );
    await check(
      `${label}: deny session delete`,
      () => denied(deleteDoc(doc(db, "swap_sessions", "existing"))),
      "deny",
    );
    for (const patch of [
      { peercoins: 99 },
      { plan: "pro" },
      { weekly_lessons_used: 2 },
      { weekly_points_used: 2 },
      { week_start: "forged" },
    ])
      await check(
        `${label}: deny profile ${JSON.stringify(patch)}`,
        () => denied(updateDoc(doc(db, "profiles", "owner"), patch)),
        "deny",
      );
    for (const action of [
      () =>
        setDoc(doc(db, "point_transactions", `new_${label}`), {
          learner_id: label,
          teacher_id: "peer",
          points: 1,
        }),
      () => updateDoc(doc(db, "point_transactions", "existing"), { points: 99 }),
      () => deleteDoc(doc(db, "point_transactions", "existing")),
      () =>
        setDoc(doc(db, "subscription_requests", `new_${label}`), {
          user_id: label,
          status: "pending_payment",
        }),
      () => updateDoc(doc(db, "subscription_requests", "existing"), { status: "approved" }),
      () => deleteDoc(doc(db, "subscription_requests", "existing")),
      () => deleteDoc(doc(db, "profiles", "owner")),
    ])
      await check(
        `${label}: deny financial write ${results.length}`,
        () => denied(action()),
        "deny",
      );
  }
  await check("new owner provisioning", () =>
    setDoc(
      doc(env.authenticatedContext("new_user").firestore(), "profiles", "new_user"),
      profile("new_user"),
    ),
  );
  // Run the real transactional provisioner, replacing only its application DB binding.
  const provisionDb = env.authenticatedContext("source_user").firestore();
  const binding = Symbol.for("peerswap.stage1.provision");
  globalThis[binding] = provisionDb;
  const provisionFile = join(process.env.D43H_WORKSPACE, "stage1-provision.mjs");
  const provisionBuild = await build({
    entryPoints: ["src/lib/profile-provisioning.ts"],
    outfile: provisionFile,
    bundle: true,
    platform: "node",
    format: "esm",
    packages: "external",
    metafile: true,
    plugins: [
      {
        name: "emulator-profile-binding",
        setup(b) {
          b.onResolve({ filter: /^\.\/firebase$/ }, () => ({
            path: "emulator-db",
            namespace: "isolated",
          }));
          b.onLoad({ filter: /.*/, namespace: "isolated" }, () => ({
            contents: "export const db=globalThis[Symbol.for('peerswap.stage1.provision')];",
          }));
        },
      },
    ],
  });
  assert.ok(
    !Object.keys(provisionBuild.metafile.inputs).some((path) =>
      /src\/lib\/firebase\.ts$/.test(path),
    ),
  );
  const { provisionProfile } = await import(pathToFileURL(provisionFile).href);
  delete globalThis[binding];
  await check("real provisionProfile creates fixed defaults transactionally", async () => {
    const data = await provisionProfile(
      { uid: "source_user", displayName: "Synthetic User" },
      true,
    );
    assert.equal(data.peercoins, 10);
    assert.equal(data.plan, "free");
    assert.equal(data.weekly_lessons_used, 0);
  });
  await env.withSecurityRulesDisabled(async (c) => {
    await updateDoc(doc(c.firestore(), "profiles", "source_user"), {
      peercoins: 23,
      plan: "premium",
    });
  });
  await check("real provisionProfile preserves existing balances and entitlements", async () => {
    const data = await provisionProfile(
      { uid: "source_user", displayName: "Synthetic User" },
      true,
    );
    assert.equal(data.peercoins, 23);
    assert.equal(data.plan, "premium");
  });
  await check("admin own provisioning pins free defaults", () =>
    setDoc(doc(admin, "profiles", "admin"), profile("admin")),
  );
  await check(
    "admin provisioning cannot mint entitlement",
    () =>
      denied(
        setDoc(
          doc(
            env.authenticatedContext("evil_admin", { admin: true }).firestore(),
            "profiles",
            "evil_admin",
          ),
          { ...profile("evil_admin"), plan: "pro", peercoins: 500 },
        ),
      ),
    "deny",
  );
  await check("nonfinancial owner profile edit", () =>
    updateDoc(doc(owner, "profiles", "owner"), { first_name: "Changed" }),
  );
  await check(
    "outsider profile edit denied",
    () => denied(updateDoc(doc(other, "profiles", "owner"), { first_name: "Other" })),
    "deny",
  );
  for (const db of [owner, peer])
    await check("participant session read " + results.length, () =>
      getDoc(doc(db, "swap_sessions", "existing")),
    );
  await check("session participant list", () =>
    getDocs(query(collection(owner, "swap_sessions"), where("requester_id", "==", "owner"))),
  );
  await check(
    "outsider session read",
    () => denied(getDoc(doc(other, "swap_sessions", "existing"))),
    "deny",
  );
  await check("owner ledger read", () => getDoc(doc(owner, "point_transactions", "existing")));
  await check("owner historical subscription read", () =>
    getDoc(doc(owner, "subscription_requests", "existing")),
  );
  for (const [label, db] of [
    ["owner", owner],
    ["peer", peer],
    ["admin", admin],
  ]) {
    for (const status of [
      "open",
      "requested",
      "confirmed",
      "in_progress",
      "cancelled",
      "completed",
    ]) {
      await check(
        `${label}: legacy ${status} update denied`,
        () =>
          denied(
            updateDoc(doc(db, "calendar_slots", status), {
              status: "open",
              partner_id: null,
              owner_done: false,
              partner_done: false,
            }),
          ),
        "deny",
      );
      await check(
        `${label}: legacy ${status} delete denied`,
        () => denied(deleteDoc(doc(db, "calendar_slots", status))),
        "deny",
      );
    }
    await check(
      `${label}: legacy create denied even with marker`,
      () =>
        denied(
          setDoc(
            doc(db, "calendar_slots", `forged_${label}`),
            availability(`forged_${label}`, { never_booked: true }),
          ),
        ),
      "deny",
    );
  }
  await check("historical participant calendar read", () =>
    getDoc(doc(peer, "calendar_slots", "confirmed")),
  );
  for (const kind of ["teach", "learn", "personal"]) {
    const id = "new_" + kind;
    await check(`owner availability create ${kind}`, () =>
      setDoc(
        doc(owner, "calendar_mvp_availability", id),
        availability(id, { kind, peerpoint_cost: kind === "personal" ? 0 : 1 }),
      ),
    );
  }
  await check("owner availability metadata update", () =>
    updateDoc(doc(owner, "calendar_mvp_availability", "new_teach"), {
      skill: "Firebase",
      description: "Updated",
      starts_at: start(),
      ends_at: end(),
      is_online: false,
    }),
  );
  await check("owner bounded availability query", () =>
    getDocs(
      query(
        collection(owner, "calendar_mvp_availability"),
        where("owner_id", "==", "owner"),
        limit(50),
      ),
    ),
  );
  await check("owner availability get", () =>
    getDoc(doc(owner, "calendar_mvp_availability", "new_teach")),
  );
  await check(
    "unbounded availability query denied",
    () =>
      denied(
        getDocs(
          query(collection(owner, "calendar_mvp_availability"), where("owner_id", "==", "owner")),
        ),
      ),
    "deny",
  );
  for (const [label, db] of [
    ["other", other],
    ["admin", admin],
    ["anonymous", anon],
  ]) {
    await check(
      `${label}: availability edit denied`,
      () =>
        denied(updateDoc(doc(db, "calendar_mvp_availability", "new_teach"), { skill: "Tamper" })),
      "deny",
    );
    await check(
      `${label}: availability delete denied`,
      () => denied(deleteDoc(doc(db, "calendar_mvp_availability", "new_teach"))),
      "deny",
    );
    await check(
      `${label}: availability read denied`,
      () => denied(getDoc(doc(db, "calendar_mvp_availability", "new_teach"))),
      "deny",
    );
    await check(
      `${label}: availability owner spoof denied`,
      () =>
        denied(
          setDoc(
            doc(db, "calendar_mvp_availability", `spoof_${label}`),
            availability(`spoof_${label}`),
          ),
        ),
      "deny",
    );
  }
  for (const patch of [
    { owner_id: "peer" },
    { kind: "learn" },
    { peerpoint_cost: 0 },
    { partner_id: "peer" },
    { status: "requested" },
    { status: "confirmed" },
    { status: "completed" },
    { owner_done: true },
    { partner_done: true },
    { is_settled: true },
    { accepted_by: "owner" },
    { never_booked: true },
    { created_at: serverTimestamp() },
  ])
    await check(
      `availability protected ${JSON.stringify(patch)}`,
      () => denied(updateDoc(doc(owner, "calendar_mvp_availability", "new_teach"), patch)),
      "deny",
    );
  for (const patch of [
    { status: "requested" },
    { partner_id: "peer" },
    { owner_done: true },
    { partner_done: true },
    { is_settled: false },
    { accepted_by: "owner" },
    { never_booked: true },
    { kind: "unsupported" },
    { peerpoint_cost: 2 },
    { starts_at: "2026-11-20T05:00:00Z" },
    { ends_at: Timestamp.fromMillis(0) },
    { description: "x".repeat(2001) },
    { skill: "x".repeat(81) },
    { created_at: Timestamp.fromMillis(0) },
  ]) {
    const id = "bad_" + results.length;
    await check(
      `invalid availability create ${id}`,
      () => denied(setDoc(doc(owner, "calendar_mvp_availability", id), availability(id, patch))),
      "deny",
    );
  }
  for (const id of ["ambiguous", "requested", "cancelled", "malformed"]) {
    await check(
      `ambiguous/new-namespace ${id} cannot reset`,
      () =>
        denied(
          updateDoc(doc(owner, "calendar_mvp_availability", id), {
            status: "open",
            partner_id: null,
          }),
        ),
      "deny",
    );
    await check(
      `ambiguous/new-namespace ${id} cannot delete`,
      () => denied(deleteDoc(doc(owner, "calendar_mvp_availability", id))),
      "deny",
    );
  }
  await check("owner never-booked availability delete", () =>
    deleteDoc(doc(owner, "calendar_mvp_availability", "new_teach")),
  );
  await check("chat request participant read", () =>
    getDoc(doc(owner, "chat_requests", "request")),
  );
  await check(
    "chat request outsider read denied",
    () => denied(getDoc(doc(other, "chat_requests", "request"))),
    "deny",
  );
  await check("private message participant read", () =>
    getDoc(doc(owner, "private_conversations", "conversation", "messages", "message")),
  );
  await check(
    "private message outsider read denied",
    () =>
      denied(getDoc(doc(other, "private_conversations", "conversation", "messages", "message"))),
    "deny",
  );
  await check(
    "private direct write stays denied",
    () =>
      denied(
        setDoc(doc(owner, "private_conversations", "conversation", "messages", "new"), {
          senderId: "owner",
          text: "test",
        }),
      ),
    "deny",
  );
  await check("owner block projection read", () =>
    getDoc(doc(owner, "profiles", "owner", "chat_blocks", "peer")),
  );
  await check(
    "block direct mutation stays denied",
    () =>
      denied(updateDoc(doc(owner, "profiles", "owner", "chat_blocks", "peer"), { blocked: false })),
    "deny",
  );
  await check(
    "direct moderation report create stays denied",
    () =>
      denied(
        setDoc(doc(owner, "reports", "moderation"), {
          reporter_id: "owner",
          reported_user_id: "peer",
          reason: "spam",
        }),
      ),
    "deny",
  );
  await check("discovery profile read preserved", () => getDoc(doc(other, "profiles", "owner")));
  assert.deepEqual(externalAttempts, []);
} finally {
  await env?.cleanup();
  await writeFile(
    process.env.D43H_OUT,
    JSON.stringify(
      { project, database: "(default)", compiled: !!env, results, externalAttempts },
      null,
      2,
    ),
  );
}
const failed = results.filter((r) => r.status !== "passed");
console.log(
  JSON.stringify({
    passed: results.length - failed.length,
    failed: failed.length,
    failures: failed,
  }),
);
assert.equal(failed.length, 0);
