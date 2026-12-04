import { test } from "node:test";
import assert from "node:assert/strict";
import { demoConfig, demoEnvironment, recoveryState } from "../scripts/demo-config.mjs";
import {
  validDemoProfile,
  demoPeople,
  demoName,
  demoLabel,
  currentDemoCredentials,
  validateIdentityRecord,
} from "../scripts/demo-fixtures.mjs";
import { requireIdentityConfirmation } from "../scripts/demo-identity.mjs";
import { checkDemoUsers } from "../scripts/demo-check.mjs";
import { resolveEmulatorSettings } from "../src/lib/firebase-environment.ts";
test("Demo Day accepts only its explicit demo namespace and loopback hosts", () => {
  assert.equal(demoConfig({}).project, "demo-peerswap-chat-demoday");
  for (const env of [
    { DEMO_PROJECT: "production" },
    { DEMO_PROJECT: "demo-peerswap-chat-ui" },
    { FIRESTORE_EMULATOR_HOST: "remote:8287" },
    { GCLOUD_PROJECT: "real" },
    { FIRESTORE_DATABASE_ID: "named-live" },
  ])
    assert.throws(() => demoConfig(env));
  assert.equal(
    demoConfig({ DEMO_PROJECT: "demo-peerswap-chat-demoday-fresh" }).database,
    "(default)",
  );
});
test("Demo Day selector cannot enable production or fall back to real config", () => {
  assert.throws(() =>
    resolveEmulatorSettings(false, true, "localhost", true, "demo-peerswap-chat-demoday"),
  );
  assert.throws(() =>
    resolveEmulatorSettings(true, false, "localhost", true, "demo-peerswap-chat-demoday"),
  );
  assert.throws(() =>
    resolveEmulatorSettings(true, true, "public.example", true, "demo-peerswap-chat-demoday"),
  );
  const s = resolveEmulatorSettings(true, true, "127.0.0.1", true, "demo-peerswap-chat-demoday");
  assert.equal(s.projectId, "demo-peerswap-chat-demoday");
  assert.equal(s.authPort, 9297);
  assert.equal(
    resolveEmulatorSettings(true, true, "localhost", true).projectId,
    "demo-peerswap-chat-ui",
  );
});
test("demo environment has no remote credential or metadata fallback", () => {
  const env = demoEnvironment(demoConfig({}));
  assert.equal(env.GCLOUD_PROJECT, "demo-peerswap-chat-demoday");
  assert.equal(env.FIREBASE_AUTH_EMULATOR_HOST, "127.0.0.1:9297");
  assert.equal(env.HTTP_PROXY, "http://127.0.0.1:1");
  assert.equal(env.FIREBASE_TOKEN, undefined);
});
test("fixture verification is deterministic and rejects missing proficiency", () => {
  for (const p of demoPeople) {
    const value = {
      first_name: p.first,
      last_name: p.last,
      teach: p.teach,
      learn: p.learn,
      spokenLanguages: ["O'zbekcha"],
      offeredLevels: p.offeredLevels,
    };
    assert.ok(validDemoProfile(value, p));
    assert.equal(validDemoProfile({ ...value, offeredLevels: {} }, p), false);
  }
});
test("recovery never resets existing request history", () => {
  assert.equal(recoveryState(null), "clean");
  assert.equal(recoveryState({ status: "pending" }), "pending");
  assert.equal(recoveryState({ status: "accepted" }), "continuation");
  assert.equal(recoveryState({ status: "cancelled" }), "terminal");
});

function demoIdentityFixture() {
  const users = demoPeople.map((person) => ({
    uid: `synthetic-${person.role}`,
    email: person.email,
    disabled: false,
  }));
  const profiles = demoPeople.map((person, index) => ({
    id: users[index].uid,
    first_name: person.first,
    last_name: person.last,
    teach: person.teach,
    learn: person.learn,
    spokenLanguages: ["O'zbekcha"],
    offeredLevels: person.offeredLevels,
    is_active: true,
    is_demo: false,
    peercoins: 10,
    weekly_lessons_used: 0,
    plan: "free",
  }));
  users.push({ uid: "synthetic-outsider", email: "outsider@example.test", displayName: "m" });
  const profileDocs = new Map(profiles.map((profile) => [`profiles/${profile.id}`, profile]));
  return {
    users,
    profiles,
    backend: {
      auth: {
        async getUserByEmail(email) {
          const user = users.find((account) => account.email === email);
          if (!user) throw Object.assign(Error("User not found"), { code: "auth/user-not-found" });
          return user;
        },
      },
      db: {
        doc(path) {
          return { get: async () => ({ data: () => profileDocs.get(path) }) };
        },
      },
    },
  };
}

