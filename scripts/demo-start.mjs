import { backupDemo, previousExport } from "./demo-backup.mjs";
import { spawn, spawnSync } from "node:child_process";
import { createWriteStream, existsSync } from "node:fs";
import { homedir } from "node:os";
import { mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { demoConfig, demoEnvironment } from "./demo-config.mjs";
import { runtime, serviceCheck, credentials, demoBrowser } from "./demo-tools.mjs";
import { prepareDemo } from "./demo-prepare.mjs";
import { checkDemo } from "./demo-check.mjs";
import { demoLabel } from "./demo-fixtures.mjs";
const config = demoConfig(),
  root = dirname(dirname(fileURLToPath(import.meta.url))),
  children = [];
let browser,
  stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  if (children.length) {
    try {
      await backupDemo(config);
    } catch (e) {
      console.error(e.message);
      stopping = false;
      return;
    }
  }
  if (browser) await browser.close();
  for (const child of children) {
    if (child.exitCode !== null || child.signalCode !== null) continue;
    if (process.platform === "win32") {
      await new Promise((resolve) => {
        const kill = spawn("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
          windowsHide: true,
          stdio: "ignore",
        });
        kill.once("exit", resolve);
      });
    } else child.kill("SIGTERM");
  }
  process.exit(0);
}
process.once("SIGINT", stop);
process.once("SIGTERM", stop);
async function main() {
  const env = demoEnvironment(config);
  const pathKey = Object.keys(env).find((k) => k.toLowerCase() === "path") || "PATH";
  env[pathKey] =
    dirname(runtime(22)) +
    ";" +
    (env.JAVA_HOME ? join(env.JAVA_HOME, "bin") + ";" : "") +
    env[pathKey];
  if (!process.argv.includes("--browser-only")) {
    const jar = join(homedir(), ".cache/firebase/emulators/cloud-firestore-emulator-v1.22.0.jar");
    if (!existsSync(jar))
      throw Error(
        "FAIL cached Firestore emulator JAR missing. Prepare installed tooling before Demo Day; automatic downloads are not authorized.",
      );
    const java = spawnSync(
      env.JAVA_HOME ? join(env.JAVA_HOME, "bin/java.exe") : "java",
      ["-version"],
      { env, windowsHide: true, stdio: "ignore" },
    );
    if (java.status !== 0)
      throw Error("FAIL Java unavailable. Set JAVA_HOME to an installed compatible JDK.");
    // Never take over a pre-existing service or kill an unknown port owner.
    for (const port of [3000, 8287, 9297, 5287]) {
      let occupied = false;
      try {
        await fetch("http://127.0.0.1:" + port + "/", { signal: AbortSignal.timeout(500) });
        occupied = true;
      } catch {
        /* Unbound loopback port. */
      }
      if (occupied)
        throw Error(
          "FAIL occupied port " +
            port +
            ": stop its verified owner or use --browser-only for already-running matching demo services.",
        );
    }
    await mkdir(dirname(config.state), { recursive: true });
    function start(node, args, name) {
      const child = spawn(node, args, {
        cwd: root,
        env,
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
      });
      const log = createWriteStream(
        join(dirname(config.state), config.project + "-" + name + ".log"),
      );
      child.stdout.pipe(log);
      child.stderr.pipe(log);
      children.push(child);
      child.once("error", () => console.error("FAIL " + name + " process could not start"));
    }
    const previous = await previousExport(config);
    start(
      runtime(22),
      [
        "node_modules/firebase-tools/lib/bin/firebase.js",
        "emulators:start",
        "--config",
        "firebase.demoday.json",
        "--only",
        "auth,firestore,functions",
        "--project",
        config.project,
        ...(previous ? ["--import", previous] : []),
      ],
      "emulators",
    );
    start(
      runtime(24),
      ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "3000", "--strictPort"],
      "frontend",
    );
  }
  let ready = false;
  for (let i = 0; i < 90; i++) {
    if (children.some((c) => c.exitCode !== null))
      throw Error(
        "FAIL child exited: inspect the outside-repo demo logs, install/check Java and cached emulator artifacts; no download is attempted by this script.",
      );
    try {
      await serviceCheck(config);
      ready = true;
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  if (!ready) throw Error("FAIL service readiness timeout: inspect demo logs and ports.");
  if (process.argv.includes("--services-only")) {
    console.log(
      "PASS local services ready for " +
        config.project +
        ". Run demo:prepare and demo:check in another terminal. Ctrl+C stops only this launcher's process trees.",
    );
    return;
  }
  if (!process.argv.includes("--continue")) await prepareDemo(config);
  await checkDemo(config);
  const state = await credentials(config),
    session = await demoBrowser(config, true);
  browser = session.browser;
  for (let i = 0; i < 2; i++) {
    const p = i ? await (await session.context()).newPage() : session.page;
    const person = state.users[i];
    p.setDefaultTimeout(15000);
    console.log("Opening isolated window " + person.role);
    await p.goto(config.base + "/login");
    await p.locator("#email").fill(person.email);
    await p.locator("#password").fill(person.password);
    await p.getByRole("button", { name: "Kirish", exact: true }).click();
    await p.waitForURL(/dashboard/, { timeout: 20000 });
    console.log("Authenticated synthetic window " + person.role);
    await p.evaluate((label) => {
      document.title = label + " · PeerSwap";
      const badge = document.createElement("div");
      badge.textContent = label;
      badge.setAttribute("aria-label", "Mahalliy demo hisobi");
      badge.style.cssText =
        "position:fixed;right:8px;top:2px;z-index:9999;background:#0B0B0C;color:white;padding:4px 8px;font:12px sans-serif;pointer-events:none";
      document.body.append(badge);
    }, demoLabel(person));
  }
  console.log(
    "PASS two independent contexts: " +
      state.users.map(demoLabel).join("; ") +
      ". Close both windows or press Ctrl+C to stop.",
  );
  if (process.argv.includes("--smoke")) {
    const contexts = browser.contexts();
    await contexts[0].close();
    const email = await contexts[1]
      .pages()[0]
      .evaluate(async () => (await import("/src/lib/firebase.ts")).auth.currentUser?.email);
    if (email !== state.users[1].email) throw Error("FAIL context isolation");
    await browser.close();
    browser = undefined;
    console.log("PASS headed launcher and closing-A/B-isolation smoke check");
    if (children.length) await stop();
    return;
  }
  const poll = setInterval(() => {
    if (browser.contexts().every((c) => c.pages().length === 0)) {
      clearInterval(poll);
      void stop();
    }
  }, 1000);
}
main().catch(async (e) => {
  console.error(e.message);
  process.exitCode = 1;
  for (const child of children)
    if (child.exitCode === null)
      spawn("taskkill", ["/PID", String(child.pid), "/T", "/F"], {
        windowsHide: true,
        stdio: "ignore",
      });
  if (browser) await browser.close();
});
