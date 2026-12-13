const target = {
  projectId: "demo-peerswap-chat-ui",
  databaseId: "(default)",
  host: "127.0.0.1",
  authPort: 9197,
  firestorePort: 8187,
  functionsPort: 5187,
  region: "us-central1",
} as const;

/** The production app (firebase-applet-config.json); profiles live in its named database. */
export const productionTarget = {
  projectId: "beaming-multiplexer-qsmzh",
  authDomain: "beaming-multiplexer-qsmzh.firebaseapp.com",
  region: "us-central1",
} as const;

/** The staging project (docs/deploy-plan/); its callables may run on a plain Node server. */
export const stagingTarget = {
  projectId: "peerswap-staging",
  authDomain: "peerswap-staging.firebaseapp.com",
  region: "us-central1",
} as const;

export function verifiedBinding(
  enabled: boolean,
  hostname: string,
  settings:
    | {
        projectId: string;
        databaseId: string;
        host: string;
        authPort: number;
        firestorePort: number;
        functionsPort: number;
      }
    | undefined,
  application: {
    name: string;
    options: { projectId?: string; apiKey?: string; authDomain?: string };
  },
  authEmulator: { host: string; port: number | null; protocol: string } | null,
  firestoreEndpoint: string | undefined,
  production = false,
  remote: typeof productionTarget | typeof stagingTarget = productionTarget,
  functionsUrl?: string,
) {
  if (production) {
    // A production build must not carry a single emulator setting or run on a loopback host.
    if (
      !enabled ||
      ["127.0.0.1", "localhost"].includes(hostname) ||
      settings ||
      authEmulator ||
      firestoreEndpoint !== undefined ||
      application.name !== "[DEFAULT]" ||
      application.options.projectId !== remote.projectId ||
      application.options.authDomain !== remote.authDomain ||
      (functionsUrl !== undefined && !/^https:\/\/[^/?#]+$/.test(functionsUrl))
    )
      return null;
    return {
      cacheKey: Object.values(remote).join("|"),
      endpoint: functionsUrl ?? remote.region,
    };
  }
  if (
    !enabled ||
    !["127.0.0.1", "localhost"].includes(hostname) ||
    !settings ||
    settings.projectId !== target.projectId ||
    settings.databaseId !== target.databaseId ||
    settings.host !== target.host ||
    settings.authPort !== target.authPort ||
    settings.firestorePort !== target.firestorePort ||
    settings.functionsPort !== target.functionsPort ||
    application.name !== "[DEFAULT]" ||
    application.options.projectId !== target.projectId ||
    application.options.apiKey !== "demo-peerswap-local-key" ||
    application.options.authDomain !== "localhost" ||
    authEmulator?.host !== target.host ||
    authEmulator.port !== target.authPort ||
    authEmulator.protocol !== "http" ||
    firestoreEndpoint !== `${target.host}:${target.firestorePort}`
  )
    return null;
  return {
    cacheKey: Object.values(target).join("|"),
    endpoint: `http://${target.host}:${target.functionsPort}/${target.projectId}/${target.region}`,
  };
}
