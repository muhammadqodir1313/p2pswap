import { httpsCallable } from "firebase/functions";
import {
  app,
  auth,
  chatWorkspaceEnabled,
  db,
  emulatorSettings,
  firestoreEmulatorEndpoint,
} from "./firebase";
import { functions } from "./functions";
import { parseActivitySnapshot } from "./activity-counts-state";

export const activityCountsEnabled =
  import.meta.env.DEV &&
  import.meta.env["VITE_ACTIVITY_COUNTERS"] === "true" &&
  typeof window !== "undefined" &&
  window.location.origin === "http://127.0.0.1:3000" &&
  chatWorkspaceEnabled &&
  emulatorSettings?.projectId === "demo-peerswap-chat-activity" &&
  emulatorSettings.databaseId === "(default)" &&
  emulatorSettings.host === "127.0.0.1" &&
  emulatorSettings.authPort === 9197 &&
  emulatorSettings.firestorePort === 8187 &&
  emulatorSettings.functionsPort === 5187 &&
  app.options.projectId === emulatorSettings.projectId &&
  auth.app === app &&
  db.app === app &&
  functions.app === app &&
  firestoreEmulatorEndpoint === "127.0.0.1:8187" &&
  auth.emulatorConfig?.host === "127.0.0.1" &&
  auth.emulatorConfig.port === 9197;

export async function fetchActivitySnapshot(uid: string, signal: AbortSignal) {
  const currentUser = auth.currentUser;
  if (!activityCountsEnabled || currentUser?.uid !== uid) {
    throw Object.assign(new Error("Activity identity changed."), {
      code: "activity/invalid-snapshot",
    });
  }
  signal.throwIfAborted();
  const { data } = await httpsCallable<Record<string, never>, unknown>(
    functions,
    "getMyActivityCounts",
    { timeout: 10_000 },
  )({});
  signal.throwIfAborted();
  if (auth.currentUser !== currentUser) {
    throw Object.assign(new Error("Activity identity changed."), {
      code: "activity/invalid-snapshot",
    });
  }
  return parseActivitySnapshot(data, uid);
}
