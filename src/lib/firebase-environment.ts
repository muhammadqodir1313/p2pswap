/** Emulator mode never inherits a production project, database, key, or remote host. */
export function resolveEmulatorSettings(
  requested: boolean,
  development: boolean,
  hostname?: string,
  chatWorkspace = false,
  demoProject?: string,
  d4Qa = false,
) {
  if (d4Qa || demoProject === "demo-peerswap-d4-qa") {
    if (
      !d4Qa ||
      !requested ||
      !development ||
      !chatWorkspace ||
      demoProject !== "demo-peerswap-d4-qa" ||
      (hostname !== undefined && hostname !== "127.0.0.1")
    )
      throw new Error("Invalid isolated D4 QA configuration.");
    return {
      projectId: "demo-peerswap-d4-qa",
      databaseId: "(default)",
      host: "127.0.0.1",
      authPort: 9397,
      firestorePort: 8387,
      functionsPort: 5387,
    };
  }
  if (demoProject === "demo-peerswap-chat-activity") {
    if (
      !requested ||
      !development ||
      !chatWorkspace ||
      (hostname !== undefined && hostname !== "127.0.0.1")
    )
      throw new Error("Invalid activity counter emulator configuration.");
    return {
      projectId: demoProject,
      databaseId: "(default)",
      host: "127.0.0.1",
      authPort: 9197,
      firestorePort: 8187,
      functionsPort: 5187,
    };
  }
  if (demoProject) {
    if (
      !requested ||
      !development ||
      !chatWorkspace ||
      !/^demo-peerswap-chat-demoday(?:-[a-z0-9]+)?$/.test(demoProject) ||
      (hostname !== undefined && !["127.0.0.1", "localhost"].includes(hostname))
    )
      throw new Error("Invalid isolated Demo Day configuration.");
    return {
      projectId: demoProject,
      databaseId: "(default)",
      host: "127.0.0.1",
      authPort: 9297,
      firestorePort: 8287,
      functionsPort: 5287,
    };
  }
  if (!requested) return undefined;
  if (!development || (hostname !== undefined && !["127.0.0.1", "localhost"].includes(hostname))) {
    throw new Error("Firebase emulator mode requires development mode on a loopback host.");
  }
  if (chatWorkspace)
    return {
      projectId: "demo-peerswap-chat-ui",
      databaseId: "(default)",
      host: "127.0.0.1",
      authPort: 9197,
      firestorePort: 8187,
      functionsPort: 5187,
    };
  return {
    projectId: "demo-peerswap",
    databaseId: "(default)",
    host: "127.0.0.1",
    authPort: 9099,
    firestorePort: 8080,
    functionsPort: 5001,
  };
}
