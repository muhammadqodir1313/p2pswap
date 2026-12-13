import { loadEnv } from "vite";

// Use Vite's actual production environment precedence, including local env files.
// Never print environment contents or credentials.
const env = loadEnv("production", process.cwd(), "VITE_");
if (env.VITE_FIREBASE_EMULATORS === "true") {
  throw new Error("Production builds must not enable VITE_FIREBASE_EMULATORS.");
}
