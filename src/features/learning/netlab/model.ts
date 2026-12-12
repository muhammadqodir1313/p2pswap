/**
 * Network lab model (docs/network-lab/): devices, ports, cables and a simplified IPv4 ping.
 * Pure data and functions, no React. It is a teaching model, not a real network stack:
 * switches forward per VLAN (access ports and 802.1Q trunks, native VLAN 1), routers know their
 * connected networks, router-on-a-stick subinterfaces, static routes and single-area OSPF, and
 * every cable works in both directions (auto-MDIX). Routers can hand out addresses (DHCP), answer
 * names (ip host + ip dns server) and filter by source with standard ACLs. No STP, MAC tables,
 * ARP timing, OSPF timers or DHCP leases.
 */

export type Kind = "pc" | "laptop" | "server" | "switch" | "router";
export type Port = {
  name: string;
  ip?: string;
  mask?: string;
  up: boolean;
  description?: string;
  /** Switch port: `switchport mode` and access VLAN (default 1). */
  mode?: "access" | "trunk";
  vlan?: number;
  /** Router subinterface (G0/0.10): `encapsulation dot1Q` VLAN. */
  dot1q?: number;
  /** Standard ACL number applied with `ip access-group`. */
  aclIn?: string;
  aclOut?: string;
};
export type StaticRoute = { network: string; mask: string; via: string };
export type DhcpPool = {
  name: string;
  network?: string;
  mask?: string;
  gateway?: string;
  dns?: string;
};
/** Standard ACL line: `access-list 10 deny 192.168.1.0 0.0.0.255` (`any` = 0.0.0.0 255.255.255.255). */
export type AclEntry = { action: "permit" | "deny"; source: string; wildcard: string };
export type OspfNetwork = { network: string; wildcard: string; area: string };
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
  /** Switch VLAN database: VLAN number → name (VLAN 1 is implicit). */
  vlans?: Record<string, string>;
  /** Router static routes (`ip route`). */
  routes?: StaticRoute[];
  /** Host DNS server address (typed in Settings or given by DHCP). */
  dns?: string;
  /** Host got its address from a DHCP server. */
  dhcp?: boolean;
  /** Router DHCP service. */
  dhcpPools?: DhcpPool[];
  dhcpExcluded?: [string, string][];
  /** Router name service: `ip dns server` and `ip host` records. */
  dnsServer?: boolean;
  hostTable?: Record<string, string>;
  /** Router standard access lists by number. */
  acls?: Record<string, AclEntry[]>;
  /** Router OSPF process (`router ospf 1`). */
  ospf?: { process: string; networks: OspfNetwork[] };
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

/** Physical port of an interface: G0/0.10 → G0/0. */
export const physical = (name: string) => name.split(".")[0]!;

export const freePort = (lab: Lab, device: Device) =>
  device.ports.find(({ name }) => !name.includes(".") && !linkAt(lab, device.id, name));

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
  if (port.name.includes(".")) {
    const parent = device.ports.find((p) => p.name === physical(port.name));
    return !!parent && portActive(lab, device, parent);
  }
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
 * stopping at hosts, router interfaces and switch management interfaces. Frames keep their
 * VLAN: access ports carry one VLAN untagged, trunks carry every VLAN tagged (VLAN 1 untagged).
 */
