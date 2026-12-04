import { defineConfig } from "@playwright/test";
import config from "./onboarding.playwright.config";
export default defineConfig({
  ...config,
  testMatch: ["richness.regression.ts"],
  outputDir: "artifacts/scroll/rich-app-results",
  use: { ...config.use, trace: "off" },
});
