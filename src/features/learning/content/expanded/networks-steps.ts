import type { LessonStep } from "../course/types";

/**
 * Networks course in the step format (docs/networks-course-steps/). The published
 * lesson text and its server-checked question stay as they are; these steps come first.
 * Setting: the fictional Bog‘ library. Device names match the network lab (PC-A, S1, R1).
 */
export const networksSteps: Readonly<Record<string, readonly LessonStep[]>> = {
  "net-what-is": [
    {
      kind: "read",
      text: [
        "Kompyuter tarmog‘i — ma’lumot almashish uchun bog‘langan qurilmalar. Har bir qurilma tugun deb ataladi.",
        "A computer network is a set of devices linked to exchange data. Each device is called a node.",
      ],
    },
    {
      kind: "read",
      text: [
        "Tugunlarni kabel yoki radio to‘lqin (Wi-Fi) bog‘laydi. Kabel barqarorroq, Wi-Fi esa qulayroq.",
        "Nodes are linked by cable or by radio (Wi-Fi). Cable is steadier; Wi-Fi is more convenient.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Qaysi biri tugun emas?", "Which one is not a node?"],
      choices: [
        ["Printer", "A printer"],
        ["Noutbuk", "A laptop"],
        ["Kabel", "A cable"],
      ],
      answer: 2,
      why: [
        "Kabel — aloqa liniyasi. Tugun esa ma’lumot yuboradigan yoki qabul qiladigan qurilma.",
        "A cable is a link. A node is a device that sends or receives data.",
      ],
    },
    {
      kind: "read",
      text: [
        "Tarmoqning asosiy foydasi — umumiy resurs. Bog‘ kutubxonasidagi to‘rtta kompyuter bitta printer va bitta internet ulanishidan birga foydalanadi.",
        "The main benefit of a network is sharing. The four computers in the Bog‘ library share one printer and one internet connection.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Tarmoq bo‘lmasa, to‘rtta kompyuterga nechta printer kerak bo‘ladi?",
        "Without a network, how many printers would four computers need?",
      ],
      choices: ["1", "2", "4"],
      answer: 2,
      why: [
        "Har bir kompyuter o‘z printeriga ulanishi kerak bo‘ladi — jami 4 ta.",
        "Each computer would need its own printer, so 4 in total.",
      ],
    },
    {
      kind: "read",
      text: [
        "Laboratoriyada kompyuter PC-A, PC-B deb nomlanadi. Ularni kabel bilan ulasangiz — bu sizning birinchi tarmog‘ingiz.",
        "In the lab, computers are named PC-A, PC-B. Link them with a cable and you have your first network.",
      ],
    },
  ],
  "net-lan-wan": [
    {
      kind: "read",
      text: [
        "LAN — mahalliy tarmoq. U bitta bino yoki xonani qamraydi va odatda bitta tashkilotga tegishli.",
        "A LAN is a local network. It covers one building or room and usually belongs to one organisation.",
      ],
    },
    {
      kind: "read",
      text: [
        "WAN — keng hududiy tarmoq. U shaharlar yoki mamlakatlar orasidagi uzoq masofani bog‘laydi, ko‘pincha provayder liniyalari orqali.",
        "A WAN is a wide area network. It links distant cities or countries, often over a provider's lines.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Kutubxonaning ikki qavatidagi kompyuterlar bitta tarmoqda. Bu qanday tarmoq?",
        "Computers on two floors of the library share one network. What kind is it?",
      ],
      choices: ["LAN", "WAN", ["Internet", "The internet"]],
      answer: 0,
      why: [
        "Bitta bino, bitta tashkilot — bu LAN.",
        "One building and one organisation make a LAN.",
      ],
    },
    {
      kind: "read",
      text: [
        "Internet — dunyo bo‘ylab millionlab tarmoqlarni umumiy qoidalar bilan bog‘laydigan tarmoqlar tarmog‘i.",
        "The internet is a network of networks: millions of networks joined by shared rules.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Toshkent va Samarqanddagi ikki filialni bog‘laydigan tarmoq qaysi?",
        "Which network links two branches in Tashkent and Samarkand?",
      ],
      choices: ["LAN", "WAN", ["Wi-Fi", "Wi-Fi"]],
      answer: 1,
      why: [
        "Shaharlar orasidagi uzoq masofani WAN bog‘laydi.",
        "A WAN links long distances between cities.",
      ],
    },
    {
      kind: "read",
      text: [
        "Bog‘ kutubxonasining LAN tarmog‘i provayder orqali internetga chiqadi. Keyingi darsda buni qaysi qurilma bajarishini ko‘rasiz.",
        "The Bog‘ library LAN reaches the internet through a provider. The next lesson shows which device does that.",
      ],
    },
  ],
  "net-devices": [
    {
      kind: "read",
      text: [
        "Kommutator (switch) bitta LAN ichidagi qurilmalarni bog‘laydi. U ma’lumotni faqat kerakli portga yuboradi.",
        "A switch links the devices inside one LAN. It sends data only to the port that needs it.",
      ],
    },
    {
      kind: "read",
      text: [
        "Marshrutizator (router) turli tarmoqlarni bog‘laydi, masalan kutubxona LAN tarmog‘ini va internetni. U paket uchun yo‘l tanlaydi.",
        "A router links different networks, such as the library LAN and the internet. It chooses a path for each packet.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Bitta xonadagi 10 ta kompyuterni bir-biriga ulash uchun nima kerak?",
        "What do you need to link 10 computers in one room?",
      ],
      choices: [
        ["Kommutator", "A switch"],
        ["Marshrutizator", "A router"],
        ["Provayder", "A provider"],
      ],
      answer: 0,
      why: [
        "Bitta LAN ichidagi qurilmalarni kommutator bog‘laydi.",
        "A switch links devices inside one LAN.",
      ],
    },
    {
      kind: "read",
      text: [
        "Kirish nuqtasi (access point) simsiz qurilmalarni simli tarmoqqa ulaydi. Uy routerlari ko‘pincha uchala vazifani bitta qutida bajaradi.",
        "An access point connects wireless devices to the wired network. Home routers often do all three jobs in one box.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Kutubxona LAN tarmog‘ini internet bilan qaysi qurilma bog‘laydi?",
        "Which device links the library LAN to the internet?",
      ],
      choices: [
        ["Kommutator", "A switch"],
        ["Marshrutizator", "A router"],
        ["Kirish nuqtasi", "An access point"],
      ],
      answer: 1,
      why: [
        "Ikki xil tarmoqni (LAN va internet) marshrutizator bog‘laydi.",
        "A router links two different networks, the LAN and the internet.",
      ],
    },
    {
      kind: "read",
      text: [
        "Laboratoriyada kommutator 2960-24TT (S1), marshrutizator 1941 (R1) deb ko‘rinadi. Endi ularni o‘zingiz ulab ko‘ring.",
        "In the lab the switch appears as 2960-24TT (S1) and the router as 1941 (R1). Now link them yourself.",
      ],
    },
  ],
  "net-osi": [
    {
      kind: "read",
      text: [
        "OSI modeli tarmoq aloqasini yetti qatlamga bo‘ladi. Har bir qatlam faqat o‘z vazifasini bajaradi va qo‘shni qatlamlarga tayanadi.",
        "The OSI model splits network communication into seven layers. Each layer does one job and relies on its neighbours.",
      ],
    },
    {
      kind: "read",
      text: [
        "Pastdan yuqoriga: 1 — fizik, 2 — kanal, 3 — tarmoq, 4 — transport, 5 — seans, 6 — taqdimot, 7 — ilova.",
        "From the bottom up: 1 physical, 2 data link, 3 network, 4 transport, 5 session, 6 presentation, 7 application.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Kabel uzilib qoldi. Bu qaysi qatlam muammosi?",
        "A cable is unplugged. Which layer has the problem?",
      ],
      choices: [
        ["1 — fizik", "1 — physical"],
        ["3 — tarmoq", "3 — network"],
        ["7 — ilova", "7 — application"],
      ],
      answer: 0,
      why: [
        "Kabel va Wi-Fi signali — 1-qatlam, fizik qatlam.",
        "Cables and the Wi-Fi signal are layer 1, the physical layer.",
      ],
    },
    {
      kind: "read",
      text: [
        "Kommutator 2-qatlamda MAC manzil bo‘yicha ishlaydi. Marshrutizator 3-qatlamda IP manzil bo‘yicha paketni yo‘naltiradi.",
        "A switch works at layer 2 with MAC addresses. A router works at layer 3 and forwards packets by IP address.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Kompyuterga noto‘g‘ri IP manzil yozilgan. Muammo qaysi qatlamda?",
        "A computer has a wrong IP address. Which layer has the problem?",
      ],
      choices: [
        ["2 — kanal", "2 — data link"],
        ["3 — tarmoq", "3 — network"],
        ["4 — transport", "4 — transport"],
      ],
      answer: 1,
      why: [
        "IP manzil 3-qatlamga, tarmoq qatlamiga tegishli.",
        "IP addresses belong to layer 3, the network layer.",
      ],
    },
    {
      kind: "read",
      text: [
        "Nosozlikni pastdan yuqoriga qidiring: avval kabel, keyin manzil, so‘ng xizmat. Shunda vaqt tejaladi.",
        "Troubleshoot from the bottom up: cable first, then the address, then the service. It saves time.",
      ],
    },
  ],
  "net-tcpip": [
    {
      kind: "read",
      text: [
        "Internet amalda TCP/IP modeli bilan ishlaydi. Unda to‘rtta qatlam bor: kanal, internet, transport va ilova.",
        "The internet actually runs on the TCP/IP model. It has four layers: link, internet, transport and application.",
      ],
    },
    {
      kind: "read",
      text: [
        "Moslik: kanal = OSI 1–2, internet = OSI 3, transport = OSI 4, ilova = OSI 5–7.",
        "Mapping: link = OSI 1–2, internet = OSI 3, transport = OSI 4, application = OSI 5–7.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "TCP/IP dagi ilova qatlami OSI ning qaysi qatlamlarini qamraydi?",
        "Which OSI layers does the TCP/IP application layer cover?",
      ],
      choices: ["1–2", "4", "5–7"],
      answer: 2,
      why: [
        "Ilova qatlami OSI ning seans, taqdimot va ilova qatlamlarini birlashtiradi.",
        "The application layer merges the OSI session, presentation and application layers.",
      ],
    },
    {
      kind: "read",
      text: [
        "Har qatlamning protokollari bor: ilova — HTTP, DNS, DHCP; transport — TCP, UDP; internet — IP; kanal — Ethernet, Wi-Fi.",
        "Each layer has its protocols: application — HTTP, DNS, DHCP; transport — TCP, UDP; internet — IP; link — Ethernet, Wi-Fi.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["UDP qaysi qatlamda ishlaydi?", "Which layer does UDP work at?"],
      choices: [
        ["Ilova", "Application"],
        ["Transport", "Transport"],
        ["Kanal", "Link"],
      ],
      answer: 1,
      why: [
        "TCP ham, UDP ham transport qatlamining protokollari.",
        "Both TCP and UDP are transport layer protocols.",
      ],
    },
    {
      kind: "read",
      text: [
        "OSI — tushuntirish uchun xarita. TCP/IP — haqiqiy protokollar to‘plami. Ikkalasini birga bilish foydali.",
        "OSI is a map for explaining. TCP/IP is the real protocol suite. Knowing both helps.",
      ],
    },
  ],
  "net-packets": [
    {
      kind: "read",
      text: [
        "Ma’lumot yuborilganda har qatlam unga o‘z sarlavhasini qo‘shadi. Bu inkapsulyatsiya deyiladi.",
        "When data is sent, each layer adds its own header. This is called encapsulation.",
      ],
    },
    {
      kind: "read",
      text: [
        "Transport qatlami portlar bilan segment yasaydi. Internet qatlami IP manzillar bilan paketga o‘raydi. Kanal qatlami MAC manzillar bilan kadrga joylaydi.",
        "Transport builds a segment with ports. Internet wraps it in a packet with IP addresses. Link puts it in a frame with MAC addresses.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["IP manzillar qaysi birlikka qo‘shiladi?", "Which unit gets the IP addresses?"],
      choices: [
        ["Segment", "Segment"],
        ["Paket", "Packet"],
        ["Kadr", "Frame"],
      ],
      answer: 1,
      why: [
        "Internet qatlami segmentni IP manzillar bilan paketga o‘raydi.",
        "The internet layer wraps the segment in a packet with IP addresses.",
      ],
    },
    {
      kind: "read",
      text: [
        "Qabul qiluvchi tomonda sarlavhalar teskari tartibda olinadi: avval kadr, keyin paket, so‘ng segment.",
        "On the receiving side headers come off in reverse: frame first, then packet, then segment.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Katta fayl tarmoqda qanday yuboriladi?",
        "How is a large file sent over a network?",
      ],
      choices: [
        ["Bitta ulkan paketda", "In one huge packet"],
        ["Ko‘plab kichik paketlarda", "In many small packets"],
        ["Faqat Wi-Fi orqali", "Only over Wi-Fi"],
      ],
      answer: 1,
      why: [
        "Katta fayl ko‘plab kichik paketlarga bo‘linadi va manzilda qayta yig‘iladi.",
        "A large file is split into many small packets and rebuilt at the destination.",
      ],
    },
    {
      kind: "read",
      text: [
        "Laboratoriyada ping yuborganingizda paket kabel bo‘ylab yurganini ko‘rasiz. Bu — kadr ichidagi paket.",
        "When you ping in the lab you see the packet move along the cable. That is a packet inside a frame.",
      ],
    },
  ],
  "net-mac-ip": [
    {
      kind: "read",
      text: [
        "MAC manzil — tarmoq kartasiga ishlab chiqarishda beriladigan 48 bitli identifikator. Masalan: 00:1A:2B:3C:4D:5E.",
        "A MAC address is a 48-bit identifier given to a network card at the factory. For example: 00:1A:2B:3C:4D:5E.",
      ],
    },
    {
      kind: "read",
      text: [
        "IP manzilni qurilmaga tarmoq beradi. U tarmoqlar orasida paketni yo‘naltirish uchun kerak. Masalan: 192.168.1.20.",
        "An IP address is given to a device by the network. It is used to forward packets between networks. For example: 192.168.1.20.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Bitta LAN ichida kadrni yetkazish uchun nima ishlatiladi?",
        "What is used to deliver a frame inside one LAN?",
      ],
      choices: [
        ["MAC manzil", "The MAC address"],
        ["IP manzil", "The IP address"],
        ["Port raqami", "The port number"],
      ],
      answer: 0,
      why: [
        "LAN ichida kommutator kadrni MAC manzil bo‘yicha yetkazadi (2-qatlam).",
        "Inside a LAN the switch delivers frames by MAC address (layer 2).",
      ],
    },
    {
      kind: "read",
      text: [
        "Noutbuk boshqa Wi-Fi ga ulanganda MAC manzili odatda o‘zgarmaydi, IP manzili esa o‘zgaradi.",
        "When a laptop joins another Wi-Fi, its MAC address usually stays the same and its IP address changes.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Noutbukni uydan kutubxonaga olib keldingiz. Nima o‘zgaradi?",
        "You bring a laptop from home to the library. What changes?",
      ],
      choices: [
        ["MAC manzil", "The MAC address"],
        ["IP manzil", "The IP address"],
        ["Ikkalasi ham o‘zgarmaydi", "Neither changes"],
      ],
      answer: 1,
      why: [
        "Yangi tarmoq yangi IP manzil beradi. MAC manzil kartaga bog‘langan.",
        "The new network gives a new IP address. The MAC address belongs to the card.",
      ],
    },
    {
      kind: "read",
      text: [
        "Laboratoriyada kompyuterga IP manzilni o‘zingiz berasiz: Sozlamalar yoki buyruq satri orqali.",
        "In the lab you give a computer its IP address yourself, in Settings or on the command line.",
      ],
    },
  ],
  "net-ipv4-subnet": [
    {
      kind: "read",
      text: [
        "IPv4 manzil 32 bitdan iborat va nuqta bilan ajratilgan to‘rtta sonda yoziladi. Har bir son 0 dan 255 gacha. Masalan: 192.168.1.20.",
        "An IPv4 address is 32 bits, written as four numbers separated by dots. Each number is 0 to 255. For example: 192.168.1.20.",
      ],
    },
    {
      kind: "read",
      text: [
        "Tarmoq niqobi qaysi bitlar tarmoqqa tegishli ekanini ko‘rsatadi. 255.255.255.0 = /24: 24 bit tarmoq, 8 bit xost.",
        "The subnet mask shows which bits belong to the network. 255.255.255.0 = /24: 24 network bits, 8 host bits.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "/24 tarmoqda qurilmalarga nechta manzil qoladi?",
        "How many addresses are left for devices in a /24 network?",
      ],
      choices: ["254", "255", "256"],
      answer: 0,
      why: [
        "256 tadan birinchisi tarmoq, oxirgisi keng tarqatish manzili. Qoladi 254.",
        "Of 256, the first is the network and the last is broadcast. 254 remain.",
      ],
    },
    {
      kind: "read",
      text: [
        "192.168.1.0 — tarmoq manzili, 192.168.1.255 — keng tarqatish manzili. Qurilmalar 192.168.1.1 dan 192.168.1.254 gacha.",
        "192.168.1.0 is the network address and 192.168.1.255 is broadcast. Devices use 192.168.1.1 to 192.168.1.254.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Qaysi manzilni kompyuterga berish mumkin? Niqob /24.",
        "Which address can be given to a computer? The mask is /24.",
      ],
      choices: ["192.168.1.0", "192.168.1.77", "192.168.1.255"],
      answer: 1,
      why: [
        ".0 tarmoqning o‘zi, .255 keng tarqatish uchun. .77 bo‘sh xost manzili.",
        ".0 is the network itself and .255 is broadcast. .77 is a free host address.",
      ],
    },
    {
      kind: "read",
      text: [
        "192.168.x.x, 10.x.x.x va 172.16–31.x.x — shaxsiy diapazonlar. Ular internetda to‘g‘ridan-to‘g‘ri yo‘naltirilmaydi.",
        "192.168.x.x, 10.x.x.x and 172.16–31.x.x are private ranges. They are not routed directly on the internet.",
      ],
    },
  ],
  "net-dhcp-dns": [
    {
      kind: "read",
      text: [
        "Qurilma tarmoqqa ulanganda DHCP serveri unga IP manzil, niqob, standart shlyuz va DNS server manzilini avtomatik beradi.",
        "When a device joins a network, a DHCP server gives it an IP address, mask, default gateway and DNS server automatically.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Standart shlyuz — bu qaysi qurilmaning manzili?",
        "The default gateway is the address of which device?",
      ],
      choices: [
        ["Kommutator", "The switch"],
        ["Marshrutizator", "The router"],
        ["Printer", "The printer"],
      ],
      answer: 1,
      why: [
        "Shlyuz — boshqa tarmoqlarga chiqish eshigi, ya’ni router manzili.",
        "The gateway is the way out to other networks: the router's address.",
      ],
    },
    {
      kind: "read",
      text: [
        "DNS odam eslay oladigan nomni IP manzilga aylantiradi. Brauzer avval DNS dan so‘raydi, keyin shu manzilga ulanadi. Masalan: katalog.example → 203.0.113.10.",
        "DNS turns a name people can remember into an IP address. The browser asks DNS first, then connects to that address. For example: katalog.example → 203.0.113.10.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "203.0.113.10 ga ping o‘tadi, katalog.example ga esa yo‘q. Nima ishlamayapti?",
        "Ping to 203.0.113.10 works but katalog.example does not. What is broken?",
      ],
      choices: ["DHCP", "DNS", ["Kabel", "The cable"]],
      answer: 1,
      why: [
        "Manzil bo‘yicha aloqa bor, demak faqat nomni manzilga aylantirish — DNS ishlamayapti.",
        "The address is reachable, so only name lookup — DNS — is failing.",
      ],
    },
    {
      kind: "read",
      text: [
        "DHCP tufayli foydalanuvchi hech narsani qo‘lda sozlamaydi. Printer va serverlarga esa odatda doimiy manzil beriladi.",
        "Thanks to DHCP users set nothing by hand. Printers and servers usually get a fixed address instead.",
      ],
    },
  ],
  "net-tcp-udp": [
    {
      kind: "read",
      text: [
        "TCP avval ulanish o‘rnatadi, har qism yetib kelganini tasdiqlaydi, yo‘qolganini qayta yuboradi va tartibni tiklaydi.",
        "TCP sets up a connection first, confirms each part arrived, resends lost parts and restores the order.",
      ],
    },
    {
      kind: "read",
      text: [
        "UDP ulanish o‘rnatmaydi va tasdiq kutmaydi. U yengilroq va kechikishi kamroq.",
        "UDP sets up no connection and waits for no confirmation. It is lighter and has less delay.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Katalog faylini yuklab olish uchun qaysi biri mos?",
        "Which one fits downloading a catalogue file?",
      ],
      choices: ["TCP", "UDP", ["Farqi yo‘q", "It does not matter"]],
      answer: 0,
      why: [
        "Faylning har bir bayti to‘liq yetib kelishi kerak — buni TCP kafolatlaydi.",
        "Every byte of a file must arrive, and TCP guarantees that.",
      ],
    },
    {
      kind: "read",
      text: [
        "Ovozli qo‘ng‘iroq yoki onlayn o‘yinda yo‘qolgan paketni kutishdan ko‘ra keyingisini olish muhimroq.",
        "In a voice call or online game, getting the next packet matters more than waiting for a lost one.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Kutubxonachilar ovozli qo‘ng‘iroq qilyapti. Qaysi protokol ko‘pincha ishlatiladi?",
        "Librarians are on a voice call. Which protocol is usually used?",
      ],
      choices: ["TCP", "UDP", "DHCP"],
      answer: 1,
      why: [
        "Ovozda kechikish yo‘qotishdan yomonroq, shuning uchun UDP tanlanadi.",
        "In voice, delay hurts more than loss, so UDP is chosen.",
      ],
    },
    {
      kind: "read",
      text: [
        "Qoida: to‘liqlik kerak bo‘lsa — TCP, tezlik kerak bo‘lsa — UDP.",
        "Rule of thumb: need completeness, use TCP; need speed, use UDP.",
      ],
    },
  ],
  "net-ports": [
    {
      kind: "read",
      text: [
        "Bitta serverda bir nechta xizmat ishlaydi. IP manzil qurilmani, port raqami esa undagi xizmatni ko‘rsatadi.",
        "One server runs several services. The IP address points to the device; the port number points to a service on it.",
      ],
    },
    {
      kind: "read",
      text: [
        "IP manzil va port birgalikda soket deyiladi. Masalan: 203.0.113.10:443.",
        "An IP address together with a port is called a socket. For example: 203.0.113.10:443.",
      ],
    },
    {
      kind: "read",
      text: [
        "Odatiy portlar: 80 — HTTP, 443 — HTTPS, 53 — DNS, 22 — SSH.",
        "Common ports: 80 HTTP, 443 HTTPS, 53 DNS, 22 SSH.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Shifrlangan katalog sayti qaysi portda ishlaydi?",
        "Which port does the encrypted catalogue site use?",
      ],
      choices: ["22", "53", "443"],
      answer: 2,
      why: ["443 — HTTPS, ya’ni shifrlangan veb.", "443 is HTTPS, the encrypted web."],
    },
    {
      kind: "quiz",
      prompt: [
        "Xavfsizlik uchun serverda qaysi portlar ochiq turishi kerak?",
        "For security, which ports should be open on a server?",
      ],
      choices: [
        ["Hammasi", "All of them"],
        ["Faqat kerakli portlar", "Only the needed ones"],
        ["Hech biri", "None"],
      ],
      answer: 1,
      why: [
        "Har bir ochiq port — kirish eshigi. Faqat ishlatiladiganlari qoldiriladi.",
        "Every open port is a door. Keep only the ones in use.",
      ],
    },
    {
      kind: "read",
      text: [
        "SSH (22) — administrator uchun masofaviy boshqaruv. Uni faqat ichki tarmoqdan ochiq qoldirish xavfsizroq.",
        "SSH (22) is remote administration. Keeping it open only to the internal network is safer.",
      ],
    },
  ],
  "net-http": [
    {
      kind: "read",
      text: [
        "Brauzerga katalog.example yozilganda bir necha bosqich ketma-ket bajariladi. Har bosqich oldingisiga tayanadi.",
        "When you type katalog.example into a browser, several steps run in order. Each step relies on the one before.",
      ],
    },
    {
      kind: "read",
      text: [
        "1) DNS nomni IP manzilga aylantiradi. 2) Brauzer serverning 443-portiga TCP ulanishini o‘rnatadi.",
        "1) DNS turns the name into an IP address. 2) The browser opens a TCP connection to port 443 on the server.",
      ],
    },
    {
      kind: "read",
      text: [
        "3) TLS ulanishni shifrlaydi va server haqiqiyligini sertifikat orqali tekshiradi. 4) Brauzer HTTP so‘rov yuboradi, server sahifa qaytaradi.",
        "3) TLS encrypts the connection and checks the server's certificate. 4) The browser sends an HTTP request and the server returns the page.",
      ],
      output: "GET /kitoblar HTTP/1.1\nHost: katalog.example\n\nHTTP/1.1 200 OK",
    },
    {
      kind: "quiz",
      prompt: ["Eng birinchi qaysi bosqich bajariladi?", "Which step runs first?"],
      choices: [
        ["HTTP so‘rov", "The HTTP request"],
        ["DNS so‘rov", "The DNS lookup"],
        ["TLS shifrlash", "TLS encryption"],
      ],
      answer: 1,
      why: [
        "Manzil noma’lum bo‘lsa ulanib bo‘lmaydi, shuning uchun avval DNS.",
        "You cannot connect without the address, so DNS comes first.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Server haqiqiyligini qaysi bosqich tekshiradi?",
        "Which step checks that the server is genuine?",
      ],
      choices: ["DNS", "TCP", "TLS"],
      answer: 2,
      why: [
        "TLS sertifikat orqali serverni tekshiradi va ulanishni shifrlaydi.",
        "TLS checks the server's certificate and encrypts the connection.",
      ],
    },
    {
      kind: "read",
      text: [
        "200 OK — so‘rov muvaffaqiyatli degani. Sahifa ochilmasa, bosqichlarni tartib bilan tekshiring.",
        "200 OK means the request succeeded. If a page does not open, check the steps in order.",
      ],
    },
  ],
  "net-troubleshoot": [
    {
      kind: "read",
      text: [
        "ping manzilga ICMP so‘rov yuboradi va javob qancha vaqtda kelganini ko‘rsatadi.",
        "ping sends an ICMP request to an address and shows how long the reply took.",
      ],
      output: "> ping 192.168.1.1\nReply from 192.168.1.1: bytes=32 time=2ms TTL=64",
    },
    {
      kind: "read",
      text: [
        "traceroute (Windows da tracert) paket manzilga borguncha o‘tgan routerlarni birma-bir sanaydi.",
        "traceroute (tracert on Windows) lists the routers a packet passes on its way, one by one.",
      ],
    },
    {
      kind: "read",
      text: [
        "Tekshiruvni yaqindan uzoqqa olib boring: avval o‘z shlyuzingiz, keyin tashqi IP manzil, so‘ng nom.",
        "Test from near to far: your own gateway first, then an outside IP address, then a name.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Qaysi manzilga birinchi ping qilish kerak?",
        "Which address should you ping first?",
      ],
      choices: [
        ["Shlyuz 192.168.1.1", "The gateway 192.168.1.1"],
        ["katalog.example", "katalog.example"],
        ["203.0.113.10", "203.0.113.10"],
      ],
      answer: 0,
      why: [
        "Eng yaqin nuqtadan boshlang: shlyuz javob bermasa, uzoqni tekshirishdan foyda yo‘q.",
        "Start nearest: if the gateway does not answer, testing further is pointless.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Serverdan ping javobi kelmadi. Bu server albatta ishlamayapti deganimi?",
        "A server does not answer ping. Does that always mean it is down?",
      ],
      choices: [
        ["Ha, albatta", "Yes, always"],
        ["Yo‘q, ICMP bloklangan bo‘lishi mumkin", "No, ICMP may be blocked"],
        ["Faqat kechasi", "Only at night"],
      ],
      answer: 1,
      why: [
        "Ba’zi serverlar ICMP ni bloklaydi, lekin xizmatlari ishlayveradi.",
        "Some servers block ICMP while their services keep working.",
      ],
    },
    {
      kind: "read",
      text: [
        "Laboratoriyada ping natijasi tagida maslahat chiqadi: u paket qayerda to‘xtaganini aytadi.",
        "In the lab a hint appears under the ping result: it tells you where the packet stopped.",
      ],
    },
  ],
  "net-security-basics": [
    {
      kind: "read",
      text: [
        "Kichik tarmoqni himoya qilish oddiy qadamlardan boshlanadi. Birinchisi: routerning zavod parolini kuchli va noyob parolga almashtiring.",
        "Protecting a small network starts with simple steps. First: replace the router's factory password with a strong, unique one.",
      ],
    },
    {
      kind: "read",
      text: [
        "Wi-Fi uchun WPA3 yoki hech bo‘lmaganda WPA2 shifrlashdan foydalaning.",
        "Use WPA3 for Wi-Fi, or at least WPA2.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Kutubxona Wi-Fi uchun qaysi sozlama eng xavfsiz?",
        "Which setting is safest for the library Wi-Fi?",
      ],
      choices: [
        ["Parolsiz ochiq tarmoq", "An open network without a password"],
        ["WPA3 va kuchli parol", "WPA3 with a strong password"],
        ["Zavod paroli", "The factory password"],
      ],
      answer: 1,
      why: [
        "WPA3 trafikni shifrlaydi, kuchli parol esa begonani kiritmaydi.",
        "WPA3 encrypts traffic and a strong password keeps strangers out.",
      ],
    },
    {
      kind: "read",
      text: [
        "Mehmonlar uchun alohida tarmoq yarating. Ular faqat internetga chiqadi va xodimlar kompyuterlarini ko‘rmaydi.",
        "Create a separate guest network. Guests reach only the internet and cannot see staff computers.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Firewall nima qiladi?", "What does a firewall do?"],
      choices: [
        ["Faqat ruxsat etilgan ulanishlarni o‘tkazadi", "Lets only allowed connections through"],
        ["Internetni tezlashtiradi", "Makes the internet faster"],
        ["IP manzil tarqatadi", "Hands out IP addresses"],
      ],
      answer: 0,
      why: [
        "Firewall qoidalar bo‘yicha ulanishlarni filtrlaydi. IP manzilni DHCP tarqatadi.",
        "A firewall filters connections by rules. DHCP hands out addresses.",
      ],
    },
    {
      kind: "read",
      text: [
        "Router va qurilmalar dasturiy ta’minotini yangilab turing: yangilanishlar ma’lum zaifliklarni yopadi.",
        "Keep router and device software up to date: updates close known weaknesses.",
      ],
    },
  ],
  "net-office-plan": [
    {
      kind: "read",
      text: [
        "Yaxshi tarmoq rejasi ehtiyojdan boshlanadi: nechta qurilma, qaysi xizmatlar va kim nimaga kirishi kerak.",
        "A good network plan starts with needs: how many devices, which services and who needs access to what.",
      ],
    },
    {
      kind: "read",
      text: [
        "Keyin qurilmalarni tanlang. Kichik ofisga odatda 1 router (firewall bilan), 1 kommutator va kirish nuqtalari yetadi.",
        "Then pick devices. A small office usually needs 1 router with a firewall, 1 switch and access points.",
      ],
    },
    {
      kind: "read",
      text: [
        "Manzillash rejasini yozing: xodimlar 192.168.10.0/24, mehmonlar 192.168.20.0/24.",
        "Write an addressing plan: staff on 192.168.10.0/24, guests on 192.168.20.0/24.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Qaysi qurilmaga doimiy manzil berish kerak?",
        "Which device should get a fixed address?",
      ],
      choices: [
        ["Mehmon telefoni", "A guest phone"],
        ["Printer", "The printer"],
        ["Xodim noutbuki", "A staff laptop"],
      ],
      answer: 1,
      why: [
        "Printerni hamma topishi kerak, shuning uchun manzili o‘zgarmasin. Qolganlari DHCP dan oladi.",
        "Everyone must find the printer, so its address must not change. The rest use DHCP.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Xodimlar 192.168.10.0/24 da. Printerga qaysi manzil mos?",
        "Staff are on 192.168.10.0/24. Which address fits the printer?",
      ],
      choices: ["192.168.10.50", "192.168.20.50", "192.168.10.255"],
      answer: 0,
      why: [
        ".50 xodimlar tarmog‘ida va bo‘sh xost manzili. .255 — keng tarqatish, 20-tarmoq — mehmonlar.",
        ".50 is in the staff network and a free host. .255 is broadcast; the .20 network is for guests.",
      ],
    },
    {
      kind: "read",
      text: [
        "Oxirida himoya choralarini va nosozlikni tekshirish tartibini yozing. Laboratoriyada shu rejani yig‘ib ko‘ring.",
        "Finally add security measures and a troubleshooting order. Then build this plan in the lab.",
      ],
    },
  ],
  "net-vlan": [
    {
      kind: "read",
      text: [
        "Odatda bitta kommutatordagi hamma qurilma bitta tarmoqda bo‘ladi va bir-birini ko‘radi.",
        "Normally every device on one switch is in one network and can reach the others.",
      ],
    },
    {
      kind: "read",
      text: [
        "VLAN kommutatorni mantiqan bir nechta tarmoqqa bo‘ladi. Har port bitta VLAN ga biriktiriladi.",
        "A VLAN splits a switch logically into several networks. Each port is assigned to one VLAN.",
      ],
      code: "S1(config)#vlan 10\nS1(config-vlan)#name ZAL\nS1(config)#interface fa0/1\nS1(config-if)#switchport access vlan 10",
    },
    {
      kind: "quiz",
      prompt: [
        "PC-A VLAN 10 da, PC-C VLAN 20 da, router yo‘q. Ping o‘tadimi?",
        "PC-A is in VLAN 10 and PC-C in VLAN 20, with no router. Does a ping work?",
      ],
      choices: [
        ["Ha, kommutator bitta", "Yes, it is one switch"],
        ["Yo‘q, VLAN lar alohida", "No, the VLANs are separate"],
        ["Faqat Wi-Fi orqali", "Only over Wi-Fi"],
      ],
      answer: 1,
      why: [
        "Har VLAN — alohida tarmoq. Ularni faqat router bog‘laydi.",
        "Each VLAN is a separate network. Only a router joins them.",
      ],
    },
    {
      kind: "read",
      text: [
        "Foydasi: begona qurilmalar xodimlar tarmog‘ini ko‘rmaydi, keng tarqatma xabarlar kamayadi.",
        "The gain: outside devices cannot see the staff network, and broadcasts shrink.",
      ],
    },
    {
      kind: "read",
      text: [
        "show vlan brief qaysi port qaysi VLAN da ekanini ko‘rsatadi. Laboratoriyada sinab ko‘ring.",
        "show vlan brief lists which port is in which VLAN. Try it in the lab.",
      ],
    },
  ],
  "net-inter-vlan": [
    {
      kind: "read",
      text: [
        "Har VLAN — alohida IP tarmoq. Ular gaplashishi uchun router kerak.",
        "Each VLAN is its own IP network. A router is needed for them to talk.",
      ],
    },
    {
      kind: "read",
      text: [
        "Trunk port barcha VLAN larni bitta kabelda olib o‘tadi. Har VLAN kadriga 802.1Q yorlig‘i qo‘shiladi.",
        "A trunk port carries every VLAN on one cable, tagging each frame with 802.1Q.",
      ],
      code: "S1(config-if)#switchport mode trunk",
    },
    {
      kind: "read",
      text: [
        "Router porti subinterfeyslarga bo‘linadi. Har biri o‘z VLAN ining shlyuzi bo‘ladi.",
        "The router port is split into subinterfaces, each the gateway of its VLAN.",
      ],
      code: "R1(config)#interface g0/0.10\nR1(config-subif)#encapsulation dot1Q 10\nR1(config-subif)#ip address 192.168.10.1 255.255.255.0",
    },
    {
      kind: "quiz",
      prompt: [
        "Subinterfeysning VLAN ini qaysi buyruq belgilaydi?",
        "Which command sets a subinterface's VLAN?",
      ],
      choices: ["switchport mode trunk", "ip address", "encapsulation dot1Q"],
      answer: 2,
      why: [
        "encapsulation dot1Q VLAN raqamini beradi. Usiz IP manzil ham qabul qilinmaydi.",
        "encapsulation dot1Q sets the VLAN number. Without it the IP address is refused.",
      ],
    },
    {
      kind: "read",
      text: [
        "Fizik port G0/0 ni no shutdown bilan yoqishni unutmang: subinterfeyslar u orqali ishlaydi.",
        "Remember no shutdown on the physical port G0/0: the subinterfaces run over it.",
      ],
    },
  ],
  "net-static-routing": [
    {
      kind: "read",
      text: [
        "Router faqat o‘ziga to‘g‘ridan-to‘g‘ri ulangan tarmoqlarni biladi.",
        "A router only knows the networks connected to it directly.",
      ],
    },
    {
      kind: "read",
      text: [
        "Statik marshrut: “shu tarmoqqa borish uchun paketni shu qo‘shniga ber”.",
        "A static route says: to reach this network, give the packet to this neighbour.",
      ],
      code: "R1(config)#ip route 192.168.2.0 255.255.255.0 10.0.0.2",
    },
    {
      kind: "quiz",
      prompt: [
        "R1 dan 192.168.2.0/24 ga keyingi hop qaysi? R2 ning R1 tomondagi manzili 10.0.0.2.",
        "From R1, which next hop reaches 192.168.2.0/24? R2's address towards R1 is 10.0.0.2.",
      ],
      choices: ["10.0.0.1", "10.0.0.2", "192.168.2.1"],
      answer: 1,
      why: [
        "Keyingi hop — qo‘shni routerning umumiy tarmoqdagi manzili.",
        "The next hop is the neighbour's address on the shared link.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Marshrut faqat R1 da bor. Ping nima bo‘ladi?",
        "Only R1 has a route. What happens to the ping?",
      ],
      choices: [
        ["O‘tadi", "It works"],
        ["So‘rov boradi, javob qaytmaydi", "The request goes, no reply returns"],
        ["R1 o‘chadi", "R1 shuts down"],
      ],
      answer: 1,
      why: [
        "R2 ham R1 tarmog‘iga yo‘lni bilishi kerak, aks holda javob qaytmaydi.",
        "R2 must also know the way to R1's network, or the reply never returns.",
      ],
    },
    {
      kind: "read",
      text: [
        "show ip route da S belgisi statik marshrutni bildiradi.",
        "In show ip route, the letter S marks a static route.",
      ],
    },
  ],
  "net-ospf": [
    {
      kind: "read",
      text: [
        "Router ko‘paysa, statik marshrutlarni qo‘lda yozish qiyinlashadi va xato ko‘payadi.",
        "With more routers, typing static routes by hand gets slow and error-prone.",
      ],
    },
    {
      kind: "read",
      text: [
        "OSPF da qo‘shni routerlar tanishadi va o‘z tarmoqlarini bir-biriga e’lon qiladi.",
        "In OSPF, neighbouring routers meet and advertise their networks to each other.",
      ],
    },
    {
      kind: "read",
      text: [
        "network buyrug‘i qaysi interfeyslar OSPF da ishlashini aytadi. U wildcard bilan yoziladi.",
        "The network command picks the interfaces that run OSPF, using a wildcard.",
      ],
      code: "R1(config)#router ospf 1\nR1(config-router)#network 10.0.0.0 0.0.0.3 area 0",
    },
    {
      kind: "quiz",
      prompt: ["/24 tarmoq uchun wildcard qaysi?", "Which wildcard matches a /24 network?"],
      choices: ["0.0.0.255", "255.255.255.0", "0.0.0.3"],
      answer: 0,
      why: [
        "Wildcard maskaning teskarisi: 255.255.255.0 → 0.0.0.255.",
        "The wildcard is the inverse mask: 255.255.255.0 becomes 0.0.0.255.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Ikki router qo‘shni bo‘lmayapti. Qaysi biri sabab bo‘lishi mumkin?",
        "Two routers will not become neighbours. Which could be the cause?",
      ],
      choices: [
        ["Har xil area raqami", "Different area numbers"],
        ["Har xil hostname", "Different hostnames"],
        ["Har xil banner", "Different banners"],
      ],
      answer: 0,
      why: [
        "Qo‘shnilar bir xil area va bir xil tarmoqda bo‘lishi kerak.",
        "Neighbours must share the area and the subnet.",
      ],
    },
    {
      kind: "read",
      text: [
        "show ip ospf neighbor qo‘shnilarni, show ip route esa O belgili yo‘llarni ko‘rsatadi.",
        "show ip ospf neighbor lists neighbours; show ip route marks learned routes with O.",
      ],
    },
  ],
  "net-acl": [
    {
      kind: "read",
      text: [
        "ACL — routerdagi qoidalar ro‘yxati: permit o‘tkazadi, deny to‘xtatadi.",
        "An ACL is a list of router rules: permit lets a packet through, deny stops it.",
      ],
    },
    {
      kind: "read",
      text: [
        "Qoidalar yuqoridan pastga tekshiriladi va birinchi mos kelgani ishlaydi.",
        "Rules are checked from the top, and the first match wins.",
      ],
      code: "R1(config)#access-list 1 deny host 192.168.10.10\nR1(config)#access-list 1 permit any",
    },
    {
      kind: "quiz",
      prompt: [
        "Oxirida permit any yozilmasa nima bo‘ladi?",
        "What happens without a permit any line?",
      ],
      choices: [
        ["Faqat bitta kompyuter to‘xtaydi", "Only one computer is blocked"],
        ["Hamma paket to‘xtaydi", "Every packet is blocked"],
        ["Hamma paket o‘tadi", "Every packet passes"],
      ],
      answer: 1,
      why: [
        "Ro‘yxat oxirida yashirin deny any turadi.",
        "A hidden deny any sits at the end of the list.",
      ],
    },
    {
      kind: "read",
      text: [
        "Standart ACL faqat manbani ko‘radi. Uni serverga (maqsadga) yaqin interfeysga, out yo‘nalishda qo‘ying.",
        "A standard ACL only sees the source. Put it on the interface nearest the destination, outbound.",
      ],
      code: "R1(config)#interface g0/1\nR1(config-if)#ip access-group 1 out",
    },
    {
      kind: "quiz",
      prompt: [
        "Qaysi qoida bitta kompyuterni ko‘rsatadi?",
        "Which rule matches exactly one computer?",
      ],
      choices: ["deny any", "deny host 192.168.10.10", "permit 192.168.10.0 0.0.0.255"],
      answer: 1,
      why: [
        "host kalit so‘zi bitta manzilni bildiradi (wildcard 0.0.0.0).",
        "The host keyword means one address (wildcard 0.0.0.0).",
      ],
    },
  ],
};
