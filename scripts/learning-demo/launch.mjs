import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import {
  closeSync,
  existsSync,
  openSync,
  readdirSync,
  realpathSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { copyFile, cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { basename, delimiter, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import host from "./host.cjs";

const repo = fileURLToPath(new URL("../../", import.meta.url));
const windows = process.platform === "win32";
const nodeName = windows ? "node.exe" : "node";
const javaName = windows ? "java.exe" : "java";
const project = "demo-peerswap-chat-ui";
const cli = "node_modules/firebase-tools/lib/bin/firebase.js";
const tsc = "node_modules/typescript/bin/tsc";
const folders = ["src", "public", "scripts", "test", "e2e", "functions/src", "functions/test"];
const files = [
  "package.json",
  "tsconfig.json",
  "vite.config.ts",
  "nitro.config.ts",
  "index.html",
  "firebase.chat-test.json",
  "firebase.json",
  "firestore.rules",
  "functions/package.json",
  "functions/tsconfig.json",
];

function isFile(file) {
  return Boolean(file && statSync(file, { throwIfNoEntry: false })?.isFile());
}

function fromPath(name) {
  return (process.env.PATH ?? "")
    .split(delimiter)
    .filter(Boolean)
    .map((entry) => join(entry, name));
}

function version(exe, flag) {
  if (!isFile(exe)) return "";
  const result = spawnSync(exe, [flag], {
    env: toolEnvironment(),
    encoding: "utf8",
    windowsHide: true,
    timeout: 8000,
  });
  return result.status === 0 ? result.stdout + result.stderr : "";
}

function findNode(major) {
  const variable = "LEARNING_NODE" + major;
  const override = process.env[variable];
  const candidates = override
    ? [resolve(override)]
    : [
        process.execPath,
        ...fromPath(nodeName),
        join(tmpdir(), "peerswap-node" + major, "node_modules/node/bin", nodeName),
      ];
  const path = candidates.find((candidate) => {
    const match = /^v(\d+)\.(\d+)\./.exec(version(candidate, "--version"));
    return Number(match?.[1]) === major && (major !== 24 || Number(match[2]) >= 12);
  });
  if (!path) throw new Error(`Supply the installed Node ${major} executable through ${variable}.`);
  return resolve(path);
}

function installedJava() {
  const bundled = [
    join(tmpdir(), "peerswap-jre21"),
    ...(windows && process.env.ProgramFiles ? [join(process.env.ProgramFiles, "JetBrains")] : []),
  ];
  return bundled.flatMap((root) =>
    existsSync(root)
      ? readdirSync(root, { withFileTypes: true })
          .filter((e) => e.isDirectory())
          .flatMap((e) => [
            join(root, e.name, "bin", javaName),
            join(root, e.name, "jbr/bin", javaName),
          ])
      : [],
  );
}

function findJava() {
  const { LEARNING_JAVA_HOME, JAVA_HOME } = process.env;
  const candidates = LEARNING_JAVA_HOME
    ? [resolve(LEARNING_JAVA_HOME, "bin", javaName)]
    : [
        ...(JAVA_HOME ? [resolve(JAVA_HOME, "bin", javaName)] : []),
        ...fromPath(javaName),
        ...installedJava(),
      ];
  const java = candidates.find((candidate) => {
    const output = version(candidate, "--version");
    const major = /^(?:openjdk|java) (\d+)/m.exec(output)?.[1];
    return Number(major) >= 21;
  });
  if (!java)
    throw new Error("Supply a working installed Java 21+ runtime through LEARNING_JAVA_HOME.");
  return dirname(dirname(realpathSync(java)));
}

function findChrome() {
  const standard = windows
    ? [process.env.ProgramFiles, process.env["ProgramFiles(x86)"], process.env.LOCALAPPDATA]
        .filter(Boolean)
        .map((folder) => join(folder, "Google/Chrome/Application/chrome.exe"))
    : process.platform === "darwin"
      ? [
          "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
          join(homedir(), "Applications/Google Chrome.app/Contents/MacOS/Google Chrome"),
        ]
      : [
          "/opt/google/chrome/chrome",
          ...fromPath("google-chrome"),
          ...fromPath("google-chrome-stable"),
        ];
  const override = process.env.LEARNING_CHROME;
  const path = (override ? [resolve(override)] : standard).find(isFile);
  if (!path || (windows && basename(path).toLowerCase() !== "chrome.exe"))
    throw new Error(
      "Supply the locally installed Google Chrome executable through LEARNING_CHROME.",
    );
  return resolve(path);
}

function toolEnvironment() {
  const allowed =
    /^(path|systemroot|windir|comspec|pathext|systemdrive|username|user|lang|lc_\w+|display|wayland_display|xdg_runtime_dir|dbus_session_bus_address|xauthority)$/i;
  return Object.fromEntries(Object.entries(process.env).filter(([key]) => allowed.test(key)));
}

function launchEnvironment({ stage, evidence, mode, headed, node22, node24, java, chrome, cache }) {
  const system = windows
    ? [join(process.env.SystemRoot, "System32"), process.env.SystemRoot]
    : ["/usr/bin", "/bin", "/usr/sbin", "/sbin", "/usr/local/bin", "/opt/homebrew/bin"];
  const env = toolEnvironment();
  for (const key of Object.keys(env)) if (key.toUpperCase() === "PATH") delete env[key];
  const home = join(stage, "home");
  return {
    ...env,
    PATH: [dirname(node22), join(java, "bin"), ...system].join(delimiter),
    JAVA_HOME: java,
    JAVA_TOOL_OPTIONS:
      "-Xms64m -Xmx352m -XX:ActiveProcessorCount=2 -Djava.net.useSystemProxies=false -Dhttp.proxyHost=127.0.0.1 -Dhttp.proxyPort=4197 -Dhttps.proxyHost=127.0.0.1 -Dhttps.proxyPort=4197",
    HOME: home,
    APPDATA: home,
    LOCALAPPDATA: home,
    USERPROFILE: home,
    TEMP: join(stage, "tmp"),
    TMP: join(stage, "tmp"),
    TMPDIR: join(stage, "tmp"),
    XDG_CONFIG_HOME: join(stage, "cli"),
    CLOUDSDK_CONFIG: join(stage, "cli"),
    FIREBASE_EMULATORS_PATH: cache,
    CI: "true",
    DO_NOT_TRACK: "1",
    FIREBASE_CLI_DISABLE_UPDATE_CHECK: "true",
    GCE_METADATA_HOST: "127.0.0.1:1",
    GCLOUD_PROJECT: project,
    FIRESTORE_DATABASE_ID: "(default)",
    FIRESTORE_EMULATOR_HOST: "127.0.0.1:8187",
    FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9197",
    PEERSWAP_LEARNING_EMULATOR: "true",
    PEERSWAP_LEARNING_FUNCTIONS_HOST: "127.0.0.1:5187",
    PEERSWAP_LEARNING_REGION: "us-central1",
    VITE_FIREBASE_EMULATORS: "true",
    VITE_CHAT_WORKSPACE: "true",
    VITE_LEARNING_PREVIEW: "true",
    VITE_LEARNING_PERSISTENCE: "true",
    VITE_LEARNING_JOURNEY: String(process.env.VITE_LEARNING_JOURNEY === "true"),
    VITE_LEARNING_JOURNEY_3D: String(process.env.VITE_LEARNING_JOURNEY_3D !== "false"),
    VITE_LEARNING_WORKSPACE: String(process.env.VITE_LEARNING_WORKSPACE === "true"),
    VITE_LEARNING_XP: String(process.env.VITE_LEARNING_XP === "true"),
    VITE_LEARNING_V2: String(process.env.VITE_LEARNING_V2 === "true"),
    VITE_LEARNING_V2_REFINEMENT: String(process.env.VITE_LEARNING_V2_REFINEMENT !== "false"),
    VITE_LEARNING_REBUILD: String(process.env.VITE_LEARNING_REBUILD !== "false"),
    VITE_LEARNING_INTERACTIVE: String(process.env.VITE_LEARNING_INTERACTIVE === "true"),
    VITE_LEARNING_JOURNEY_POLISH: String(process.env.VITE_LEARNING_JOURNEY_POLISH !== "false"),
    VITE_LEARNING_JOURNEY_CRAFTED: String(process.env.VITE_LEARNING_JOURNEY_CRAFTED !== "false"),
    VITE_LEARNING_SQL_JOURNEY: String(process.env.VITE_LEARNING_SQL_JOURNEY !== "false"),
    VITE_LEARNING_HTML_CSS_JOURNEY: String(process.env.VITE_LEARNING_HTML_CSS_JOURNEY !== "false"),
    PEERSWAP_LEARNING_V2: String(process.env.VITE_LEARNING_V2 === "true"),
    PEERSWAP_LEARNING_XP: String(process.env.VITE_LEARNING_XP === "true"),
    PEERSWAP_LEARNING_GEMS: String(process.env.VITE_LEARNING_GEMS === "true"),
    VITE_LEARNING_GEMS: String(process.env.VITE_LEARNING_GEMS === "true"),
    VITE_LEARNING_RUNNER: String(process.env.VITE_LEARNING_RUNNER === "true"),
    // Classroom ("Guruh", docs/classroom/): client and server flag move together.
    VITE_CLASSROOM: String(process.env.VITE_CLASSROOM === "true"),
    PEERSWAP_CLASSROOM: String(process.env.VITE_CLASSROOM === "true"),
    VITE_LEARNING_COURSE_LAB: String(process.env.VITE_LEARNING_COURSE_LAB === "true"),
    VITE_LEARNING_LESSON_MECHANICS: String(process.env.VITE_LEARNING_LESSON_MECHANICS === "true"),
    PEERSWAP_LEARNING_XP_ACTIVATED_AT: String(Date.now()),
    CHAT_REQUESTS_EMULATOR_ENABLED: "true",
    FIREBASE_FUNCTIONS_DISCOVERY_OUTPUT_PATH: "true",
    VITE_ACTIVITY_COUNTERS: "false",
    ACTIVITY_COUNTERS_EMULATOR_ENABLED: "false",
    FUNCTIONS_DISCOVERY_TIMEOUT: "40",
    LEARNING_DEMO_MODE: mode,
    LEARNING_DEMO_HEADED_SMOKE: String(headed),
    LEARNING_DEMO_MOTION: String(mode === "Demo" && process.env.LEARNING_DEMO_MOTION === "true"),
    LEARNING_DEMO_TESTS: mode === "Verify" ? (process.env.LEARNING_DEMO_TESTS ?? "") : "",
    LEARNING_DEMO_STAGE: stage,
    LEARNING_DEMO_EVIDENCE: evidence,
    QA_RESULTS: evidence,
    LEARNING_DEMO_NODE24: node24,
    LEARNING_DEMO_CHROME: chrome,
    LEARNING_DEMO_HOST_APPDATA: process.env.APPDATA ?? home,
    LEARNING_DEMO_HOST_PROFILE: process.env.USERPROFILE ?? home,
    LEARNING_DEMO_OWNER_FILE: join(stage, "firebase-owner.json"),
    LEARNING_DEMO_STOP_FILE: join(stage, "stop-requested"),
    NODE_OPTIONS:
      '--require "' +
      join(stage, "scripts/learning-demo/loopback.cjs").replaceAll("\\", "/") +
      // The runner profile also transforms the Pyodide runtime files (about 13 MB) in dev.
      `" --max-old-space-size=${process.env.VITE_LEARNING_RUNNER === "true" ? 768 : 448}`,
  };
}

async function checkConfig() {
  for (const file of [
    ...files,
    cli,
    tsc,
    "node_modules/playwright/package.json",
    "functions/node_modules/firebase-admin/package.json",
    "scripts/learning-demo/runner.cjs",
    "scripts/learning-demo/loopback.cjs",
    "scripts/learning-demo/chrome.cjs",
    "scripts/learning-demo/session.mjs",
  ]) {
    if (!isFile(join(repo, file)))
      throw new Error("Required repository file or installed dependency is missing: " + file);
  }
  const config = JSON.parse(await readFile(join(repo, "firebase.chat-test.json"), "utf8"));
  if (
    config.firestore?.database !== "(default)" ||
    config.firestore?.rules !== "firestore.rules" ||
    config.functions?.length !== 1 ||
    config.functions[0].source !== "functions" ||
    config.emulators?.singleProjectMode !== true ||
    config.emulators?.ui?.enabled !== false ||
    !Object.entries({ auth: 9197, firestore: 8187, functions: 5187 }).every(
      ([key, port]) =>
        config.emulators?.[key]?.host === "127.0.0.1" && config.emulators[key].port === port,
    )
  )
    throw new Error("The Firebase demo config differs from the approved loopback binding.");
  const metadata = JSON.parse(
    await readFile(
      join(repo, "node_modules/firebase-tools/lib/emulator/downloadableEmulatorInfo.json"),
      "utf8",
    ),
  );
  const cache = resolve(
    process.env.LEARNING_EMULATOR_CACHE || join(homedir(), ".cache/firebase/emulators"),
  );
  const binary = metadata.firestore?.downloadPathRelativeToCacheDir;
  if (!binary || !isFile(join(cache, binary)))
    throw new Error(
      "Cached Firestore emulator unavailable. Set LEARNING_EMULATOR_CACHE for " + binary + ".",
    );
  return cache;
}

async function createStage(stage, evidence) {
  for (const dir of [
    evidence,
    join(stage, "functions"),
    join(stage, "cli"),
    join(stage, "home"),
    join(stage, "tmp"),
  ])
    await mkdir(dir);
  const excluded = new Set(["node_modules", "artifacts", "test-results", "playwright-report"]);
  for (const folder of folders) {
    await cp(join(repo, folder), join(stage, folder), {
      recursive: true,
      filter: (source) => !excluded.has(basename(source)) && !basename(source).startsWith(".env"),
    });
  }
  for (const file of files) await copyFile(join(repo, file), join(stage, file));
  for (const modules of ["node_modules", "functions/node_modules"])
    await symlink(join(repo, modules), join(stage, modules), windows ? "junction" : "dir");

  await writeFile(
    join(stage, "firebase-applet-config.json"),
    JSON.stringify({
      projectId: "peerswap-learning-unbound",
      apiKey: "unused-fail-closed",
      authDomain: "localhost",
      firestoreDatabaseId: "(default)",
    }),
  );
  await copyFile(
    join(repo, "scripts/learning-demo/vite.config.mts.template"),
    join(stage, "vite.learning-demo.config.mts"),
  );
}

function run(exe, args, cwd, env, log, onSpawn) {
  const fd = openSync(log, "w", 0o600);
  try {
    const child = spawn(exe, args, {
      cwd,
      env,
      stdio: ["ignore", fd, fd],
      detached: true,
      windowsHide: true,
    });
    return new Promise((resolveRun, reject) => {
      child.once("error", reject);
      child.once("spawn", () => {
        try {
          onSpawn?.(child.pid);
        } catch (error) {
          reject(error);
        }
      });
      child.once("exit", (code, signal) => {
        if (code === 0) resolveRun();
        else reject(new Error(`Process exited with ${signal ?? code}. See ${log}.`));
      });
    });
  } finally {
    closeSync(fd);
  }
}

async function main() {
  const [mode = "Preflight", ...args] = process.argv.slice(2);
  const headed = mode === "Smoke" && args.length === 1 && args[0] === "--headed";
  if (!["Preflight", "Demo", "Smoke", "Verify"].includes(mode) || (args.length && !headed))
    throw new Error("Use Preflight, Demo, Smoke [--headed], or Verify.");
  const cache = await checkConfig();
  const node22 = findNode(22);
  const node24 = findNode(24);
  const java = findJava();
  const chrome = findChrome();
  const memory = host.checkMemory();
  await host.checkPorts();
  console.log("Host preflight passed (" + memory + ").");
  if (mode === "Preflight") return;

  const stage = await mkdtemp(join(tmpdir(), "peerswap-learning-demo-"));
  const evidence = join(stage, "evidence");
  console.log("Learning evidence: " + evidence);
  const env = launchEnvironment({
    stage,
    evidence,
    mode,
    headed,
    node22,
    node24,
    java,
    chrome,
    cache,
  });
  const secretFile = join(stage, "functions/.env.local");
  let stopping = false;
  const requestShutdown = () => {
    if (stopping) return;
    stopping = true;
    writeFileSync(env.LEARNING_DEMO_STOP_FILE, "", { mode: 0o600 });
    console.log("Stopping the owned Learning demo. Waiting for Firebase shutdown.");
  };
  process.on("SIGINT", requestShutdown);
  process.on("SIGTERM", requestShutdown);
  try {
    await createStage(stage, evidence);
    if (stopping) return;
    await run(
      node22,
      [tsc, "-p", "functions/tsconfig.json"],
      stage,
      env,
      join(evidence, "functions-compile.log"),
    );
    if (stopping) return;
    await host.checkPorts();
    // Functions alone receive this disposable key. Exclude it from the CLI and browser environments.
    await writeFile(
      secretFile,
      "PEERSWAP_LEARNING_ACTIVE_KEY=local-v1\nPEERSWAP_LEARNING_KEYS=local-v1:" +
        randomBytes(32).toString("hex") +
        "\n",
      { mode: 0o600, flag: "wx" },
    );
    env.NODE_OPTIONS +=
      ' --require "' + join(stage, "scripts/learning-demo/chrome.cjs").replaceAll("\\", "/") + '"';
    if (mode === "Demo")
      console.log("Starting isolated Chrome. Close its Learning tab or window to end the demo.");
    await run(
      node22,
      [
        cli,
        "emulators:exec",
        "--only",
        "auth,firestore,functions",
        "--project",
        project,
        "--config",
        "firebase.chat-test.json",
        "node scripts/learning-demo/runner.cjs",
      ],
      stage,
      env,
      join(evidence, "emulators.log"),
      (pid) =>
        writeFileSync(env.LEARNING_DEMO_OWNER_FILE, JSON.stringify({ pid }), { mode: 0o600 }),
    );
    await host.checkPorts();
    console.log("Learning " + mode + " finished. Emulator lifecycle closed.");
  } finally {
    process.removeListener("SIGINT", requestShutdown);
    process.removeListener("SIGTERM", requestShutdown);
    await rm(secretFile, { force: true });
    if (stopping) process.exitCode = 130;
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
