import { defineConfig } from "@playwright/test";
import config from "./auth.playwright.config";
export default defineConfig({
  ...config,
  testMatch: "qa.audit.ts",
  timeout: 180000,
  outputDir: "artifacts/qa/results",
  reporter: [["list"]],
});
