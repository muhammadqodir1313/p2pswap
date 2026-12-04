import { tmpdir } from "node:os";
import { join } from "node:path";
export function demoConfig(env = process.env) {
  const project = env.DEMO_PROJECT || "demo-peerswap-chat-demoday";
  if (!/^demo-peerswap-chat-demoday(?:-[a-z0-9]+)?$/.test(project))
    throw Error(
      "FAIL project: use only demo-peerswap-chat-demoday or an explicit lowercase suffix.",
    );
  const hosts = {
    FIRESTORE_EMULATOR_HOST: "127.0.0.1:8287",
    FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9297",
  };
  for (const [key, value] of Object.entries(hosts))
    if (env[key] && env[key] !== value)
      throw Error("FAIL " + key + ": unset conflicting environment override; expected " + value);
  if (env.GCLOUD_PROJECT && env.GCLOUD_PROJECT !== project)
    throw Error("FAIL project mismatch: unset GCLOUD_PROJECT or match DEMO_PROJECT.");
  if (env.FIRESTORE_DATABASE_ID && env.FIRESTORE_DATABASE_ID !== "(default)")
    throw Error("FAIL database: isolated emulator requires (default).");
  return {
    project,
    hosts,
    database: "(default)",
    base: "http://127.0.0.1:3000",
    state: join(env.LOCALAPPDATA || tmpdir(), "PeerSwap-local-demo", project + ".json"),
  };
}
export function demoEnvironment(config) {
  const env = {
    ...process.env,
    ...config.hosts,
    GCLOUD_PROJECT: config.project,
    FIRESTORE_DATABASE_ID: "(default)",
    CHAT_REQUESTS_EMULATOR_ENABLED: "true",
    VITE_FIREBASE_EMULATORS: "true",
    VITE_CHAT_WORKSPACE: "true",
    VITE_LOCAL_DEMO_PROJECT: config.project,
    GOOGLE_APPLICATION_CREDENTIALS: join(tmpdir(), "peerswap-demo-no-credentials.json"),
    GCE_METADATA_HOST: "127.0.0.1:1",
    HTTP_PROXY: "http://127.0.0.1:1",
    HTTPS_PROXY: "http://127.0.0.1:1",
    NO_PROXY: "localhost,127.0.0.1",
    CLOUDSDK_CONFIG: join(tmpdir(), "peerswap-demo-empty-config"),
    XDG_CONFIG_HOME: join(tmpdir(), "peerswap-demo-empty-config"),
    CI: "true",
    npm_config_update_notifier: "false",
  };
  delete env.FIREBASE_TOKEN;
  delete env.GOOGLE_OAUTH_ACCESS_TOKEN;
  return env;
}
export function recoveryState(request) {
  return !request
    ? "clean"
    : request.status === "pending"
      ? "pending"
      : request.status === "accepted"
        ? "continuation"
        : "terminal";
}
