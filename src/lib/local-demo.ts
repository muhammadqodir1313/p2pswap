import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, getDocFromServer, updateDoc } from "firebase/firestore";
import { auth, db, emulatorSettings, chatWorkspaceEnabled } from "./firebase";
import { provisionProfile } from "./profile-provisioning";
/** Development tooling only; uses the unchanged real provisioning function and owner Rules. */
export async function prepareLocalDemoPerson(p: {
  email: string;
  password: string;
  first: string;
  last: string;
  teach: string[];
  learn: string[];
  offeredLevels: Record<string, string>;
  needsMetadata: boolean;
}) {
  if (
    !import.meta.env.DEV ||
    !chatWorkspaceEnabled ||
    !/^demo-peerswap-chat-demoday(?:-[a-z0-9]+)?$/.test(emulatorSettings?.projectId ?? "") ||
    !/^(aziz|madina)@peerswap-demo\.example\.test$/.test(p.email)
  )
    throw Error("Local Demo Day fixtures are unavailable outside their isolated emulator.");
  await signOut(auth);
  let result;
  try {
    result = await signInWithEmailAndPassword(auth, p.email, p.password);
  } catch (e) {
    if (!["auth/user-not-found", "auth/invalid-credential"].includes((e as { code: string }).code))
      throw e;
    result = await createUserWithEmailAndPassword(auth, p.email, p.password);
  }
  const ref = doc(db, "profiles", result.user.uid),
    before = await getDocFromServer(ref);
  await provisionProfile(result.user, !before.exists(), { first: p.first, last: p.last });
  if (p.needsMetadata)
    await updateDoc(ref, {
      first_name: p.first,
      last_name: p.last,
      teach: p.teach,
      learn: p.learn,
      spokenLanguages: ["O'zbekcha"],
      offeredLevels: p.offeredLevels,
      onboarding_status: "completed",
    });
  if (p.needsMetadata) await updateProfile(result.user, { displayName: p.first + " " + p.last });
}

/** Explicit demo operator tool: never creates an account or invokes provisioning. */
export async function reconcileLocalDemoName(p: {
  uid: string;
  email: string;
  password: string;
  first: string;
  last: string;
  previousProfileName: string;
  previousAuthName: string | null;
}) {
  const name = p.first + " " + p.last;
  if (
    !import.meta.env.DEV ||
    !chatWorkspaceEnabled ||
    !/^demo-peerswap-chat-demoday(?:-[a-z0-9]+)?$/.test(emulatorSettings?.projectId ?? "") ||
    !/^(aziz|madina)@peerswap-demo\.example\.test$/.test(p.email)
  )
    throw Error("Invalid local demo identity update");
  await signOut(auth);
  const { user } = await signInWithEmailAndPassword(auth, p.email, p.password);
  if (user.uid !== p.uid || user.email !== p.email || user.displayName !== p.previousAuthName)
    throw Error("Demo identity changed before update");
  const ref = doc(db, "profiles", user.uid),
    snapshot = await getDocFromServer(ref);
  const value = snapshot.data();
  if (
    value?.["id"] !== user.uid ||
    [value["first_name"], value["last_name"]].join(" ") !== p.previousProfileName
  )
    throw Error("Demo profile changed before update");
  if (p.previousProfileName !== name)
    await updateDoc(ref, { first_name: p.first, last_name: p.last });
  if (user.displayName !== name) await updateProfile(user, { displayName: name });
  await signOut(auth);
}
