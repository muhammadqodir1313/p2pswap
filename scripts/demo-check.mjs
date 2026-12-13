import { pathToFileURL } from "node:url";
import { demoConfig, recoveryState } from "./demo-config.mjs";
import { credentials, readBackend, demoBrowser, serviceCheck } from "./demo-tools.mjs";
import { demoPeople, validDemoProfile } from "./demo-fixtures.mjs";

export async function checkDemoUsers({ auth, db }) {
  const ids = [];
  for (const person of demoPeople) {
    const user = await auth.getUserByEmail(person.email).catch((error) => {
      if (error.code === "auth/user-not-found")
        throw Error(`FAIL expected synthetic Auth identity ${person.role} is missing.`);
      throw error;
    });
    if (!user.uid || user.email !== person.email || user.disabled || ids.includes(user.uid))
      throw Error(`FAIL expected synthetic Auth identity ${person.role} is invalid.`);
    const profile = (await db.doc("profiles/" + user.uid).get()).data();
    if (
      profile?.id !== user.uid ||
      profile.is_active !== true ||
      profile.is_demo === true ||
      !validDemoProfile(profile, person)
    )
      throw Error(`FAIL synthetic profile ${person.role} is missing, invalid or ineligible.`);
    if (profile.peercoins !== 10 || profile.weekly_lessons_used !== 0 || profile.plan !== "free")
      throw Error("FAIL unexpected financial state: stop, preserve data and investigate.");
    ids.push(user.uid);
  }
  return ids;
}

export async function checkDemo(config) {
  await serviceCheck(config);
  console.log("PASS loopback services and unauthenticated Functions project boundary");
  const session = await demoBrowser(config);
  await session.browser.close();
  if (session.external.length || session.attempts.length)
    throw Error("FAIL external/financial dependency on login page.");
  console.log("PASS frontend exact project, emulator ports and isolated (default) database");
  const state = await credentials(config);
  if (!state) throw Error("FAIL fixtures absent: run npm run demo:prepare.");
  const backend = await readBackend(config);
  try {
    const ids = await checkDemoUsers(backend);
    const pairs = await backend.db.collection("chat_pairs").limit(3).get();
    for (const p of pairs.docs)
      if (p.data().blockedBy?.length)
        throw Error(
          "FAIL blocked demo pair: use the existing authorized unblock UI or a fresh namespace.",
        );
    for (let i = 0; i < 2; i++) {
      const block = await backend.db.doc("profiles/" + ids[i] + "/chat_blocks/" + ids[1 - i]).get();
      if (block.data()?.blocked === true) throw Error("FAIL block projection is active.");
    }
    const request = await backend.db.collection("chat_requests").limit(2).get();
    if (request.size > 1)
      throw Error(
        "FAIL unexpected multiple request history: choose a fresh namespace for the clean-request demo.",
      );
    const previousRequest = request.docs[0]?.data();
    if (
      previousRequest &&
      (!ids.includes(previousRequest.senderId) ||
        !ids.includes(previousRequest.recipientId) ||
        previousRequest.senderId === previousRequest.recipientId)
    )
      throw Error("FAIL existing chat request belongs to a different pair.");
    const readiness = recoveryState(previousRequest);
    console.log(
      "PASS both expected synthetic identities, complementary profiles, unchanged initial financial fields, no active block",
    );
    console.log(
      readiness === "clean"
        ? "PASS clean-request preconditions ready; execute demo certification to prove the journey."
        : "WARNING existing " +
            readiness +
            " state: continue without deleting data; a fresh request scene needs an explicitly selected new namespace.",
    );
    return readiness;
  } finally {
    await backend.close();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  checkDemo(demoConfig()).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
