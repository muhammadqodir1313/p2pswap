/** No SDK imports, credentials, environment mutation or automatic service startup. */
export const project = "demo-peerswap-d4-qa";
export const ports = Object.freeze({
  frontend: 3400,
  auth: 9397,
  firestore: 8387,
  functions: 5387,
  hub: 4427,
  logging: 4527,
  websocket: 9350,
});
export const expected = Object.freeze({
  PEERSWAP_D4_QA: "true",
  GCLOUD_PROJECT: project,
  FIREBASE_PROJECT_ID: project,
  FIRESTORE_DATABASE_ID: "(default)",
  FIREBASE_AUTH_EMULATOR_HOST: `127.0.0.1:${ports.auth}`,
  FIRESTORE_EMULATOR_HOST: `127.0.0.1:${ports.firestore}`,
  FIREBASE_EMULATOR_HUB: `127.0.0.1:${ports.hub}`,
  VITE_D4_QA: "true",
  VITE_FIREBASE_EMULATORS: "true",
  VITE_CHAT_WORKSPACE: "true",
  VITE_LOCAL_DEMO_PROJECT: project,
  CHAT_REQUESTS_EMULATOR_ENABLED: "true",
});
const forbidden = new Set([
  "FIREBASE_CONFIG",
  "GOOGLE_CLOUD_PROJECT",
  "GOOGLE_APPLICATION_CREDENTIALS",
  "FIREBASE_DATABASE_EMULATOR_HOST",
  "FIREBASE_STORAGE_EMULATOR_HOST",
  "FIREBASE_TOKEN",
  "GOOGLE_OAUTH_ACCESS_TOKEN",
  "ADMIN_UIDS",
  "DEMO_PROJECT",
  "CALENDAR_V2_FOUNDATION_EMULATOR_ENABLED",
  "NODE_OPTIONS",
  "NODE_PATH",
]);
export function validateInherited(env) {
  for (const [name, value] of Object.entries(env)) {
    const key = name.toUpperCase();
    if (forbidden.has(key) && value) throw Error(`D4 QA rejects inherited ${key}.`);
    if (Object.hasOwn(expected, key) && value && value !== expected[key])
      throw Error(`D4 QA rejects conflicting ${key}.`);
  }
}
/** Only OS necessities survive. No inherited PATH, HOME, proxies or cloud configuration. */
export function subprocessEnvironment(inherited, workspace, nodeDirectory, javaDirectory) {
  validateInherited(inherited);
  const env = {};
  for (const key of ["SystemRoot", "WINDIR", "COMSPEC", "PATHEXT"])
    if (inherited[key]) env[key] = inherited[key];
  return Object.assign(env, expected, {
    PATH: [nodeDirectory, javaDirectory]
      .filter(Boolean)
      .join(process.platform === "win32" ? ";" : ":"),
    HOME: workspace,
    USERPROFILE: workspace,
    APPDATA: workspace,
    LOCALAPPDATA: workspace,
    TMP: workspace,
    TEMP: workspace,
    TMPDIR: workspace,
    CLOUDSDK_CONFIG: workspace,
    XDG_CONFIG_HOME: workspace,
    GCE_METADATA_HOST: "127.0.0.1:1",
    CI: "true",
    npm_config_update_notifier: "false",
  });
}
export function validateConfiguration(config) {
  if (Object.keys(config).some((key) => !["firestore", "functions", "emulators"].includes(key)))
    throw Error("D4 QA configuration contains an unapproved service or snapshot setting.");
  if (
    config.firestore?.database !== "(default)" ||
    config.firestore.rules !== "firestore.rules" ||
    config.firestore.indexes !== "firestore.indexes.json" ||
    config.emulators?.ui?.enabled !== false ||
    config.emulators.singleProjectMode !== true ||
    config.functions?.length !== 1 ||
    config.functions[0].source !== "functions" ||
    config.functions[0].runtime !== "nodejs22"
  )
    throw Error("D4 QA configuration mismatch.");
  for (const key of ["auth", "firestore", "functions", "hub", "logging"])
    if (config.emulators[key]?.host !== "127.0.0.1" || config.emulators[key]?.port !== ports[key])
      throw Error(`D4 QA ${key} endpoint mismatch.`);
  if (config.emulators.firestore.websocketPort !== ports.websocket)
    throw Error("D4 QA websocket endpoint mismatch.");
}
export const browserOrigins = Object.freeze([
  `http://127.0.0.1:${ports.frontend}`,
  `http://127.0.0.1:${ports.auth}`,
  `http://127.0.0.1:${ports.firestore}`,
  `http://127.0.0.1:${ports.functions}`,
]);
export function allowedBrowserUrl(value, websocket = false) {
  try {
    const url = new URL(value);
    return (
      !url.username &&
      !url.password &&
      (websocket
        ? url.origin === `ws://127.0.0.1:${ports.frontend}`
        : browserOrigins.includes(url.origin))
    );
  } catch {
    return false;
  }
}
/** Intentionally no boolean/env/file override: a containment runner is not certified yet. */
export function requireContainment() {
  throw Error(
    "GATE B BLOCKED: OS/process outbound containment is unverified. No emulators, fixtures or authenticated tests may run. See docs/D4_0B_QA_PREPARATION.md.",
  );
}