test("demo validation selects the two exact identities in a namespace with a third user", async () => {
  const { backend } = demoIdentityFixture();
  assert.deepEqual(await checkDemoUsers(backend), ["synthetic-A", "synthetic-B"]);
});

test("demo validation rejects missing, disabled or duplicate fixture identities and invalid profiles", async () => {
  for (const [mutate, expectedError] of [
    [({ users }) => (users[1].email = "decoy@example.test"), /identity B is missing/],
    [({ users }) => (users[1].disabled = true), /identity B is invalid/],
    [({ users }) => (users[1].uid = users[0].uid), /identity B is invalid/],
    [({ profiles }) => (profiles[1].id = "synthetic-outsider"), /profile B.*invalid/],
    [({ profiles }) => (profiles[1].first_name = "Unexpected"), /profile B.*invalid/],
    [({ profiles }) => (profiles[1].is_active = false), /profile B.*ineligible/],
    [({ profiles }) => (profiles[1].peercoins = 11), /unexpected financial state/],
  ]) {
    const fixture = demoIdentityFixture();
    mutate(fixture);
    await assert.rejects(checkDemoUsers(fixture.backend), expectedError);
  }
});
test("demo labels change without changing account keys, skills or proficiency", () => {
  assert.deepEqual(demoPeople.map(demoName), ["Abdullajonov Muhammadqodir", "Baxodirov Javlonbek"]);
  assert.deepEqual(demoPeople.map(demoLabel), [
    "User A — Abdullajonov Muhammadqodir",
    "User B — Baxodirov Javlonbek",
  ]);
  assert.deepEqual(
    demoPeople.map((p) => p.email),
    ["aziz@peerswap-demo.example.test", "madina@peerswap-demo.example.test"],
  );
  assert.deepEqual(
    demoPeople.map((p) => p.teach),
    [
      ["SQL", "Excel"],
      ["React", "Frontend Development"],
    ],
  );
  assert.deepEqual(
    demoPeople.map((p) => p.learn),
    [["React", "Frontend Development"], ["SQL"]],
  );
  assert.deepEqual(
    demoPeople.map((p) => p.offeredLevels),
    [
      { SQL: "intermediate", Excel: "advanced" },
      { React: "advanced", "Frontend Development": "advanced" },
    ],
  );
});
test("historical vault labels resolve canonically without mutation of credentials or UID", () => {
  const state = {
    users: demoPeople.map((p) => ({
      ...p,
      first: "historical",
      uid: "synthetic-" + p.role,
      password: "unit-test-placeholder",
    })),
  };
  const before = JSON.stringify(state),
    result = currentDemoCredentials(state);
  assert.equal(JSON.stringify(state), before);
  for (let i = 0; i < 2; i++) {
    assert.ok(result.users[i].password === state.users[i].password, "credential retained");
    assert.equal(result.users[i].uid, state.users[i].uid);
    assert.equal(demoName(result.users[i]), demoName(demoPeople[i]));
  }
  assert.throws(() => currentDemoCredentials({ users: [state.users[0], state.users[0]] }));
});
test("name reconciliation rejects unconfirmed namespaces, mismatched ownership and unexpected names", () => {
  const c = demoConfig({});
  assert.throws(() => requireIdentityConfirmation(c, undefined));
  assert.throws(() =>
    requireIdentityConfirmation({ ...c, project: "real-project" }, "real-project"),
  );
  requireIdentityConfirmation(c, c.project);
  const p = demoPeople[0],
    user = { uid: "synthetic-A", email: p.email, displayName: "Aziz Karimov" };
  const profile = {
    id: user.uid,
    first_name: "Aziz",
    last_name: "Karimov",
    teach: p.teach,
    learn: p.learn,
    offeredLevels: p.offeredLevels,
    spokenLanguages: ["O'zbekcha"],
  };
  validateIdentityRecord(p, user, profile);
  assert.throws(() => validateIdentityRecord(p, user, { ...profile, id: "other" }));
  assert.throws(() => validateIdentityRecord(p, { ...user, email: "other@example.test" }, profile));
  assert.throws(() => validateIdentityRecord(p, { ...user, displayName: "Unexpected" }, profile));
  assert.throws(() => validateIdentityRecord(p, user, { ...profile, first_name: "Unexpected" }));
});
