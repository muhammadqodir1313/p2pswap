/**
 * Network lab model (docs/network-lab/): devices, ports, cables and a simplified IPv4 ping.
 * Pure data and functions, no React. It is a teaching model, not a real network stack:
 * switches are one flat VLAN, routers know only their connected networks, and every cable
 * works in both directions (auto-MDIX).
 */

export type Kind = "pc" | "laptop" | "server" | "switch" | "router";
export type Port = { name: string; ip?: string; mask?: string; up: boolean; description?: string };
export type Device = {
  id: string;
  kind: Kind;
  name: string;
  x: number;
  y: number;
  ports: Port[];
  /** Hosts and the switch management interface use a default gateway. */
  gateway?: string;
  /** Switch management interface (interface vlan 1). */
  svi?: Port;
  secret?: string;
  banner?: string;
  consolePassword?: string;
  consoleLogin?: boolean;
  /** Running configuration text at the last `copy running-config startup-config`. */
  startup?: string;
};
export type End = { device: string; port: string };
export type Link = { id: string; a: End; b: End };
export type Lab = { devices: Device[]; links: Link[] };

export const hostKinds: readonly Kind[] = ["pc", "laptop", "server"];
export const isHost = (device: Device) => hostKinds.includes(device.kind);

export const kindLabel: Readonly<Record<Kind, string>> = {
  pc: "Kompyuter",
  laptop: "Noutbuk",
  server: "Server",
  switch: "Kommutator",
  router: "Marshrutizator",
};
/** Packet Tracer default model for each device kind. */
export const deviceModel: Readonly<Record<Kind, string>> = {
  pc: "PC-PT",
  laptop: "Laptop-PT",
  server: "Server-PT",
  switch: "2960-24TT",
  router: "1941",
};
const namePrefix: Readonly<Record<Kind, string>> = {
  pc: "PC",
  laptop: "Laptop",
  server: "Server",
  switch: "Switch",
  router: "Router",
};

function freshPorts(kind: Kind): Port[] {
  // Catalyst 2960-24TT: 24 FastEthernet + 2 GigabitEthernet uplinks. Cisco 1941: two onboard GigabitEthernet.
  if (kind === "switch")
    return [
      ...Array.from({ length: 24 }, (_, i) => ({ name: `Fa0/${i + 1}`, up: true })),
      { name: "G0/1", up: true },
      { name: "G0/2", up: true },
    ];
  if (kind === "router") return [0, 1].map((i) => ({ name: `G0/${i}`, up: false }));
  return [{ name: "Fa0", up: true }];
}

export function createDevice(lab: Lab, kind: Kind, x: number, y: number, name?: string): Device {
  const used = new Set(lab.devices.map((d) => d.name));
  let n = 0;
  while (!name && used.has(namePrefix[kind] + n)) n++;
  const id = kind + "-" + Math.random().toString(36).slice(2, 9);
  return {
    id,
    kind,
    name: name ?? namePrefix[kind] + n,
    x,
    y,
    ports: freshPorts(kind),
    ...(kind === "switch" ? { svi: { name: "Vlan1", up: false } } : {}),
  };
}

export const linkAt = (lab: Lab, device: string, port: string) =>
  lab.links.find(
    ({ a, b }) =>
      (a.device === device && a.port === port) || (b.device === device && b.port === port),
  );

export const freePort = (lab: Lab, device: Device) =>
  device.ports.find(({ name }) => !linkAt(lab, device.id, name));

/** Joins the first free port of each device. Returns the reason in Uzbek when it cannot. */
export function connect(lab: Lab, from: string, to: string): Lab | string {
  if (from === to) return "Qurilmani o‘ziga ulab bo‘lmaydi.";
  const a = lab.devices.find(({ id }) => id === from);
  const b = lab.devices.find(({ id }) => id === to);
  if (!a || !b) return "Qurilma topilmadi.";
  const pa = freePort(lab, a);
  const pb = freePort(lab, b);
  if (!pa) return `${a.name} da bo‘sh port qolmadi.`;
  if (!pb) return `${b.name} da bo‘sh port qolmadi.`;
  const link: Link = {
    id: "link-" + Math.random().toString(36).slice(2, 9),
    a: { device: a.id, port: pa.name },
    b: { device: b.id, port: pb.name },
  };
  return { ...lab, links: [...lab.links, link] };
}

export const removeDevice = (lab: Lab, id: string): Lab => ({
  devices: lab.devices.filter((d) => d.id !== id),
  links: lab.links.filter(({ a, b }) => a.device !== id && b.device !== id),
});

export const updateDevice = (lab: Lab, id: string, change: (d: Device) => Device): Lab => ({
  ...lab,
  devices: lab.devices.map((d) => (d.id === id ? change(d) : d)),
});

// ---- IPv4

export function parseIp(text: string | undefined): number | undefined {
  const parts = text?.trim().split(".");
  if (!parts || parts.length !== 4) return undefined;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part) || Number(part) > 255) return undefined;
    value = value * 256 + Number(part);
  }
  return value;
}

