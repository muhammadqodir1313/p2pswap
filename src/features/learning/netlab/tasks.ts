/**
 * Lab tasks for network practicals 1–3 (docs/network-lab/). Each check reads only the lab
 * state, so progress is recomputed after every change. Formative: no grade, no XP.
 */
import {
  addressOf,
  configSaved,
  connect,
  createDevice,
  isHost,
  ping,
  type Device,
  type Kind,
  type Lab,
} from "./model.ts";

export type Check = { label: string; test: (lab: Lab) => boolean };
export type LabTask = {
  id: string;
  title: string;
  /** The networks lesson this task follows. */
  lessonId: string;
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
    intro:
      "Kommutatorga nom, parol va boshqaruv manzili bering. Hammasi buyruq satrida, xuddi haqiqiy Cisco qurilmasidagidek.",
    steps: [
      "SW1 ni tanlang va “Buyruq satri”ni oching. enable, so‘ng configure terminal yozing.",
      "hostname SW1 — nom. enable secret cisco — imtiyozli rejim paroli.",
      "banner motd #Faqat ruxsat etilganlar#  — kirishdagi ogohlantirish.",
      "line console 0, keyin password class va login. So‘ng exit.",
      "interface vlan 1, ip address 192.168.1.2 255.255.255.0, no shutdown, end.",
      "copy running-config startup-config — sozlamani saqlang. PC0 dan ping 192.168.1.2 qiling.",
    ],
    table: [
      ["Qurilma", "Interfeys", "IP manzil", "Maska"],
      ["SW1", "Vlan1", "192.168.1.2", "255.255.255.0"],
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
      { label: "Kommutator nomi SW1", test: (lab) => !!byName(lab, "SW1") },
      { label: "enable secret parol o‘rnatilgan", test: (lab) => !!byName(lab, "SW1")?.secret },
      { label: "banner motd yozilgan", test: (lab) => !!byName(lab, "SW1")?.banner },
      {
        label: "Konsolga parol va login qo‘yilgan",
        test: (lab) => !!byName(lab, "SW1")?.consolePassword && !!byName(lab, "SW1")?.consoleLogin,
      },
      {
        label: "Vlan1: 192.168.1.2/24 va yoqilgan",
        test: (lab) => {
          const svi = byName(lab, "SW1")?.svi;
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
          const sw = byName(lab, "SW1");
          return !!sw && configSaved(sw);
        },
      },
    ],
  },
  {
    id: "ip-addressing",
    title: "IP manzillash: ikki tarmoqni ulash",
    lessonId: "net-ipv4-subnet",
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
          ["switch", "SW-A", 230, 270],
          ["switch", "SW-B", 670, 270],
          ["pc", "PC-A", 230, 440],
          ["pc", "PC-B", 670, 440],
        ],
        [
          ["R1", "SW-A"],
          ["R1", "SW-B"],
          ["SW-A", "PC-A"],
          ["SW-B", "PC-B"],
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
];

export const taskById = (id: string) => labTasks.find((task) => task.id === id);
export const taskForLesson = (lessonId: string) =>
  labTasks.find((task) => task.lessonId === lessonId);
