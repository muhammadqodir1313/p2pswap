const { spawnSync } = require("node:child_process");
const { readFileSync } = require("node:fs");
const { createServer } = require("node:net");
const { freemem } = require("node:os");
const { join } = require("node:path");

const ports = [3000, 4197, 4400, 4500, 5187, 8187, 9150, 9197];
const windows = process.platform === "win32";

function command(program, args, allowed = [0]) {
  const result = spawnSync(program, args, { encoding: "utf8", windowsHide: true, timeout: 12000 });
  if (result.error || !allowed.includes(result.status))
    throw new Error("Host diagnostic failed: " + program, { cause: result.error });
  return result.stdout;
}

function windowsTool(name) {
  if (!process.env.SystemRoot) throw new Error("Windows SystemRoot is unavailable.");
  return join(process.env.SystemRoot, "System32", name);
}

function listeners() {
  const result = [];
  const add = (address, id) => {
    const match = /^(.+):(\d+)$/.exec(address);
    if (!match || !ports.includes(Number(match[2]))) return;
    if (!Number.isSafeInteger(id) || id <= 0)
      throw new Error("Listener PID unavailable on " + address);
    result.push({ ip: match[1].replace(/^\[|\]$/g, ""), port: Number(match[2]), id });
  };
  if (windows) {
    const list = command(windowsTool("netstat.exe"), ["-ano"]);
    for (const line of list.split(/\r?\n/)) {
      const [protocol, address, peer, , pid] = line.trim().split(/\s+/);
      // A listening TCP socket has a zero peer port, regardless of the display language.
      if (protocol === "TCP" && /:0$/.test(peer)) add(address, Number(pid));
    }
  } else {
    const list = command("lsof", ["-nP", "-a", "-iTCP", "-sTCP:LISTEN", "-Fpn"], [0, 1]);
    let pid;
    for (const line of list.split("\n")) {
      if (line.startsWith("p")) pid = Number(line.slice(1));
      if (line.startsWith("n")) add(line.slice(1), pid);
    }
  }
  return result;
}

function checkMemory() {
  let mib = Math.floor(freemem() / 1048576);
  let pressure;
  let label = "committed";
  if (windows) {
    const sample = command(windowsTool("typeperf.exe"), [
      "\\Memory\\% Committed Bytes In Use",
      "-sc",
      "1",
    ]);
    const value = /^"[^"]+"\s*,\s*"([0-9]+(?:[.,][0-9]+)?)"\s*\r?$/m.exec(sample)?.[1];
    if (!value) throw new Error("Windows memory commit counter is unavailable.");
    pressure = Number(value.replace(",", "."));
  } else if (process.platform === "linux") {
    const data = readFileSync("/proc/meminfo", "utf8");
    const kb = (key) => Number(new RegExp("^" + key + ":\\s+(\\d+) kB", "m").exec(data)?.[1]);
    mib = Math.floor(kb("MemAvailable") / 1024);
    pressure = (100 * kb("Committed_AS")) / kb("CommitLimit");
  } else if (process.platform === "darwin") {
    const value = /free percentage:\s*(\d+)%/i.exec(
      command("/usr/bin/memory_pressure", ["-Q"]),
    )?.[1];
    if (!value) throw new Error("macOS memory pressure is unavailable.");
    pressure = 100 - Number(value);
    label = "system-wide memory pressure equivalent";
  } else {
    throw new Error("Learning demo supports Windows, Linux and macOS.");
  }
  if (!Number.isFinite(mib) || !Number.isFinite(pressure) || mib < 2400 || pressure >= 88)
    throw new Error(
      `Memory preflight failed: ${mib} MiB available and ${pressure.toFixed(1)}% ${label}.`,
    );
  return `${mib} MiB available, ${pressure.toFixed(1)}% ${label}`;
}

async function checkPorts() {
  const conflicts = listeners();
  if (conflicts.length)
    throw new Error(
      "Reserved ports occupied. No process was stopped. " + JSON.stringify(conflicts),
    );

  // Check binds too, including sockets that OS inventory cannot attribute across users.
  for (const port of ports) {
    for (const host of ["127.0.0.1", "::1"]) {
      await new Promise((resolve, reject) => {
        const probe = createServer();
        probe.once("error", (error) => {
          if (host === "::1" && ["EAFNOSUPPORT", "EADDRNOTAVAIL"].includes(error.code)) resolve();
          else
            reject(
              new Error(
                `Reserved TCP port ${port} cannot be bound on ${host}. No process was stopped.`,
                { cause: error },
              ),
            );
        });
        probe.listen({ port, host, ipv6Only: host === "::1", exclusive: true }, () =>
          probe.close((error) => (error ? reject(error) : resolve())),
        );
      });
    }
  }
}

module.exports = { checkMemory, checkPorts, listeners };
