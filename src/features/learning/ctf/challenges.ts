// Cybersecurity CTF challenges (docs/cyber-ctf/). All set in the fictional Nur learning centre;
// every address is from the documentation ranges (RFC 5737) or private. The server holds only
// flag hashes (functions/src/learning/ctf.ts). Secrets in artifacts are stored as Base64 so the
// flag is not plain text in this public source; decoding them is part of the exercise anyway.

export type CtfCategory = "crypto" | "forensics" | "web" | "traffic";

export type Packet = {
  no: number;
  time: string;
  src: string;
  dst: string;
  proto: string;
  info: string;
  /** Full packet text, Base64. */
  detail64?: string;
};

export type Artifact =
  | { kind: "text"; label: string; body: string }
  | { kind: "source"; html64: string }
  | { kind: "cookie"; flag64: string }
  | { kind: "packets"; packets: Packet[] };

export type CtfChallenge = {
  id: string;
  category: CtfCategory;
  title: string;
  points: number;
  /** Cyber course lesson that links here. */
  lessonId: string;
  story: string;
  task: string;
  hint: string;
  artifact: Artifact;
  /** Shows the decoding tools panel. */
  tools: boolean;
};

export const categoryNames: Record<CtfCategory, string> = {
  crypto: "Kriptografiya",
  forensics: "Forensika va loglar",
  web: "Veb",
  traffic: "Tarmoq trafigi",
};

const log = (time: string, line: string) => `Dec 11 ${time} jurnal sshd[2210]: ${line}`;
const failed = (time: string, user: string, ip: string, port: number) =>
  log(time, `Failed password for ${user} from ${ip} port ${port} ssh2`);

const authLog = [
  log("08:02:11", "Accepted password for ustoz from 10.0.0.12 port 50110 ssh2"),
  failed("09:15:40", "ustoz", "10.0.0.15", 50402),
  log("09:15:52", "Accepted password for ustoz from 10.0.0.15 port 50403 ssh2"),
  failed("23:10:03", "admin", "198.51.100.9", 41200),
  failed("23:10:07", "admin", "198.51.100.9", 41201),
  failed("23:10:12", "root", "198.51.100.9", 41202),
  ...["admin", "root", "admin", "test", "kassir", "admin", "direktor", "kassir", "root"].map(
    (user, index) =>
      failed(
        `01:58:${String(10 + index * 3).padStart(2, "0")}`,
        user,
        "203.0.113.77",
        51022 + index,
      ),
  ),
  failed("01:58:40", "kassir", "203.0.113.77", 51031),
  failed("01:58:43", "kassir", "203.0.113.77", 51032),
  log("01:58:47", "Accepted password for kassir from 203.0.113.77 port 51033 ssh2"),
  log("01:59:02", "pam_unix(sshd:session): session opened for user kassir"),
  log("02:14:30", "pam_unix(sshd:session): session closed for user kassir"),
  log("08:05:19", "Accepted password for ustoz from 10.0.0.12 port 50190 ssh2"),
].join("\n");

const scanPorts = [21, 22, 23, 25, 80, 110, 143, 443, 3306, 8080];
const openPorts = new Set([22, 80, 443]);
const scanPackets: Packet[] = [
  {
    no: 1,
    time: "0.000",
    src: "10.0.0.12",
    dst: "10.0.0.5",
    proto: "TCP",
    info: "51500 → 443 [SYN]",
  },
  {
    no: 2,
    time: "0.001",
    src: "10.0.0.5",
    dst: "10.0.0.12",
    proto: "TCP",
    info: "443 → 51500 [SYN, ACK]",
  },
  { no: 3, time: "0.002", src: "10.0.0.12", dst: "10.0.0.5", proto: "TLS", info: "Client Hello" },
  ...scanPorts.flatMap((port, index): Packet[] => [
    {
      no: 4 + index * 2,
      time: (1.2 + index * 0.01).toFixed(3),
      src: "198.51.100.23",
      dst: "10.0.0.5",
      proto: "TCP",
      info: `40001 → ${port} [SYN]`,
    },
    {
      no: 5 + index * 2,
      time: (1.205 + index * 0.01).toFixed(3),
      src: "10.0.0.5",
      dst: "198.51.100.23",
      proto: "TCP",
      info: openPorts.has(port) ? `${port} → 40001 [SYN, ACK]` : `${port} → 40001 [RST, ACK]`,
    },
  ]),
  {
    no: 24,
    time: "2.010",
    src: "10.0.0.12",
    dst: "10.0.0.5",
    proto: "TLS",
    info: "Application Data",
  },
];

