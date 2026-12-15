/**
 * Lab tasks for network practicals 1–10 and troubleshooting tasks 11–13 (docs/network-lab/). Each task has a short step lesson shown
 * beside the lab. Each check reads only the lab
 * state, so progress is recomputed after every change. Formative: no grade, no XP.
 */
import {
  addressOf,
  configSaved,
  ospfNeighbors,
  ospfRoutes,
  parseIp,
  resolve,
  connect,
  createDevice,
  isHost,
  ping,
  updateDevice,
  type Device,
  type Kind,
  type Lab,
} from "./model.ts";
import type { LessonStep } from "../content/course/types";

export type Check = { label: string; test: (lab: Lab) => boolean };
export type LabTask = {
  id: string;
  title: string;
  /** The networks course lesson this task follows, when the course has one. */
  lessonId?: string;
  /** Short theory shown beside the lab. */
  lesson: readonly LessonStep[];
  intro: string;
  steps: readonly string[];
  /** Addressing table shown with the task. */
  table?: readonly (readonly [string, string, string, string])[];
  starter: () => Lab;
  checks: readonly Check[];
};

const byName = (lab: Lab, name: string) => lab.devices.find((d) => d.name === name);
const hosts = (lab: Lab) => lab.devices.filter(isHost);
const pings = (lab: Lab, from: Device | undefined, to: string) =>
  !!from && ping(lab, from.id, to).ok;

const read = (uz: string, en: string, code?: string): LessonStep => ({
  kind: "read",
  text: [uz, en],
  ...(code ? { code } : {}),
});
const quiz = (
  prompt: [string, string],
  choices: string[],
  answer: number,
  why: [string, string],
): LessonStep => ({ kind: "quiz", prompt, choices, answer, why });

/** Sets an interface or host address in a starter lab. */
const set = (lab: Lab, name: string, change: (d: Device) => Device) =>
  updateDevice(lab, byName(lab, name)!.id, change);
const hostAt = (ip: string, mask: string, gateway?: string) => (d: Device) => ({
  ...d,
  ports: [{ ...d.ports[0]!, ip, mask }],
  ...(gateway ? { gateway } : {}),
});
const portAt = (port: string, ip: string, mask: string) => (d: Device) => ({
  ...d,
  ports: d.ports.map((p) => (p.name === port ? { ...p, ip, mask, up: true } : p)),
});
const access = (ports: Record<string, number>, vlans: Record<string, string>) => (d: Device) => ({
  ...d,
  vlans,
  ports: d.ports.map((p) =>
    p.name in ports ? { ...p, mode: "access" as const, vlan: ports[p.name]! } : p,
  ),
});

/** Switches a port off in a starter lab (a planted fault). */
const portOff = (port: string) => (d: Device) => ({
  ...d,
  ports: d.ports.map((p) => (p.name === port ? { ...p, up: false } : p)),
});

/** The same short method lesson opens every troubleshooting task. */
const method = (first: LessonStep, question: LessonStep): LessonStep[] => [
  read(
    "Nosozlik topshirig‘ida tarmoq tayyor, lekin unda ataylab xato bor. Vazifa — sababni topish va tuzatish.",
    "In a troubleshooting task the network is built but has planted faults. Find the cause and fix it.",
  ),
  read(
    "Yaqindan uzoqqa tekshiring: o‘z sozlamalari (ipconfig), keyin shlyuz, keyin narigi tarmoq. Ping ostidagi “Maslahat” qatorini o‘qing.",
    "Test from near to far: own settings (ipconfig), then the gateway, then the far network. Read the “Maslahat” line under a ping.",
  ),
  first,
  question,
];

function build(spec: [Kind, string, number, number][], wires: [string, string][]): Lab {
  let lab: Lab = { devices: [], links: [] };
  for (const [kind, name, x, y] of spec)
    lab = { ...lab, devices: [...lab.devices, createDevice(lab, kind, x, y, name)] };
  for (const [from, to] of wires) {
    const next = connect(lab, byName(lab, from)!.id, byName(lab, to)!.id);
    if (typeof next === "string") throw new Error(next);
    lab = next;
  }
  return lab;
}

