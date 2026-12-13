/// <reference types="vite/client" />
/** Temporary Vite QA module: normal client reads only; never imported by application source. */
import { app, auth, db, emulatorSettings, chatWorkspaceEnabled } from "../src/lib/firebase";
import { publicPartner, ownBlockedPeers, directoryPage } from "../src/lib/directory-data";
import { getIdTokenResult } from "firebase/auth";
import { doc, getDocFromServer } from "firebase/firestore";
import { parseDirectoryProfile } from "../src/lib/discovery";
export { filterContract } from "./d43b-filter-fixture";

const project = "beaming-multiplexer-qsmzh";
const database = "ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1";
export async function identity() {
  await auth.authStateReady();
  const user = auth.currentUser;
  const actual = (db as unknown as { _databaseId: { projectId: string; database: string } })
    ._databaseId;
  if (
    app.options.projectId !== project ||
    actual.projectId !== project ||
    actual.database !== database ||
    emulatorSettings ||
    chatWorkspaceEnabled
  )
    throw new Error("qa-target-mismatch");
  if (!user) return { uid: null, project, database };
  const token = await getIdTokenResult(user);
  if (
    token.claims["aud"] !== project ||
    token.claims["iss"] !== `https://securetoken.google.com/${project}`
  )
    throw new Error("qa-token-identity-mismatch");
  return {
    uid: user.uid,
    project,
    database,
    audience: token.claims["aud"],
    issuer: token.claims["iss"],
  };
}
export async function read(queryId: string, partnerUid: string, qaUids: string[]) {
  const start = performance.now();
  const who = await identity();
  if (!who.uid || !qaUids.includes(who.uid) || !qaUids.includes(partnerUid))
    throw new Error("qa-actor-mismatch");
  const safe = (value: ReturnType<typeof parseDirectoryProfile>) => ({
    id: value.id,
    first_name: value.first_name,
    teach: value.teach,
    learn: value.learn,
    spokenLanguages: value.spokenLanguages,
    offeredLevels: value.offeredLevels,
    is_active: value.is_active,
    is_demo: value.is_demo,
  });
  try {
    let value: unknown;
    if (queryId === "partner-profile") {
      const profile = await publicPartner(partnerUid);
      value = profile ? { exists: true, profile: safe(profile) } : { exists: false };
    } else if (queryId === "owner-blocks") {
      const blocks = await ownBlockedPeers(who.uid);
      value = { path: `profiles/${who.uid}/chat_blocks`, limit: 50, count: blocks.size };
    } else if (queryId === "directory-page") {
      const page = await directoryPage();
      value = {
        count: page.rows.length,
        more: page.more,
        synthetic: page.rows.filter((p) => qaUids.includes(p.id)).map(safe),
      };
    } else if (queryId === "own-profile") {
      const profile = await getDocFromServer(doc(db, "profiles", who.uid));
      value = profile.exists()
        ? {
            exists: true,
            onboarding: profile.data()["onboarding_status"],
            profile: safe(parseDirectoryProfile(who.uid, profile.data())),
          }
        : { exists: false };
    } else throw new Error("qa-query-not-allowed");
    return {
      queryId,
      ...who,
      elapsedMs: Math.round(performance.now() - start),
      settled: true,
      success: true,
      value,
    };
  } catch (error) {
    const code = (error as { code?: string }).code ?? "unknown";
    return {
      queryId,
      ...who,
      elapsedMs: Math.round(performance.now() - start),
      settled: true,
      success: false,
      code,
    };
  }
}
