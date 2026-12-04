import { defineConfig } from "@playwright/test";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const build = process.env["LP2B_BUILD_DIR"];
if (!build) throw new Error("LP2B_BUILD_DIR must point to the isolated local production build.");
if (resolve(process.cwd()) !== resolve(build)) {
  throw new Error(
    "Run from LP2B_BUILD_DIR so historical screenshot tests cannot overwrite workspace artifacts.",
  );
}
// Historical landing tests use this guard; this suite certifies UI, not Workers.
process.env["PEERSWAP_WORKERS_CERTIFICATION"] = "local";
export default defineConfig({
  testDir: ".",
  testMatch: ["landing-skills.regression.ts", "natural-motion.regression.ts", "landing.visual.ts"],
  grep: /LP2B|real wheel reveals|reversing direction does|mobile, keyboard focus|failed animation support|section reveals repeat|authored hero pacing/,
  workers: 1,
  retries: 0,
  timeout: 40_000,
  expect: { timeout: 8_000 },
  reporter: [["list"]],
  outputDir: join(tmpdir(), `peerswap-lp2b-results-${Date.now()}`),
  use: {
    baseURL: "http://127.0.0.1:8787",
    browserName: "chromium",
    serviceWorkers: "block",
    screenshot: "only-on-failure",
  },
  webServer: {
    cwd: resolve(build),
    command: `"${process.execPath}" e2e/landing-skills.server.mjs`,
    url: "http://127.0.0.1:8787/",
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      WRANGLER_SEND_METRICS: "false",
      CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: "false",
      CLOUDFLARE_API_TOKEN: "",
      CLOUDFLARE_API_KEY: "",
      CLOUDFLARE_ACCOUNT_ID: "",
      CLOUDFLARE_EMAIL: "",
      CF_API_TOKEN: "",
      CF_API_KEY: "",
      GOOGLE_APPLICATION_CREDENTIALS: "",
    },
  },
});