export const labTasks: readonly LabTask[] = [
  {
    id: "first-network",
    title: "Birinchi tarmoq",
    lessonId: "net-devices",
    lesson: [
      read(
        "Kommutator (switch) bitta xonadagi qurilmalarni bir tarmoqqa ulaydi. Har kompyuter kabel bilan uning portlaridan biriga ulanadi.",
        "A switch joins the devices in one room into one network. Each computer is cabled to one of its ports.",
      ),
      read(
        "Bir tarmoqdagi qurilmalarning IP manzili bir xil “tarmoq qismi”ga ega bo‘ladi. /24 maskada (255.255.255.0) bu birinchi uch raqam: 192.168.1.10 va 192.168.1.11 bir tarmoqda.",
        "Devices in one network share the network part of their address. With a /24 mask that is the first three numbers.",
      ),
      read(
        "ping — “sen bormisan?” degan savol. Javob kelsa, ikki qurilma o‘rtasida yo‘l bor.",
        "ping asks “are you there?”. A reply means there is a path between the two devices.",
        "C:\\>ping 192.168.1.11\nReply from 192.168.1.11: bytes=32 time<1ms TTL=128",
      ),
      quiz(
        [
          "Qaysi manzil 192.168.1.10/24 bilan bir tarmoqda?",
          "Which address is in the same /24 network as 192.168.1.10?",
        ],
        ["192.168.2.10", "192.168.1.200", "10.168.1.10"],
        1,
        ["Birinchi uch raqam bir xil: 192.168.1.", "The first three numbers match: 192.168.1."],
      ),
    ],
    intro:
      "Ikki kompyuterni kommutator orqali ulang va ular bir-birini “ko‘rishini” ping bilan tekshiring.",
    steps: [
      "Yuqoridagi paneldan 2 ta Kompyuter va 1 ta Kommutator qo‘shing.",
      "“Kabel” tugmasini bosing, so‘ng kompyuterni, keyin kommutatorni bosing. Ikkinchi kompyuterni ham ulang.",
      "Kompyuterni tanlab, Sozlamalar oynasida IP va maskani kiriting: 192.168.1.10 va 255.255.255.0. Ikkinchisiga 192.168.1.11.",
      "Kompyuterning Buyruq satrida yozing: ping 192.168.1.11",
    ],
    starter: () => ({ devices: [], links: [] }),
    checks: [
      {
        label: "Kamida 2 ta kompyuter va 1 ta kommutator bor",
        test: (lab) => hosts(lab).length >= 2 && lab.devices.some((d) => d.kind === "switch"),
      },
      {
        label: "Kompyuterlar kabel bilan ulangan",
        test: (lab) => {
          const list = hosts(lab);
          return (
            list.length >= 2 &&
            list.every((d) => lab.links.some((l) => l.a.device === d.id || l.b.device === d.id))
          );
        },
      },
      {
        label: "Har bir kompyuterda to‘g‘ri IP va maska bor",
        test: (lab) => hosts(lab).length >= 2 && hosts(lab).every((d) => !!addressOf(d.ports[0])),
      },
      {
        label: "Kompyuterlar bir-biriga ping qila oladi",
        test: (lab) => {
          const [a, b] = hosts(lab);
          return !!a && !!b && !!b.ports[0]!.ip && pings(lab, a, b.ports[0]!.ip);
        },
      },
    ],
  },
  {
    id: "switch-setup",
    title: "Kommutatorni dastlabki sozlash",
    lessonId: "net-mac-ip",
    lesson: [
      read(
        "Yangi kommutator nomsiz va parolsiz keladi. Uni sozlash buyruq satrida (CLI) bo‘ladi va rejimlarga bo‘lingan.",
        "A new switch has no name and no password. You configure it in the command line, which has modes.",
        "Switch>            foydalanuvchi rejimi\nSwitch#            imtiyozli rejim (enable)\nSwitch(config)#    sozlash rejimi (configure terminal)",
      ),
      read(
        "enable secret — imtiyozli rejim paroli. line console 0 ichida password va login — konsol paroli. banner motd — kirishdagi ogohlantirish.",
        "enable secret protects privileged mode; password and login under line console 0 protect the console; banner motd is the login notice.",
      ),
      read(
        "Kommutatorga masofadan ulanish uchun unga boshqaruv manzili beriladi: interface vlan 1 ga ip address va no shutdown.",
        "To manage the switch remotely, give interface vlan 1 an address and turn it on.",
        "S1(config)#interface vlan 1\nS1(config-if)#ip address 192.168.1.2 255.255.255.0\nS1(config-if)#no shutdown",
      ),
      quiz(
        [
          "Sozlamalar qayta yoqilganda yo‘qolmasligi uchun nima qilinadi?",
          "What keeps the settings after a reload?",
        ],
        ["exit", "copy running-config startup-config", "show running-config"],
        1,
        [
          "running-config xotirada turadi; startup-config ga nusxa olinsa saqlanadi.",
          "running-config lives in memory; copying it to startup-config saves it.",
        ],
      ),
    ],
    intro:
      "Kommutatorga nom, parol va boshqaruv manzili bering. Hammasi buyruq satrida, xuddi haqiqiy Cisco qurilmasidagidek.",
    steps: [
      "S1 ni tanlang va “Buyruq satri”ni oching. enable, so‘ng configure terminal yozing.",
      "hostname S1 — nom. enable secret cisco — imtiyozli rejim paroli.",
      "banner motd #Faqat ruxsat etilganlar#  — kirishdagi ogohlantirish.",
      "line console 0, keyin password class va login. So‘ng exit.",
      "interface vlan 1, ip address 192.168.1.2 255.255.255.0, no shutdown, end.",
      "copy running-config startup-config — sozlamani saqlang. PC0 dan ping 192.168.1.2 qiling.",
    ],
    table: [
      ["Qurilma", "Interfeys", "IP manzil", "Maska"],
      ["S1", "Vlan1", "192.168.1.2", "255.255.255.0"],
      ["PC0", "Fa0", "192.168.1.10", "255.255.255.0"],
    ],
    starter: () => {
      const lab = build(
        [
          ["switch", "Switch0", 450, 200],
          ["pc", "PC0", 250, 380],
        ],
        [["PC0", "Switch0"]],
      );
      return {
        ...lab,
        devices: lab.devices.map((d) =>
          d.name === "PC0"
            ? { ...d, ports: [{ ...d.ports[0]!, ip: "192.168.1.10", mask: "255.255.255.0" }] }
            : d,
        ),
      };
    },
    checks: [
      { label: "Kommutator nomi S1", test: (lab) => !!byName(lab, "S1") },
      { label: "enable secret parol o‘rnatilgan", test: (lab) => !!byName(lab, "S1")?.secret },
      { label: "banner motd yozilgan", test: (lab) => !!byName(lab, "S1")?.banner },
      {
        label: "Konsolga parol va login qo‘yilgan",
        test: (lab) => !!byName(lab, "S1")?.consolePassword && !!byName(lab, "S1")?.consoleLogin,
      },
      {
        label: "Vlan1: 192.168.1.2/24 va yoqilgan",
        test: (lab) => {
          const svi = byName(lab, "S1")?.svi;
          return svi?.ip === "192.168.1.2" && svi.mask === "255.255.255.0" && svi.up;
        },
      },
      {
        label: "PC0 kommutatorga ping qila oladi",
        test: (lab) => pings(lab, byName(lab, "PC0"), "192.168.1.2"),
      },
      {
        label: "Sozlama saqlangan (copy running-config startup-config)",
        test: (lab) => {
          const sw = byName(lab, "S1");
          return !!sw && configSaved(sw);
        },
      },
    ],
  },
  {
    id: "ip-addressing",
    title: "IP manzillash: ikki tarmoqni ulash",
    lessonId: "net-ipv4-subnet",
    lesson: [
      read(
        "Ikki xil tarmoq o‘zaro to‘g‘ridan-to‘g‘ri gaplasha olmaydi. Ularni marshrutizator (router) bog‘laydi: har tarmoqqa bittadan interfeysi qaraydi.",
        "Two different networks cannot talk directly. A router joins them, with one interface in each.",
      ),
      read(
        "Router interfeyslari o‘chiq holda keladi. Manzil bergandan keyin no shutdown bilan yoqiladi.",
        "Router interfaces start switched off. After addressing them, turn them on with no shutdown.",
        "R1(config)#interface g0/0\nR1(config-if)#ip address 192.168.10.1 255.255.255.0\nR1(config-if)#no shutdown",
      ),
      read(
        "Kompyuter boshqa tarmoqqa paketni shlyuzga (default gateway) yuboradi. Shlyuz — o‘z tarmog‘idagi router interfeysining manzili.",
        "A computer sends traffic for other networks to its default gateway: the router interface on its own network.",
      ),
      quiz(
        [
          "PC-A (192.168.10.10) uchun shlyuz qaysi?",
          "Which gateway does PC-A (192.168.10.10) use?",
        ],
        ["192.168.20.1", "192.168.10.1", "192.168.10.10"],
        1,
        [
          "Shlyuz o‘z tarmog‘ida bo‘lishi kerak: R1 G0/0 = 192.168.10.1.",
          "The gateway must be on its own network: R1 G0/0.",
        ],
      ),
    ],
    intro:
      "Ikki xona — ikki tarmoq. Marshrutizator ularni bog‘laydi. Jadval bo‘yicha manzillarni bering va PC-A dan PC-B ga ping qiling.",
    steps: [
      "R1 ni tanlang, Buyruq satrida: enable, configure terminal.",
      "interface g0/0, ip address 192.168.10.1 255.255.255.0, no shutdown, exit.",
      "interface g0/1, ip address 192.168.20.1 255.255.255.0, no shutdown, end.",
      "PC-A va PC-B ning Sozlamalarida IP, maska va shlyuzni (gateway) jadvaldagidek kiriting.",
      "PC-A dan: ping 192.168.20.10",
    ],
    table: [
      ["Qurilma", "Interfeys", "IP manzil", "Shlyuz"],
      ["R1", "G0/0", "192.168.10.1 /24", "—"],
      ["R1", "G0/1", "192.168.20.1 /24", "—"],
      ["PC-A", "Fa0", "192.168.10.10 /24", "192.168.10.1"],
      ["PC-B", "Fa0", "192.168.20.10 /24", "192.168.20.1"],
    ],
    starter: () =>
      build(
        [
          ["router", "R1", 450, 110],
          ["switch", "S1", 230, 270],
          ["switch", "S2", 670, 270],
          ["pc", "PC-A", 230, 440],
          ["pc", "PC-B", 670, 440],
        ],
        [
          ["R1", "S1"],
          ["R1", "S2"],
          ["S1", "PC-A"],
          ["S2", "PC-B"],
        ],
      ),
    checks: [
      {
        label: "R1 G0/0: 192.168.10.1/24 va yoqilgan",
        test: (lab) => {
          const p = byName(lab, "R1")?.ports.find((x) => x.name === "G0/0");
          return p?.ip === "192.168.10.1" && p.mask === "255.255.255.0" && p.up;
        },
      },
      {
        label: "R1 G0/1: 192.168.20.1/24 va yoqilgan",
        test: (lab) => {
          const p = byName(lab, "R1")?.ports.find((x) => x.name === "G0/1");
          return p?.ip === "192.168.20.1" && p.mask === "255.255.255.0" && p.up;
        },
      },
      {
        label: "PC-A: IP, maska va shlyuz to‘g‘ri",
        test: (lab) => {
          const d = byName(lab, "PC-A");
          return (
            d?.ports[0]?.ip === "192.168.10.10" &&
            d.ports[0].mask === "255.255.255.0" &&
            d.gateway === "192.168.10.1"
          );
        },
      },
      {
        label: "PC-B: IP, maska va shlyuz to‘g‘ri",
        test: (lab) => {
          const d = byName(lab, "PC-B");
          return (
            d?.ports[0]?.ip === "192.168.20.10" &&
            d.ports[0].mask === "255.255.255.0" &&
            d.gateway === "192.168.20.1"
          );
        },
      },
      {
        label: "PC-A dan PC-B ga ping o‘tadi",
        test: (lab) => pings(lab, byName(lab, "PC-A"), "192.168.20.10"),
      },
    ],
  },
  {
    id: "vlan-basics",
    lessonId: "net-vlan",
    title: "VLAN: bitta kommutator, ikki bo‘lim",
    intro:
      "Sotuv va buxgalteriya bitta S1 kommutatorida. VLAN bilan ularni ajrating: PC-A PC-B ni ko‘rsin, PC-C ni ko‘rmasin.",
    lesson: [
      read(
        "VLAN — bitta kommutatorni bir nechta alohida tarmoqqa bo‘lish. Har VLAN o‘z broadcast domeniga ega: bir VLAN dagi kompyuter boshqasidagini ko‘rmaydi.",
        "A VLAN splits one switch into separate networks. Each VLAN is its own broadcast domain.",
      ),
      read(
        "VLAN avval yaratiladi va nom beriladi.",
        "First create and name the VLAN.",
        "S1(config)#vlan 10\nS1(config-vlan)#name SOTUV",
      ),
      read(
        "Keyin port shu VLAN ga beriladi. Kompyuter ulangan port — access port.",
        "Then assign the port. A port with a computer is an access port.",
        "S1(config)#interface fa0/1\nS1(config-if)#switchport mode access\nS1(config-if)#switchport access vlan 10",
      ),
      read(
        "Tekshirish: show vlan brief har VLAN va uning portlarini ko‘rsatadi. Hamma port boshida VLAN 1 (default) da turadi.",
        "Check with show vlan brief. Every port starts in VLAN 1 (default).",
      ),
      quiz(
        [
          "PC-A VLAN 10 da, PC-C VLAN 20 da, IP lari bir tarmoqda. Ping o‘tadimi?",
          "PC-A is in VLAN 10, PC-C in VLAN 20, same subnet. Does ping work?",
        ],
        ["Ha, IP bir tarmoqda", "Yo‘q, VLAN lar ajratilgan", "Faqat bir tomonga"],
        1,
        [
          "VLAN lar 2-sathda ajratilgan: ular orasida router bo‘lmasa, paket o‘tmaydi.",
          "VLANs are separated at layer 2; without a router nothing crosses.",
        ],
      ),
    ],
    steps: [
      "S1 ni tanlang, Buyruq satrida: enable, configure terminal.",
      "vlan 10, name SOTUV, exit. So‘ng vlan 20, name BUXGALTERIYA, exit.",
      "interface fa0/1: switchport mode access, switchport access vlan 10. fa0/2 ni ham VLAN 10 ga bering.",
      "fa0/3 va fa0/4 ni VLAN 20 ga bering. end, show vlan brief bilan tekshiring.",
      "PC-A dan: ping 192.168.1.12 (o‘tadi) va ping 192.168.1.13 (o‘tmasligi kerak).",
    ],
    table: [
      ["Qurilma", "Port", "IP manzil", "VLAN"],
      ["PC-A", "S1 Fa0/1", "192.168.1.11 /24", "10 SOTUV"],
      ["PC-B", "S1 Fa0/2", "192.168.1.12 /24", "10 SOTUV"],
      ["PC-C", "S1 Fa0/3", "192.168.1.13 /24", "20 BUXGALTERIYA"],
      ["PC-D", "S1 Fa0/4", "192.168.1.14 /24", "20 BUXGALTERIYA"],
    ],
    starter: () => {
      let lab = build(
        [
          ["switch", "S1", 450, 130],
          ["pc", "PC-A", 150, 420],
          ["pc", "PC-B", 350, 420],
          ["pc", "PC-C", 550, 420],
          ["pc", "PC-D", 750, 420],
        ],
        [
          ["S1", "PC-A"],
          ["S1", "PC-B"],
          ["S1", "PC-C"],
          ["S1", "PC-D"],
        ],
      );
      for (const [name, ip] of [
        ["PC-A", "192.168.1.11"],
        ["PC-B", "192.168.1.12"],
        ["PC-C", "192.168.1.13"],
        ["PC-D", "192.168.1.14"],
      ] as const)
        lab = set(lab, name, hostAt(ip, "255.255.255.0"));
      return lab;
    },
    checks: [
      {
        label: "VLAN 10 SOTUV yaratilgan",
        test: (lab) => byName(lab, "S1")?.vlans?.["10"]?.toUpperCase() === "SOTUV",
      },
      {
        label: "VLAN 20 BUXGALTERIYA yaratilgan",
        test: (lab) => byName(lab, "S1")?.vlans?.["20"]?.toUpperCase() === "BUXGALTERIYA",
      },
      {
        label: "Fa0/1 va Fa0/2 — VLAN 10, Fa0/3 va Fa0/4 — VLAN 20",
        test: (lab) => {
          const ports = byName(lab, "S1")?.ports ?? [];
          const vlan = (name: string) => ports.find((p) => p.name === name)?.vlan;
          return (
            vlan("Fa0/1") === 10 &&
            vlan("Fa0/2") === 10 &&
            vlan("Fa0/3") === 20 &&
            vlan("Fa0/4") === 20
          );
        },
      },
      {
        label: "PC-A dan PC-B ga ping o‘tadi",
        test: (lab) => pings(lab, byName(lab, "PC-A"), "192.168.1.12"),
      },
      {
        label: "PC-A dan PC-C ga ping o‘tmaydi (VLAN lar ajratilgan)",
        test: (lab) => {
          const ports = byName(lab, "S1")?.ports ?? [];
          return (
            ports.some((p) => p.vlan === 20) && !pings(lab, byName(lab, "PC-A"), "192.168.1.13")
          );
        },
      },
    ],
  },
  {
    id: "inter-vlan",
    lessonId: "net-inter-vlan",
    title: "Inter-VLAN: router-on-a-stick",
    intro:
      "VLAN lar ajratilgan, lekin sotuv va buxgalteriya baribir gaplashishi kerak. R1 bitta kabel orqali ikkala VLAN ga shlyuz bo‘ladi.",
    lesson: [
      read(
        "Har VLAN — alohida IP tarmoq. Ularni router bog‘laydi, xuddi ikki xonani bog‘lagandek.",
        "Each VLAN is its own IP network, and a router joins them.",
      ),
      read(
        "Har VLAN ga alohida kabel tortish o‘rniga bitta trunk ishlatiladi. Trunk port barcha VLAN larni olib o‘tadi: har VLAN kadriga 802.1Q yorlig‘i (tag) qo‘shiladi.",
        "Instead of one cable per VLAN, one trunk carries all VLANs, tagging each frame with 802.1Q.",
        "S1(config)#interface fa0/3\nS1(config-if)#switchport mode trunk",
      ),
      read(
        "Router tomonda bitta fizik port subinterfeyslarga bo‘linadi. Har subinterfeys bitta VLAN ning shlyuzi.",
        "On the router, one physical port is split into subinterfaces, one gateway per VLAN.",
        "R1(config)#interface g0/0.10\nR1(config-subif)#encapsulation dot1Q 10\nR1(config-subif)#ip address 192.168.10.1 255.255.255.0",
      ),
      read(
        "Fizik port G0/0 ni no shutdown bilan yoqishni unutmang: subinterfeyslar u orqali ishlaydi.",
        "Turn on the physical port G0/0 with no shutdown: the subinterfaces run over it.",
      ),
      quiz(
        [
          "Subinterfeysga IP berishdan oldin qaysi buyruq kerak?",
          "Which command must come before the subinterface IP address?",
        ],
        ["switchport mode trunk", "encapsulation dot1Q 10", "no shutdown"],
        1,
        [
          "Router avval subinterfeys qaysi VLAN niki ekanini bilishi kerak.",
          "The router must first know which VLAN the subinterface belongs to.",
        ],
      ),
    ],
    steps: [
      "S1 da: enable, configure terminal, interface fa0/3, switchport mode trunk, end.",
      "R1 da: enable, configure terminal, interface g0/0, no shutdown, exit.",
      "interface g0/0.10, encapsulation dot1Q 10, ip address 192.168.10.1 255.255.255.0, exit.",
      "interface g0/0.20, encapsulation dot1Q 20, ip address 192.168.20.1 255.255.255.0, end.",
      "PC-A dan: ping 192.168.20.10",
    ],
    table: [
      ["Qurilma", "Interfeys", "IP manzil", "Shlyuz / VLAN"],
      ["R1", "G0/0.10", "192.168.10.1 /24", "VLAN 10"],
      ["R1", "G0/0.20", "192.168.20.1 /24", "VLAN 20"],
      ["PC-A", "S1 Fa0/1", "192.168.10.10 /24", "192.168.10.1"],
      ["PC-B", "S1 Fa0/2", "192.168.20.10 /24", "192.168.20.1"],
    ],
    starter: () => {
      let lab = build(
        [
          ["router", "R1", 450, 100],
          ["switch", "S1", 450, 270],
          ["pc", "PC-A", 250, 440],
          ["pc", "PC-B", 650, 440],
        ],
        [
          ["S1", "PC-A"],
          ["S1", "PC-B"],
          ["S1", "R1"],
        ],
      );
      lab = set(
        lab,
        "S1",
        access({ "Fa0/1": 10, "Fa0/2": 20 }, { 10: "SOTUV", 20: "BUXGALTERIYA" }),
      );
      lab = set(lab, "PC-A", hostAt("192.168.10.10", "255.255.255.0", "192.168.10.1"));
      return set(lab, "PC-B", hostAt("192.168.20.10", "255.255.255.0", "192.168.20.1"));
    },
    checks: [
      {
        label: "S1 Fa0/3 — trunk",
        test: (lab) => byName(lab, "S1")?.ports.find((p) => p.name === "Fa0/3")?.mode === "trunk",
      },
      {
        label: "R1 G0/0 yoqilgan",
        test: (lab) => !!byName(lab, "R1")?.ports.find((p) => p.name === "G0/0")?.up,
      },
      ...[10, 20].map((vlan) => ({
        label: `R1 G0/0.${vlan}: dot1Q ${vlan}, 192.168.${vlan}.1/24`,
        test: (lab: Lab) => {
          const p = byName(lab, "R1")?.ports.find((x) => x.name === "G0/0." + vlan);
          return p?.dot1q === vlan && p.ip === `192.168.${vlan}.1` && p.mask === "255.255.255.0";
        },
      })),
      {
        label: "PC-A dan PC-B ga ping o‘tadi",
        test: (lab) => pings(lab, byName(lab, "PC-A"), "192.168.20.10"),
      },
    ],
  },
  {
    id: "static-routing",
    lessonId: "net-static-routing",
    title: "Statik marshrutlash: ikki filial",
    intro:
      "Ikki filial — ikki router. Har router faqat o‘ziga ulangan tarmoqlarni biladi. ip route bilan narigi filialga yo‘l ko‘rsating.",
    lesson: [
      read(
        "Router faqat o‘ziga to‘g‘ridan-to‘g‘ri ulangan tarmoqlarni biladi. Uzoqdagi tarmoqqa yo‘lni unga aytish kerak.",
        "A router only knows its directly connected networks. Remote networks must be taught.",
      ),
      read(
        "Statik marshrut: “shu tarmoqqa borish uchun paketni shu qo‘shni routerga ber”.",
        "A static route says: to reach this network, hand the packet to this neighbour.",
        "R1(config)#ip route 192.168.2.0 255.255.255.0 10.0.0.2\n                    tarmoq      maska         keyingi hop",
      ),
      read(
        "Javob ham qaytishi kerak: R2 ham R1 orqasidagi tarmoqni bilishi shart. Aks holda ping “so‘rov ketdi, javob kelmadi” bo‘ladi.",
        "The reply must come back too, so R2 needs a route to R1's network as well.",
      ),
      read(
        "show ip route marshrut jadvalini ko‘rsatadi: C — ulangan, L — routerning o‘z manzili, S — statik.",
        "show ip route lists routes: C connected, L local, S static.",
      ),
      quiz(
        [
          "R1 dan 192.168.2.0/24 ga keyingi hop qaysi?",
          "From R1, which next hop reaches 192.168.2.0/24?",
        ],
        ["10.0.0.1", "10.0.0.2", "192.168.2.1"],
        1,
        [
          "Keyingi hop — qo‘shni R2 ning R1 ga qaragan manzili: 10.0.0.2.",
          "The next hop is R2's address on the shared link: 10.0.0.2.",
        ],
      ),
    ],
    steps: [
      "R1 da: enable, show ip route — 192.168.2.0 jadvalda yo‘qligini ko‘ring.",
      "configure terminal, ip route 192.168.2.0 255.255.255.0 10.0.0.2, end.",
      "R2 da: enable, configure terminal, ip route 192.168.1.0 255.255.255.0 10.0.0.1, end.",
      "PC-A dan: ping 192.168.2.10",
    ],
    table: [
      ["Qurilma", "Interfeys", "IP manzil", "Shlyuz"],
      ["R1", "G0/0", "192.168.1.1 /24", "—"],
      ["R1", "G0/1", "10.0.0.1 /30", "—"],
      ["R2", "G0/0", "192.168.2.1 /24", "—"],
      ["R2", "G0/1", "10.0.0.2 /30", "—"],
      ["PC-A", "Fa0", "192.168.1.10 /24", "192.168.1.1"],
      ["PC-B", "Fa0", "192.168.2.10 /24", "192.168.2.1"],
    ],
    starter: () => {
      let lab = build(
        [
          ["router", "R1", 280, 130],
          ["router", "R2", 620, 130],
          ["switch", "S1", 280, 300],
          ["switch", "S2", 620, 300],
          ["pc", "PC-A", 280, 460],
          ["pc", "PC-B", 620, 460],
        ],
        [
          ["R1", "S1"],
          ["R2", "S2"],
          ["S1", "PC-A"],
          ["S2", "PC-B"],
          ["R1", "R2"],
        ],
      );
      lab = set(lab, "R1", portAt("G0/0", "192.168.1.1", "255.255.255.0"));
      lab = set(lab, "R1", portAt("G0/1", "10.0.0.1", "255.255.255.252"));
      lab = set(lab, "R2", portAt("G0/0", "192.168.2.1", "255.255.255.0"));
      lab = set(lab, "R2", portAt("G0/1", "10.0.0.2", "255.255.255.252"));
      lab = set(lab, "PC-A", hostAt("192.168.1.10", "255.255.255.0", "192.168.1.1"));
      return set(lab, "PC-B", hostAt("192.168.2.10", "255.255.255.0", "192.168.2.1"));
    },
    checks: [
      {
        label: "R1: 192.168.2.0/24 ga yo‘l 10.0.0.2 orqali",
        test: (lab) =>
          !!byName(lab, "R1")?.routes?.some(
            (r) =>
              r.network === "192.168.2.0" && r.mask === "255.255.255.0" && r.via === "10.0.0.2",
          ),
      },
      {
        label: "R2: 192.168.1.0/24 ga yo‘l 10.0.0.1 orqali",
        test: (lab) =>
          !!byName(lab, "R2")?.routes?.some(
            (r) =>
              r.network === "192.168.1.0" && r.mask === "255.255.255.0" && r.via === "10.0.0.1",
          ),
      },
      {
        label: "PC-A dan PC-B ga ping o‘tadi",
        test: (lab) => pings(lab, byName(lab, "PC-A"), "192.168.2.10"),
      },
    ],
  },
  {
    id: "dhcp",
    title: "DHCP: manzillarni avtomatik berish",
    lessonId: "net-dhcp-dns",
    intro:
      "Ofisga yangi kompyuterlar keldi. Har biriga qo‘lda IP yozish o‘rniga R1 ni DHCP server qiling.",
    lesson: [
      read(
        "DHCP — kompyuter tarmoqqa ulanganda unga IP manzil, maska, shlyuz va DNS server manzilini avtomatik beradigan xizmat.",
        "DHCP hands a joining computer its address, mask, gateway and DNS server automatically.",
      ),
      read(
        "Router ham DHCP server bo‘la oladi. Avval qo‘lda berilgan manzillar (router, printer, server) band qilinadi, keyin pul (pool) yoziladi.",
        "A router can be the DHCP server. First reserve the fixed addresses, then define the pool.",
        "R1(config)#ip dhcp excluded-address 192.168.1.1 192.168.1.10\nR1(config)#ip dhcp pool OFIS\nR1(dhcp-config)#network 192.168.1.0 255.255.255.0\nR1(dhcp-config)#default-router 192.168.1.1\nR1(dhcp-config)#dns-server 192.168.1.1",
      ),
      read(
        "Kompyuterda ipconfig /renew manzil so‘raydi. Router berganlarini show ip dhcp binding ko‘rsatadi.",
        "On a PC, ipconfig /renew asks for an address; show ip dhcp binding lists what the router gave.",
      ),
      quiz(
        [
          "excluded-address 192.168.1.1 192.168.1.10 dan keyin birinchi mijoz qaysi manzilni oladi?",
          "After excluding .1 to .10, which address does the first client get?",
        ],
        ["192.168.1.1", "192.168.1.10", "192.168.1.11"],
        2,
        [
          "1–10 band qilingan, shuning uchun birinchi bo‘sh manzil .11.",
          ".1 to .10 are reserved, so the first free address is .11.",
        ],
      ),
    ],
    steps: [
      "R1 da: enable, configure terminal, ip dhcp excluded-address 192.168.1.1 192.168.1.10",
      "ip dhcp pool OFIS, network 192.168.1.0 255.255.255.0, default-router 192.168.1.1, dns-server 192.168.1.1, end.",
      "PC-A va PC-B ning Buyruq satrida: ipconfig /renew",
      "PC-A dan PC-B ga ping qiling. R1 da: show ip dhcp binding",
    ],
    table: [
      ["Qurilma", "Interfeys", "IP manzil", "Izoh"],
      ["R1", "G0/0", "192.168.1.1 /24", "Shlyuz va DHCP server"],
      ["PC-A", "Fa0", "DHCP", "ipconfig /renew"],
      ["PC-B", "Fa0", "DHCP", "ipconfig /renew"],
    ],
    starter: () => {
      const lab = build(
        [
          ["router", "R1", 450, 100],
          ["switch", "S1", 450, 270],
          ["pc", "PC-A", 250, 440],
          ["pc", "PC-B", 650, 440],
        ],
        [
          ["R1", "S1"],
          ["S1", "PC-A"],
          ["S1", "PC-B"],
        ],
      );
      return set(lab, "R1", portAt("G0/0", "192.168.1.1", "255.255.255.0"));
    },
    checks: [
      {
        label: "R1: 192.168.1.1–192.168.1.10 band qilingan",
        test: (lab) =>
          !!byName(lab, "R1")?.dhcpExcluded?.some(
            ([low, high]) =>
              (parseIp(low) ?? 0) <= (parseIp("192.168.1.1") ?? 0) &&
              (parseIp(high) ?? 0) >= (parseIp("192.168.1.10") ?? 0),
          ),
      },
      {
        label: "R1: 192.168.1.0/24 puli, shlyuz 192.168.1.1",
        test: (lab) =>
          !!byName(lab, "R1")?.dhcpPools?.some(
            (p) =>
              p.network === "192.168.1.0" &&
              p.mask === "255.255.255.0" &&
              p.gateway === "192.168.1.1",
          ),
      },
      {
        label: "PC-A va PC-B manzilni DHCP dan olgan",
        test: (lab) =>
          ["PC-A", "PC-B"].every((name) => {
            const d = byName(lab, name);
            return !!d?.dhcp && !!addressOf(d.ports[0]) && d.gateway === "192.168.1.1";
          }),
      },
      {
        label: "PC-A dan PC-B ga ping o‘tadi",
        test: (lab) => {
          const b = byName(lab, "PC-B");
          return !!b?.ports[0]?.ip && pings(lab, byName(lab, "PC-A"), b.ports[0].ip);
        },
      },
    ],
  },
  {
    id: "dns",
    lessonId: "net-dhcp-dns",
    title: "DNS: nom bilan topish",
    intro:
      "O‘quv markazining ichki sayti 192.168.1.20 da. Xodimlar raqamni emas, sayt.nur.local nomini yozishi kerak.",
    lesson: [
      read(
        "Odam nomni eslaydi, kompyuter raqamni. DNS nomni IP manzilga aylantiradi: sayt.nur.local → 192.168.1.20.",
        "People remember names, computers use numbers. DNS turns a name into an address.",
      ),
      read(
        "Kichik tarmoqda router ham DNS server bo‘la oladi. ip host yozuv qo‘shadi, ip dns server xizmatni yoqadi.",
        "On a small network the router can answer names: ip host adds a record, ip dns server turns the service on.",
        "R1(config)#ip host sayt.nur.local 192.168.1.20\nR1(config)#ip dns server",
      ),
      read(
        "Kompyuter DNS serverning manzilini bilishi kerak. DHCP uni o‘zi beradi; bu topshiriqda qo‘lda yozasiz.",
        "The PC must know the DNS server address. DHCP can give it; here you type it in.",
        "C:\\>nslookup sayt.nur.local\nName:   sayt.nur.local\nAddress:  192.168.1.20",
      ),
      quiz(
        [
          "ping 192.168.1.20 ishlaydi, ping sayt.nur.local ishlamaydi. Nima tekshiriladi?",
          "Pinging the address works, pinging the name fails. What do you check?",
        ],
        ["Kabel", "DNS sozlamasi", "Maska"],
        1,
        [
          "Manzilga yo‘l bor, demak nomni manzilga aylantirish (DNS) ishlamayapti.",
          "The path works, so the name lookup (DNS) is what fails.",
        ],
      ),
    ],
    steps: [
      "PC-A dan: ping sayt.nur.local — nom topilmaganini ko‘ring.",
      "R1 da: enable, configure terminal, ip host sayt.nur.local 192.168.1.20, ip dns server, end.",
      "PC-A ni tanlab, Sozlamalarda DNS server: 192.168.1.1",
      "PC-A dan: nslookup sayt.nur.local, keyin ping sayt.nur.local",
    ],
    table: [
      ["Qurilma", "Interfeys", "IP manzil", "Izoh"],
      ["R1", "G0/0", "192.168.1.1 /24", "Shlyuz va DNS server"],
      ["Server-WEB", "Fa0", "192.168.1.20 /24", "sayt.nur.local"],
      ["PC-A", "Fa0", "192.168.1.10 /24", "DNS: 192.168.1.1"],
    ],
    starter: () => {
      let lab = build(
        [
          ["router", "R1", 450, 100],
          ["switch", "S1", 450, 270],
          ["pc", "PC-A", 250, 440],
          ["server", "Server-WEB", 650, 440],
        ],
        [
          ["R1", "S1"],
          ["S1", "PC-A"],
          ["S1", "Server-WEB"],
        ],
      );
      lab = set(lab, "R1", portAt("G0/0", "192.168.1.1", "255.255.255.0"));
      lab = set(lab, "Server-WEB", hostAt("192.168.1.20", "255.255.255.0", "192.168.1.1"));
      return set(lab, "PC-A", hostAt("192.168.1.10", "255.255.255.0", "192.168.1.1"));
    },
    checks: [
      {
        label: "R1: sayt.nur.local → 192.168.1.20 yozuvi bor",
        test: (lab) => byName(lab, "R1")?.hostTable?.["sayt.nur.local"] === "192.168.1.20",
      },
      {
        label: "R1: DNS xizmati yoqilgan",
        test: (lab) => !!byName(lab, "R1")?.dnsServer,
      },
      {
        label: "PC-A ning DNS serveri 192.168.1.1",
        test: (lab) => byName(lab, "PC-A")?.dns === "192.168.1.1",
      },
      {
        label: "PC-A dan ping sayt.nur.local o‘tadi",
        test: (lab) => {
          const pc = byName(lab, "PC-A");
          if (!pc) return false;
          const found = resolve(lab, pc.id, "sayt.nur.local");
          return "ip" in found && pings(lab, pc, found.ip);
        },
      },
    ],
  },
  {
    id: "acl",
    title: "ACL: serverni himoyalash",
    lessonId: "net-acl",
    intro:
      "Buxgalteriya serveri alohida tarmoqda. Mehmonlar kompyuteri (PC-A) unga kira olmasligi, xodim (PC-B) esa kira olishi kerak.",
    lesson: [
      read(
        "ACL (access list) — routerdagi qoidalar ro‘yxati: qaysi paket o‘tadi (permit), qaysi to‘xtaydi (deny).",
        "An ACL is a list of rules on a router: which packets pass (permit) and which stop (deny).",
      ),
      read(
        "Qoidalar yuqoridan pastga tekshiriladi, birinchi mos kelgani ishlaydi. Oxirida yashirin “deny any” bor: hech biri mos kelmasa, paket to‘xtaydi.",
        "Rules are checked top to bottom and the first match wins. A hidden deny any sits at the end.",
        "R1(config)#access-list 1 deny host 192.168.10.10\nR1(config)#access-list 1 permit any",
      ),
      read(
        "Standart ACL (1–99) faqat manba manzilini ko‘radi, shuning uchun u serverga (maqsadga) yaqin interfeysga, chiquvchi (out) yo‘nalishda qo‘yiladi.",
        "A standard ACL (1–99) only sees the source, so place it close to the destination, outbound.",
        "R1(config)#interface g0/1\nR1(config-if)#ip access-group 1 out",
      ),
      quiz(
        [
          "access-list 1 deny host 192.168.10.10 dan keyin permit any yozilmasa nima bo‘ladi?",
          "What happens without the permit any line?",
        ],
        ["Faqat PC-A to‘xtaydi", "Hamma paket to‘xtaydi", "Hamma paket o‘tadi"],
        1,
        [
          "Oxiridagi yashirin deny any qolgan hamma paketni to‘xtatadi.",
          "The hidden deny any at the end stops everything else.",
        ],
      ),
    ],
    steps: [
      "PC-A va PC-B dan 192.168.20.10 ga ping qiling — ikkalasi ham o‘tadi.",
      "R1 da: enable, configure terminal, access-list 1 deny host 192.168.10.10, access-list 1 permit any",
      "interface g0/1, ip access-group 1 out, end.",
      "Yana ping qiling: PC-A to‘xtaydi, PC-B o‘tadi. R1 da: show access-lists",
    ],
    table: [
      ["Qurilma", "Interfeys", "IP manzil", "Shlyuz"],
      ["R1", "G0/0", "192.168.10.1 /24", "—"],
      ["R1", "G0/1", "192.168.20.1 /24", "—"],
      ["PC-A (mehmon)", "Fa0", "192.168.10.10 /24", "192.168.10.1"],
      ["PC-B (xodim)", "Fa0", "192.168.10.11 /24", "192.168.10.1"],
      ["Server-BUX", "Fa0", "192.168.20.10 /24", "192.168.20.1"],
    ],
    starter: () => {
      let lab = build(
        [
          ["router", "R1", 450, 100],
          ["switch", "S1", 250, 270],
          ["switch", "S2", 650, 270],
          ["pc", "PC-A", 150, 440],
          ["pc", "PC-B", 350, 440],
          ["server", "Server-BUX", 650, 440],
        ],
        [
          ["R1", "S1"],
          ["R1", "S2"],
          ["S1", "PC-A"],
          ["S1", "PC-B"],
          ["S2", "Server-BUX"],
        ],
      );
      lab = set(lab, "R1", portAt("G0/0", "192.168.10.1", "255.255.255.0"));
      lab = set(lab, "R1", portAt("G0/1", "192.168.20.1", "255.255.255.0"));
      lab = set(lab, "PC-A", hostAt("192.168.10.10", "255.255.255.0", "192.168.10.1"));
      lab = set(lab, "PC-B", hostAt("192.168.10.11", "255.255.255.0", "192.168.10.1"));
      return set(lab, "Server-BUX", hostAt("192.168.20.10", "255.255.255.0", "192.168.20.1"));
    },
    checks: [
      {
        label: "ACL 1: avval deny host 192.168.10.10, keyin permit any",
        test: (lab) => {
          const acl = byName(lab, "R1")?.acls?.["1"] ?? [];
          const deny = acl.findIndex(
            (e) => e.action === "deny" && e.source === "192.168.10.10" && e.wildcard === "0.0.0.0",
          );
          const permit = acl.findIndex(
            (e) => e.action === "permit" && e.wildcard === "255.255.255.255",
          );
          return deny >= 0 && permit > deny;
        },
      },
      {
        label: "ACL 1 interfeysga qo‘yilgan (ip access-group)",
        test: (lab) => !!byName(lab, "R1")?.ports.some((p) => p.aclIn === "1" || p.aclOut === "1"),
      },
      {
        label: "PC-A dan serverga ping o‘tmaydi",
        test: (lab) =>
          !!byName(lab, "R1")?.acls?.["1"]?.length &&
          !pings(lab, byName(lab, "PC-A"), "192.168.20.10"),
      },
      {
        label: "PC-B dan serverga ping o‘tadi",
        test: (lab) => pings(lab, byName(lab, "PC-B"), "192.168.20.10"),
      },
    ],
  },
  {
    id: "ospf",
    lessonId: "net-ospf",
    title: "OSPF: routerlar yo‘lni o‘zi topadi",
    intro:
      "Uch filial ketma-ket ulangan. Har routerga statik marshrut yozish o‘rniga OSPF yoqing — ular yo‘llarni bir-biriga o‘zi aytadi.",
    lesson: [
      read(
        "Statik marshrut kichik tarmoqda yaxshi. Router ko‘paysa, har biriga qo‘lda yozish qiyin va xato ko‘payadi.",
        "Static routes suit small networks. With more routers, typing them everywhere gets slow and error-prone.",
      ),
      read(
        "OSPF — dinamik marshrutlash protokoli. Qo‘shni routerlar tanishadi (neighbor) va o‘z tarmoqlarini bir-biriga e’lon qiladi.",
        "OSPF is a dynamic routing protocol: neighbouring routers meet and advertise their networks.",
      ),
      read(
        "network buyrug‘i qaysi interfeyslar OSPF da ishlashini aytadi. Wildcard — maskaning teskarisi: /24 uchun 0.0.0.255, /30 uchun 0.0.0.3.",
        "The network command picks the interfaces that run OSPF. The wildcard is the inverse mask.",
        "R1(config)#router ospf 1\nR1(config-router)#network 192.168.1.0 0.0.0.255 area 0\nR1(config-router)#network 10.0.0.0 0.0.0.3 area 0",
      ),
      read(
        "show ip ospf neighbor qo‘shnilarni, show ip route esa O belgili o‘rganilgan yo‘llarni ko‘rsatadi.",
        "show ip ospf neighbor lists neighbours; show ip route marks learned routes with O.",
      ),
      quiz(
        [
          "255.255.255.252 maskasi uchun wildcard qaysi?",
          "Which wildcard matches the mask 255.255.255.252?",
        ],
        ["0.0.0.3", "0.0.0.252", "255.255.255.3"],
        0,
        ["255 − 252 = 3, demak 0.0.0.3.", "255 − 252 = 3, so 0.0.0.3."],
      ),
    ],
    steps: [
      "R1 da: router ospf 1, network 192.168.1.0 0.0.0.255 area 0, network 10.0.0.0 0.0.0.3 area 0, end.",
      "R2 da: router ospf 1, network 10.0.0.0 0.0.0.3 area 0, network 10.0.0.4 0.0.0.3 area 0, end.",
      "R3 da: router ospf 1, network 10.0.0.4 0.0.0.3 area 0, network 192.168.3.0 0.0.0.255 area 0, end.",
      "R2 da: show ip ospf neighbor. R1 da: show ip route",
      "PC-A dan: ping 192.168.3.10",
    ],
    table: [
      ["Qurilma", "Interfeys", "IP manzil", "Shlyuz"],
      ["R1", "G0/0", "192.168.1.1 /24", "—"],
      ["R1", "G0/1", "10.0.0.1 /30", "—"],
      ["R2", "G0/0", "10.0.0.2 /30", "—"],
      ["R2", "G0/1", "10.0.0.5 /30", "—"],
      ["R3", "G0/0", "10.0.0.6 /30", "—"],
      ["R3", "G0/1", "192.168.3.1 /24", "—"],
      ["PC-A", "Fa0", "192.168.1.10 /24", "192.168.1.1"],
      ["PC-B", "Fa0", "192.168.3.10 /24", "192.168.3.1"],
    ],
    starter: () => {
      let lab = build(
        [
          ["router", "R1", 180, 130],
          ["router", "R2", 450, 130],
          ["router", "R3", 720, 130],
          ["switch", "S1", 180, 300],
          ["switch", "S3", 720, 300],
          ["pc", "PC-A", 180, 460],
          ["pc", "PC-B", 720, 460],
        ],
        [
          ["R1", "S1"],
          ["R1", "R2"],
          ["R2", "R3"],
          ["R3", "S3"],
          ["S1", "PC-A"],
          ["S3", "PC-B"],
        ],
      );
      const net = "255.255.255.252";
      lab = set(lab, "R1", portAt("G0/0", "192.168.1.1", "255.255.255.0"));
      lab = set(lab, "R1", portAt("G0/1", "10.0.0.1", net));
      lab = set(lab, "R2", portAt("G0/0", "10.0.0.2", net));
      lab = set(lab, "R2", portAt("G0/1", "10.0.0.5", net));
      lab = set(lab, "R3", portAt("G0/0", "10.0.0.6", net));
      lab = set(lab, "R3", portAt("G0/1", "192.168.3.1", "255.255.255.0"));
      lab = set(lab, "PC-A", hostAt("192.168.1.10", "255.255.255.0", "192.168.1.1"));
      return set(lab, "PC-B", hostAt("192.168.3.10", "255.255.255.0", "192.168.3.1"));
    },
    checks: [
      {
        label: "R2 ning ikki OSPF qo‘shnisi bor (R1 va R3)",
        test: (lab) => {
          const r2 = byName(lab, "R2");
          return !!r2 && ospfNeighbors(lab, r2).length === 2;
        },
      },
      {
        label: "R1 192.168.3.0/24 ni OSPF orqali o‘rgangan",
        test: (lab) => {
          const r1 = byName(lab, "R1");
          return !!r1 && ospfRoutes(lab, r1).some((r) => r.network === "192.168.3.0");
        },
      },
      {
        label: "R3 192.168.1.0/24 ni OSPF orqali o‘rgangan",
        test: (lab) => {
          const r3 = byName(lab, "R3");
          return !!r3 && ospfRoutes(lab, r3).some((r) => r.network === "192.168.1.0");
        },
      },
      {
        label: "PC-A dan PC-B ga ping o‘tadi",
        test: (lab) => pings(lab, byName(lab, "PC-A"), "192.168.3.10"),
      },
    ],
  },
  {
    id: "fault-office",
    title: "Nosozlik: ofis serverga chiqa olmayapti",
    lessonId: "net-troubleshoot",
    intro:
      "Kecha hammasi ishlardi. Bugun PC-A ham, PC-B ham serverga ping qila olmayapti. Ikki xil sabab bor — ikkalasini toping.",
    lesson: method(
      read(
        "Routerda show ip interface brief har portning holatini ko‘rsatadi. “administratively down” — port shutdown bilan o‘chirilgan.",
        "On a router, show ip interface brief lists each port's state. “administratively down” means someone ran shutdown.",
        "R1#show ip interface brief\nGigabitEthernet0/1  192.168.2.1  YES manual administratively down down",
      ),
      quiz(
        [
          "PC-B o‘z shlyuziga ping qila olmaydi, PC-A esa qila oladi. Avval nimani tekshirasiz?",
          "PC-B cannot ping its gateway but PC-A can. What do you check first?",
        ],
        ["Serverning maskasi", "PC-B ning shlyuz sozlamasi", "R1 dagi statik marshrut"],
        1,
        [
          "Muammo faqat bitta kompyuterda — demak avval uning o‘z sozlamalari.",
          "Only one computer fails, so start with its own settings.",
        ],
      ),
    ),
    steps: [
      "PC-A dan serverga ping qiling: ping 192.168.2.10. Maslahat qatorini o‘qing.",
      "R1 da: enable, show ip interface brief. O‘chiq port bormi?",
      "PC-B da: ipconfig. Shlyuz manzilini jadval bilan solishtiring.",
      "Ikkala sababni tuzatib, ikkala kompyuterdan serverga ping qiling.",
    ],
    table: [
      ["Qurilma", "Interfeys", "IP manzil", "Shlyuz"],
      ["R1", "G0/0", "192.168.1.1 /24", "—"],
      ["R1", "G0/1", "192.168.2.1 /24", "—"],
      ["PC-A", "Fa0", "192.168.1.10 /24", "192.168.1.1"],
      ["PC-B", "Fa0", "192.168.1.11 /24", "192.168.1.1"],
      ["Server", "Fa0", "192.168.2.10 /24", "192.168.2.1"],
    ],
    starter: () => {
      let lab = build(
        [
          ["router", "R1", 450, 100],
          ["switch", "S1", 250, 270],
          ["switch", "S2", 650, 270],
          ["pc", "PC-A", 150, 440],
          ["pc", "PC-B", 350, 440],
          ["server", "Server", 650, 440],
        ],
        [
          ["R1", "S1"],
          ["R1", "S2"],
          ["S1", "PC-A"],
          ["S1", "PC-B"],
          ["S2", "Server"],
        ],
      );
      lab = set(lab, "R1", portAt("G0/0", "192.168.1.1", "255.255.255.0"));
      lab = set(lab, "R1", portAt("G0/1", "192.168.2.1", "255.255.255.0"));
      lab = set(lab, "R1", portOff("G0/1"));
      lab = set(lab, "PC-A", hostAt("192.168.1.10", "255.255.255.0", "192.168.1.1"));
      // Planted fault: a gateway that no device owns.
      lab = set(lab, "PC-B", hostAt("192.168.1.11", "255.255.255.0", "192.168.1.254"));
      return set(lab, "Server", hostAt("192.168.2.10", "255.255.255.0", "192.168.2.1"));
    },
    checks: [
      {
        label: "R1 ning server tomondagi porti ishlayapti",
        test: (lab) => !!byName(lab, "R1")?.ports.find((p) => p.name === "G0/1")?.up,
      },
      {
        label: "PC-A dan serverga ping o‘tadi",
        test: (lab) => pings(lab, byName(lab, "PC-A"), "192.168.2.10"),
      },
      {
        label: "PC-B dan serverga ping o‘tadi",
        test: (lab) => pings(lab, byName(lab, "PC-B"), "192.168.2.10"),
      },
    ],
  },
  {
    id: "fault-vlan",
    title: "Nosozlik: buxgalteriya ajralib qoldi",
    lessonId: "net-troubleshoot",
    intro:
      "Router-on-a-stick sozlangan, lekin sotuvdagi PC-A buxgalteriyadagi PC-B ga yeta olmayapti. Kommutatorda ham, routerda ham xato bor.",
    lesson: method(
      read(
        "VLAN muammosida uch joyni tekshiring: port to‘g‘ri VLAN dami (show vlan brief), routerga qaragan port trunkmi (show interfaces trunk), subinterfeysda dot1Q raqami to‘g‘rimi (show running-config).",
        "For VLAN faults check three places: the port's VLAN, the trunk towards the router, and the dot1Q number on the subinterface.",
      ),
      quiz(
        [
          "show interfaces trunk hech narsa ko‘rsatmadi. Bu nimani anglatadi?",
          "show interfaces trunk prints nothing. What does that mean?",
        ],
        ["Trunk port yo‘q", "Hamma VLAN ishlayapti", "Router o‘chiq"],
        0,
        [
          "Bo‘sh natija — kommutatorda ishlayotgan trunk yo‘q, VLAN lar routerga yetmaydi.",
          "An empty result means no working trunk, so the VLANs never reach the router.",
        ],
      ),
    ),
    steps: [
      "PC-A dan: ping 192.168.20.10. Keyin o‘z shlyuzi 192.168.10.1 ga ping qiling.",
      "S1 da: enable, show vlan brief, show interfaces trunk. Jadval bilan solishtiring.",
      "R1 da: enable, show running-config. G0/0.20 dagi dot1Q raqamiga qarang.",
      "Uchala xatoni tuzating va PC-A dan PC-B ga ping qiling.",
    ],
    table: [
      ["Qurilma", "Interfeys", "IP manzil", "Shlyuz / VLAN"],
      ["R1", "G0/0.10", "192.168.10.1 /24", "VLAN 10"],
      ["R1", "G0/0.20", "192.168.20.1 /24", "VLAN 20"],
      ["S1", "Fa0/3", "—", "trunk (R1 ga)"],
      ["PC-A", "S1 Fa0/1", "192.168.10.10 /24", "192.168.10.1"],
      ["PC-B", "S1 Fa0/2", "192.168.20.10 /24", "192.168.20.1"],
    ],
    starter: () => {
      let lab = build(
        [
          ["router", "R1", 450, 100],
          ["switch", "S1", 450, 270],
          ["pc", "PC-A", 250, 440],
          ["pc", "PC-B", 650, 440],
        ],
        [
          ["S1", "PC-A"],
          ["S1", "PC-B"],
          ["S1", "R1"],
        ],
      );
      // Planted faults: PC-B's port in VLAN 30 and Fa0/3 left as an access port.
      lab = set(
        lab,
        "S1",
        access({ "Fa0/1": 10, "Fa0/2": 30 }, { 10: "SOTUV", 20: "BUXGALTERIYA", 30: "MEHMON" }),
      );
      lab = set(lab, "R1", (d) => ({
        ...d,
        ports: [
          ...d.ports.map((p) => (p.name === "G0/0" ? { ...p, up: true } : p)),
          { name: "G0/0.10", up: true, dot1q: 10, ip: "192.168.10.1", mask: "255.255.255.0" },
          // Planted fault: the wrong VLAN tag.
          { name: "G0/0.20", up: true, dot1q: 21, ip: "192.168.20.1", mask: "255.255.255.0" },
        ],
      }));
      lab = set(lab, "PC-A", hostAt("192.168.10.10", "255.255.255.0", "192.168.10.1"));
      return set(lab, "PC-B", hostAt("192.168.20.10", "255.255.255.0", "192.168.20.1"));
    },
    checks: [
      {
        label: "PC-B ning porti Fa0/2 — VLAN 20",
        test: (lab) => byName(lab, "S1")?.ports.find((p) => p.name === "Fa0/2")?.vlan === 20,
      },
      {
        label: "S1 Fa0/3 — trunk",
        test: (lab) => byName(lab, "S1")?.ports.find((p) => p.name === "Fa0/3")?.mode === "trunk",
      },
      {
        label: "R1 G0/0.20 — dot1Q 20",
        test: (lab) => byName(lab, "R1")?.ports.find((p) => p.name === "G0/0.20")?.dot1q === 20,
      },
      {
        label: "PC-A dan PC-B ga ping o‘tadi",
        test: (lab) => pings(lab, byName(lab, "PC-A"), "192.168.20.10"),
      },
    ],
  },
  {
    id: "fault-routing",
    title: "Nosozlik: filiallar bir-birini ko‘rmayapti",
    lessonId: "net-troubleshoot",
    intro:
      "Ikki filial statik marshrut bilan ulangan edi. Kimdir marshrutlarni o‘zgartirdi va endi PC-A dan PC-B ga ping o‘tmayapti.",
    lesson: method(
      read(
        "show ip route da har S qatorini tekshiring: tarmoq manzili to‘g‘rimi, keyingi hop qo‘shni routerning haqiqiy manzilimi.",
        "In show ip route, check each S line: is the network right, and is the next hop the neighbour's real address?",
        "R1#show ip route\nS    192.168.3.0/24 [1/0] via 10.0.0.2",
      ),
      quiz(
        [
          "Maslahat: “Javob qaytmadi”. So‘rov yetdi, javob kelmadi. Qaysi router xato?",
          "Hint: “no reply returned”. The request arrived but no reply came. Which router is wrong?",
        ],
        ["So‘rov yuborgan tomondagi", "Javob qaytaradigan tomondagi", "Ikkalasi ham to‘g‘ri"],
        1,
        [
          "So‘rov yetgan bo‘lsa, borish yo‘li bor. Qaytish yo‘li — javob beradigan tomondagi routerda.",
          "If the request arrived, the way there works. The way back lives on the replying side's router.",
        ],
      ),
    ),
    steps: [
      "PC-A dan: ping 192.168.2.10. Maslahat qatorini o‘qing.",
      "R1 da: enable, show ip route. 192.168.2.0 ga yo‘l bormi?",
      "R2 da: enable, show ip route. Keyingi hop R1 ning manzilimi (jadvalga qarang)?",
      "Noto‘g‘ri marshrutni no ip route bilan o‘chirib, to‘g‘risini yozing. Ping qiling.",
    ],
    table: [
      ["Qurilma", "Interfeys", "IP manzil", "Shlyuz"],
      ["R1", "G0/0", "192.168.1.1 /24", "—"],
      ["R1", "G0/1", "10.0.0.1 /30", "—"],
      ["R2", "G0/0", "192.168.2.1 /24", "—"],
      ["R2", "G0/1", "10.0.0.2 /30", "—"],
      ["PC-A", "Fa0", "192.168.1.10 /24", "192.168.1.1"],
      ["PC-B", "Fa0", "192.168.2.10 /24", "192.168.2.1"],
    ],
    starter: () => {
      const lab = taskById("static-routing")!.starter();
      const mask = "255.255.255.0";
      // Planted faults: a route to the wrong network on R1 and a wrong next hop on R2.
      const withR1 = set(lab, "R1", (d) => ({
        ...d,
        routes: [{ network: "192.168.3.0", mask, via: "10.0.0.2" }],
      }));
      return set(withR1, "R2", (d) => ({
        ...d,
        routes: [{ network: "192.168.1.0", mask, via: "10.0.0.3" }],
      }));
    },
    checks: [
      {
        label: "PC-A dan PC-B ga ping o‘tadi",
        test: (lab) => pings(lab, byName(lab, "PC-A"), "192.168.2.10"),
      },
      {
        label: "PC-B dan PC-A ga ping o‘tadi",
        test: (lab) => pings(lab, byName(lab, "PC-B"), "192.168.1.10"),
      },
      {
        label: "Noto‘g‘ri marshrutlar o‘chirilgan",
        test: (lab) =>
          !byName(lab, "R1")?.routes?.some((r) => r.network === "192.168.3.0") &&
          !byName(lab, "R2")?.routes?.some((r) => r.via === "10.0.0.3"),
      },
    ],
  },
];

export const taskById = (id: string) => labTasks.find((task) => task.id === id);
export const tasksForLesson = (lessonId: string) =>
  labTasks.filter((task) => task.lessonId === lessonId);
