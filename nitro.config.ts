import { defineNitroConfig } from "nitro/config";

export default defineNitroConfig({
  preset: "cloudflare-module",
  compatibilityDate: "2026-11-02",
  cloudflare: { nodeCompat: true, deployConfig: true },
  // Prevent the legacy index.html from taking precedence over TanStack SSR.
  renderer: { handler: "./src/worker-renderer.ts" },
});
