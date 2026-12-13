import { defineConfig } from "@playwright/test";
import config from "./auth.playwright.config";
export default defineConfig({
  ...config,
  testMatch: ["onboarding.regression.ts", "auth.regression.ts", "peerswap.spec.ts"],
  timeout: 120000,
  reporter: [["list"]],
  outputDir: "artifacts/onboarding/results",
});
