import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  project,
  expected,
  ports,
  validateInherited,
  subprocessEnvironment,
  validateConfiguration,
  allowedBrowserUrl,
  requireContainment,
} from "../scripts/d4-qa/contract.mjs";
import { resolveEmulatorSettings } from "../src/lib/firebase-environment.ts";
import { d4QaEnvironment, assertD4QaIdentity } from "../functions/src/d4-qa.ts";
import { vacantPorts } from "../scripts/d4-qa/prepare.mjs";
import { createServer } from "node:net";
test("D4 configuration is exact, loopback and has no snapshots", async () => {
  const config = JSON.parse(await readFile(new URL("../firebase.d4-qa.json", import.meta.url)));
  validateConfiguration(config);
  assert.equal(new Set(Object.values(ports)).size, Object.keys(ports).length);
  config.emulators.auth.host = "0.0.0.0";
  assert.throws(() => validateConfiguration(config));
});
test("D4 inherited conflicts are rejected without leaking values", () => {
  for (const name of [
    "FIREBASE_CONFIG",
    "GOOGLE_CLOUD_PROJECT",
    "GCLOUD_PROJECT",
    "GOOGLE_APPLICATION_CREDENTIALS",
    "FIREBASE_AUTH_EMULATOR_HOST",
    "FIRESTORE_EMULATOR_HOST",
    "FIREBASE_DATABASE_EMULATOR_HOST",
    "FIREBASE_STORAGE_EMULATOR_HOST",
    "FIREBASE_TOKEN",
    "NODE_OPTIONS",
  ]) {
    assert.throws(
      () => validateInherited({ [name]: "private-sentinel" }),
      (e) => !e.message.includes("private-sentinel"),
    );
  }
  validateInherited(expected);
  assert.throws(() => validateInherited({ gcloud_project: "real-project" }));
});
test("D4 child environment contains only explicit configuration and OS necessities", () => {
  const env = subprocessEnvironment(
    {
      SystemRoot: "C:/Windows",
      PATH: "unsafe",
      HOME: "unsafe",
      SUPABASE_SERVICE_ROLE_KEY: "secret",
      HTTPS_PROXY: "unsafe",
    },
    "/qa",
    "/node",
  );
  assert.equal(env.GCLOUD_PROJECT, project);
  for (const key of [
    "SUPABASE_SERVICE_ROLE_KEY",
    "HTTPS_PROXY",
    "GOOGLE_APPLICATION_CREDENTIALS",
    "FIREBASE_CONFIG",
  ])
    assert.equal(env[key], undefined);
  assert.equal(env.HOME, "/qa");
  assert.equal(env.PATH, "/node");
});
test("D4 browser selector fails closed instead of selecting production", () => {
  const settings = resolveEmulatorSettings(true, true, "127.0.0.1", true, project, true);
  assert.equal(settings.projectId, project);
  assert.equal(settings.databaseId, "(default)");
  assert.equal(settings.functionsPort, ports.functions);
  for (const args of [
    [false, true, "127.0.0.1", true, project, true],
    [true, false, "127.0.0.1", true, project, true],
    [true, true, "public.example", true, project, true],
    [true, true, "127.0.0.1", true, "production", true],
    [true, true, "127.0.0.1", true, project, false],
    [true, true, "127.0.0.1", true, undefined, true],
  ])
    assert.throws(() => resolveEmulatorSettings(...args));
});
test("D4 backend requires exact endpoints and actual SDK identity", () => {
  assert.equal(d4QaEnvironment(expected), true);
  assertD4QaIdentity(project, "(default)");
  for (const key of [
    "PEERSWAP_D4_QA",
    "GCLOUD_PROJECT",
    "FIRESTORE_DATABASE_ID",
    "FIRESTORE_EMULATOR_HOST",
    "FIREBASE_AUTH_EMULATOR_HOST",
  ])
    assert.throws(() => d4QaEnvironment({ ...expected, [key]: "wrong" }));
  assert.throws(() => d4QaEnvironment({ ...expected, FIREBASE_CONFIG: "{}" }));
  assert.throws(() => assertD4QaIdentity("production"));
  assert.throws(() => assertD4QaIdentity(project, "named"));
  assert.equal(d4QaEnvironment({}), false);
});
test("D4 browser policy restricts exact origins and WebSockets", () => {
  assert.equal(allowedBrowserUrl("http://127.0.0.1:3400/dashboard"), true);
  assert.equal(allowedBrowserUrl("ws://127.0.0.1:3400/", true), true);
  for (const url of [
    "https://firestore.googleapis.com",
    "http://localhost:3400",
    "http://127.0.0.1:3000",
    "http://169.254.169.254",
    "http://127.0.0.1:8387@evil.example",
    "https://supabase.com",
  ])
    assert.equal(allowedBrowserUrl(url), false);
  assert.equal(allowedBrowserUrl("ws://127.0.0.1:5387", true), false);
});
test("D4 containment gate has no self-attestation bypass", () => {
  assert.throws(() => requireContainment(), /GATE B BLOCKED/);
});
test("D4 preparation refuses occupied ports without stopping their owner", async () => {
  const owner = createServer();
  await new Promise((resolve, reject) => {
    owner.once("error", reject);
    owner.listen({ host: "127.0.0.1", port: ports.frontend, exclusive: true }, resolve);
  });
  try {
    await assert.rejects(vacantPorts(), /vacant loopback port 3400/);
    assert.equal(owner.listening, true);
  } finally {
    await new Promise((resolve) => owner.close(resolve));
  }
});
