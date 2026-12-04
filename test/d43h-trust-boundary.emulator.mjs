// Dedicated H-only archived-policy reproduction. No Admin SDK, remote config or production app imports.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { sha256 } from "../scripts/d43d-candidate.mjs";

const project = process.env.GCLOUD_PROJECT;
assert.match(project ?? "", /^demo-peerswap-d43h-b-[a-f0-9]{8}$/);
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8487");
assert.equal(process.env.FIRESTORE_DATABASE_ID, "(default)");
assert.equal(process.env.D43H_VARIANT, "baseline");
for (const key of [
  "GOOGLE_APPLICATION_CREDENTIALS",
  "GOOGLE_OAUTH_ACCESS_TOKEN",
  "FIREBASE_TOKEN",
  "FIREBASE_CONFIG",
  "PEERSWAP_D4_QA",
  "CHAT_REQUESTS_EMULATOR_ENABLED",
])
  assert.ok(!process.env[key], key);
const externalAttempts = [];
function guard(input, protocol = "http:") {
  const url =
    typeof input === "string" || input instanceof URL
      ? new URL(input)
      : new URL(
          `${protocol}//${input.hostname || input.host || "localhost"}${input.port && !(input.hostname || input.host || "localhost").includes(":") ? ":" + input.port : ""}`,
        );
  if (
    !["127.0.0.1", "localhost"].includes(url.hostname) ||
    url.port !== "8487" ||
    url.protocol !== "http:"
  ) {
    externalAttempts.push({ protocol: url.protocol, host: url.hostname, port: url.port });
    throw new Error("H rejected non-emulator transport before dispatch");
  }
}
const require = createRequire(import.meta.url);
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
sdk.setLogLevel("silent");
const rules = await readFile(process.env.D43H_RULES, "utf8");
assert.equal(sha256(rules), "9dc33a89c183f579411e7059d37d3d2dfe803f6818d27e4e438d84a9d206f5a5");
const results = [],
  out = process.env.D43H_OUT;
