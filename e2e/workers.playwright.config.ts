import { defineConfig } from "@playwright/test";
import { fileURLToPath } from "node:url";

export default defineConfig({
  testDir: ".",
  testMatch: ["workers.runtime.ts", "landing.visual.ts"],
  timeout: 30_000,
  expect: { timeout: 10_000 },
  workers: 1,
  retries: 0,
  outputDir: "artifacts/workers/results",
  reporter: [
    ["list"],
    [
      "json",
      { outputFile: fileURLToPath(new URL("./artifacts/workers/results.json", import.meta.url)) },
    ],
  ],
  use: {
    baseURL: "http://127.0.0.1:8787",
    browserName: "chromium",
    headless: true,
    serviceWorkers: "block",
    locale: "uz-UZ",
    timezoneId: "Asia/Tashkent",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
});