const loginPackets: Packet[] = [
  {
    no: 1,
    time: "0.000",
    src: "10.0.0.31",
    dst: "10.0.0.1",
    proto: "DNS",
    info: "Standard query A jurnal.nur.example",
  },
  {
    no: 2,
    time: "0.004",
    src: "10.0.0.1",
    dst: "10.0.0.31",
    proto: "DNS",
    info: "Standard query response A 10.0.0.5",
  },
  {
    no: 3,
    time: "0.010",
    src: "10.0.0.31",
    dst: "10.0.0.5",
    proto: "TCP",
    info: "52810 → 80 [SYN]",
  },
  {
    no: 4,
    time: "0.011",
    src: "10.0.0.5",
    dst: "10.0.0.31",
    proto: "TCP",
    info: "80 → 52810 [SYN, ACK]",
  },
  {
    no: 5,
    time: "0.012",
    src: "10.0.0.31",
    dst: "10.0.0.5",
    proto: "TCP",
    info: "52810 → 80 [ACK]",
  },
  {
    no: 6,
    time: "0.013",
    src: "10.0.0.31",
    dst: "10.0.0.5",
    proto: "HTTP",
    info: "GET /login HTTP/1.1",
    detail64:
      "R0VUIC9sb2dpbiBIVFRQLzEuMQpIb3N0OiBqdXJuYWwubnVyLmV4YW1wbGUKVXNlci1BZ2VudDogTW96aWxsYS81LjA=",
  },
  {
    no: 7,
    time: "0.020",
    src: "10.0.0.5",
    dst: "10.0.0.31",
    proto: "HTTP",
    info: "HTTP/1.1 200 OK (text/html)",
  },
  {
    no: 8,
    time: "4.512",
    src: "10.0.0.31",
    dst: "10.0.0.5",
    proto: "HTTP",
    info: "POST /login HTTP/1.1 (application/x-www-form-urlencoded)",
    detail64:
      "UE9TVCAvbG9naW4gSFRUUC8xLjEKSG9zdDoganVybmFsLm51ci5leGFtcGxlClVzZXItQWdlbnQ6IE1vemlsbGEvNS4wCkNvbnRlbnQtVHlwZTogYXBwbGljYXRpb24veC13d3ctZm9ybS11cmxlbmNvZGVkCkNvbnRlbnQtTGVuZ3RoOiAzNwoKbG9naW49dXN0b3omcGFyb2w9UFN7aHR0cF9vY2hpcV9tYXRufQ==",
  },
  {
    no: 9,
    time: "4.520",
    src: "10.0.0.5",
    dst: "10.0.0.31",
    proto: "HTTP",
    info: "HTTP/1.1 302 Found",
  },
  {
    no: 10,
    time: "5.002",
    src: "10.0.0.31",
    dst: "10.0.0.7",
    proto: "TLS",
    info: "Client Hello (bank.example)",
  },
  {
    no: 11,
    time: "5.040",
    src: "10.0.0.7",
    dst: "10.0.0.31",
    proto: "TLS",
    info: "Application Data",
  },
];