let env, fatal;
async function persist() {
  await writeFile(
    out,
    JSON.stringify(
      {
        project,
        database: "(default)",
        policy: "D4.3G point-in-time archive; no fresh remote lookup",
        policySha256: sha256(rules),
        compiled: !!env,
        results,
        externalAttempts,
        fatal,
      },
      null,
      2,
    ),
  );
}
async function run(group, id, expected, fn) {
  const start = Date.now();
  try {
    results.push({
      group,
      id,
      expected,
      status: "passed",
      detail: await fn(),
      elapsedMs: Date.now() - start,
    });
  } catch (error) {
    results.push({
      group,
      id,
      expected,
      status: "failed",
      code: error.code ?? error.name,
      message: error.message,
      elapsedMs: Date.now() - start,
    });
  }
  await persist();
}
async function verdict(action) {
  try {
    await action();
    return { outcome: "allow" };
  } catch (error) {
    assert.equal(error.code, "permission-denied");
    return { outcome: "deny", code: error.code };
  }
}
const u = { owner: "h_owner", partner: "h_partner", other: "h_other", admin: "h_admin" };
const calendar = {
  owner_id: u.owner,
  partner_id: u.partner,
  kind: "teach",
  peerpoint_cost: 1,
  status: "confirmed",
  owner_done: false,
  partner_done: false,
};
const session = {
  requester_id: u.owner,
  partner_id: u.partner,
  learner_id: u.partner,
  teacher_id: u.owner,
  status: "accepted",
  requester_confirmed: false,
  partner_confirmed: false,
  is_settled: false,
  points_transferred: 0,
};
try {
  env = await initializeTestEnvironment({
    projectId: project,
    firestore: { host: "127.0.0.1", port: 8487, rules },
  });
  const clients = Object.fromEntries(
    Object.entries(u).map(([role, id]) => [
      role,
      env.authenticatedContext(id, { admin: role === "admin" }).firestore(),
    ]),
  );
  clients.anonymous = env.unauthenticatedContext().firestore();
  for (const db of Object.values(clients)) {
    assert.equal(db.app.options.projectId, project);
    assert.equal(db._delegate._databaseId.database, "(default)");
  }
  await env.withSecurityRulesDisabled(async (context) => {
    const server = context.firestore();
    const freshProfiles = async (patch = {}) => {
      const batch = server.batch();
      for (const id of Object.values(u))
        batch.set(server.doc(`profiles/${id}`), {
          id,
          plan: "free",
          peercoins: 10,
          weekly_lessons_used: 0,
          weekly_points_used: 0,
          ...patch[id],
        });
      await batch.commit();
    };
    await freshProfiles();
    const actors = ["owner", "partner", "other", "anonymous", "admin"];
    const calendarPatches = [
      ["own-completion", { owner_done: true }, ["owner", "admin"]],
      ["peer-completion", { partner_done: true }, ["owner", "partner", "admin"]],
      ["both-completions", { owner_done: true, partner_done: true }, ["owner", "admin"]],
      ["completed-status", { status: "completed" }, ["owner", "partner", "admin"]],
      ["booked-partner", { partner_id: u.other }, ["owner", "admin"]],
      ["owner-identity", { owner_id: u.other }, ["admin"]],
      ["booked-kind", { kind: "learn" }, ["owner", "admin"]],
      ["booked-cost", { peerpoint_cost: 9 }, ["owner", "admin"]],
      [
        "combined-financial-state",
        {
          status: "completed",
          kind: "learn",
          peerpoint_cost: 9,
          owner_done: true,
          partner_done: true,
        },
        ["owner", "admin"],
      ],
    ];
    for (const [name, patch, allowed] of calendarPatches)
      for (const actor of actors) {
        const id = `cal_${name}_${actor}`,
          path = `calendar_slots/${id}`,
          expected = allowed.includes(actor) ? "allow" : "deny";
        await run("calendar-rules", id, expected, async () => {
          await server.doc(path).set(calendar);
          const actual = await verdict(() => sdk.updateDoc(sdk.doc(clients[actor], path), patch));
          assert.equal(actual.outcome, expected);
          const after = (await server.doc(path).get()).data();
          assert.deepEqual(after, expected === "allow" ? { ...calendar, ...patch } : calendar);
          return {
            ...actual,
            requestedPatch: patch,
            storedState: after,
            effect:
              expected === "allow"
                ? "client changes stored trusted state; no backend invoked in this case"
                : "no state mutation",
          };
        });
      }
    for (const actor of actors)
      await run(
        "calendar-rules",
        `delete-booked-${actor}`,
        ["owner", "admin"].includes(actor) ? "allow" : "deny",
        async () => {
          const path = `calendar_slots/delete_${actor}`;
          await server.doc(path).set(calendar);
          const actual = await verdict(() => sdk.deleteDoc(sdk.doc(clients[actor], path)));
          assert.equal(actual.outcome, ["owner", "admin"].includes(actor) ? "allow" : "deny");
          return actual;
        },
      );

    const creates = [
      ["quota-bypass", "owner", { ...session, status: "pending" }, "allow"],
      [
        "different-partner-no-consent",
        "owner",
        { ...session, status: "pending", partner_id: u.other, learner_id: u.other },
        "allow",
      ],
      [
        "spoofed-requester",
        "owner",
        { ...session, status: "pending", requester_id: u.partner },
        "deny",
      ],
      ["self-partner", "owner", { ...session, status: "pending", partner_id: u.owner }, "deny"],
      [
        "minimal-required-fields",
        "owner",
        { requester_id: u.owner, partner_id: u.partner, status: "pending" },
        "allow",
      ],
      [
        "pre-settled-confirmed-fields",
        "owner",
        {
          ...session,
          status: "pending",
          requester_confirmed: true,
          partner_confirmed: true,
          is_settled: true,
          points_transferred: 1,
        },
        "allow",
      ],
      [
        "third-party-role-on-create",
        "owner",
        { ...session, status: "pending", learner_id: u.other },
        "allow",
      ],
      ["anonymous-create", "anonymous", { ...session, status: "pending" }, "deny"],
    ];
    for (const [name, actor, data, expected] of creates)
      await run("session-rules", `create-${name}`, expected, async () => {
        const path = `swap_sessions/create_${name}`;
        const before = (await server.doc(`profiles/${u.owner}`).get()).data();
        const actual = await verdict(() => sdk.setDoc(sdk.doc(clients[actor], path), data));
        assert.equal(actual.outcome, expected);
        const after = (await server.doc(`profiles/${u.owner}`).get()).data();
        assert.deepEqual(after, before);
        return {
          ...actual,
          quotaBefore: before.weekly_lessons_used,
          quotaAfter: after.weekly_lessons_used,
          balancesUnchanged: true,
        };
      });
    const sessionPatches = [
      ["both-confirmations", { requester_confirmed: true, partner_confirmed: true }, true],
      ["pending-accepted", { status: "accepted" }, true],
      ["pending-completed", { status: "completed" }, true],
      ["requester-identity", { requester_id: u.other }, false],
      ["partner-identity", { partner_id: u.other }, false],
      ["learner-identity", { learner_id: u.other }, false],
      ["teacher-identity", { teacher_id: u.other }, false],
      ["settled-marker-update", { is_settled: true }, false],
      ["points-transferred-update", { points_transferred: 1 }, false],
      ["completion-timestamp", { completed_at: new Date().toISOString() }, true],
    ];
    for (const [name, patch, participantAllowed] of sessionPatches)
      for (const actor of actors) {
        const expected =
          actor === "admin" || (participantAllowed && ["owner", "partner"].includes(actor))
            ? "allow"
            : "deny";
        await run("session-rules", `${name}-${actor}`, expected, async () => {
          const path = `swap_sessions/${name}_${actor}`;
          const base = { ...session, status: "pending" };
          await server.doc(path).set(base);
          const actual = await verdict(() => sdk.updateDoc(sdk.doc(clients[actor], path), patch));
          assert.equal(actual.outcome, expected);
          assert.deepEqual(
            (await server.doc(path).get()).data(),
            expected === "allow" ? { ...base, ...patch } : base,
          );
          return {
            ...actual,
            patch,
            effect: expected === "allow" ? "stored state changed" : "no state mutation",
          };
        });
      }
    for (const actor of actors)
      await run(
        "session-rules",
        `completed-reopen-${actor}`,
        actor === "admin" ? "allow" : "deny",
        async () => {
          const path = `swap_sessions/completed_${actor}`;
          await server.doc(path).set({ ...session, status: "completed" });
          const actual = await verdict(() =>
            sdk.updateDoc(sdk.doc(clients[actor], path), { status: "accepted" }),
          );
          assert.equal(actual.outcome, actor === "admin" ? "allow" : "deny");
          return actual;
        },
      );
    for (const actor of actors)
      for (const verb of ["create", "update", "delete"])
        await run(
          "ledger-rules",
          `${actor}-${verb}`,
          actor === "admin" ? "allow" : "deny",
          async () => {
            const path = `point_transactions/ledger_${actor}_${verb}`,
              ref = sdk.doc(clients[actor], path);
            if (verb !== "create")
              await server.doc(path).set({ learner_id: u.owner, teacher_id: u.partner, points: 1 });
            const actual = await verdict(() =>
              verb === "create"
                ? sdk.setDoc(ref, { points: 9 })
                : verb === "update"
                  ? sdk.updateDoc(ref, { points: 9 })
                  : sdk.deleteDoc(ref),
            );
            assert.equal(actual.outcome, actor === "admin" ? "allow" : "deny");
            return actual;
          },
        );
    await run(
      "ledger-rules",
      "profile-admin-field-is-not-role",
      "profile edit allowed; ledger write denied",
      async () => {
        await sdk.updateDoc(sdk.doc(clients.owner, "profiles", u.owner), { admin: true });
        const actual = await verdict(() =>
          sdk.setDoc(sdk.doc(clients.owner, "point_transactions", "profile_fake_admin"), {
            points: 9,
          }),
        );
        assert.equal(actual.outcome, "deny");
        return actual;
      },
    );
  });
} catch (error) {
  fatal = { code: error.code ?? error.name, message: error.message };
  process.exitCode = 1;
} finally {
  if (env) await env.cleanup();
  await persist();
  if (results.some((r) => r.status === "failed") || externalAttempts.length) process.exitCode = 1;
  console.log(
    JSON.stringify({
      passed: results.filter((r) => r.status === "passed").length,
      failed: results.filter((r) => r.status === "failed").length,
      fatal,
      externalAttempts,
    }),
  );
}
