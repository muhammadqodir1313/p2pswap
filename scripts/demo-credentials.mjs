import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { demoConfig } from "./demo-config.mjs";
import { credentials } from "./demo-tools.mjs";
try {
  const state = await credentials(demoConfig());
  const role = process.argv.includes("B") ? "B" : "A";
  const person = state?.users.find((p) => p.role === role);
  if (!person) throw Error("Prepare the demo first.");
  if (!process.argv.includes("--copy-password"))
    console.log(
      person.role +
        ": " +
        person.first +
        " " +
        person.last +
        " — " +
        person.email +
        ". Add --copy-password to copy its local password without printing it.",
    );
  else {
    const r = spawnSync(
      join(
        process.env.SystemRoot || "C:/Windows",
        "System32/WindowsPowerShell/v1.0/powershell.exe",
      ),
      [
        "-NoProfile",
        "-NonInteractive",
        "-Command",
        "Set-Clipboard -Value ([Console]::In.ReadToEnd())",
      ],
      { input: person.password, windowsHide: true, stdio: ["pipe", "ignore", "ignore"] },
    );
    if (r.status !== 0) throw Error("Clipboard unavailable.");
    console.log("Local password copied for User " + role + ". Clear the clipboard after login.");
  }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