function segment(lab: Lab, device: Device, port: Port): Endpoint[] {
  const found: Endpoint[] = [];
  const seen = new Set<string>([device.id]);
  const queue: { device: Device; port: string; tag?: number; path: string[] }[] = [];
  const carries = (p: Port, vlan: number) => p.mode === "trunk" || (p.vlan ?? 1) === vlan;
  if (port.name === "Vlan1") {
    seen.add(device.id + ":1");
    for (const p of device.ports)
      if (carries(p, 1)) queue.push({ device, port: p.name, path: [device.id] });
  } else
    queue.push({
      device,
      port: physical(port.name),
      ...(port.name.includes(".") && port.dot1q ? { tag: port.dot1q } : {}),
      path: [device.id],
    });
  while (queue.length) {
    const { device: at, port: out, tag, path } = queue.shift()!;
    const peer = peerOf(lab, at.id, out);
    if (!peer) continue;
    const { device: next, port: inPort } = peer;
    const trail = [...path, next.id];
    if (next.kind === "switch") {
      // An access port drops tagged frames; a trunk reads the tag (untagged = native VLAN 1).
      const vlan =
        inPort.mode === "trunk" ? (tag ?? 1) : tag === undefined ? (inPort.vlan ?? 1) : undefined;
      if (vlan === undefined || seen.has(next.id + ":" + vlan)) continue;
      seen.add(next.id + ":" + vlan);
      if (vlan === 1 && next.svi?.up) found.push({ device: next, port: next.svi, path: trail });
      for (const p of next.ports)
        if (p.name !== inPort.name && carries(p, vlan))
          queue.push({
            device: next,
            port: p.name,
            ...(p.mode === "trunk" && vlan !== 1 ? { tag: vlan } : {}),
            path: trail,
          });
      continue;
    }
    if (seen.has(next.id)) continue;
    if (tag === undefined) {
      seen.add(next.id);
      found.push({ device: next, port: inPort, path: trail });
    } else if (next.kind === "router") {
      const sub = next.ports.find(
        (p) => p.name.startsWith(inPort.name + ".") && p.dot1q === tag && p.up,
      );
      if (sub) found.push({ device: next, port: sub, path: trail });
    }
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
  hops: number,
  src: number,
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
      reason: owner(lab, target)
        ? `${formatIp(target)} bor, lekin unga 2-sathda yo‘l yo‘q: boshqa VLAN da yoki port/kabel o‘chiq.`
        : `${formatIp(target)} javob bermadi: bu manzil shu tarmoqda topilmadi.`,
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
  const blockedIn = filtered(hop.device, hop.port, "in", src);
  if (blockedIn) return { ok: false, reason: blockedIn, path };
  return across(lab, hop.device, target, [...path, ...hop.path.slice(1)], hops, src);
}

/** At a router: deliver to its own address or out of the interface whose network holds it. */
function across(
  lab: Lab,
  router: Device,
  target: number,
  path: string[],
  hops: number,
  src: number,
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
  if (out) {
    const blockedOut = filtered(router, out, "out", src);
    if (blockedOut) return { ok: false, reason: blockedOut, path };
    return route(lab, router, out, target, path, hops + 1, src);
  }
  const next = bestRoute(lab, router, target);
  // A shut-down port on the target's network: say so rather than ask for a route.
  const off = router.ports.find((port) => {
    const at = addressOf(port);
    return at && !port.up && sameNetwork(target, at);
  });
  if (!next && off)
    return {
      ok: false,
      reason: `${router.name} ${off.name}: interfeys o‘chiq ("no shutdown" kerak).`,
      path,
    };
  if (!next)
    return {
      ok: false,
      reason: `${router.name}: ${formatIp(target)} tarmog‘iga yo‘l yo‘q (ip route kerak yoki OSPF).`,
      path,
    };
  const exit = exitTowards(lab, router, next.via);
  if (!exit)
    return {
      ok: false,
      reason: `${router.name}: keyingi hop ${next.via} ulangan tarmoqlarda emas.`,
      path,
    };
  const blockedOut = filtered(router, exit, "out", src);
  if (blockedOut) return { ok: false, reason: blockedOut, path };
  const hop = segment(lab, router, exit).find(
    ({ port }) => addressOf(port)?.ip === parseIp(next.via),
  );
  if (!hop || hop.device.kind !== "router")
    return { ok: false, reason: `${router.name}: keyingi hop ${next.via} javob bermadi.`, path };
  const blockedIn = filtered(hop.device, hop.port, "in", src);
  if (blockedIn) return { ok: false, reason: blockedIn, path };
  return across(lab, hop.device, target, [...path, ...hop.path.slice(1)], hops + 1, src);
}

/** Learned route: static (distance 1) or OSPF (distance 110). */
export type KnownRoute = StaticRoute & { source: "S" | "O"; cost: number };

/** Longest match first, then the lower administrative distance, like IOS. */
function bestRoute(lab: Lab, router: Device, target: number) {
  return [
    ...(router.routes ?? []).map((r) => ({ ...r, source: "S" as const, cost: 0 })),
    ...ospfRoutes(lab, router),
  ]
    .map((r) => ({ r, mask: parseMask(r.mask), network: parseIp(r.network) }))
    .filter(
      (x): x is { r: KnownRoute; mask: number; network: number } =>
        x.mask !== undefined &&
        x.network !== undefined &&
        sameNetwork(target, { mask: x.mask, network: x.network }),
    )
    .sort((a, b) => b.mask - a.mask || (a.r.source === "S" ? -1 : 1))[0]?.r;
}

// ---- Standard ACLs

/** `host 1.2.3.4`, `any` or address + wildcard → stored entry fields. */
export function aclSource(words: string[]): { source: string; wildcard: string } | undefined {
  const [first, second] = words;
  if (first === "any") return { source: "0.0.0.0", wildcard: "255.255.255.255" };
  if (first === "host" && parseIp(second) !== undefined)
    return { source: second!, wildcard: "0.0.0.0" };
  if (parseIp(first) === undefined) return undefined;
  if (second === undefined) return { source: first!, wildcard: "0.0.0.0" };
  return parseIp(second) === undefined ? undefined : { source: first!, wildcard: second };
}

const wildMatch = (ip: number, base: number, wildcard: number) =>
  ((ip ^ base) & ~wildcard) >>> 0 === 0;

/** A reason when an ACL on this interface and direction drops the source; implicit deny at the end. */
function filtered(router: Device, port: Port, direction: "in" | "out", src: number) {
  const number = direction === "in" ? port.aclIn : port.aclOut;
  if (!number) return undefined;
  const entries = router.acls?.[number];
  // IOS lets everything through when the applied list does not exist yet.
  if (!entries?.length) return undefined;
  const hit = entries.find((e) => wildMatch(src, parseIp(e.source) ?? 0, parseIp(e.wildcard) ?? 0));
  if (hit?.action === "permit") return undefined;
  return `${router.name} ${port.name} (${direction}): ACL ${number} ${formatIp(src)} dan kelgan paketni to‘xtatdi${hit ? "" : " (oxiridagi yashirin deny)"}.`;
}

// ---- OSPF (single area, cost 1 per link)

/** The interface is in OSPF: active, addressed and matched by a `network … area` line. */
function ospfOn(lab: Lab, router: Device, port: Port) {
  const at = addressOf(port);
  if (!router.ospf || !at || !portActive(lab, router, port)) return undefined;
  const match = router.ospf.networks.find((n) =>
    wildMatch(at.ip, parseIp(n.network) ?? 0, parseIp(n.wildcard) ?? 0),
  );
  return match ? { ...at, area: match.area } : undefined;
}

/** OSPF neighbours: routers on the same segment whose facing interface is in the same area. */
export function ospfNeighbors(lab: Lab, router: Device) {
  const found: { device: Device; via: string; out: Port }[] = [];
  for (const port of router.ports) {
    const mine = ospfOn(lab, router, port);
    if (!mine) continue;
    for (const end of segment(lab, router, port)) {
      if (end.device.kind !== "router") continue;
      const theirs = ospfOn(lab, end.device, end.port);
      if (theirs && theirs.area === mine.area && theirs.network === mine.network)
        found.push({ device: end.device, via: end.port.ip!, out: port });
    }
  }
  return found;
}

/** Routes this router learns by OSPF: every OSPF network of the routers it can reach. */
export function ospfRoutes(lab: Lab, router: Device): KnownRoute[] {
  if (!router.ospf) return [];
  const own = new Set(
    router.ports.map((p) => addressOf(p)).flatMap((a) => (a ? [a.network + "/" + a.mask] : [])),
  );
  const first = new Map<string, { via: string; hops: number }>([[router.id, { via: "", hops: 0 }]]);
  const queue: Device[] = [router];
  const routes = new Map<string, KnownRoute>();
  while (queue.length) {
    const at = queue.shift()!;
    const reached = first.get(at.id)!;
    for (const n of ospfNeighbors(lab, at)) {
      if (first.has(n.device.id)) continue;
      first.set(n.device.id, { via: at === router ? n.via : reached.via, hops: reached.hops + 1 });
      queue.push(n.device);
    }
    if (at === router) continue;
    for (const port of at.ports) {
      const net = ospfOn(lab, at, port);
      if (!net || own.has(net.network + "/" + net.mask)) continue;
      const key = net.network + "/" + net.mask;
      if (!routes.has(key))
        routes.set(key, {
          network: formatIp(net.network),
          mask: port.mask!,
          via: reached.via,
          source: "O",
          cost: reached.hops + 1,
        });
    }
  }
  return [...routes.values()];
}

/** The live router interface on the same network as a next-hop address. */
function exitTowards(lab: Lab, router: Device, via: string) {
  const hop = parseIp(via);
  return router.ports.find((p) => {
    const at = addressOf(p);
    return hop !== undefined && at && portActive(lab, router, p) && sameNetwork(hop, at);
  });
}

export const formatIp = (ip: number) =>
  [24, 16, 8, 0].map((shift) => (ip >>> shift) & 255).join(".");

/** Picks the interface a device sends from: the one on the target's network, else the first. */
function source(lab: Lab, device: Device, target: number) {
  const ports = interfaces(device).filter((p) => addressOf(p));
  const direct = ports.find((p) => sameNetwork(target, addressOf(p)!));
  if (direct || device.kind !== "router") return direct ?? ports[0];
  const next = bestRoute(lab, device, target);
  return next && exitTowards(lab, device, next.via);
}

/** Echo request and reply. `path` is the request path, for the packet animation. */
export function ping(lab: Lab, from: string, to: string): PingResult {
  const device = lab.devices.find(({ id }) => id === from);
  const target = parseIp(to);
  if (!device) return { ok: false, reason: "Qurilma topilmadi.", path: [] };
  if (target === undefined) return { ok: false, reason: `"${to}" IP manzil emas.`, path: [] };
  const own = interfaces(device).find((p) => addressOf(p)?.ip === target);
  if (own) return { ok: true, path: [device.id] };
  const port = source(lab, device, target);
  if (!port)
    return {
      ok: false,
      reason:
        device.kind === "router"
          ? `${device.name}: ${to} tarmog‘iga yo‘l yo‘q.`
          : `${device.name}: avval IP manzil va maskani kiriting.`,
      path: [device.id],
    };
  const sender = addressOf(port)!.ip;
  const there =
    device.kind === "router" && !sameNetwork(target, addressOf(port)!)
      ? across(lab, device, target, [device.id], 0, sender)
      : route(lab, device, port, target, [device.id], 0, sender);
  if (!there.ok) return there;
  const back = owner(lab, target);
  if (!back) return there;
  const reply =
    back.device.kind === "router"
      ? across(lab, back.device, sender, [back.device.id], 0, target)
      : route(lab, back.device, back.port, sender, [back.device.id], 0, target);
  if (!reply.ok) return { ok: false, reason: "Javob qaytmadi. " + reply.reason, path: there.path };
  return there;
}

// ---- DHCP and DNS

/**
 * `ipconfig /renew`: the first router on the host's layer-2 segment with a pool for that
 * interface's network gives the lowest free address that is not excluded. Returns the new lab or
 * the reason it failed.
 */
export function renew(lab: Lab, hostId: string): Lab | string {
  const device = lab.devices.find((d) => d.id === hostId);
  const port = device?.ports[0];
  if (!device || !port) return "Qurilma topilmadi.";
  if (!portActive(lab, device, port)) return "Kabel ulanmagan.";
  for (const end of segment(lab, device, port)) {
    if (end.device.kind !== "router") continue;
    const at = addressOf(end.port);
    if (!at) continue;
    const pool = end.device.dhcpPools?.find(
      (p) => parseIp(p.network) === at.network && parseMask(p.mask) === at.mask,
    );
    if (!pool) continue;
    const excluded = (ip: number) =>
      (end.device.dhcpExcluded ?? []).some(([low, high]) => {
        const a = parseIp(low) ?? 0;
        return ip >= a && ip <= (parseIp(high) ?? a);
      });
    const used = new Set(
      lab.devices
        .filter((d) => d.id !== hostId)
        .flatMap((d) => [...d.ports, ...(d.svi ? [d.svi] : [])])
        .flatMap((p) => (addressOf(p) ? [addressOf(p)!.ip] : [])),
    );
    const broadcast = (at.network | (~at.mask >>> 0)) >>> 0;
    for (let ip = at.network + 1; ip < broadcast; ip++) {
      if (excluded(ip) || used.has(ip)) continue;
      return updateDevice(lab, hostId, (d) => {
        const { gateway: _g, dns: _d, ...rest } = d;
        return {
          ...rest,
          dhcp: true,
          ports: [{ ...d.ports[0]!, ip: formatIp(ip), mask: pool.mask! }],
          ...(pool.gateway ? { gateway: pool.gateway } : {}),
          ...(pool.dns ? { dns: pool.dns } : {}),
        };
      });
    }
    return `${end.device.name}: ${pool.name} pulida bo‘sh manzil qolmadi.`;
  }
  return "DHCP server javob bermadi: shu tarmoqda pul (ip dhcp pool) topilmadi.";
}

/** Name lookup through the host's DNS server. The answer is an address or the reason. */
export function resolve(
  lab: Lab,
  hostId: string,
  name: string,
): { ip: string } | { reason: string } {
  const device = lab.devices.find((d) => d.id === hostId);
  if (!device?.dns) return { reason: "DNS server manzili kiritilmagan." };
  if (!ping(lab, hostId, device.dns).ok)
    return { reason: `DNS server ${device.dns} ga yetib bo‘lmadi.` };
  const server = owner(lab, parseIp(device.dns)!)?.device;
  if (!server?.dnsServer)
    return { reason: `${device.dns} da DNS xizmati yoqilmagan (ip dns server).` };
  const ip = server.hostTable?.[name.toLowerCase()];
  return ip ? { ip } : { reason: `${server.name}: "${name}" nomi uchun yozuv yo‘q (ip host).` };
}

// ---- Interface status and running configuration (Cisco-like)

export function status(lab: Lab, device: Device, port: Port) {
  if (!port.up) return { status: "administratively down", protocol: "down" };
  return portActive(lab, device, port)
    ? { status: "up", protocol: "up" }
    : { status: "down", protocol: "down" };
}

export const longName = (name: string) =>
  name.replace(/^G(?=\d)/, "GigabitEthernet").replace(/^Fa(?=\d)/, "FastEthernet");

export function runningConfig(device: Device): string {
  const lines = ["!", "hostname " + device.name, "!"];
  if (device.secret) lines.push("enable secret 5 $1$mERr$" + "*".repeat(8), "!");
  for (const [vlan, name] of Object.entries(device.vlans ?? {}))
    lines.push("vlan " + vlan, ...(name ? [" name " + name] : []), "!");
  for (const port of device.kind === "switch" && device.svi
    ? [...device.ports, device.svi]
    : device.ports) {
    lines.push("interface " + (port.name === "Vlan1" ? "Vlan1" : longName(port.name)));
    if (port.description) lines.push(" description " + port.description);
    if (port.dot1q) lines.push(" encapsulation dot1Q " + port.dot1q);
    if (port.vlan && port.vlan !== 1) lines.push(" switchport access vlan " + port.vlan);
    if (port.mode) lines.push(" switchport mode " + port.mode);
    if (port.ip && port.mask) lines.push(" ip address " + port.ip + " " + port.mask);
    else if (port.name === "Vlan1" || device.kind === "router") lines.push(" no ip address");
    if (port.aclIn) lines.push(" ip access-group " + port.aclIn + " in");
    if (port.aclOut) lines.push(" ip access-group " + port.aclOut + " out");
    if (!port.up) lines.push(" shutdown");
    lines.push("!");
  }
  if (device.ospf) {
    lines.push("router ospf " + device.ospf.process);
    for (const n of device.ospf.networks)
      lines.push(" network " + n.network + " " + n.wildcard + " area " + n.area);
    lines.push("!");
  }
  for (const r of device.routes ?? [])
    lines.push("ip route " + r.network + " " + r.mask + " " + r.via);
  if (device.routes?.length) lines.push("!");
  for (const [low, high] of device.dhcpExcluded ?? [])
    lines.push("ip dhcp excluded-address " + low + (high !== low ? " " + high : ""));
  for (const p of device.dhcpPools ?? []) {
    lines.push("ip dhcp pool " + p.name);
    if (p.network && p.mask) lines.push(" network " + p.network + " " + p.mask);
    if (p.gateway) lines.push(" default-router " + p.gateway);
    if (p.dns) lines.push(" dns-server " + p.dns);
    lines.push("!");
  }
  for (const [name, ip] of Object.entries(device.hostTable ?? {}))
    lines.push("ip host " + name + " " + ip);
  if (device.dnsServer) lines.push("ip dns server");
  for (const [number, entries] of Object.entries(device.acls ?? {}))
    for (const e of entries)
      lines.push(
        "access-list " +
          number +
          " " +
          e.action +
          " " +
          (e.wildcard === "255.255.255.255"
            ? "any"
            : e.wildcard === "0.0.0.0"
              ? "host " + e.source
              : e.source + " " + e.wildcard),
      );
  if (device.acls && Object.keys(device.acls).length) lines.push("!");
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
