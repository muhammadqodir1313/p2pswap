import { defineConfig } from "@playwright/test";
import config from "./onboarding.playwright.config";
export default defineConfig({
  ...config,
  testMatch: ["recovery.regression.ts"],
  outputDir: "artifacts/recovery/results",
  use: { ...config.use, trace: "off", screenshot: "off", video: "off" },
});
