import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import {
  copyFile,
  lstat,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  realpath,
  writeFile,
} from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { project, validateInherited, validateConfiguration } from "./contract.mjs";

export const guestInput = "C:\\PeerSwapInput";
const xmlEscape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
export function sandboxConfiguration(input) {
  if (!isAbsolute(input) || /[\r\n%]/.test(input)) throw Error("Invalid sanitized input path.");
  return `<Configuration>\n  <Networking>Disable</Networking>\n  <ClipboardRedirection>Disable</ClipboardRedirection>\n  <PrinterRedirection>Disable</PrinterRedirection>\n  <AudioInput>Disable</AudioInput>\n  <VideoInput>Disable</VideoInput>\n  <vGPU>Disable</vGPU>\n  <MemoryInMB>6144</MemoryInMB>\n  <MappedFolders>\n    <MappedFolder>\n      <HostFolder>${xmlEscape(input)}</HostFolder>\n      <SandboxFolder>${guestInput}</SandboxFolder>\n      <ReadOnly>true</ReadOnly>\n    </MappedFolder>\n  </MappedFolders>\n</Configuration>\n`;
}
/** Canonical comparison rejects extra mappings, commands, XML entities and duplicate elements. */
export function validateSandboxConfiguration(xml, input) {
  if (xml !== sandboxConfiguration(input)) throw Error("Unapproved Sandbox configuration.");
}
export function safeRelative(path) {
  if (
    !path ||
    path.includes("\\") ||
    path.includes(":") ||
    path.split("/").some((p) => !p || p === "." || p === "..")
  )
    throw Error("Unsafe bundle path.");
  return path;
}
export function excluded(path) {
  return (
    path
      .split("/")
      .some((name) =>
        /^(?:\.git|\.env(?:\..*)?|\.cache|\.config|\.aws|\.azure|\.ssh|\.secrets.*|test|tests|__tests__|fixtures|examples|docs|coverage|\.playwright-cli)$/i.test(
          name,
        ),
      ) ||
    /^(?:service[-_]?account.*\.json|application_default_credentials\.json|credentials\.json|firebase-export.*|firebase-debug.*)$/i.test(
      path.split("/").at(-1),
    ) ||
    /\.(?:pem|key|p12|pfx|sqlite|log)$/i.test(path) ||
    /^(?:README|CHANGELOG|HISTORY|CONTRIBUTING)(?:\..*)?$/i.test(path.split("/").at(-1))
  );
}
export async function digest(path) {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest("hex");
}
export async function copyReviewedTree(
  source,
  target,
  boundary,
  prefix,
  files,
  dependency = false,
) {
  const info = await lstat(source);
  if (info.isSymbolicLink())
    throw Error("Bundle rejected a symlink/junction; no external link was followed.");
  const canonical = await realpath(source);
  if (canonical !== boundary && !canonical.startsWith(boundary + sep))
    throw Error("Bundle source escaped its approved root.");
  if (dependency && excluded(prefix)) return;
  if (info.isDirectory()) {
    await mkdir(target, { recursive: true });
    for (const entry of await readdir(source))
      await copyReviewedTree(
        join(source, entry),
        join(target, entry),
        boundary,
        `${prefix}/${entry}`,
        files,
        dependency,
      );
    return;
  }
  if (!info.isFile()) throw Error("Bundle rejected a nonregular file.");
  if (excluded(prefix)) return;
  await mkdir(dirname(target), { recursive: true });
  if (info.size < 16 * 1024 * 1024) {
    const bytes = await readFile(source);
    if (!bytes.subarray(0, 4096).includes(0)) {
      const text = bytes.toString("utf8");
      const keys = [
        ...text.matchAll(
          /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----\r?\n[A-Za-z0-9+/=\r\n]{80,}-----END (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g,
        ),
      ];
      // Exact public localhost development fixture, compared with Cloudflare's upstream
      // packages/miniflare/src/http/cert.ts. Never allow unknown keys or service accounts.
      const publicFixtureOnly =
        /\/miniflare\/dist\/src\/index\.js$/.test(prefix) &&
        keys.every(
          ([key]) =>
            createHash("sha256").update(key.replaceAll("\r\n", "\n").trim()).digest("hex") ===
            "3dd311499b864c12562634af0a469372d46ab2027d2024eeee8177ae20e46157",
        );
      if (
        (keys.length > 0 && !publicFixtureOnly) ||
        /"type"\s*:\s*"service_account"[\s\S]{0,2000}"private_key"\s*:/.test(text)
      )
        throw Error(
          `Credential-shaped content rejected in ${prefix}; bundle is incomplete and must not be launched.`,
        );
    }
  }
  await copyFile(source, target);
  files.push({ path: safeRelative(prefix), size: info.size, sha256: await digest(target) });
}
export async function verifyBundle(root) {
  const rootInfo = await lstat(root);
  if (!rootInfo.isDirectory() || rootInfo.isSymbolicLink())
    throw Error("Bundle root must be a real directory.");
  async function checked(path) {
    let current = root;
    for (const part of safeRelative(path).split("/")) {
      current = join(current, part);
      if ((await lstat(current)).isSymbolicLink()) throw Error("Bundle contains a link.");
    }
    return current;
  }
  await checked("manifest.json");
  const manifest = JSON.parse(await readFile(join(root, "manifest.json"), "utf8"));
  if (
    manifest.schema !== 1 ||
    manifest.project !== project ||
    manifest.database !== "(default)" ||
    !Array.isArray(manifest.files)
  )
    throw Error("Invalid QA manifest.");
  const seen = new Set();
  for (const item of manifest.files) {
    safeRelative(item.path);
    if (seen.has(item.path)) throw Error("Duplicate manifest path.");
    seen.add(item.path);
    const path = await checked(item.path);
    const info = await lstat(path);
    if (
      !info.isFile() ||
      info.isSymbolicLink() ||
      info.size !== item.size ||
      (await digest(path)) !== item.sha256
    )
      throw Error("Bundle integrity verification failed.");
  }
  async function visit(directory, prefix = "") {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (entry.isSymbolicLink()) throw Error("Bundle contains a link.");
      const name = prefix + entry.name;
      if (entry.isDirectory()) await visit(join(directory, entry.name), name + "/");
      else if (name !== "manifest.json" && !seen.has(name)) throw Error("Unlisted bundle file.");
    }
  }
  await visit(root);
  const xml = await readFile(join(root, "sandbox.wsb"), "utf8");
  validateSandboxConfiguration(xml, manifest.inputHostPath);
  return {
    project,
    files: seen.size,
    manifestSha256: await digest(join(root, "manifest.json")),
    configurationSha256: await digest(join(root, "sandbox.wsb")),
  };
}
export async function buildBundle(repo, supplied) {
  validateInherited(process.env);
  validateConfiguration(JSON.parse(await readFile(join(repo, "firebase.d4-qa.json"), "utf8")));
  const stage = await mkdtemp(join(tmpdir(), "peerswap-d4-sandbox-"));
  const input = join(stage, "input");
  await mkdir(input);
  const files = [];
  const paths = [
    "src",
    "public",
    "scripts/d4-qa",
    "functions/src",
    "functions/scripts/prepare-deploy.cjs",
    "package.json",
    "package-lock.json",
    "tsconfig.json",
    "vite.config.ts",
    "nitro.config.ts",
    "firebase-applet-config.json",
    "firebase.d4-qa.json",
    "firestore.rules",
    "firestore.indexes.json",
    "functions/package.json",
    "functions/package-lock.json",
    "functions/tsconfig.json",
  ];
  const repoRoot = await realpath(repo);
  for (const path of paths)
    await copyReviewedTree(
      join(repo, path),
      join(input, "app", path),
      repoRoot,
      "app/" + path,
      files,
    );
  for (const path of ["node_modules", "functions/node_modules"])
    await copyReviewedTree(
      join(repo, path),
      join(input, "app", path),
      await realpath(join(repo, path)),
      "app/" + path,
      files,
      true,
    );
  for (const [name, path] of Object.entries(supplied)) {
    if (!isAbsolute(path)) throw Error("Tool paths must be absolute.");
    // These explicit roots are read only; links within them are rejected, not followed.
    const info = await lstat(path);
    const boundary = await realpath(info.isDirectory() ? path : dirname(path));
    await copyReviewedTree(path, join(input, "tools", name), boundary, "tools/" + name, files);
  }
  const versions = {};
  for (const path of [
    "node_modules/firebase-tools",
    "node_modules/@playwright/test",
    "node_modules/typescript",
    "functions/node_modules/typescript",
  ])
    versions[path] = JSON.parse(await readFile(join(repo, path, "package.json"), "utf8")).version;
  const toolEnv = { SystemRoot: process.env.SystemRoot, TEMP: stage, TMP: stage };
  for (const [name, path, args, pattern] of [
    ["node22", supplied["node22.exe"], ["--version"], /^v22\./],
    ["node24", supplied["node24.exe"], ["--version"], /^v24\./],
    ["java", join(supplied.java, "bin/java.exe"), ["-version"], /version "25\./],
  ]) {
    const result = spawnSync(path, args, {
      env: toolEnv,
      encoding: "utf8",
      windowsHide: true,
      timeout: 10000,
    });
    const value = (result.stdout + result.stderr).trim();
    if (result.status !== 0 || !pattern.test(value))
      throw Error("Offline runtime version check failed.");
    versions[name] = value;
  }
  const xml = sandboxConfiguration(input);
  validateSandboxConfiguration(xml, input);
  await writeFile(join(input, "sandbox.wsb"), xml, { flag: "wx" });
  files.push({
    path: "sandbox.wsb",
    size: Buffer.byteLength(xml),
    sha256: await digest(join(input, "sandbox.wsb")),
  });
  await writeFile(
    join(input, "manifest.json"),
    JSON.stringify(
      {
        schema: 1,
        project,
        database: "(default)",
        inputHostPath: input,
        versions,
        files: files.sort((a, b) => a.path.localeCompare(b.path)),
        runtimeVerified: false,
      },
      null,
      2,
    ),
    { flag: "wx" },
  );
  await copyFile(join(input, "sandbox.wsb"), join(stage, "PeerSwap-D4-offline.wsb"));
  const verification = await verifyBundle(input);
  await writeFile(
    join(stage, "READY.json"),
    JSON.stringify(
      {
        ...verification,
        input,
        launch: join(stage, "PeerSwap-D4-offline.wsb"),
        executionApproved: false,
      },
      null,
      2,
    ),
    { flag: "wx" },
  );
  return { stage, ...verification };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length !== 1 || args[0] !== `--project=${project}`)
    throw Error(
      "Explicit --project=demo-peerswap-d4-qa is required. This command never launches Sandbox.",
    );
  const repo = fileURLToPath(new URL("../../", import.meta.url));
  const home = process.env.USERPROFILE,
    local = process.env.LOCALAPPDATA;
  buildBundle(repo, {
    "node22.exe": join(tmpdir(), "peerswap-node22/node_modules/node/bin/node.exe"),
    "node24.exe": join(tmpdir(), "peerswap-node24/node_modules/node/bin/node.exe"),
    java: "C:/Program Files/JetBrains/PyCharm 2026.2.3/jbr",
    browsers: join(local, "ms-playwright/chromium-1248"),
    headless: join(local, "ms-playwright/chromium_headless_shell-1248"),
    ffmpeg: join(local, "ms-playwright/ffmpeg-1013"),
    "firestore.jar": join(home, ".cache/firebase/emulators/cloud-firestore-emulator-v1.22.0.jar"),
    npm: "C:/Program Files/nodejs/node_modules/npm",
  })
    .then((r) => console.log(JSON.stringify(r, null, 2)))
    .catch((e) => {
      console.error(e.message);
      process.exitCode = 1;
    });
}
