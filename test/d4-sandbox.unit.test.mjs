import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, symlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
  sandboxConfiguration,
  validateSandboxConfiguration,
  safeRelative,
  excluded,
  copyReviewedTree,
  digest,
  verifyBundle,
} from "../scripts/d4-qa/sandbox-bundle.mjs";
import { inventoryAcceptable, nodeProbesAcceptable } from "../scripts/d4-qa/guest-verify.mjs";
import { validateD4CliConfiguration, d4QaEnvironment } from "../functions/src/d4-qa.ts";
import { expected } from "../scripts/d4-qa/contract.mjs";

test("Sandbox configuration contains exactly one read-only input and no command/output mapping", () => {
  const path = join(tmpdir(), "reviewed-input");
  const xml = sandboxConfiguration(path);
  validateSandboxConfiguration(xml, path);
  assert.equal((xml.match(/<MappedFolder>/g) ?? []).length, 1);
  assert.doesNotMatch(xml, /LogonCommand|<Command>|<ReadOnly>false/);
  for (const bad of [
    xml.replace("<Networking>Disable", "<Networking>Enable"),
    xml.replace("</Configuration>", "<Unknown>true</Unknown></Configuration>"),
    xml.replace("<ReadOnly>true", "<ReadOnly>false"),
  ])
    assert.throws(() => validateSandboxConfiguration(bad, path));
});
test("Bundle paths and secret-file exclusions are narrow and preserve credential library code", () => {
  for (const path of ["../escape", "app/../../escape", "C:/outside", "app\\file", "app//file"])
    assert.throws(() => safeRelative(path));
  for (const path of [
    "app/.env",
    "app/.env.local",
    "app/.git/config",
    "app/credentials.json",
    "app/service-account.json",
    "app/key.pem",
  ])
    assert.equal(excluded(path), true);
  assert.equal(excluded("app/node_modules/library/credentials.js"), false);
  assert.equal(excluded("app/node_modules/library/README.md"), true);
  assert.equal(excluded("app/node_modules/library/LICENSE"), false);
});
test("Credential-shaped JSON is rejected before copying into staging", async () => {
  const root = await mkdtemp(join(tmpdir(), "peerswap-d4-secret-test-"));
  const source = join(root, "source"),
    target = join(root, "target.json");
  await mkdir(source);
  const file = join(source, "unexpected.json");
  await writeFile(
    file,
    JSON.stringify({ type: "service_account", private_key: "synthetic-not-a-real-key" }),
  );
  await assert.rejects(
    copyReviewedTree(file, target, source, "app/unexpected.json", []),
    /Credential-shaped/,
  );
  await assert.rejects(readFile(target), { code: "ENOENT" });
});
test("Bundle copier refuses external junctions without following them", async () => {
  const root = await mkdtemp(join(tmpdir(), "peerswap-d4-link-test-"));
  const source = join(root, "source"),
    outside = join(root, "outside");
  await mkdir(source);
  await mkdir(outside);
  await writeFile(join(outside, "private.txt"), "not for bundle");
  await symlink(outside, join(source, "escape"), process.platform === "win32" ? "junction" : "dir");
  await assert.rejects(
    copyReviewedTree(source, join(root, "target"), source, "app/source", []),
    /symlink\/junction/,
  );
});
test("Bundle integrity rejects changed content, unlisted files and unsafe paths", async () => {
  const root = await mkdtemp(join(tmpdir(), "peerswap-d4-manifest-test-"));
  const xml = sandboxConfiguration(root);
  await writeFile(join(root, "sandbox.wsb"), xml);
  const manifest = {
    schema: 1,
    project: "demo-peerswap-d4-qa",
    database: "(default)",
    inputHostPath: root,
    files: [
      {
        path: "sandbox.wsb",
        size: Buffer.byteLength(xml),
        sha256: await digest(join(root, "sandbox.wsb")),
      },
    ],
  };
  await writeFile(join(root, "manifest.json"), JSON.stringify(manifest));
  assert.equal((await verifyBundle(root)).files, 1);
  await writeFile(join(root, "unlisted.txt"), "unexpected");
  await assert.rejects(verifyBundle(root), /Unlisted/);
  await writeFile(join(root, "sandbox.wsb"), xml.replace("6144", "8192"));
  await assert.rejects(verifyBundle(root), /integrity/);
  manifest.files[0].path = "../outside";
  await writeFile(join(root, "manifest.json"), JSON.stringify(manifest));
  await assert.rejects(verifyBundle(root), /Unsafe/);
});
test("Guest inventory rejects host accounts, active adapters, DNS, routes and incomplete evidence", () => {
  const base = {
    sandboxAccount: true,
    adapters: [],
    routes: [],
    dns: [],
    proxyConfigured: false,
    sensitiveVariablesPresent: [],
    credentialDirectoriesPresent: [],
    processes: [{ Name: "node24.exe" }],
    drives: [{ Name: "C" }],
  };
  assert.equal(inventoryAcceptable(base), true);
  for (const patch of [
    { sandboxAccount: false },
    { adapters: [{ Status: "Up" }] },
    { routes: [{}] },
    { dns: [{}] },
    { proxyConfigured: true },
    { sensitiveVariablesPresent: ["FIREBASE_TOKEN"] },
    { credentialDirectoriesPresent: ["gcloud"] },
    { processes: [] },
    { drives: [{ Name: "D" }] },
  ])
    assert.equal(inventoryAcceptable({ ...base, ...patch }), false);
  assert.equal(inventoryAcceptable({}), false);
});
test("Node containment observations require all named negative probes and loopback success", () => {
  assert.equal(nodeProbesAcceptable({ results: [] }), false);
  assert.equal(
    nodeProbesAcceptable({ results: [{ label: "loopback-http", reached: true }] }),
    false,
  );
});
test("Pinned CLI child config accepted only in exact QA Functions emulator; inherited contract remains closed", () => {
  const config = {
    storageBucket: "demo-peerswap-d4-qa.appspot.com",
    databaseURL: "https://demo-peerswap-d4-qa.firebaseio.com",
    projectId: "demo-peerswap-d4-qa",
  };
  const value = JSON.stringify(config);
  assert.equal(validateD4CliConfiguration(value, "true"), true);
  assert.equal(
    d4QaEnvironment({ ...expected, FUNCTIONS_EMULATOR: "true", FIREBASE_CONFIG: value }),
    true,
  );
  for (const bad of [
    "{}",
    "null",
    "[]",
    "C:/credentials.json",
    JSON.stringify({ ...config, projectId: "real-project" }),
    JSON.stringify({ ...config, databaseURL: "https://other.firebaseio.com" }),
    JSON.stringify({ ...config, credential: "forbidden" }),
  ])
    assert.throws(() => validateD4CliConfiguration(bad, "true"));
  assert.throws(() => validateD4CliConfiguration(value));
});
