const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawnSync } = require("node:child_process");

function filesIn(directory, prefix = "") {
  if (!fs.existsSync(directory)) return [];
  return fs
    .readdirSync(directory, { withFileTypes: true })
    .flatMap((entry) => {
      if (entry.isSymbolicLink())
        throw new Error("Build inputs/outputs must not contain symlinks.");
      const relative = path.posix.join(prefix, entry.name);
      return entry.isDirectory() ? filesIn(path.join(directory, entry.name), relative) : [relative];
    })
    .sort();
}

const digest = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
function inputs(root) {
  const files = [
    "package.json",
    "tsconfig.json",
    ...filesIn(path.join(root, "src")).map((f) => `src/${f}`),
  ];
  if (fs.existsSync(path.join(root, "package-lock.json"))) files.push("package-lock.json");
  if (fs.existsSync(path.join(root, "scripts/prepare-deploy.cjs")))
    files.push("scripts/prepare-deploy.cjs");
  return Object.fromEntries(files.sort().map((file) => [file, digest(path.join(root, file))]));
}

// Every directory rename/removal is restricted to generated siblings inside the functions root.
function generatedPath(root, candidate) {
  const absolute = path.resolve(candidate);
  const name = path.basename(absolute);
  if (
    path.dirname(absolute) !== path.resolve(root) ||
    !(name === "lib" || name.startsWith(".deploy-build-") || name.startsWith(".deploy-backup-"))
  ) {
    throw new Error("Refusing filesystem operation outside generated backend directories.");
  }
  if (fs.existsSync(absolute) && fs.lstatSync(absolute).isSymbolicLink()) {
    throw new Error("Generated backend directories must not be symlinks.");
  }
  return absolute;
}
const removeGenerated = (root, directory) =>
  fs.rmSync(generatedPath(root, directory), { recursive: true, force: true });

function verifyBackendBuild(root, compiler = path.join(root, "node_modules/typescript/bin/tsc")) {
  const lib = generatedPath(root, path.join(root, "lib"));
  const manifest = JSON.parse(fs.readFileSync(path.join(lib, "build-manifest.json"), "utf8"));
  if (JSON.stringify(manifest.inputs) !== JSON.stringify(inputs(root)))
    throw new Error("Backend source/config changed after preparation.");
  const compilerVersion = JSON.parse(
    fs.readFileSync(path.resolve(compiler, "../../package.json"), "utf8"),
  ).version;
  if (manifest.compilerVersion !== compilerVersion)
    throw new Error("Backend compiler version changed after preparation.");
  const outputFiles = filesIn(lib).filter((f) => f !== "build-manifest.json");
  if (
    JSON.stringify(outputFiles) !== JSON.stringify(Object.keys(manifest.outputs).sort()) ||
    outputFiles.some((file) => digest(path.join(lib, file)) !== manifest.outputs[file])
  ) {
    throw new Error("Backend outputs changed or contain stale extra artifacts.");
  }
  if (!outputFiles.includes("index.js")) throw new Error("Compiled backend entry is missing.");
  return manifest;
}

function prepareBackend({ root, compiler = path.join(root, "node_modules/typescript/bin/tsc") }) {
  root = path.resolve(root);
  const before = inputs(root);
  const stage = generatedPath(root, fs.mkdtempSync(path.join(root, ".deploy-build-")));
  const lib = generatedPath(root, path.join(root, "lib"));
  let backup;
  try {
    const result = spawnSync(
      process.execPath,
      [compiler, "--project", path.join(root, "tsconfig.json"), "--outDir", stage],
      {
        cwd: root,
        stdio: "inherit",
        windowsHide: true,
      },
    );
    if (result.status !== 0)
      throw new Error("Backend compilation failed; existing lib was left untouched.");
    if (JSON.stringify(before) !== JSON.stringify(inputs(root)))
      throw new Error("Backend inputs changed during compilation.");
    const outputs = Object.fromEntries(
      filesIn(stage).map((file) => [file, digest(path.join(stage, file))]),
    );
    if (!outputs["index.js"]) throw new Error("Compilation did not produce index.js.");
    const compilerVersion = JSON.parse(
      fs.readFileSync(path.resolve(compiler, "../../package.json"), "utf8"),
    ).version;
    fs.writeFileSync(
      path.join(stage, "build-manifest.json"),
      JSON.stringify({ schemaVersion: 1, compilerVersion, inputs: before, outputs }, null, 2) +
        "\n",
    );
    if (fs.existsSync(lib)) {
      backup = generatedPath(root, fs.mkdtempSync(path.join(root, ".deploy-backup-")));
      fs.rmdirSync(backup);
      fs.renameSync(lib, backup);
    }
    let promoted = false;
    try {
      fs.renameSync(stage, lib);
      promoted = true;
      verifyBackendBuild(root, compiler);
    } catch (error) {
      if (promoted) removeGenerated(root, lib);
      if (backup) fs.renameSync(backup, lib);
      backup = undefined;
      throw error;
    }
    if (backup) {
      removeGenerated(root, backup);
      backup = undefined;
    }
    return { files: Object.keys(outputs).length, compilerVersion };
  } finally {
    if (fs.existsSync(stage)) removeGenerated(root, stage);
  }
}

module.exports = { prepareBackend, verifyBackendBuild };
if (require.main === module) {
  if (Number(process.versions.node.split(".")[0]) !== 22) {
    throw new Error("Functions deployment preparation requires Node 22.");
  }
  const result = prepareBackend({ root: path.resolve(__dirname, "..") });
  console.log(
    `Prepared and verified ${result.files} backend artifacts with TypeScript ${result.compilerVersion}. No deployment performed.`,
  );
}
