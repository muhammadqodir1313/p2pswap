import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const { pyodideDigests, pyodideVersion, verifyPyodideAssets } =
  await import("../src/features/learning/runner/runtime-integrity.ts");

const root = new URL("../node_modules/pyodide/", import.meta.url);
const files = {
  loader: "pyodide.mjs",
  asm: "pyodide.asm.mjs",
  wasm: "pyodide.asm.wasm",
  stdlib: "python_stdlib.zip",
  lock: "pyodide-lock.json",
};

test("installed pyodide matches the pinned version and digests", async () => {
  const pkg = JSON.parse(await readFile(new URL("package.json", root), "utf8"));
  assert.equal(pkg.version, pyodideVersion);
  const project = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(project.dependencies.pyodide, pyodideVersion, "package.json pins an exact version");
  for (const [name, file] of Object.entries(files)) {
    const digest = createHash("sha256")
      .update(await readFile(new URL(file, root)))
      .digest("hex");
    assert.equal(digest, pyodideDigests[name], file);
  }
});

async function assets() {
  const entries = await Promise.all(
    Object.entries(files).map(async ([name, file]) => {
      const bytes = await readFile(new URL(file, root));
      const text = name === "loader" || name === "asm" || name === "lock";
      return [
        name,
        text
          ? bytes.toString("utf8")
          : bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
      ];
    }),
  );
  return Object.fromEntries(entries);
}

test("verification accepts the pinned files and rejects a single changed byte", async () => {
  const good = await assets();
  await verifyPyodideAssets(good);
  const wasm = new Uint8Array(good.wasm.slice(0));
  wasm[wasm.length - 1] ^= 1;
  await assert.rejects(verifyPyodideAssets({ ...good, wasm: wasm.buffer }), /wasm/);
  await assert.rejects(verifyPyodideAssets({ ...good, loader: good.loader + " " }), /loader/);
});