export function parseMask(text: string | undefined): number | undefined {
  const value = parseIp(text);
  if (value === undefined || value === 0) return undefined;
  const inverted = 0xffffffff - value;
  // A mask is ones then zeros: its inverse plus one is a power of two.
  return (inverted & (inverted + 1)) === 0 ? value : undefined;
}

/** Address and mask of an interface, when both are valid and the address is a host address. */
export function addressOf(port: Port | undefined) {
  const ip = parseIp(port?.ip);
  const mask = parseMask(port?.mask);
  if (ip === undefined || mask === undefined) return undefined;
  const network = (ip & mask) >>> 0;
  return { ip, mask, network };
}

export const sameNetwork = (ip: number, at: { mask: number; network: number }) =>
  (ip & at.mask) >>> 0 === at.network;

// ---- Link state

/** The interface is switched on and, for a physical port, has a cable whose other end is on. */
export function portActive(lab: Lab, device: Device, port: Port): boolean {
  if (!port.up) return false;
  if (port.name === "Vlan1")
    return device.ports.some((p) => p.up && peerOf(lab, device.id, p.name) !== undefined);
  return peerOf(lab, device.id, port.name) !== undefined;
}

/** The other end of a cable, when both ends are switched on. */
function peerOf(lab: Lab, device: string, port: string) {
  const link = linkAt(lab, device, port);
  if (!link) return undefined;
  const far = link.a.device === device && link.a.port === port ? link.b : link.a;
  const near = lab.devices.find((d) => d.id === device);
  const other = lab.devices.find((d) => d.id === far.device);
  const nearPort = near?.ports.find((p) => p.name === port);
  const farPort = other?.ports.find((p) => p.name === far.port);
  if (!other || !nearPort?.up || !farPort?.up) return undefined;
  return { device: other, port: farPort };
}

type Endpoint = { device: Device; port: Port; path: string[] };

/**
 * Everything reachable at layer 2 from one interface: through cables and across switches,
 * stopping at hosts, router ports and switch management interfaces.
 */
function segment(lab: Lab, device: Device, port: Port): Endpoint[] {
  const found: Endpoint[] = [];
  const seen = new Set<string>([device.id]);
  const queue: { device: Device; port: string; path: string[] }[] = [];
  if (port.name === "Vlan1") {
    for (const p of device.ports) queue.push({ device, port: p.name, path: [device.id] });
  } else queue.push({ device, port: port.name, path: [device.id] });
  while (queue.length) {
    const { device: at, port: out, path } = queue.shift()!;
    const peer = peerOf(lab, at.id, out);
    if (!peer || seen.has(peer.device.id)) continue;
    seen.add(peer.device.id);
    const next = [...path, peer.device.id];
    if (peer.device.kind !== "switch") {
      found.push({ device: peer.device, port: peer.port, path: next });
      continue;
    }
    if (peer.device.svi?.up) found.push({ device: peer.device, port: peer.device.svi, path: next });
    for (const p of peer.device.ports)
      if (p.name !== peer.port.name) queue.push({ device: peer.device, port: p.name, path: next });
  }
  return found;
}

export type PingResult =
  { ok: true; path: string[] } | { ok: false; reason: string; path: string[] };

/** Interfaces of a device that can send: host port, switch management or router ports. */
function interfaces(device: Device): Port[] {
  if (device.kind === "switch") return device.svi ? [device.svi] : [];
  return device.ports;
}

function owner(lab: Lab, ip: number) {
  for (const device of lab.devices)
    for (const port of interfaces(device))
      if (addressOf(port)?.ip === ip && port.up) return { device, port };
  return undefined;
}

/** One direction: from an interface towards an address, through at most one router hop chain. */
function route(
  lab: Lab,
  device: Device,
  port: Port,
  target: number,
  path: string[],
  hops = 0,
): PingResult {
  const here = addressOf(port);
  if (!here)
    return { ok: false, reason: `${device.name}: IP manzil yoki maska to‘g‘ri emas.`, path };
  if (!portActive(lab, device, port))
    return {
      ok: false,
      reason:
        device.kind === "router"
          ? `${device.name} ${port.name}: interfeys o‘chiq yoki kabel ulanmagan ("no shutdown" kerak).`
          : `${device.name}: kabel ulanmagan yoki interfeys o‘chiq.`,
      path,
    };
  const reach = segment(lab, device, port);
  if (sameNetwork(target, here)) {
    const hit = reach.find(({ port: p }) => addressOf(p)?.ip === target);
    if (hit) return { ok: true, path: [...path, ...hit.path.slice(1)] };
    return {
      ok: false,
      reason: `${formatIp(target)} javob bermadi: bu manzil shu tarmoqda topilmadi.`,
      path,
    };
  }
  if (device.kind === "router") {
    return { ok: false, reason: `${device.name}: ${formatIp(target)} tarmog‘iga yo‘l yo‘q.`, path };
  }
  const gateway = parseIp(device.gateway);
  if (gateway === undefined)
    return {
      ok: false,
      reason: `${device.name}: boshqa tarmoq uchun shlyuz (gateway) kerak.`,
      path,
    };
  if (!sameNetwork(gateway, here))
    return { ok: false, reason: `${device.name}: shlyuz ${device.gateway} boshqa tarmoqda.`, path };
  const hop = reach.find(({ port: p }) => addressOf(p)?.ip === gateway);
  if (!hop) {
    const off = lab.devices
      .filter((d) => d.kind === "router")
      .flatMap((d) => d.ports.map((p) => ({ d, p })))
      .find(({ p }) => addressOf(p)?.ip === gateway && !p.up);
    if (off)
      return {
        ok: false,
        reason: `${off.d.name} ${off.p.name}: interfeys o‘chiq ("no shutdown" kerak).`,
        path,
      };
  }
  if (!hop || hop.device.kind !== "router")
    return {
      ok: false,
      reason: `${device.name}: shlyuz ${device.gateway} javob bermadi (marshrutizator interfeysini tekshiring).`,
      path,
    };
  return across(lab, hop.device, target, [...path, ...hop.path.slice(1)], hops);
}

