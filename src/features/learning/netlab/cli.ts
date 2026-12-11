/**
 * A small Cisco IOS-like command line for the lab's switches and routers, and a Windows-like
 * prompt for hosts. Only the commands the lessons use; keywords may be shortened ("conf t",
 * "int g0/0", "no shut"). Output imitates the real devices so skills transfer.
 */
import {
  addressOf,
  isHost,
  parseIp,
  parseMask,
  ping,
  runningConfig,
  status,
  updateDevice,
  type Device,
  type Lab,
  type PingResult,
  type Port,
} from "./model.ts";

export type Mode = "user" | "priv" | "config" | "if" | "line";
export type Session = { mode: Mode; iface?: string; awaiting?: "enable" };
export type Result = { lab: Lab; session: Session; output: string; ping?: PingResult };

export const newSession = (): Session => ({ mode: "user" });

export function prompt(device: Device, session: Session) {
  if (isHost(device)) return "C:\\>";
  if (session.awaiting) return "Password:";
  const suffix = {
    user: ">",
    priv: "#",
    config: "(config)#",
    if: "(config-if)#",
    line: "(config-line)#",
  };
  return device.name + suffix[session.mode];
}

const invalid = "% Invalid input detected at '^' marker.";
const incomplete = "% Incomplete command.";

/** True when `word` is an abbreviation of `keyword` (at least one letter). */
const is = (word: string | undefined, keyword: string) =>
  !!word && keyword.startsWith(word.toLowerCase());

/** g0/0, gi0/0, GigabitEthernet0/0 → G0/0; fa0/1, f0/1 → Fa0/1; vlan 1, vlan1 → Vlan1. */
export function interfaceName(words: string[]): string | undefined {
  const match = /^([a-z]+)(\d+(?:\/\d+)?)$/.exec(words.join("").toLowerCase());
  if (!match) return undefined;
  const [, letters, number] = match as unknown as [string, string, string];
  if (number.includes("/")) {
    if ("gigabitethernet".startsWith(letters)) return "G" + number;
    if ("fastethernet".startsWith(letters)) return "Fa" + number;
  } else if ("vlan".startsWith(letters)) return "Vlan" + number;
  return undefined;
}

const help: Readonly<Record<Mode, string>> = {
  user: "  enable      Imtiyozli rejimga o‘tish\n  ping        Echo so‘rovi yuborish\n  show        Ma’lumot ko‘rish\n  exit        Chiqish",
  priv: "  configure terminal   Sozlash rejimi\n  show ip interface brief\n  show running-config\n  copy running-config startup-config\n  write memory\n  ping\n  disable",
  config:
    "  hostname <nom>\n  enable secret <parol>\n  banner motd #matn#\n  interface <nom>\n  line console 0\n  ip default-gateway <ip>\n  exit | end",
  if: "  ip address <ip> <maska>\n  no shutdown\n  shutdown\n  description <matn>\n  exit | end",
  line: "  password <parol>\n  login\n  exit | end",
};

function pingText(target: string, result: PingResult) {
  return [
    "Type escape sequence to abort.",
    `Sending 5, 100-byte ICMP Echos to ${target}, timeout is 2 seconds:`,
    result.ok ? "!!!!!" : ".....",
    result.ok
      ? "Success rate is 100 percent (5/5), round-trip min/avg/max = 0/1/3 ms"
      : "Success rate is 0 percent (0/5)",
    ...(result.ok ? [] : ["", "Maslahat: " + result.reason]),
  ].join("\n");
}

function briefTable(lab: Lab, device: Device) {
  const ports: Port[] =
    device.kind === "switch" && device.svi ? [...device.ports, device.svi] : device.ports;
  const pad = (text: string, size: number) => text.padEnd(size);
  const long = (name: string) =>
    name.replace(/^G(?=\d)/, "GigabitEthernet").replace(/^Fa(?=\d)/, "FastEthernet");
  return [
    pad("Interface", 23) + pad("IP-Address", 16) + "OK? Method " + pad("Status", 22) + "Protocol",
    ...ports.map((port) => {
      const state = status(lab, device, port);
      return (
        pad(long(port.name), 23) +
        pad(addressOf(port) ? port.ip! : "unassigned", 16) +
        "YES " +
        pad(addressOf(port) ? "manual" : "unset", 7) +
        pad(state.status, 22) +
        state.protocol
      );
    }),
  ].join("\n");
}

