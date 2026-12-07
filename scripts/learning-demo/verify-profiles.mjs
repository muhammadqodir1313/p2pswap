// Runs `launch.mjs Verify` once per Learning flag profile, in order.
// Usage: node scripts/learning-demo/verify-profiles.mjs [profile ...]   (default: every profile)
// Needs the same LEARNING_NODE22 / LEARNING_NODE24 / LEARNING_JAVA_HOME environment as launch.mjs.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { profiles } from "./profiles.mjs";

const launcher = fileURLToPath(new URL("./launch.mjs", import.meta.url));
const names = process.argv.slice(2);
const unknown = names.filter((name) => !(name in profiles));
if (unknown.length) throw new Error("Unknown profile: " + unknown.join(", "));

const flagNames = new Set(Object.values(profiles).flatMap(({ flags }) => Object.keys(flags)));
const results = [];
for (const name of names.length ? names : Object.keys(profiles)) {
  const { flags, suites } = profiles[name];
  const env = { ...process.env };
  for (const flag of flagNames) delete env[flag];
  Object.assign(env, flags, { LEARNING_DEMO_TESTS: suites.join(",") });
  console.log(`\n== ${name}: ${suites.join(", ")}`);
  const run = spawnSync(process.execPath, [launcher, "Verify"], { env, stdio: "inherit" });
  results.push({ profile: name, code: run.status });
}
console.table(results);
process.exitCode = results.every(({ code }) => code === 0) ? 0 : 1;
