import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, connectAuthEmulator } from "firebase/auth";
import { getFirestore, doc, getDocFromServer, connectFirestoreEmulator } from "firebase/firestore";
import productionConfig from "../../firebase-applet-config.json";
import { resolveEmulatorSettings } from "./firebase-environment";

/** The staging project (docs/deploy-plan/). Public web config, like the production file. */
const stagingConfig = {
  projectId: "peerswap-staging",
  appId: "1:313987991884:web:d3ce9e3bfd3a45f15e67e9",
  apiKey: "AIzaSyCeTDteNPUz4sfo3gP5iQQ77vhyI9riRpw",
  authDomain: "peerswap-staging.firebaseapp.com",
  firestoreDatabaseId: "(default)",
  storageBucket: "peerswap-staging.firebasestorage.app",
  messagingSenderId: "313987991884",
};
export const firebaseTarget =
  !import.meta.env.DEV && import.meta.env["VITE_FIREBASE_TARGET"] === "staging"
    ? "staging"
    : "production";
const firebaseConfig = firebaseTarget === "staging" ? stagingConfig : productionConfig;
/** Callables on a plain Node server (VITE_FUNCTIONS_URL) when the project has no Cloud Functions. */
export const functionsUrl: string | undefined = import.meta.env.DEV
  ? undefined
  : import.meta.env["VITE_FUNCTIONS_URL"] || undefined;

export const emulatorSettings = resolveEmulatorSettings(
  import.meta.env["VITE_FIREBASE_EMULATORS"] === "true",
  import.meta.env.DEV,
  typeof window === "undefined" ? undefined : window.location.hostname,
  import.meta.env.DEV && import.meta.env["VITE_CHAT_WORKSPACE"] === "true",
  import.meta.env["VITE_LOCAL_DEMO_PROJECT"],
  import.meta.env["VITE_D4_QA"] === "true",
);
export const chatWorkspaceEnabled =
  (import.meta.env.DEV &&
    !!emulatorSettings &&
    (emulatorSettings.projectId === "demo-peerswap-chat-ui" ||
      emulatorSettings.projectId === "demo-peerswap-chat-activity" ||
      (import.meta.env["VITE_D4_QA"] === "true" &&
        emulatorSettings.projectId === "demo-peerswap-d4-qa") ||
      /^demo-peerswap-chat-demoday(?:-[a-z0-9]+)?$/.test(emulatorSettings.projectId))) ||
  // Staging (founder, 13 December 2026): the server opens chat only on peerswap-staging too.
  (firebaseTarget === "staging" &&
    !emulatorSettings &&
    import.meta.env["VITE_CHAT_STAGING"] === "true");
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
