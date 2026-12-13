// Dedicated, disposable Firestore-only suite. Never import application Firebase initialization.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
const project = process.env.GCLOUD_PROJECT;
const variant = process.env.D43D_VARIANT;
assert.match(project ?? "", /^demo-peerswap-d43d-[bc]-[a-f0-9]{8}$/);
assert.ok(["baseline", "candidate"].includes(variant));
assert.ok(project.includes(`-d43d-${variant === "baseline" ? "b" : "c"}-`));
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8487");
assert.equal(process.env.FIRESTORE_DATABASE_ID, "(default)");
for (const key of [
  "GOOGLE_APPLICATION_CREDENTIALS",
  "FIREBASE_TOKEN",
  "GOOGLE_OAUTH_ACCESS_TOKEN",
  "PEERSWAP_D4_QA",
  "CHAT_REQUESTS_EMULATOR_ENABLED",
])
  assert.ok(!process.env[key], key);
const require = createRequire(import.meta.url);
const attemptedExternal = [];
function guard(input, protocol = "http:") {
  let url;
  if (typeof input === "string" || input instanceof URL) url = new URL(input);
  else {
    const host = input.hostname || input.host || "localhost";
    url = new URL(
      `${protocol}//${host}${input.port && !host.includes(":") ? ":" + input.port : ""}`,
    );
  }
  if (
    !["127.0.0.1", "localhost"].includes(url.hostname) ||
    url.port !== "8487" ||
    url.protocol !== "http:"
  ) {
    attemptedExternal.push({ protocol: url.protocol, host: url.hostname, port: url.port });
    throw new Error("D43D rejected non-emulator transport before dispatch");
  }
}
for (const name of ["http", "https"]) {
  const api = require("node:" + name),
    original = api.request;
  api.request = function (input, ...args) {
    guard(input, name + ":");
    return original.call(this, input, ...args);
  };
}
const h2 = require("node:http2"),
  connect = h2.connect;
