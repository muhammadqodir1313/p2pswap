import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { copyFile, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Register the audit suite in the disposable runner copy only.
const repo = fileURLToPath(new URL("../../", import.meta.url));
const base = join(repo, "scripts/learning-demo");
const temporary = await mkdtemp(join(tmpdir(), "peerswap-design-capture-"));
await copyFile(join(base, "host.cjs"), join(temporary, "host.cjs"));
const original = await readFile(join(base, "launch.mjs"), "utf8");
const repoLine = 'const repo = fileURLToPath(new URL("../../", import.meta.url));';
const anchor = "  for (const file of files) await copyFile(join(repo, file), join(stage, file));";
assert.ok(original.includes(repoLine) && original.includes(anchor), "Inspect the current demo launcher before registering the audit suite.");
const hook = [
  '  await copyFile(join(repo, "docs/product-design-audit/capture.mjs"), join(stage, "e2e/product-design-audit.browser.mjs"));',
  '  const stagedRunner = join(stage, "scripts/learning-demo/runner.cjs");',
  '  const auditRunner = await readFile(stagedRunner, "utf8");',
  '  const suiteAnchor = \'"e2e/discovery.browser.mjs",\';',
  '  if (!auditRunner.includes(suiteAnchor)) throw new Error("Approved suite registration changed.");',
  '  await writeFile(stagedRunner, auditRunner.replace(suiteAnchor, \'"e2e/product-design-audit.browser.mjs", \' + suiteAnchor));',
].join("\n");
const stagedLauncher = join(temporary, "launch.mjs");
await writeFile(stagedLauncher, original.replace(repoLine, "const repo = " + JSON.stringify(repo) + ";").replace(anchor, anchor + "\n" + hook));
const child = spawn(process.execPath, [stagedLauncher, "Verify"], {
  cwd: repo,
  stdio: "inherit",
  env: { ...process.env, VITE_LEARNING_V2: "true", VITE_LEARNING_INTERACTIVE: "true", LEARNING_DEMO_TESTS: "e2e/product-design-audit.browser.mjs" },
});
child.once("error", (error) => { throw error; });
child.once("exit", (code) => { process.exitCode = code ?? 1; });
