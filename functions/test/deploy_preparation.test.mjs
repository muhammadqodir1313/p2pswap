import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prepareBackend, verifyBackendBuild } from "../scripts/prepare-deploy.cjs";

const compiler = fileURLToPath(new URL("../node_modules/typescript/bin/tsc", import.meta.url));
function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "peerswap-build-test-"));
  fs.mkdirSync(path.join(root, "src"));
  fs.mkdirSync(path.join(root, "lib"));
  fs.writeFileSync(
    path.join(root, "package.json"),
    JSON.stringify({ private: true, main: "lib/index.js" }),
  );
  fs.writeFileSync(
    path.join(root, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        noEmitOnError: true,
        target: "ES2021",
        module: "commonjs",
        outDir: "lib",
        sourceMap: true,
      },
      include: ["src"],
    }),
  );
  fs.writeFileSync(path.join(root, "src/index.ts"), "export const version: number = 1;\n");
  fs.writeFileSync(path.join(root, "lib/obsolete.js"), "old generated output");
  return {
    root,
    clean: () => {
      const absolute = path.resolve(root);
      assert.equal(path.dirname(absolute), path.resolve(os.tmpdir()));
      assert.ok(path.basename(absolute).startsWith("peerswap-build-test-"));
      assert.equal(fs.lstatSync(absolute).isSymbolicLink(), false);
      fs.rmSync(absolute, { recursive: true, force: true });
    },
  };
}

describe("offline deployment build safety", () => {
  it("compiles fresh output, removes stale generated files, and verifies its manifest", () => {
    const { root, clean } = fixture();
    try {
      prepareBackend({ root, compiler });
      const manifest = verifyBackendBuild(root, compiler);
      assert.equal(manifest.schemaVersion, 1);
      assert.ok(manifest.outputs["index.js"]);
      assert.equal(fs.existsSync(path.join(root, "lib/obsolete.js")), false);
    } finally {
      clean();
    }
  });
  it("aborts compilation without replacing prior artifacts", () => {
    const { root, clean } = fixture();
    try {
      fs.writeFileSync(
        path.join(root, "src/index.ts"),
        'export const invalid: number = "not a number";\n',
      );
      assert.throws(() => prepareBackend({ root, compiler }), /compilation failed/);
      assert.equal(
        fs.readFileSync(path.join(root, "lib/obsolete.js"), "utf8"),
        "old generated output",
      );
      assert.equal(fs.existsSync(path.join(root, "lib/build-manifest.json")), false);
      assert.equal(
        fs.readdirSync(root).some((file) => file.startsWith(".deploy-")),
        false,
      );
    } finally {
      clean();
    }
  });
  it("rejects changes to source or generated artifacts after preparation", () => {
    const { root, clean } = fixture();
    try {
      prepareBackend({ root, compiler });
      const source = fs.readFileSync(path.join(root, "src/index.ts"));
      fs.appendFileSync(path.join(root, "src/index.ts"), "// Changed after preparation\n");
      assert.throws(() => verifyBackendBuild(root, compiler), /source\/config changed/);
      fs.writeFileSync(path.join(root, "src/index.ts"), source);
      fs.appendFileSync(path.join(root, "lib/index.js"), "// Changed artifact\n");
      assert.throws(() => verifyBackendBuild(root, compiler), /outputs changed/);
    } finally {
      clean();
    }
  });
});
