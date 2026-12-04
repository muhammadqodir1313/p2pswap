import { spawnSync } from "node:child_process";

// Never reuse the application's demo-peerswap namespace or reset any database.
const host = process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8187";
if (host !== "127.0.0.1:8187")
  throw new Error("Chat tests require the dedicated loopback port 8187.");
const project = `demo-peerswap-chat-${Date.now().toString(36)}`;
const result = spawnSync(process.execPath, ["--test", "test/chat-consent.emulator.mjs"], {
  stdio: "inherit",
  windowsHide: true,
  env: { ...process.env, GCLOUD_PROJECT: project, FIRESTORE_EMULATOR_HOST: host },
});
process.exit(result.status ?? 1);
