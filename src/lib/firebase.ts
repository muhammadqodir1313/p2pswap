import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, connectAuthEmulator } from "firebase/auth";
import { getFirestore, doc, getDocFromServer, connectFirestoreEmulator } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";
import { resolveEmulatorSettings } from "./firebase-environment";

export const emulatorSettings = resolveEmulatorSettings(
  import.meta.env["VITE_FIREBASE_EMULATORS"] === "true",
  import.meta.env.DEV,
  typeof window === "undefined" ? undefined : window.location.hostname,
  import.meta.env.DEV && import.meta.env["VITE_CHAT_WORKSPACE"] === "true",
  import.meta.env["VITE_LOCAL_DEMO_PROJECT"],
  import.meta.env["VITE_D4_QA"] === "true",
);
export const chatWorkspaceEnabled =
  import.meta.env.DEV &&
  !!emulatorSettings &&
  (emulatorSettings.projectId === "demo-peerswap-chat-ui" ||
    emulatorSettings.projectId === "demo-peerswap-chat-activity" ||
    (import.meta.env["VITE_D4_QA"] === "true" &&
      emulatorSettings.projectId === "demo-peerswap-d4-qa") ||
    /^demo-peerswap-chat-demoday(?:-[a-z0-9]+)?$/.test(emulatorSettings.projectId));
const appConfig = emulatorSettings
  ? {
      projectId: emulatorSettings.projectId,
      apiKey: "demo-peerswap-local-key",
      authDomain: "localhost",
    }
  : firebaseConfig;
export const app = getApps().length === 0 ? initializeApp(appConfig) : getApp();
if (import.meta.env["VITE_D4_QA"] === "true" && app.options.projectId !== "demo-peerswap-d4-qa")
  throw new Error("D4 QA Firebase app identity mismatch.");
export const db = getFirestore(
  app,
  emulatorSettings?.databaseId ?? firebaseConfig.firestoreDatabaseId,
);
export const auth = getAuth(app);
// Learning can distinguish a Firestore endpoint bound here from a reused Auth app.
let firestoreEmulatorEndpoint: string | undefined;
if (emulatorSettings && !auth.emulatorConfig) {
  connectAuthEmulator(auth, `http://${emulatorSettings.host}:${emulatorSettings.authPort}`);
  connectFirestoreEmulator(db, emulatorSettings.host, emulatorSettings.firestorePort);
  firestoreEmulatorEndpoint = `${emulatorSettings.host}:${emulatorSettings.firestorePort}`;
}
export { firestoreEmulatorEndpoint };
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null | undefined;
    email?: string | null | undefined;
    emailVerified?: boolean | null | undefined;
    isAnonymous?: boolean | null | undefined;
    tenantId?: string | null | undefined;
    providerInfo?: {
      providerId?: string | null | undefined;
      email?: string | null | undefined;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