/** Runs one line on a switch or router. */
export function cisco(lab: Lab, id: string, session: Session, line: string): Result {
  const device = lab.devices.find((d) => d.id === id)!;
  const words = line.trim().split(/\s+/).filter(Boolean);
  const done = (output: string, next = session, nextLab = lab, result?: PingResult): Result => ({
    lab: nextLab,
    session: next,
    output,
    ...(result ? { ping: result } : {}),
  });
  const change = (fn: (d: Device) => Device) => updateDevice(lab, id, fn);

  if (session.awaiting === "enable") {
    return line === device.secret
      ? done("", { mode: "priv" })
      : done("% Access denied", { mode: "user" });
  }
  if (!words.length) return done("");
  const w0 = words[0]!;
  const w1 = words[1];
  const w2 = words[2];
  if (w0 === "?" || w0 === "help") return done(help[session.mode]);

  // "do" runs a privileged command from any configuration mode.
  if (session.mode !== "user" && session.mode !== "priv" && is(w0, "do") && words.length > 1)
    return { ...cisco(lab, id, { mode: "priv" }, words.slice(1).join(" ")), session };

  if (is(w0, "end") && session.mode !== "user" && session.mode !== "priv")
    return done("", { mode: "priv" });
  if (is(w0, "exit")) {
    if (session.mode === "if" || session.mode === "line") return done("", { mode: "config" });
    if (session.mode === "config") return done("", { mode: "priv" });
    return done("", { mode: "user" });
  }

  if (session.mode === "user" || session.mode === "priv") {
    if (w0.length >= 2 && is(w0, "enable"))
      return device.secret
        ? done("", { mode: "user", awaiting: "enable" })
        : done("", { mode: "priv" });
    if (is(w0, "disable") && w0.length >= 3) return done("", { mode: "user" });
    if (w0.length >= 2 && is(w0, "ping")) {
      if (!w1) return done(incomplete);
      const result = ping(lab, id, w1);
      return done(pingText(w1, result), session, lab, result);
    }
    if (w0.length >= 2 && is(w0, "show")) {
      if (session.mode === "user" && !is(w1, "ip")) return done(invalid);
      if (is(w1, "ip") && is(w2, "interface") && is(words[3], "brief"))
        return done(briefTable(lab, device));
      if (session.mode === "priv" && w1 && (is(w1, "running-config") || w1 === "run"))
        return done(
          "Building configuration...\n\nCurrent configuration:\n" + runningConfig(device),
        );
      if (session.mode === "priv" && w1 && is(w1, "startup-config"))
        return done(device.startup ?? "startup-config is not present");
      return done(invalid);
    }
    if (session.mode === "priv") {
      if (is(w0, "configure") && w0.length >= 4) {
        if (!w1) return done("Configuring from terminal, memory, or network [terminal]? ");
        if (is(w1, "terminal"))
          return done("Enter configuration commands, one per line.  End with CNTL/Z.", {
            mode: "config",
          });
        return done(invalid);
      }
      if (
        (is(w0, "copy") && is(w1, "running-config") && is(w2, "startup-config")) ||
        (is(w0, "write") && (!w1 || is(w1, "memory")))
      ) {
        return done(
          "Destination filename [startup-config]?\nBuilding configuration...\n[OK]",
          session,
          change((d) => ({ ...d, startup: runningConfig(d) })),
        );
      }
    }
    return done(invalid);
  }

  if (session.mode === "config") {
    if (is(w0, "hostname") && w0.length >= 3) {
      if (!w1) return done(incomplete);
      if (!/^[A-Za-z][\w-]{0,62}$/.test(w1)) return done(invalid);
      return done(
        "",
        session,
        change((d) => ({ ...d, name: w1 })),
      );
    }
    if (is(w0, "enable") && is(w1, "secret")) {
      if (!w2) return done(incomplete);
      return done(
        "",
        session,
        change((d) => ({ ...d, secret: w2 })),
      );
    }
    if (is(w0, "banner") && is(w1, "motd")) {
      const rest = line.trim().split(/\s+/).slice(2).join(" ");
      const delimiter = rest[0];
      const end = delimiter ? rest.indexOf(delimiter, 1) : -1;
      if (!delimiter || end < 1)
        return done("% Matnni bir xil belgi orasiga yozing: banner motd #Salom#");
      return done(
        "",
        session,
        change((d) => ({ ...d, banner: rest.slice(1, end) })),
      );
    }
    if (is(w0, "interface") && w0.length >= 3) {
      const name = interfaceName(words.slice(1));
      const exists =
        name && (device.ports.some((p) => p.name === name) || (name === "Vlan1" && device.svi));
      if (!name || !exists) return done(invalid);
      return done("", { mode: "if", iface: name });
    }
    if (is(w0, "line") && is(w1, "console") && w2 === "0") return done("", { mode: "line" });
    if (is(w0, "ip") && is(w1, "default-gateway") && device.kind === "switch") {
      if (parseIp(w2) === undefined) return done(invalid);
      return done(
        "",
        session,
        change((d) => ({ ...d, gateway: w2! })),
      );
    }
    if (is(w0, "no") && is(w1, "ip") && is(w2, "domain-lookup")) return done("");
    return done(invalid);
  }

  if (session.mode === "line") {
    if (is(w0, "password") && w0.length >= 4) {
      if (!w1) return done(incomplete);
      return done(
        "",
        session,
        change((d) => ({ ...d, consolePassword: w1 })),
      );
    }
    if (is(w0, "login") && w0.length >= 3)
      return done(
        "",
        session,
        change((d) => ({ ...d, consoleLogin: true })),
      );
    return done(invalid);
  }

  // Interface mode.
  const edit = (fn: (p: Port) => Port) =>
    change((d) =>
      session.iface === "Vlan1" && d.svi
        ? { ...d, svi: fn(d.svi) }
        : { ...d, ports: d.ports.map((p) => (p.name === session.iface ? fn(p) : p)) },
    );
  const label = (session.iface ?? "")
    .replace(/^G(?=\d)/, "GigabitEthernet")
    .replace(/^Fa(?=\d)/, "FastEthernet");
  if (is(w0, "ip") && is(w1, "address")) {
    const [, , ip, mask] = words;
    if (!ip || !mask) return done(incomplete);
    if (parseIp(ip) === undefined) return done(invalid);
    if (parseMask(mask) === undefined) return done("% Bad mask " + mask + " for address " + ip);
    return done(
      "",
      session,
      edit((p) => ({ ...p, ip, mask })),
    );
  }
  if (is(w0, "no") && is(w1, "shutdown") && w1!.length >= 4) {
    const next = edit((p) => ({ ...p, up: true }));
    const nextDevice = next.devices.find((d) => d.id === id)!;
    const port =
      session.iface === "Vlan1"
        ? nextDevice.svi!
        : nextDevice.ports.find((p) => p.name === session.iface)!;
    const state = status(next, nextDevice, port);
    return done(
      `%LINK-5-CHANGED: Interface ${label}, changed state to ${state.status === "up" ? "up" : "down"}`,
      session,
      next,
    );
  }
  if (is(w0, "shutdown") && w0.length >= 4)
    return done(
      `%LINK-5-CHANGED: Interface ${label}, changed state to administratively down`,
      session,
      edit((p) => ({ ...p, up: false })),
    );
  if (is(w0, "description") && w0.length >= 4)
    return done(
      "",
      session,
      edit((p) => ({ ...p, description: words.slice(1).join(" ") })),
    );
  if (is(w0, "no") && is(w1, "ip") && is(w2, "address"))
    return done(
      "",
      session,
      edit(({ ip: _ip, mask: _mask, ...p }) => p),
    );
  return done(invalid);
}

