import { defineConfig } from "@playwright/test";
import { fileURLToPath } from "node:url";

process.env["PEERSWAP_WORKERS_CERTIFICATION"] = "local";

export default defineConfig({
  testDir: ".",
  testMatch: ["natural-motion.regression.ts", "landing.visual.ts"],
  grep: /real wheel reveals|reversing direction does|mobile, keyboard focus|failed animation support|section reveals repeat|authored hero pacing/,
  timeout: 40_000,
  expect: { timeout: 8_000 },
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  outputDir: "artifacts/natural-motion",
  use: {
    baseURL: "http://127.0.0.1:8787",
    browserName: "chromium",
    locale: "uz-UZ",
    viewport: { width: 1280, height: 800 },
    serviceWorkers: "block",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    video: "off",
  },
  webServer: {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    command: `"${process.execPath}" node_modules/wrangler/bin/wrangler.js dev --local --config .output/server/wrangler.json --ip 127.0.0.1 --port 8787 --inspector-port 9231 --persist-to .wrangler/natural-motion --show-interactive-dev-session false`,
    url: "http://127.0.0.1:8787/login",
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
