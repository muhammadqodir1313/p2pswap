import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { demoConfig, recoveryState } from "./demo-config.mjs";
import {
  credentials,
  saveCredentials,
  readBackend,
  demoBrowser,
  serviceCheck,
} from "./demo-tools.mjs";
import { demoPeople, validDemoProfile } from "./demo-fixtures.mjs";
export async function prepareDemo(config) {
  await serviceCheck(config);
  const backend = await readBackend(config);
  let session;
  try {
    let state = await credentials(config);
    const users = await backend.auth.listUsers(3),
      collections = await backend.db.listCollections();
    if (!state) {
      if (users.users.length || collections.length)
        throw Error(
          "FAIL namespace occupied without this Windows user's demo ownership file. Choose an explicit new DEMO_PROJECT suffix; no data was reset.",
        );
      state = {
        project: config.project,
        users: demoPeople.map((p) => ({ ...p, password: randomUUID() + randomUUID() })),
      };
      await saveCredentials(config, state);
    }
    if (users.users.some((u) => !state.users.some((p) => p.email === u.email)))
      throw Error("FAIL unrelated Auth user in demo namespace; stop and choose a new namespace.");
    const prior = await backend.db.collection("chat_requests").limit(1).get();
    if (!prior.empty)
      throw Error(
        "FAIL clean-request rehearsal: existing " +
          recoveryState(prior.docs[0].data()) +
          " state. Use the existing conversation for continuation or explicitly select a fresh demo namespace. No deletion performed.",
      );
    session = await demoBrowser(config);
    await session.page.goto(config.base + "/");
    for (const person of state.users) {
      let existing;
      try {
        existing = await backend.auth.getUserByEmail(person.email);
      } catch (e) {
        if (e.code !== "auth/user-not-found") throw e;
      }
      const priorProfile = existing ? await backend.db.doc("profiles/" + existing.uid).get() : null;
      if (priorProfile?.exists && !validDemoProfile(priorProfile.data(), person))
        throw Error(
          "FAIL profile differs from owned fixture; review it manually or choose a fresh namespace.",
        );
      if (priorProfile?.exists) continue;
      await session.page.evaluate(
        async (p) => (await import("/src/lib/local-demo.ts")).prepareLocalDemoPerson(p),
        { ...person, needsMetadata: !priorProfile?.exists },
      );
    }
    if (session.attempts.length || session.external.length)
      throw Error(
        "FAIL external or financial request during preparation; review blocked dependency report.",
      );
    console.log(
      "PASS prepared two owner-authorized synthetic profiles in " +
        config.project +
        ". Credentials are DPAPI-encrypted outside the repository.",
    );
  } finally {
    if (session) await session.browser.close();
    await backend.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  prepareDemo(demoConfig()).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