/** Runs one line on a host's command prompt. */
export function host(lab: Lab, id: string, line: string): Omit<Result, "session"> {
  const device = lab.devices.find((d) => d.id === id)!;
  const words = line.trim().split(/\s+/).filter(Boolean);
  const [w0, w1] = words.map((w) => w.toLowerCase());
  if (!w0) return { lab, output: "" };
  if (w0 === "help" || w0 === "?")
    return {
      lab,
      output: "  ipconfig        IP sozlamalarini ko‘rish\n  ping <ip>       Ulanishni tekshirish",
    };
  if (w0 === "ipconfig") {
    const port = device.ports[0]!;
    return {
      lab,
      output: [
        "FastEthernet0 Connection:",
        "",
        "   IPv4 Address. . . . . . . . . . : " + (port.ip || "0.0.0.0"),
        "   Subnet Mask . . . . . . . . . . : " + (port.mask || "0.0.0.0"),
        "   Default Gateway . . . . . . . . : " + (device.gateway || "0.0.0.0"),
      ].join("\n"),
    };
  }
  if (w0 === "ping") {
    if (!w1) return { lab, output: "Foydalanish: ping <ip manzil>" };
    const result = ping(lab, id, w1);
    const reply = () =>
      result.ok ? `Reply from ${w1}: bytes=32 time<1ms TTL=128` : "Request timed out.";
    return {
      lab,
      ping: result,
      output: [
        `Pinging ${w1} with 32 bytes of data:`,
        "",
        ...[0, 1, 2, 3].map(reply),
        "",
        `Ping statistics for ${w1}:`,
        result.ok
          ? "    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),"
          : "    Packets: Sent = 4, Received = 0, Lost = 4 (100% loss),",
        ...(result.ok ? [] : ["", "Maslahat: " + result.reason]),
      ].join("\n"),
    };
  }
  return { lab, output: `'${words[0]}' is not recognized as an internal or external command.` };
}