/** At a router: deliver to its own address or out of the interface whose network holds it. */
function across(
  lab: Lab,
  router: Device,
  target: number,
  path: string[],
  hops: number,
): PingResult {
  if (hops > 8) return { ok: false, reason: "Paket aylanib qoldi.", path };
  for (const port of router.ports) {
    const at = addressOf(port);
    if (!at || !port.up) continue;
    if (at.ip === target) return { ok: true, path };
  }
  const out = router.ports.find((port) => {
    const at = addressOf(port);
    return at && port.up && sameNetwork(target, at);
  });
  if (!out)
    return { ok: false, reason: `${router.name}: ${formatIp(target)} tarmog‘iga yo‘l yo‘q.`, path };
  return route(lab, router, out, target, path, hops + 1);
}

export const formatIp = (ip: number) =>
  [24, 16, 8, 0].map((shift) => (ip >>> shift) & 255).join(".");

/** Picks the interface a device sends from: the one on the target's network, else the first. */
function source(device: Device, target: number) {
  const ports = interfaces(device).filter((p) => addressOf(p));
  return (
    ports.find((p) => sameNetwork(target, addressOf(p)!)) ??
    (device.kind === "router" ? undefined : ports[0])
  );
}

/** Echo request and reply. `path` is the request path, for the packet animation. */
export function ping(lab: Lab, from: string, to: string): PingResult {
  const device = lab.devices.find(({ id }) => id === from);
  const target = parseIp(to);
  if (!device) return { ok: false, reason: "Qurilma topilmadi.", path: [] };
  if (target === undefined) return { ok: false, reason: `"${to}" IP manzil emas.`, path: [] };
  const own = interfaces(device).find((p) => addressOf(p)?.ip === target);
  if (own) return { ok: true, path: [device.id] };
  const port = source(device, target);
  if (!port)
    return {
      ok: false,
      reason:
        device.kind === "router"
          ? `${device.name}: ${to} tarmog‘iga yo‘l yo‘q.`
          : `${device.name}: avval IP manzil va maskani kiriting.`,
      path: [device.id],
    };
  const there = route(lab, device, port, target, [device.id]);
  if (!there.ok) return there;
  const back = owner(lab, target);
  const sender = addressOf(port)!.ip;
  if (!back) return there;
  const reply =
    back.device.kind === "router"
      ? across(lab, back.device, sender, [back.device.id], 0)
      : route(lab, back.device, back.port, sender, [back.device.id]);
  if (!reply.ok) return { ok: false, reason: "Javob qaytmadi. " + reply.reason, path: there.path };
  return there;
}

// ---- Interface status and running configuration (Cisco-like)

export function status(lab: Lab, device: Device, port: Port) {
  if (!port.up) return { status: "administratively down", protocol: "down" };
  return portActive(lab, device, port)
    ? { status: "up", protocol: "up" }
    : { status: "down", protocol: "down" };
}

const longName = (name: string) =>
  name.replace(/^G(?=\d)/, "GigabitEthernet").replace(/^Fa(?=\d)/, "FastEthernet");

export function runningConfig(device: Device): string {
  const lines = ["!", "hostname " + device.name, "!"];
  if (device.secret) lines.push("enable secret 5 $1$mERr$" + "*".repeat(8), "!");
  for (const port of device.kind === "switch" && device.svi
    ? [...device.ports, device.svi]
    : device.ports) {
    lines.push("interface " + (port.name === "Vlan1" ? "Vlan1" : longName(port.name)));
    if (port.description) lines.push(" description " + port.description);
    if (port.ip && port.mask) lines.push(" ip address " + port.ip + " " + port.mask);
    else if (port.name === "Vlan1" || device.kind === "router") lines.push(" no ip address");
    if (!port.up) lines.push(" shutdown");
    lines.push("!");
  }
  if (device.kind === "switch" && device.gateway)
    lines.push("ip default-gateway " + device.gateway, "!");
  if (device.banner) lines.push("banner motd ^C" + device.banner + "^C", "!");
  lines.push("line con 0");
  if (device.consolePassword) lines.push(" password " + device.consolePassword);
  if (device.consoleLogin) lines.push(" login");
  lines.push("!", "end");
  return lines.join("\n");
}

export const configSaved = (device: Device) => device.startup === runningConfig(device);
