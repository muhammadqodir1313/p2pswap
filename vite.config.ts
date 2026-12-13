// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { fileURLToPath } from "node:url";

const appPath = (path: string) =>
  fileURLToPath(new URL(path, import.meta.url)).replaceAll("\\", "/");

export default defineConfig({
  vite: {
    server: {
      port: 3000,
      host: "0.0.0.0",
      strictPort: true,
      fs: {
        deny: [
          ".env",
          ".env.*",
          "*.{crt,pem,key,p12,pfx,cer,der}",
          ".npmrc",
          ".yarnrc.yml",
          "**/.git/**",
          appPath("./functions/**"),
          appPath("./scripts/learning-v2/**"),
          appPath("./docs/research/**"),
          appPath("./e2e/learning-v2.browser.mjs"),
        ],
      },
      watch: { ignored: ["**/e2e/artifacts/**", "**/playwright-report/**", "**/test-results/**"] },
    },
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
