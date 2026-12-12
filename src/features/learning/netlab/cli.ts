/**
 * A small Cisco IOS-like command line for the lab's switches and routers, and a Windows-like
 * prompt for hosts. Only the commands the lessons use; keywords may be shortened ("conf t",
 * "int g0/0", "no shut"). Output imitates the real devices so skills transfer.
 */
import {
  aclSource,
  addressOf,
  isHost,
  ospfNeighbors,
  ospfRoutes,
  renew,
  resolve,
  longName,
  parseIp,
  parseMask,
  ping,
  portActive,
  runningConfig,
  status,
  updateDevice,
  type Device,
  type Lab,
  type PingResult,
  type Port,
} from "./model.ts";

export type Mode = "user" | "priv" | "config" | "if" | "line" | "vlan" | "dhcp" | "router";
export type Session = {
  mode: Mode;
  iface?: string;
  vlan?: number;
  /** DHCP pool name in (dhcp-config) mode. */
  pool?: string;
  awaiting?: "enable";
};
export type Result = { lab: Lab; session: Session; output: string; ping?: PingResult };

export const newSession = (): Session => ({ mode: "user" });

export function prompt(device: Device, session: Session) {
  if (isHost(device)) return "C:\\>";
  if (session.awaiting) return "Password:";
  const suffix = {
    user: ">",
    priv: "#",
    config: "(config)#",
    if: session.iface?.includes(".") ? "(config-subif)#" : "(config-if)#",
    line: "(config-line)#",
    vlan: "(config-vlan)#",
    dhcp: "(dhcp-config)#",
    router: "(config-router)#",
  };
  return device.name + suffix[session.mode];
}

const invalid = "% Invalid input detected at '^' marker.";
const incomplete = "% Incomplete command.";

/** True when `word` is an abbreviation of `keyword` (at least one letter). */
const is = (word: string | undefined, keyword: string) =>
  !!word && keyword.startsWith(word.toLowerCase());