h2.connect = function (authority, ...args) {
  guard(authority);
  return connect.call(this, authority, ...args);
};
const fetchOriginal = globalThis.fetch;
globalThis.fetch = (input, init) => {
  guard(typeof input === "string" || input instanceof URL ? input : input.url);
  return fetchOriginal(input, init);
};
const { initializeTestEnvironment } = await import("@firebase/rules-unit-testing");
const sdk = await import("firebase/firestore");
const { build } = await import("esbuild");
sdk.setLogLevel("silent");
const rules = await readFile(process.env.D43D_RULES, "utf8");
const out = process.env.D43D_OUT;
const results = [];
let observations = [];
let env;
const uid = {
  owner: "qa_owner",
  empty: "qa_empty",
  peer: "qa_partner",
  other: "qa_other",
  admin: "qa_admin",
};
async function run(id, action, expected = "deny") {
  const started = Date.now();
  observations = [];
  try {
    const detail = await action();
    results.push({
      id,
      expected,
      status: "passed",
      elapsedMs: Date.now() - started,
      actual: observations,
      detail,
    });
  } catch (e) {
    results.push({
      id,
      expected,
      status: "failed",
      code: e.code ?? e.name,
      message: e.message,
      actual: observations,
      elapsedMs: Date.now() - started,
    });
  }
  await writeFile(
    out,
    JSON.stringify(
      {
        variant,
        project,
        database: "(default)",
        host: "127.0.0.1:8487",
        compiled: !!env,
        results,
        attemptedExternal,
      },
      null,
      2,
    ),
  );
}
async function outcome(promise) {
  try {
    await promise;
    observations.push({ outcome: "allow" });
    return "allow";
  } catch (e) {
    observations.push({ outcome: "deny", code: e.code ?? e.name });
    assert.equal(e.code, "permission-denied");
    return "deny";
  }
}
async function readResult(promise) {
  const result = await promise;
  observations.push({ outcome: "allow", size: result.size });
  return result;
}
const wanted = variant === "candidate" ? "allow" : "deny";
try {
  env = await initializeTestEnvironment({
    projectId: project,
    firestore: { host: "127.0.0.1", port: 8487, rules },
  });
  assert.equal(env.projectId, project);
  // Emulator-only synthetic fixtures. All tested reads/writes below use normal rule-enforced clients.
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore(),
      batch = sdk.writeBatch(db);
    for (const [role, id] of Object.entries(uid))
      batch.set(sdk.doc(db, "profiles", id), {
        id,
        first_name: role,
        last_name: "QA",
        is_active: true,
        is_demo: false,
        plan: "free",
        peercoins: 10,
        teach: role === "peer" ? ["React"] : ["Figma"],
        learn: [],
        spokenLanguages: ["O'zbekcha"],
        offeredLevels: role === "peer" ? { React: "intermediate" } : {},
      });
    for (let i = 0; i < 121; i++)
      batch.set(
        sdk.doc(db, "profiles", uid.owner, "chat_blocks", "peer_" + String(i).padStart(3, "0")),
        { blocked: i % 3 === 0 },
      );
    batch.set(sdk.doc(db, "profiles", "peer_000"), {
      id: "peer_000",
      first_name: "Blocked synthetic profile",
      last_name: "QA",
      is_active: true,
      is_demo: false,
      teach: ["React"],
      learn: [],
      spokenLanguages: ["O'zbekcha"],
    });
    batch.set(
      sdk.doc(db, "profiles", uid.owner, "chat_blocks", "peer_000", "unexpected", "secret"),
      { value: "emulator-only" },
    );
    batch.set(sdk.doc(db, "swap_sessions", "qa_swap"), {
      requester_id: uid.owner,
      partner_id: uid.peer,
      status: "accepted",
    });
    batch.set(sdk.doc(db, "calendar_slots", "qa_slot"), {
      owner_id: uid.owner,
      partner_id: uid.peer,
      status: "confirmed",
      peerpoint_cost: 1,
      owner_done: false,
      partner_done: false,
    });
    batch.set(sdk.doc(db, "point_transactions", "qa_tx"), {
      learner_id: uid.owner,
      teacher_id: uid.peer,
      amount: 1,
    });
    batch.set(sdk.doc(db, "private_conversations", "qa_private"), {
      participantIds: [uid.owner, uid.peer],
      consent: "accepted",
    });
    await batch.commit();
  });
  const owner = env.authenticatedContext(uid.owner).firestore();
  const empty = env.authenticatedContext(uid.empty).firestore();
  const other = env.authenticatedContext(uid.other).firestore();
  const admin = env.authenticatedContext(uid.admin, { admin: true }).firestore();
  const guest = env.unauthenticatedContext().firestore();
  for (const db of [owner, empty, other, admin, guest]) {
    assert.equal(db.app.options.projectId, project);
    assert.equal(db._delegate._databaseId.database, "(default)");
  }
  const blocks = (db, id = uid.owner) => sdk.collection(db, "profiles", id, "chat_blocks");
  const ref = (db) => sdk.doc(db, "profiles", uid.owner, "chat_blocks", "peer_000");
  await run(
    "owner-empty-limit50",
    async () => {
      assert.equal(
        await outcome(sdk.getDocs(sdk.query(blocks(empty, uid.empty), sdk.limit(50)))),
        wanted,
      );
    },
    wanted,
  );
  await run(
    "owner-populated-limit1",
    async () => {
      const operation = sdk.getDocs(
        sdk.query(blocks(owner), sdk.orderBy(sdk.documentId()), sdk.limit(1)),
      );
      if (wanted === "allow") assert.equal((await readResult(operation)).size, 1);
      else assert.equal(await outcome(operation), "deny");
    },
    wanted,
  );
  await run(
    "owner-populated-limit50",
    async () => {
      const operation = sdk.getDocs(
        sdk.query(blocks(owner), sdk.orderBy(sdk.documentId()), sdk.limit(50)),
      );
      if (wanted === "allow") assert.equal((await readResult(operation)).size, 50);
      else assert.equal(await outcome(operation), "deny");
    },
    wanted,
  );
  await run(
    "owner-pagination",
    async () => {
      const q = sdk.query(blocks(owner), sdk.orderBy(sdk.documentId()), sdk.limit(50));
      if (wanted === "deny") {
        assert.equal(await outcome(sdk.getDocs(q)), "deny");
        return;
      }
      const first = await readResult(sdk.getDocs(q));
      const second = await readResult(sdk.getDocs(sdk.query(q, sdk.startAfter(first.docs.at(-1)))));
      assert.equal(second.docs[0].id, "peer_050");
      assert.equal(second.size, 50);
    },
    wanted,
  );
  await run("owner-unbounded-denied", async () =>
    assert.equal(await outcome(sdk.getDocs(blocks(owner))), "deny"),
  );
  await run("owner-limit51-denied", async () =>
    assert.equal(await outcome(sdk.getDocs(sdk.query(blocks(owner), sdk.limit(51)))), "deny"),
  );
  await run(
    "owner-get",
    async () => assert.equal(await outcome(sdk.getDoc(ref(owner))), wanted),
    wanted,
  );
  for (const [name, db] of [
    ["anonymous", guest],
    ["other", other],
    ["admin-other-owner", admin],
  ]) {
    await run(name + "-get-denied", async () =>
      assert.equal(await outcome(sdk.getDoc(ref(db))), "deny"),
    );
    await run(name + "-list-denied", async () =>
      assert.equal(await outcome(sdk.getDocs(sdk.query(blocks(db), sdk.limit(50)))), "deny"),
    );
  }
  for (const [name, db] of [
    ["owner", owner],
    ["other", other],
    ["admin", admin],
  ]) {
    for (const [verb, action] of [
      ["create", () => sdk.setDoc(sdk.doc(blocks(db), "new_block"), { blocked: true })],
      ["update", () => sdk.updateDoc(ref(db), { blocked: false })],
      ["delete", () => sdk.deleteDoc(ref(db))],
    ])
      await run(`${name}-${verb}-block-denied`, async () =>
        assert.equal(await outcome(action()), "deny"),
      );
  }
  await run("collection-group-denied", async () =>
    assert.equal(
      await outcome(
        sdk.getDocs(sdk.query(sdk.collectionGroup(owner, "chat_blocks"), sdk.limit(50))),
      ),
      "deny",
    ),
  );
  await run("nested-get-denied", async () =>
    assert.equal(
      await outcome(
        sdk.getDoc(
          sdk.doc(owner, "profiles", uid.owner, "chat_blocks", "peer_000", "unexpected", "secret"),
        ),
      ),
      "deny",
    ),
  );
  await run("nested-list-denied", async () =>
    assert.equal(
      await outcome(
        sdk.getDocs(
          sdk.query(
            sdk.collection(owner, "profiles", uid.owner, "chat_blocks", "peer_000", "unexpected"),
            sdk.limit(50),
          ),
        ),
      ),
      "deny",
    ),
  );
  // Compare concrete unrelated permissions to their archived baseline expectations, not the main rules.
  for (const [id, action, expected] of [
    ["profile-signed-in-read", () => sdk.getDoc(sdk.doc(other, "profiles", uid.owner)), "allow"],
    ["profile-anonymous-read", () => sdk.getDoc(sdk.doc(guest, "profiles", uid.owner)), "deny"],
    [
      "profile-owner-name-update",
      () =>
        sdk.updateDoc(sdk.doc(owner, "profiles", uid.owner), { first_name: "owner updated QA" }),
      "allow",
    ],
    [
      "profile-peer-name-update",
      () => sdk.updateDoc(sdk.doc(other, "profiles", uid.owner), { first_name: "forged" }),
      "deny",
    ],
    [
      "profile-owner-financial-update",
      () => sdk.updateDoc(sdk.doc(owner, "profiles", uid.owner), { peercoins: 99 }),
      "deny",
    ],
    [
      "private-chat-direct-write",
      () =>
        sdk.setDoc(sdk.doc(owner, "private_conversations", "new_private"), {
          participantIds: [uid.owner, uid.peer],
        }),
      "deny",
    ],
    [
      "legacy-chat-participant-send",
      () =>
        sdk.setDoc(sdk.doc(owner, "swap_sessions", "qa_swap", "messages", "qa_message"), {
          senderId: uid.owner,
          text: "Synthetic emulator message",
        }),
      "allow",
    ],
    [
      "legacy-chat-outsider-send",
      () =>
        sdk.setDoc(sdk.doc(other, "swap_sessions", "qa_swap", "messages", "forged_message"), {
          senderId: uid.other,
          text: "Synthetic emulator message",
        }),
      "deny",
    ],
    [
      "private-chat-participant-read",
      () => sdk.getDoc(sdk.doc(owner, "private_conversations", "qa_private")),
      "deny",
    ],
    [
      "legacy-chat-participant-read",
      () => sdk.getDoc(sdk.doc(owner, "swap_sessions", "qa_swap", "messages", "qa_message")),
      "allow",
    ],
    [
      "legacy-chat-outsider-read",
      () => sdk.getDoc(sdk.doc(other, "swap_sessions", "qa_swap", "messages", "qa_message")),
      "deny",
    ],
    [
      "calendar-owner-done-legacy-policy",
      () => sdk.updateDoc(sdk.doc(owner, "calendar_slots", "qa_slot"), { owner_done: true }),
      "allow",
    ],
    [
      "calendar-outsider-update",
      () => sdk.updateDoc(sdk.doc(other, "calendar_slots", "qa_slot"), { owner_done: true }),
      "deny",
    ],
    [
      "ledger-participant-read",
      () => sdk.getDoc(sdk.doc(owner, "point_transactions", "qa_tx")),
      "allow",
    ],
    [
      "ledger-outsider-read",
      () => sdk.getDoc(sdk.doc(other, "point_transactions", "qa_tx")),
      "deny",
    ],
    [
      "ledger-normal-client-write",
      () => sdk.setDoc(sdk.doc(owner, "point_transactions", "forged_tx"), { amount: 999 }),
      "deny",
    ],
    [
      "ledger-admin-legacy-policy",
      () => sdk.setDoc(sdk.doc(admin, "point_transactions", "admin_legacy_tx"), { amount: 1 }),
      "allow",
    ],
  ])
    await run(
      id,
      async () => {
        const actual = await outcome(action());
        assert.equal(actual, expected);
        return { outcome: actual };
      },
      expected,
    );

  const artifact = await build({
    entryPoints: [resolve("src/lib/directory-data.ts")],
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
    packages: "external",
    metafile: true,
    plugins: [
      {
        name: "emulator-db-only",
        setup(build) {
          build.onResolve({ filter: /^\.\/firebase$/ }, () => ({ path: "db", namespace: "d43d" }));
          build.onLoad({ filter: /.*/, namespace: "d43d" }, () => ({
            contents: 'export const db=globalThis[Symbol.for("peerswap.d43d.client")];',
            loader: "js",
          }));
        },
      },
    ],
  });
  assert.ok(
    !Object.keys(artifact.metafile.inputs).some((p) =>
      /firebase\.ts|firebase-applet-config/.test(p),
    ),
  );
  const readerPath = join(process.env.D43D_WORKSPACE, "reader.mjs");
  await writeFile(readerPath, artifact.outputFiles[0].text);
  let readerNumber = 0;
  async function reader(db) {
    globalThis[Symbol.for("peerswap.d43d.client")] = db;
    try {
      return await import(pathToFileURL(readerPath).href + "?client=" + ++readerNumber);
    } finally {
      delete globalThis[Symbol.for("peerswap.d43d.client")];
    }
  }
  await run(
    "application-ownBlockedPeers-empty",
    async () => {
      const actual = await reader(empty);
      if (wanted === "deny") assert.equal(await outcome(actual.ownBlockedPeers(uid.empty)), "deny");
      else assert.equal((await readResult(actual.ownBlockedPeers(uid.empty))).size, 0);
    },
    wanted,
  );
  await run(
    "application-ownBlockedPeers-projection-pagination",
    async () => {
      const actual = await reader(owner);
      if (wanted === "deny") {
        assert.equal(await outcome(actual.ownBlockedPeers(uid.owner)), "deny");
        return;
      }
      const expected = Array.from({ length: 121 }, (_, i) => i)
        .filter((i) => i % 3 === 0)
        .map((i) => "peer_" + String(i).padStart(3, "0"));
      assert.deepEqual([...(await readResult(actual.ownBlockedPeers(uid.owner)))].sort(), expected);
      return { documents: 121, pagesRequired: 3, blocked: expected.length };
    },
    wanted,
  );
  await run("application-ownBlockedPeers-cross-owner-denied", async () => {
    const actual = await reader(other);
    assert.equal(await outcome(actual.ownBlockedPeers(uid.owner)), "deny");
  });
  await run(
    "application-partner-discovery-data-contract",
    async () => {
      const actual = await reader(owner);
      const partner = await readResult(actual.publicPartner(uid.peer));
      assert.equal(partner.id, uid.peer);
      const directory = await readResult(actual.directoryPage());
      assert.ok(directory.rows.some((p) => p.id === uid.peer));
      if (wanted === "deny") {
        assert.equal(await outcome(actual.ownBlockedPeers(uid.owner)), "deny");
        return { blockedByOwnerProjection: true };
      }
      const blocked = await readResult(actual.ownBlockedPeers(uid.owner));
      assert.equal(blocked.has(uid.peer), false);
      assert.ok(directory.rows.some((p) => p.id === "peer_000"));
      assert.equal(blocked.has("peer_000"), true);
      const { filterDirectory } = await import("../src/lib/discovery.ts");
      const visible = filterDirectory(directory.rows, uid.owner, blocked, {
        skill: "",
        language: "",
        level: "",
      });
      assert.equal(
        visible.some((p) => p.id === "peer_000"),
        false,
      );
      assert.equal(
        visible.some((p) => p.id === uid.peer),
        true,
      );
      return {
        partnerExists: true,
        discoveryRows: directory.rows.length,
        ownerBlocksSettled: true,
        blockedProfileExcluded: true,
      };
    },
    variant === "baseline"
      ? "profiles allow; owner-block deny"
      : "dependencies allow; blocked profile excluded",
  );
} finally {
  if (env) await env.cleanup();
  await writeFile(
    out,
    JSON.stringify(
      {
        variant,
        project,
        database: "(default)",
        host: "127.0.0.1:8487",
        compiled: !!env,
        results,
        attemptedExternal,
      },
      null,
      2,
    ),
  );
  console.log(
    JSON.stringify({
      variant,
      passed: results.filter((r) => r.status === "passed").length,
      failed: results.filter((r) => r.status === "failed").length,
      attemptedExternal,
    }),
  );
  if (results.some((r) => r.status === "failed") || attemptedExternal.length) process.exitCode = 1;
}