export const ctfChallenges: CtfChallenge[] = [
  {
    id: "crypto-base64",
    category: "crypto",
    title: "Doskadagi eslatma",
    points: 100,
    lessonId: "cyber-passwords",
    story:
      "Nur markazining administratori parollarni “yashirish” uchun ularni g‘alati ko‘rinishda doskaga yozib qo‘ygan. U buni shifr deb o‘ylaydi.",
    task: "Eslatmani o‘qing va undagi kalitni toping.",
    hint: "Oxiridagi “=” belgilari Base64 kodlashga xos. Kodlash shifr emas: kalitsiz ochiladi.",
    artifact: {
      kind: "text",
      label: "Doskadagi yozuv",
      body: "V2ktRmkgcGFyb2xpOiBOdXJNYXJrYXoyMDI2LiBBZG1pbiBwYW5lbCBrYWxpdGk6IFBTe2Jhc2U2NF9zaGlmcl9lbWFzfQ==",
    },
    tools: true,
  },
  {
    id: "crypto-caesar",
    category: "crypto",
    title: "Qadimgi usul",
    points: 150,
    lessonId: "cyber-what-is",
    story:
      "Ikki xodim yozishmani maxfiy saqlash uchun har bir harfni alifboda bir necha o‘rin suradi. Siz ularning xatini topdingiz.",
    task: "Xatni oching va kalitni toping.",
    hint: "Bu Sezar shifri. “SV{” aslida “PS{” bo‘lishi kerak: harflar necha o‘rin surilganini hisoblang.",
    artifact: {
      kind: "text",
      label: "Topilgan xat",
      body: "Huwdjd vrdw ehvkgd vhuyhu arqdvlgd xfkudvkdplc. Ndolw: SV{vhcdu_ndolwl_xfk}",
    },
    tools: true,
  },
  {
    id: "logs-bruteforce",
    category: "forensics",
    title: "Tunda kim kirdi?",
    points: 150,
    lessonId: "cyber-incident",
    story: "Ertalab jurnal serveridagi ma’lumotlar o‘zgargan chiqdi. Sizga kirishlar logi berildi.",
    task: "Qaysi IP manzildan va qaysi hisobga muvaffaqiyatli kirilgan? Flag ko‘rinishi: PS{ip_hisob}, masalan PS{10.0.0.1_ustoz}.",
    hint: "Bir manzildan ketma-ket ko‘p “Failed password” keyin “Accepted password” — bu parol terish hujumi belgisi.",
    artifact: { kind: "text", label: "auth.log", body: authLog },
    tools: false,
  },
  {
    id: "forensics-metadata",
    category: "forensics",
    title: "Rasm nima deydi?",
    points: 200,
    lessonId: "cyber-privacy",
    story:
      "Ijtimoiy tarmoqqa dars jadvali rasmi joylandi. Rasm bilan birga uning metama’lumotlari ham chiqib ketgan.",
    task: "Metama’lumotlardan yashirin kalitni toping.",
    hint: "“Izoh” maydonidagi yozuv faqat 0–9 va a–f belgilaridan iborat: bu hex. Uni matnga o‘giring.",
    artifact: {
      kind: "text",
      label: "dars-jadvali.jpg — metama’lumotlar",
      body: [
        "Fayl nomi:   dars-jadvali.jpg",
        "Hajmi:       482 KB",
        "O‘lcham:     1920 × 1080",
        "Qurilma:     Telefon (DEMO)",
        "Sana:        2026:12:10 18:42:07",
        "GPS:         41.3111 N, 69.2797 E",
        "Muallif:     kassir",
        "Izoh:        50537b6d657461646174615f67617069726164697d",
      ].join("\n"),
    },
    tools: true,
  },
  {
    id: "web-source",
    category: "web",
    title: "Sahifa ortida",
    points: 100,
    lessonId: "cyber-access",
    story:
      "Markazning jurnal sayti kirish sahifasida dasturchi nimanidir unutib qoldirgan. Sahifaning o‘zida hech narsa ko‘rinmaydi.",
    task: "Sahifa kodini ko‘ring va kalitni toping.",
    hint: "HTML izohlari (<!-- … -->) sahifada ko‘rinmaydi, lekin kodni ochgan har kim ularni o‘qiydi.",
    artifact: {
      kind: "source",
      html64:
        "PCFkb2N0eXBlIGh0bWw+CjxodG1sIGxhbmc9InV6Ij4KPGhlYWQ+PG1ldGEgY2hhcnNldD0idXRmLTgiPjx0aXRsZT5OdXIgbWFya2F6aSDigJQgS2lyaXNoPC90aXRsZT48L2hlYWQ+Cjxib2R5IHN0eWxlPSJmb250LWZhbWlseTpzYW5zLXNlcmlmO3BhZGRpbmc6MjRweDtiYWNrZ3JvdW5kOiNmNmY2ZjM7Y29sb3I6IzFiMWIxYiI+CiAgPGgxIHN0eWxlPSJmb250LXNpemU6MjJweCI+TnVyIG/igJhxdXYgbWFya2F6aSDCtyBKdXJuYWw8L2gxPgogIDxmb3JtIHN0eWxlPSJkaXNwbGF5OmdyaWQ7Z2FwOjEwcHg7bWF4LXdpZHRoOjI2MHB4Ij4KICAgIDxsYWJlbD5Mb2dpbiA8aW5wdXQgbmFtZT0ibG9naW4iPjwvbGFiZWw+CiAgICA8bGFiZWw+UGFyb2wgPGlucHV0IG5hbWU9InBhcm9sIiB0eXBlPSJwYXNzd29yZCI+PC9sYWJlbD4KICAgIDxidXR0b24gdHlwZT0iYnV0dG9uIj5LaXJpc2g8L2J1dHRvbj4KICA8L2Zvcm0+CiAgPCEtLSBUT0RPOiBzaW5vdiBoaXNvYmluaSBv4oCYY2hpcmlzaCBrZXJhay4gS2FsaXQ6IFBTe2l6b2hsYXJfaGFtX2tvcmluYWRpfSAtLT4KPC9ib2R5Pgo8L2h0bWw+",
    },
    tools: false,
  },
  {
    id: "web-cookie",
    category: "web",
    title: "Men administratorman",
    points: 200,
    lessonId: "cyber-access",
    story:
      "Baholar paneli foydalanuvchi kimligini brauzerdagi cookie’dan o‘qiydi. Siz oddiy o‘quvchi sifatida kirdingiz.",
    task: "Admin bo‘limini oching va u yerdagi kalitni toping.",
    hint: "Server rolni tekshirmayapti — brauzer nima desa, shunga ishonadi. “role” cookie’sini o‘zgartirib ko‘ring.",
    artifact: { kind: "cookie", flag64: "UFN7Y29va2llX2dhX2lzaG9ubWFuZ30=" },
    tools: false,
  },
  {
    id: "traffic-http-login",
    category: "traffic",
    title: "Ochiq kanal",
    points: 150,
    lessonId: "cyber-wifi",
    story:
      "Kafe Wi-Fi tarmog‘idagi trafik yozib olindi. Ustozlardan biri shu tarmoqdan jurnalga kirgan.",
    task: "Ustozning paroli nima edi? Parolning o‘zi flag.",
    hint: "Shifrlangan (TLS) paketlarni o‘qib bo‘lmaydi. Oddiy HTTP’da yuborilgan forma esa ochiq matn.",
    artifact: { kind: "packets", packets: loginPackets },
    tools: false,
  },
  {
    id: "traffic-scan",
    category: "traffic",
    title: "Eshiklarni taqillatish",
    points: 200,
    lessonId: "cyber-threats",
    story: "Server tunda bir xil manzildan ko‘plab ulanish so‘rovlarini oldi.",
    task: "Qaysi manzil portlarni skanerladi va nechta port ochiq chiqdi? Flag ko‘rinishi: PS{ip_son}.",
    hint: "Ochiq port SYN ga “SYN, ACK” bilan javob beradi, yopig‘i “RST” bilan.",
    artifact: { kind: "packets", packets: scanPackets },
    tools: false,
  },
];

export const challengeById = (id: string) => ctfChallenges.find((c) => c.id === id);
export const challengesForLesson = (lessonId: string) =>
  ctfChallenges.filter((c) => c.lessonId === lessonId);