/** g0/0, gi0/0, GigabitEthernet0/0 → G0/0; g0/0.10 → G0/0.10; fa0/1 → Fa0/1; vlan 1 → Vlan1. */
export function interfaceName(words: string[]): string | undefined {
  const match = /^([a-z]+)(\d+(?:\/\d+(?:\.\d+)?)?)$/.exec(words.join("").toLowerCase());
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
  priv: "  configure terminal   Sozlash rejimi\n  show ip interface brief\n  show vlan brief\n  show interfaces trunk\n  show ip route\n  show ip dhcp binding\n  show hosts\n  show access-lists\n  show ip ospf neighbor\n  show running-config\n  copy running-config startup-config\n  write memory\n  ping\n  disable",
  config:
    "  hostname <nom>\n  enable secret <parol>\n  banner motd #matn#\n  interface <nom>\n  line console 0\n  ip default-gateway <ip>\n  vlan <raqam>\n  ip route <tarmoq> <maska> <keyingi hop>\n  ip dhcp excluded-address <boshi> [oxiri]\n  ip dhcp pool <nom>\n  ip host <nom> <ip>\n  ip dns server\n  access-list <1-99> permit | deny <manba>\n  router ospf <raqam>\n  exit | end",
  if: "  ip address <ip> <maska>\n  no shutdown\n  shutdown\n  description <matn>\n  switchport mode access | trunk\n  switchport access vlan <raqam>\n  encapsulation dot1Q <vlan>\n  ip access-group <raqam> in | out\n  exit | end",
  dhcp: "  network <tarmoq> <maska>\n  default-router <ip>\n  dns-server <ip>\n  exit | end",
  router: "  network <tarmoq> <wildcard> area <raqam>\n  exit | end",
  line: "  password <parol>\n  login\n  exit | end",
  vlan: "  name <nom>\n  exit | end",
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

const prefix = (mask: string) =>
  mask
    .split(".")
    .reduce((bits, part) => bits + Number(part).toString(2).replace(/0/g, "").length, 0);

function vlanTable(device: Device) {
  const pad = (text: string, size: number) => text.padEnd(size);
  const vlans: [string, string][] = [["1", "default"], ...Object.entries(device.vlans ?? {})];
  const rows = vlans.flatMap(([vlan, name]) => {
    const ports = device.ports
      .filter((p) => p.mode !== "trunk" && String(p.vlan ?? 1) === vlan)
      .map((p) => p.name);
    const chunks = [];
    for (let i = 0; i < ports.length; i += 4) chunks.push(ports.slice(i, i + 4).join(", "));
    const head = pad(vlan, 5) + pad(name || "VLAN" + vlan.padStart(4, "0"), 33) + pad("active", 10);
    return [head + (chunks[0] ?? ""), ...chunks.slice(1).map((c) => " ".repeat(48) + c)];
  });
  return [
    "VLAN Name                             Status    Ports",
    "---- -------------------------------- --------- -------------------------------",
    ...rows,
  ].join("\n");
}

function trunkTable(lab: Lab, device: Device) {
  const trunks = device.ports.filter((p) => p.mode === "trunk" && portActive(lab, device, p));
  if (!trunks.length) return "";
  return [
    "Port        Mode         Encapsulation  Status        Native vlan",
    ...trunks.map((p) => p.name.padEnd(12) + "on           802.1q         trunking      1"),
  ].join("\n");
}

function routeTable(lab: Lab, device: Device) {
  const lines: string[] = [];
  for (const port of device.ports) {
    const at = addressOf(port);
    if (!at || !portActive(lab, device, port)) continue;
    const network = [24, 16, 8, 0].map((shift) => (at.network >>> shift) & 255).join(".");
    lines.push(
      `C    ${network}/${prefix(port.mask!)} is directly connected, ${longName(port.name)}`,
    );
    lines.push(`L    ${port.ip}/32 is directly connected, ${longName(port.name)}`);
  }
  for (const r of device.routes ?? [])
    lines.push(`S    ${r.network}/${prefix(r.mask)} [1/0] via ${r.via}`);
  for (const r of ospfRoutes(lab, device))
    lines.push(`O    ${r.network}/${prefix(r.mask)} [110/${r.cost}] via ${r.via}`);
  return [
    "Codes: L - local, C - connected, S - static, O - OSPF",
    "",
    "Gateway of last resort is not set",
    "",
    ...lines,
  ].join("\n");
}

function bindingTable(lab: Lab, device: Device) {
  const pools = device.dhcpPools ?? [];
  const rows = lab.devices
    .filter((d) => d.dhcp && d.ports[0]?.ip)
    .filter((d) => {
      const ip = parseIp(d.ports[0]!.ip)!;
      return pools.some((p) => {
        const mask = parseMask(p.mask);
        return mask !== undefined && (ip & mask) >>> 0 === parseIp(p.network);
      });
    })
    .map((d) => d.ports[0]!.ip!.padEnd(18) + d.name.padEnd(18) + "Automatic");
  return ["IP address        Client            Type", ...rows].join("\n");
}

function aclTable(device: Device) {
  return Object.entries(device.acls ?? {})
    .map(([number, entries]) =>
      [
        "Standard IP access list " + number,
        ...entries.map(
          (e, i) =>
            `    ${(i + 1) * 10} ${e.action} ${
              e.wildcard === "255.255.255.255"
                ? "any"
                : e.wildcard === "0.0.0.0"
                  ? "host " + e.source
                  : e.source + " " + e.wildcard
            }`,
        ),
      ].join("\n"),
    )
    .join("\n");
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
  // Like IOS: a command unknown in a sub-mode runs in global configuration and moves there.
  const parent = () => {
    const result = cisco(lab, id, { mode: "config" }, line);
    return result.output === invalid ? done(invalid) : result;
  };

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
    if (["if", "line", "vlan", "dhcp", "router"].includes(session.mode))
      return done("", { mode: "config" });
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
      if (is(w1, "ip") && is(w2, "route") && device.kind === "router")
        return done(routeTable(lab, device));
      if (session.mode === "priv" && w1 && is(w1, "vlan") && device.kind === "switch")
        return done(vlanTable(device));
      if (session.mode === "priv" && is(w1, "interfaces") && is(w2, "trunk"))
        return done(trunkTable(lab, device));
      if (device.kind === "router" && session.mode === "priv") {
        if (is(w1, "ip") && is(w2, "dhcp") && is(words[3], "binding"))
          return done(bindingTable(lab, device));
        if (is(w1, "hosts"))
          return done(
            [
              "Host                     Address",
              ...Object.entries(device.hostTable ?? {}).map(([n, ip]) => n.padEnd(25) + ip),
            ].join("\n"),
          );
        if (is(w1, "access-lists")) return done(aclTable(device));
        if (is(w1, "ip") && is(w2, "ospf") && is(words[3], "neighbor"))
          return done(
            [
              "Neighbor ID     State       Address         Interface",
              ...ospfNeighbors(lab, device).map(
                (n) =>
                  n.device.name.padEnd(16) +
                  "FULL        " +
                  n.via.padEnd(16) +
                  longName(n.out.name),
              ),
            ].join("\n"),
          );
      }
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
      // A router subinterface (G0/0.10) is created the first time it is entered.
      const sub =
        name &&
        !exists &&
        device.kind === "router" &&
        name.includes(".") &&
        device.ports.some((p) => p.name === name.split(".")[0]);
      if (sub)
        return done(
          "",
          { mode: "if", iface: name },
          change((d) => ({ ...d, ports: [...d.ports, { name, up: true }] })),
        );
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
    if (is(w0, "vlan") && device.kind === "switch") {
      const vlan = Number(w1);
      if (!w1) return done(incomplete);
      if (!Number.isInteger(vlan) || vlan < 1 || vlan > 1005) return done(invalid);
      return done(
        "",
        { mode: "vlan", vlan },
        vlan === 1 ? lab : change((d) => ({ ...d, vlans: { [vlan]: "", ...d.vlans } })),
      );
    }
    if (is(w0, "no") && is(w1, "vlan") && device.kind === "switch") {
      const { [w2 ?? ""]: _gone, ...rest } = device.vlans ?? {};
      return done(
        "",
        session,
        change((d) => ({ ...d, vlans: rest })),
      );
    }
    if (device.kind === "router") {
      const routerCommand = routerConfig(device, words, change, done, session);
      if (routerCommand) return routerCommand;
    }
    const routing =
      is(w0, "ip") && is(w1, "route") ? 2 : is(w0, "no") && is(w1, "ip") && is(w2, "route") ? 3 : 0;
    if (routing && device.kind === "router") {
      const [network, mask, via] = words.slice(routing);
      if (!network || !mask || !via) return done(incomplete);
      if (parseIp(network) === undefined || parseIp(via) === undefined) return done(invalid);
      if (parseMask(mask) === undefined) return done("%Inconsistent address and mask");
      const same = (x: { network: string; mask: string; via: string }) =>
        x.network === network && x.mask === mask && x.via === via;
      return done(
        "",
        session,
        change((d) => ({
          ...d,
          routes:
            routing === 2
              ? [...(d.routes ?? []).filter((x) => !same(x)), { network, mask, via }]
              : (d.routes ?? []).filter((x) => !same(x)),
        })),
      );
    }
    return done(invalid);
  }

  if (session.mode === "dhcp") {
    const pool = session.pool!;
    const setPool = (fn: (p: NonNullable<Device["dhcpPools"]>[number]) => object) =>
      change((d) => ({
        ...d,
        dhcpPools: (d.dhcpPools ?? []).map((p) => (p.name === pool ? { ...p, ...fn(p) } : p)),
      }));
    if (is(w0, "network")) {
      if (!w1 || !w2) return done(incomplete);
      if (parseIp(w1) === undefined || parseMask(w2) === undefined) return done(invalid);
      return done(
        "",
        session,
        setPool(() => ({ network: w1, mask: w2 })),
      );
    }
    if (is(w0, "default-router") && w0.length >= 3) {
      if (parseIp(w1) === undefined) return done(w1 ? invalid : incomplete);
      return done(
        "",
        session,
        setPool(() => ({ gateway: w1 })),
      );
    }
    if (is(w0, "dns-server") && w0.length >= 3) {
      if (parseIp(w1) === undefined) return done(w1 ? invalid : incomplete);
      return done(
        "",
        session,
        setPool(() => ({ dns: w1 })),
      );
    }
    return parent();
  }

  if (session.mode === "router") {
    if (is(w0, "network") || (is(w0, "no") && is(w1, "network"))) {
      const off = is(w0, "no") ? 1 : 0;
      const [network, wildcard, areaWord, area] = words.slice(1 + off);
      if (!network || !wildcard || !areaWord || !area) return done(incomplete);
      if (
        parseIp(network) === undefined ||
        parseIp(wildcard) === undefined ||
        !is(areaWord, "area")
      )
        return done(invalid);
      const same = (n: { network: string; wildcard: string; area: string }) =>
        n.network === network && n.wildcard === wildcard && n.area === area;
      return done(
        "",
        session,
        change((d) => ({
          ...d,
          ospf: {
            process: d.ospf?.process ?? "1",
            networks: [
              ...(d.ospf?.networks ?? []).filter((n) => !same(n)),
              ...(off ? [] : [{ network, wildcard, area }]),
            ],
          },
        })),
      );
    }
    return parent();
  }

  if (session.mode === "vlan") {
    if (is(w0, "name")) {
      if (!w1) return done(incomplete);
      if (session.vlan === 1) return done("%Default VLAN 1 may not have its name changed.");
      return done(
        "",
        session,
        change((d) => ({ ...d, vlans: { ...d.vlans, [session.vlan!]: w1 } })),
      );
    }
    return parent();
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
    return parent();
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
  const current = device.ports.find((p) => p.name === session.iface);
  if (is(w0, "switchport") && device.kind === "switch" && current) {
    if (is(w1, "mode") && w2 && (is(w2, "access") || is(w2, "trunk")))
      return done(
        "",
        session,
        edit((p) => ({ ...p, mode: is(w2, "access") ? "access" : "trunk" })),
      );
    if (is(w1, "access") && is(w2, "vlan")) {
      const vlan = Number(words[3]);
      if (!words[3]) return done(incomplete);
      if (!Number.isInteger(vlan) || vlan < 1 || vlan > 1005) return done(invalid);
      const known = vlan === 1 || String(vlan) in (device.vlans ?? {});
      const next = edit((p) => ({ ...p, vlan }));
      return done(
        known ? "" : `% Access VLAN does not exist. Creating vlan ${vlan}`,
        session,
        known ? next : updateDevice(next, id, (d) => ({ ...d, vlans: { ...d.vlans, [vlan]: "" } })),
      );
    }
    return done(invalid);
  }
  if (is(w0, "encapsulation") && session.iface?.includes(".")) {
    const vlan = Number(w2);
    if (!is(w1, "dot1q") || !w1) return done(invalid);
    if (!w2) return done(incomplete);
    if (!Number.isInteger(vlan) || vlan < 1 || vlan > 4094) return done(invalid);
    return done(
      "",
      session,
      edit((p) => ({ ...p, dot1q: vlan })),
    );
  }
  const group =
    is(w0, "ip") && is(w1, "access-group")
      ? 2
      : is(w0, "no") && is(w1, "ip") && is(w2, "access-group")
        ? 3
        : 0;
  if (group && device.kind === "router") {
    const [number, direction] = words.slice(group);
    if (!number || !direction) return done(incomplete);
    if (!/^\d+$/.test(number) || !(is(direction, "in") || is(direction, "out")))
      return done(invalid);
    const key = is(direction, "in") ? "aclIn" : "aclOut";
    return done(
      "",
      session,
      edit((p) => {
        const { [key]: _old, ...rest } = p;
        return group === 2 ? { ...rest, [key]: number } : rest;
      }),
    );
  }
  if (is(w0, "ip") && is(w1, "address")) {
    const [, , ip, mask] = words;
    if (!ip || !mask) return done(incomplete);
    if (session.iface?.includes(".") && !current?.dot1q)
      return done(
        "% Configuring IP routing on a LAN subinterface is only allowed if that\nsubinterface is already configured as part of an IEEE 802.10, IEEE 802.1Q,\nor ISL vLAN.",
      );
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
  return parent();
}

/** Global configuration commands only routers have: DHCP, DNS, ACLs and OSPF. */
function routerConfig(
  device: Device,
  words: string[],
  change: (fn: (d: Device) => Device) => Lab,
  done: (output: string, next?: Session, nextLab?: Lab) => Result,
  session: Session,
): Result | undefined {
  const [w0, w1, w2] = words;
  const negate = is(w0, "no");
  const rest = negate ? words.slice(1) : words;
  const [a, b, c] = rest;
  if (is(a, "ip") && is(b, "dhcp") && c && is(c, "excluded-address")) {
    const [low, high] = rest.slice(3);
    if (parseIp(low) === undefined || (high && parseIp(high) === undefined))
      return done(low ? invalid : incomplete);
    const range: [string, string] = [low!, high ?? low!];
    return done(
      "",
      session,
      change((d) => ({
        ...d,
        dhcpExcluded: [
          ...(d.dhcpExcluded ?? []).filter(([x, y]) => x !== range[0] || y !== range[1]),
          ...(negate ? [] : [range]),
        ],
      })),
    );
  }
  if (is(a, "ip") && is(b, "dhcp") && c && is(c, "pool")) {
    const name = rest[3];
    if (!name) return done(incomplete);
    if (negate)
      return done(
        "",
        session,
        change((d) => ({ ...d, dhcpPools: (d.dhcpPools ?? []).filter((p) => p.name !== name) })),
      );
    return done(
      "",
      { mode: "dhcp", pool: name },
      device.dhcpPools?.some((p) => p.name === name)
        ? change((d) => d)
        : change((d) => ({ ...d, dhcpPools: [...(d.dhcpPools ?? []), { name }] })),
    );
  }
  if (is(a, "ip") && b && is(b, "host") && b.length >= 2) {
    const [name, ip] = rest.slice(2);
    if (!name) return done(incomplete);
    if (!negate && parseIp(ip) === undefined) return done(ip ? invalid : incomplete);
    return done(
      "",
      session,
      change((d) => {
        const { [name.toLowerCase()]: _old, ...table } = d.hostTable ?? {};
        return { ...d, hostTable: negate ? table : { ...table, [name.toLowerCase()]: ip! } };
      }),
    );
  }
  if (is(a, "ip") && b && is(b, "dns") && c && is(c, "server"))
    return done(
      "",
      session,
      change((d) => ({ ...d, dnsServer: !negate })),
    );
  if (a && is(a, "access-list") && a.length >= 3) {
    const number = rest[1];
    if (!number) return done(incomplete);
    if (!/^\d+$/.test(number) || Number(number) < 1 || Number(number) > 99)
      return done("% Bu laboratoriyada faqat standart ACL (1–99) bor.");
    if (negate)
      return done(
        "",
        session,
        change((d) => {
          const { [number]: _gone, ...acls } = d.acls ?? {};
          return { ...d, acls };
        }),
      );
    const action = rest[2];
    if (!action || !(is(action, "permit") || is(action, "deny")))
      return done(action ? invalid : incomplete);
    const source = aclSource(rest.slice(3));
    if (!source) return done(rest[3] ? invalid : incomplete);
    return done(
      "",
      session,
      change((d) => ({
        ...d,
        acls: {
          ...d.acls,
          [number]: [
            ...(d.acls?.[number] ?? []),
            { action: is(action, "permit") ? "permit" : "deny", ...source },
          ],
        },
      })),
    );
  }
  if (is(w0, "router") && is(w1, "ospf")) {
    if (!w2) return done(incomplete);
    if (!/^\d+$/.test(w2)) return done(invalid);
    return done(
      "",
      { mode: "router" },
      change((d) => ({ ...d, ospf: { process: w2, networks: d.ospf?.networks ?? [] } })),
    );
  }
  if (negate && is(w1, "router") && is(w2, "ospf"))
    return done(
      "",
      session,
      change(({ ospf: _gone, ...d }) => d),
    );
  return undefined;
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
      output:
        "  ipconfig           IP sozlamalarini ko‘rish\n  ipconfig /renew    Manzilni DHCP dan olish\n  ping <ip | nom>    Ulanishni tekshirish\n  nslookup <nom>     Nomni DNS orqali topish",
    };
  if (w0 === "ipconfig" && w1 === "/renew") {
    const next = renew(lab, id);
    if (typeof next === "string")
      return { lab, output: "DHCP request failed.\n\nMaslahat: " + next };
    const got = next.devices.find((d) => d.id === id)!;
    return {
      lab: next,
      output: [
        "   IP Address......................: " + got.ports[0]!.ip,
        "   Subnet Mask.....................: " + got.ports[0]!.mask,
        "   Default Gateway.................: " + (got.gateway || "0.0.0.0"),
        "   DNS Server......................: " + (got.dns || "0.0.0.0"),
      ].join("\n"),
    };
  }
  if (w0 === "nslookup") {
    if (!w1) return { lab, output: "Foydalanish: nslookup <nom>" };
    const found = resolve(lab, id, w1);
    const server = device.dns || "0.0.0.0";
    return {
      lab,
      output:
        "ip" in found
          ? `Server: [${server}]\nAddress:  ${server}\n\nName:   ${w1}\nAddress:  ${found.ip}`
          : `Server: [${server}]\nAddress:  ${server}\n\n*** UnKnown can't find ${w1}: Non-existent domain\n\nMaslahat: ${found.reason}`,
    };
  }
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
        ...(device.dns ? ["   DNS Server. . . . . . . . . . . : " + device.dns] : []),
      ].join("\n"),
    };
  }
  if (w0 === "ping") {
    if (!w1) return { lab, output: "Foydalanish: ping <ip manzil>" };
    if (parseIp(w1) === undefined && /[a-z]/.test(w1)) {
      const found = resolve(lab, id, w1);
      if (!("ip" in found))
        return {
          lab,
          output: `Ping request could not find host ${w1}. Please check the name and try again.\n\nMaslahat: ${found.reason}`,
        };
      const named = host(lab, id, "ping " + found.ip);
      return {
        ...named,
        output: named.output.replace(`Pinging ${found.ip}`, `Pinging ${w1} [${found.ip}]`),
      };
    }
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
