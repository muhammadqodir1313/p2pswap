import { defineConfig } from "@playwright/test";
import config from "./playwright.config";
export default defineConfig({
  ...config,
  testMatch: ["peerswap.spec.ts", "auth.regression.ts"],
  use: { ...config.use, baseURL: process.env["PEERSWAP_E2E_BASE_URL"] ?? "http://127.0.0.1:3000" },
});
