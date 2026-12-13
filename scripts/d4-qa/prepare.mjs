import {
  cp,
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  symlink,
  writeFile,
} from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import {
  project,
  ports,
  validateInherited,
  validateConfiguration,
  subprocessEnvironment,
  requireContainment,
} from "./contract.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
export async function vacantPorts() {
  for (const port of Object.values(ports)) {
    await new Promise((resolve, reject) => {
      const server = createServer();
      server.once("error", () =>
        reject(Error(`D4 QA requires vacant loopback port ${port}. No process was stopped.`)),
      );
      server.listen({ host: "127.0.0.1", port, exclusive: true }, () => server.close(resolve));
    });
  }
}
async function main() {
  const args = process.argv.slice(2);
  if (
    args.some(
      (a) =>
        a !== "--prepare" &&
        a !== "--start" &&
        !a.startsWith("--project=") &&
        !a.startsWith("--node22="),
    ) ||
    args.filter((a) => a.startsWith("--project=")).length !== 1 ||
    !args.includes(`--project=${project}`) ||
    args.length !== 3 ||
    (!args.includes("--prepare") && !args.includes("--start"))
  )
    throw Error(
      "Use --prepare --project=demo-peerswap-d4-qa --node22=<absolute-installed-Node22-path>. Runtime launch is blocked at Gate B.",
    );
  validateInherited(process.env);
  if (args.includes("--start")) requireContainment();
  const config = JSON.parse(await readFile(join(root, "firebase.d4-qa.json"), "utf8"));
  validateConfiguration(config);
  await vacantPorts();
  const node22 = args.find((a) => a.startsWith("--node22="))?.slice(9);
  const { isAbsolute } = await import("node:path");
  if (!node22 || !isAbsolute(node22))
    throw Error("An absolute installed Node 22 path is required.");
  const workspace = await mkdtemp(join(tmpdir(), "peerswap-d4-qa-"));
  await writeFile(
    join(workspace, "D4_QA_OWNER.json"),
    JSON.stringify({ project, purpose: "disposable-build-only", servicesStarted: false }),
  );
  const env = subprocessEnvironment(process.env, workspace, dirname(node22));
  const version = spawnSync(node22, ["--version"], { env, encoding: "utf8", windowsHide: true });
  if (version.status !== 0 || !/^v22\./.test(version.stdout.trim()))
    throw Error("Installed Node 22 is required.");
  const backend = join(workspace, "functions");
  await mkdir(join(backend, "scripts"), { recursive: true });
  for (const name of ["package.json", "package-lock.json", "tsconfig.json"])
    await copyFile(join(root, "functions", name), join(backend, name));
  await cp(join(root, "functions/src"), join(backend, "src"), {
    recursive: true,
    dereference: false,
  });
  await copyFile(
    join(root, "functions/scripts/prepare-deploy.cjs"),
    join(backend, "scripts/prepare-deploy.cjs"),
  );
  await symlink(
    join(root, "functions/node_modules"),
    join(backend, "node_modules"),
    process.platform === "win32" ? "junction" : "dir",
  );
  const build = spawnSync(node22, ["scripts/prepare-deploy.cjs"], {
    cwd: backend,
    env,
    encoding: "utf8",
    windowsHide: true,
  });
  if (build.status !== 0) {
    // Compiler diagnostics only: no SDK or credential loader was executed.
    process.stderr.write(build.stdout || "");
    throw Error("Disposable backend compilation failed. Workspace retained for inspection.");
  }
  const manifest = JSON.parse(await readFile(join(backend, "lib/build-manifest.json"), "utf8"));
  async function sources(directory, prefix = "") {
    const result = [];
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const name = prefix + entry.name;
      if (entry.isSymbolicLink()) throw Error("QA source symlinks are forbidden.");
      if (entry.isDirectory())
        result.push(...(await sources(join(directory, entry.name), name + "/")));
      else if (name.endsWith(".ts")) result.push(name);
    }
    return result;
  }
  const files = await sources(join(backend, "src"));
  for (const source of files) {
    const js = source.replace(/\.ts$/, ".js");
    if (
      !manifest.inputs["src/" + source] ||
      !manifest.outputs[js] ||
      !manifest.outputs[js + ".map"]
    )
      throw Error("Disposable backend source/output completeness failed.");
  }
  const evidence = {
    gateA: "PASS",
    gateB: "BLOCKED",
    project,
    database: "(default)",
    sourceFiles: files.length,
    outputFiles: Object.keys(manifest.outputs).length,
    calendarV2Sources: files.filter((f) => f.startsWith("calendar-v2/")).length,
    servicesStarted: false,
    fixturesCreated: false,
    runtimeIdentityVerified: false,
  };
  await writeFile(join(workspace, "preparation.json"), JSON.stringify(evidence, null, 2));
  console.log(JSON.stringify({ ...evidence, workspace }, null, 2));
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1])
  main().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
