import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { demoConfig } from "./demo-config.mjs";
import { credentials, readBackend, serviceCheck, demoBrowser } from "./demo-tools.mjs";
import { demoPeople, demoName, validateIdentityRecord } from "./demo-fixtures.mjs";
import { backupDemo, previousExport } from "./demo-backup.mjs";
const digest = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
export async function identitySnapshot(backend, config) {
  const records = [];
  async function visit(collection) {
    const docs = await collection.get();
    for (const doc of docs.docs) {
      const data = doc.data();
      if (/^profiles\/[^/]+$/.test(doc.ref.path)) {
        delete data.first_name;
        delete data.last_name;
      }
      records.push([doc.ref.path, data]);
      for (const child of await doc.ref.listCollections()) await visit(child);
    }
  }
  for (const c of await backend.db.listCollections()) await visit(c);
  records.sort((a, b) => a[0].localeCompare(b[0]));
  const users = await Promise.all(demoPeople.map((p) => backend.auth.getUserByEmail(p.email)));
  const protectedAuth = users.map((u) => ({
    uid: u.uid,
    email: u.email,
    emailVerified: u.emailVerified,
    disabled: u.disabled,
    passwordHash: u.passwordHash,
    passwordSalt: u.passwordSalt,
    customClaims: u.customClaims,
    tokensValidAfterTime: u.tokensValidAfterTime,
  }));
  return {
    firestore: digest(records),
    auth: digest(protectedAuth),
    vault: digest(await readFile(config.state)),
    documentCount: records.length,
    uids: users.map((u) => u.uid),
  };
}
export function requireIdentityConfirmation(config, confirmation) {
  demoConfig({ DEMO_PROJECT: config.project });
  if (
    confirmation !== config.project ||
    config.database !== "(default)" ||
    config.hosts.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8287" ||
    config.hosts.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9297"
  )
    throw Error(
      "FAIL explicit --confirm=<exact-demo-project> and approved loopback/database required",
    );
}
export async function reconcileDemoIdentity(config, confirmation) {
  requireIdentityConfirmation(config, confirmation);
  await serviceCheck(config);
  const state = await credentials(config);
  if (!state) throw Error("FAIL existing DPAPI vault required; no accounts will be created");
  const backend = await readBackend(config);
  let session;
  const changed = [];
  try {
    const list = await backend.auth.listUsers(3);
    if (list.users.length !== 2) throw Error("FAIL expected exactly two synthetic users");
    const targets = [];
    for (const p of state.users) {
      const user = await backend.auth.getUserByEmail(p.email);
      const profile = (await backend.db.doc("profiles/" + user.uid).get()).data();
      validateIdentityRecord(p, user, profile);
      targets.push({
        ...p,
        uid: user.uid,
        previousProfileName: [profile.first_name, profile.last_name].join(" "),
        previousAuthName: user.displayName || null,
      });
    }
    const before = await identitySnapshot(backend, config);
    // Validate all identities before snapshot or any name write; never reset this namespace.
    await backupDemo(config);
    const backup = await previousExport(config);
    const prewrite = await identitySnapshot(backend, config);
    if (JSON.stringify(before) !== JSON.stringify(prewrite))
      throw Error("FAIL data changed during preflight; retry only after review");
    session = await demoBrowser(config);
    await session.page.goto(config.base + "/");
    for (const target of targets) {
      await session.page.evaluate(
        async (p) => (await import("/src/lib/local-demo.ts")).reconcileLocalDemoName(p),
        target,
      );
      changed.push({
        role: target.role,
        profile: target.previousProfileName !== demoName(target),
        auth: target.previousAuthName !== demoName(target),
      });
    }
    const after = await identitySnapshot(backend, config);
    if (JSON.stringify(before) !== JSON.stringify(after))
      throw Error("FAIL preservation verification failed; retain snapshot and inspect locally");
    for (const p of state.users) {
      const user = await backend.auth.getUserByEmail(p.email);
      const profile = (await backend.db.doc("profiles/" + user.uid).get()).data();
      validateIdentityRecord(p, user, profile);
      if (
        user.displayName !== demoName(p) ||
        [profile.first_name, profile.last_name].join(" ") !== demoName(p)
      )
        throw Error("FAIL final display name mismatch");
    }
    if (session.external.length || session.attempts.length)
      throw Error("FAIL unexpected external/financial request");
    const report = {
      status: "PASS",
      project: config.project,
      backupValidated: Boolean(backup),
      changed,
      preserved: {
        uids: true,
        credentialVaultBytes: true,
        authCredentials: true,
        allNonNameFirestoreFields: true,
      },
      documentCount: before.documentCount,
    };
    await mkdir("e2e/artifacts/demoday-identity-update", { recursive: true });
    await writeFile(
      "e2e/artifacts/demoday-identity-update/reconciliation.json",
      JSON.stringify(report, null, 2),
    );
    console.log(
      "PASS explicit identity reconciliation; only profile/Auth names changed. All " +
        before.documentCount +
        " documents, credentials and UIDs preserved.",
    );
    return report;
  } catch (e) {
    const current = [];
    for (const p of state.users) {
      try {
        const user = await backend.auth.getUserByEmail(p.email);
        const profile = (await backend.db.doc("profiles/" + user.uid).get()).data();
        current.push({
          role: p.role,
          first_name: profile?.first_name,
          last_name: profile?.last_name,
          displayName: user.displayName || null,
        });
      } catch {
        current.push({ role: p.role, status: "inspection failed" });
      }
    }
    console.error(
      "Identity update stopped. Current exact name fields: " +
        JSON.stringify(current) +
        ". Completed per-user operations: " +
        JSON.stringify(changed) +
        ". Inspect saved snapshot; rerun only the confirmed name command after resolving the cause. No automatic restore/delete.",
    );
    throw e;
  } finally {
    if (session) await session.browser.close();
    await backend.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  reconcileDemoIdentity(
    demoConfig(),
    process.argv.find((a) => a.startsWith("--confirm="))?.slice(10),
  ).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
