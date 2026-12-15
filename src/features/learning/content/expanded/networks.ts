import type { ExpansionModule } from "./types.ts";

// Fictional setting: the Bog‘ library network. Addresses use private ranges and documentation
// examples only; no real organisation, device or statistic is described.
export const networksModules: ExpansionModule[] = [
  {
    id: "network-basics",
    title: ["Tarmoq asoslari", "Network basics"],
    lessons: [
      {
        id: "net-what-is",
        title: ["Kompyuter tarmog‘i nima?", "What is a computer network?"],
        objective: [
          "Tarmoqni qurilmalar, ular orasidagi aloqa va umumiy resurslar orqali tushuntiring.",
          "Explain a network in terms of devices, the links between them and the resources they share.",
        ],
        explanation: [
          "Kompyuter tarmog‘i — ma’lumot almashish uchun bog‘langan qurilmalar to‘plami. Har bir qurilma tugun deb ataladi: kompyuter, telefon yoki printer. Tugunlarni kabel yoki radio to‘lqin (Wi-Fi) bog‘laydi. Xayoliy Bog‘ kutubxonasida to‘rtta kompyuter bitta printer va bitta internet ulanishidan birga foydalanadi. Tarmoq bo‘lmasa, har bir kompyuterga alohida printer kerak bo‘lardi.",
          "A computer network is a group of connected devices that exchange data. Each device is called a node: a computer, a phone or a printer. Nodes are joined by cables or by radio (Wi-Fi). In the fictional Bog‘ library, four computers share one printer and one internet connection. Without the network, every computer would need its own printer.",
        ],
        example: {
          caption: ["Kutubxona tarmog‘ining qismlari", "Parts of the library network"],
          rows: [
            [
              ["Tugunlar", "Nodes"],
              [
                "To‘rtta kompyuter, bitta printer va xodimning telefoni.",
                "Four computers, one printer and a staff phone.",
              ],
            ],
            [
              ["Aloqa", "Links"],
              [
                "Kompyuterlarga kabel, telefonga Wi-Fi.",
                "Cables to the computers, Wi-Fi to the phone.",
              ],
            ],
            [
              ["Umumiy resurslar", "Shared resources"],
              [
                "Printer, fayl papkasi va internet ulanishi.",
                "The printer, a shared folder and the internet connection.",
              ],
            ],
          ],
        },
        activity: [
          "Uyingiz yoki o‘quv xonangizdagi tarmoqni tasavvur qiling. Tugunlarni, ular qanday ulanishini va qaysi resurs umumiy ekanini uch qatorda yozing.",
          "Picture the network at home or in a classroom. In three lines, list its nodes, how they connect and which resource they share.",
        ],
        question: {
          prompt: [
            "Kutubxonadagi to‘rtta kompyuter bitta printerdan foydalanadi. Bunga nima imkon beradi?",
            "Four library computers use one printer. What makes this possible?",
          ],
          options: [
            ["Har bir kompyuterning ekran o‘lchami.", "The screen size of each computer."],
            [
              "Qurilmalarni bog‘lab, ma’lumot almashtiradigan tarmoq.",
              "A network that links the devices so they can exchange data.",
            ],
            [
              "Kompyuterlarning bir xil rangdagi korpusi.",
              "Computers with cases of the same colour.",
            ],
          ],
          explanation: [
            "Printerga topshiriq tarmoq orqali boradi. Ekran o‘lchami yoki korpus rangi ma’lumot almashishga ta’sir qilmaydi.",
            "Print jobs travel to the printer over the network. Screen size and case colour play no part in exchanging data.",
          ],
        },
        summary: [
          "Tarmoq tugunlarni bog‘lab, ularga ma’lumot va resurslarni bo‘lishish imkonini beradi.",
          "A network links nodes so they can share data and resources.",
        ],
        minutes: 9,
      },
      {
        id: "net-lan-wan",
        title: ["LAN, WAN va internet", "LAN, WAN and the internet"],
        objective: [
          "Tarmoqlarni qamrov hududi bo‘yicha farqlang va internetni tarmoqlar tarmog‘i sifatida tushuntiring.",
          "Tell networks apart by the area they cover and describe the internet as a network of networks.",
        ],
        explanation: [
          "LAN (mahalliy tarmoq) bitta bino yoki xonani qamraydi va odatda bitta tashkilotga tegishli. WAN (keng hududiy tarmoq) shaharlar yoki mamlakatlar orasidagi uzoq masofalarni bog‘laydi, ko‘pincha aloqa provayderining liniyalari orqali. Internet — dunyo bo‘ylab millionlab tarmoqlarni umumiy qoidalar bilan bog‘laydigan tarmoqlar tarmog‘i. Bog‘ kutubxonasining LAN tarmog‘i provayder orqali internetga chiqadi.",
          "A LAN (local area network) covers one building or room and usually belongs to one organisation. A WAN (wide area network) spans long distances between cities or countries, often over a provider's lines. The internet is a network of networks that joins millions of networks worldwide through shared rules. The Bog‘ library's LAN reaches the internet through a provider.",
        ],
        example: {
          caption: ["Uch xil qamrov", "Three scopes"],
          rows: [
            [
              ["LAN", "LAN"],
              [
                "Kutubxona binosidagi kompyuterlar va printer.",
                "The computers and printer inside the library building.",
              ],
            ],
            [
              ["WAN", "WAN"],
              [
                "Ikki shahardagi kutubxona filiallarini bog‘lovchi liniya.",
                "A line linking library branches in two cities.",
              ],
            ],
            [
              ["Internet", "Internet"],
              [
                "Kutubxona LAN tarmog‘i boshqa ko‘plab tarmoqlar bilan birga ulangan global tizim.",
                "The global system the library LAN joins alongside many other networks.",
              ],
            ],
          ],
        },
        activity: [
          "Uchta misol yozing: biri LAN, biri WAN va biri internet orqali ishlaydigan xizmat. Har birining yonida nima uchun shu turga kirishini bir jumlada tushuntiring.",
          "Write three examples: one LAN, one WAN and one service that works over the internet. Next to each, explain in one sentence why it belongs to that type.",
        ],
        question: {
          prompt: [
            "Ikki shahardagi filiallarni bog‘laydigan tarmoq qaysi turga kiradi?",
            "A network linking branches in two cities is which type?",
          ],
          options: [
            ["LAN, chunki unda kompyuterlar bor.", "A LAN, because it has computers."],
            ["Faqat Wi-Fi tarmog‘i.", "Only a Wi-Fi network."],
            [
              "WAN, chunki u uzoq masofadagi joylarni bog‘laydi.",
              "A WAN, because it connects sites over a long distance.",
            ],
          ],
          explanation: [
            "Turni qamrov hududi belgilaydi. Shaharlar orasidagi aloqa WAN hisoblanadi; LAN bitta bino yoki xona bilan cheklanadi.",
            "Scope decides the type. A link between cities is a WAN; a LAN stays within one building or room.",
          ],
        },
        summary: [
          "LAN yaqin hududni, WAN uzoq masofani qamraydi; internet ularning barchasini bog‘laydi.",
          "A LAN covers a nearby area, a WAN covers distance, and the internet joins them all.",
        ],
        minutes: 9,
      },
      {
        id: "net-devices",
        title: ["Switch, router va kirish nuqtasi", "Switches, routers and access points"],
        objective: [
          "Tarmoq qurilmalarining har biri qanday vazifa bajarishini ajrating.",
          "Distinguish the job each common network device does.",
        ],
        explanation: [
          "Switch (kommutator) bitta LAN ichidagi qurilmalarni bog‘laydi va ma’lumotni faqat kerakli portga yuboradi. Router (marshrutizator) turli tarmoqlarni, masalan kutubxona LAN tarmog‘ini va internetni bog‘laydi hamda paket uchun yo‘l tanlaydi. Kirish nuqtasi (access point) simsiz qurilmalarni simli tarmoqqa ulaydi. Uy routerlari ko‘pincha uchala vazifani bitta qutida bajaradi.",
          "A switch connects devices inside one LAN and sends data only to the port that needs it. A router connects different networks, such as the library LAN and the internet, and chooses a path for each packet. An access point connects wireless devices to the wired network. Home routers often combine all three jobs in one box.",
        ],
        example: {
          caption: ["Kutubxonadagi qurilmalar", "Devices in the library"],
          rows: [
            [
              ["Switch", "Switch"],
              [
                "To‘rtta kompyuter va printer kabel bilan ulangan qurilma.",
                "The box the four computers and the printer plug into.",
              ],
            ],
            [
              ["Router", "Router"],
              [
                "Kutubxona tarmog‘ini provayder orqali internetga chiqaradi.",
                "Connects the library network to the internet through the provider.",
              ],
            ],
            [
              ["Kirish nuqtasi", "Access point"],
              [
                "O‘quvchilar telefonlarini Wi-Fi orqali ulaydi.",
                "Lets visitors' phones join over Wi-Fi.",
              ],
            ],
          ],
        },
        activity: [
          "O‘zingiz biladigan tarmoqdagi qurilmalarni sanang. Har biri switch, router yoki kirish nuqtasi vazifasini bajarishini belgilang. Bitta quti bir nechta vazifani bajarsa, buni ham yozing.",
          "List the devices in a network you know. Mark whether each acts as a switch, a router or an access point. If one box does several jobs, note that too.",
        ],
        question: {
          prompt: [
            "Kutubxona LAN tarmog‘ini internet bilan qaysi qurilma bog‘laydi?",
            "Which device connects the library LAN to the internet?",
          ],
          options: [
            [
              "Router, chunki u turli tarmoqlar orasida paketlarni yo‘naltiradi.",
              "A router, because it forwards packets between different networks.",
            ],
            ["Printer, chunki u tarmoqqa ulangan.", "The printer, because it is on the network."],
            ["Monitor kabeli.", "A monitor cable."],
          ],
          explanation: [
            "Tarmoqlar orasidagi yo‘lni router tanlaydi. Switch faqat bitta LAN ichida ishlaydi, printer esa oddiy tugun.",
            "A router chooses paths between networks. A switch works inside one LAN, and the printer is an ordinary node.",
          ],
        },
        summary: [
          "Switch LAN ichida, router tarmoqlar orasida ishlaydi; kirish nuqtasi Wi-Fi qurilmalarini ulaydi.",
          "A switch works inside a LAN, a router works between networks, and an access point brings Wi-Fi devices in.",
        ],
        minutes: 10,
      },
    ],
  },
  {
    id: "network-layers",
    title: ["Qatlamli modellar", "Layered models"],
    lessons: [
      {
        id: "net-osi",
        title: ["OSI modelining yetti qatlami", "The seven layers of the OSI model"],
        objective: [
          "OSI qatlamlarini tartib bilan ayting va har biri qaysi muammoni hal qilishini tushuntiring.",
          "Name the OSI layers in order and explain which problem each one solves.",
        ],
        explanation: [
          "OSI modeli tarmoq aloqasini yetti qatlamga bo‘ladi: 1 — fizik, 2 — kanal, 3 — tarmoq, 4 — transport, 5 — seans, 6 — taqdimot, 7 — ilova. Har bir qatlam faqat o‘z vazifasi bilan shug‘ullanadi va qo‘shni qatlamlarga tayanadi. Bu model nosozlikni qidirishda foydali: kabel uzilgan bo‘lsa — 1-qatlam, noto‘g‘ri IP manzil bo‘lsa — 3-qatlam muammosi.",
          "The OSI model splits network communication into seven layers: 1 physical, 2 data link, 3 network, 4 transport, 5 session, 6 presentation, 7 application. Each layer handles one job and relies on its neighbours. The model helps when troubleshooting: a broken cable is a layer 1 problem, a wrong IP address is a layer 3 problem.",
        ],
        example: {
          caption: ["Qatlam va kutubxonadagi misol", "Layer and a library example"],
          rows: [
            [
              ["1 — Fizik", "1 Physical"],
              ["Kabel va Wi-Fi signali.", "The cable and the Wi-Fi signal."],
            ],
            [
              ["2 — Kanal", "2 Data link"],
              [
                "Switch MAC manzil bo‘yicha kadrni yetkazadi.",
                "The switch delivers a frame by MAC address.",
              ],
            ],
            [
              ["3 — Tarmoq", "3 Network"],
              [
                "Router IP manzil bo‘yicha paketni yo‘naltiradi.",
                "The router forwards a packet by IP address.",
              ],
            ],
            [
              ["4 — Transport", "4 Transport"],
              [
                "TCP ma’lumot to‘liq va tartib bilan kelishini ta’minlaydi.",
                "TCP makes sure data arrives complete and in order.",
              ],
            ],
            [
              ["5–7 — Seans, taqdimot, ilova", "5–7 Session, presentation, application"],
              [
                "Brauzer katalog sahifasini ochadi va ko‘rsatadi.",
                "The browser opens and displays the catalogue page.",
              ],
            ],
          ],
        },
        activity: [
          "Uchta nosozlikni o‘ylab toping, masalan uzilgan kabel, noto‘g‘ri manzil va ishlamayotgan sayt. Har biri OSI ning qaysi qatlamiga tegishli ekanini yozing.",
          "Think of three faults, such as an unplugged cable, a wrong address and a website that will not load. Write which OSI layer each belongs to.",
        ],
        question: {
          prompt: [
            "Kompyuter kabeli uzilib qolgan. Bu OSI ning qaysi qatlamidagi muammo?",
            "A computer's cable has come unplugged. Which OSI layer is the problem on?",
          ],
          options: [
            ["7 — ilova qatlami.", "Layer 7, application."],
            ["1 — fizik qatlam.", "Layer 1, physical."],
            ["4 — transport qatlami.", "Layer 4, transport."],
          ],
          explanation: [
            "Kabel va signal fizik qatlamga kiradi. Yuqori qatlamlar ishlashi uchun avval fizik aloqa bo‘lishi kerak.",
            "Cables and signals belong to the physical layer. The higher layers can only work once the physical link is in place.",
          ],
        },
        summary: [
          "OSI aloqani yetti qatlamga bo‘ladi; nosozlikni pastdan yuqoriga qarab tekshiring.",
          "OSI splits communication into seven layers; check faults from the bottom up.",
        ],
        minutes: 11,
      },
      {
        id: "net-tcpip",
        title: ["TCP/IP modeli", "The TCP/IP model"],
        objective: [
          "TCP/IP ning to‘rt qatlamini OSI qatlamlari bilan solishtiring.",
          "Compare the four TCP/IP layers with the OSI layers.",
        ],
        explanation: [
          "Internet amalda TCP/IP modeli asosida ishlaydi. Unda to‘rtta qatlam bor: kanal (OSI 1–2), internet (OSI 3), transport (OSI 4) va ilova (OSI 5–7). OSI tushuntirish uchun qulay xarita bo‘lsa, TCP/IP haqiqiy protokollar to‘plamini tasvirlaydi: IP, TCP, UDP, HTTP, DNS va boshqalar. Ikkala modelda ham har bir qatlam faqat o‘z vazifasini bajaradi.",
          "In practice the internet runs on the TCP/IP model. It has four layers: link (OSI 1–2), internet (OSI 3), transport (OSI 4) and application (OSI 5–7). OSI is a handy map for explanation, while TCP/IP describes the real protocol suite: IP, TCP, UDP, HTTP, DNS and others. In both models each layer does only its own job.",
        ],
        example: {
          caption: ["TCP/IP qatlami va protokollar", "TCP/IP layer and protocols"],
          rows: [
            [
              ["Ilova", "Application"],
              ["HTTP, HTTPS, DNS, DHCP.", "HTTP, HTTPS, DNS, DHCP."],
            ],
            [
              ["Transport", "Transport"],
              ["TCP va UDP.", "TCP and UDP."],
            ],
            [
              ["Internet", "Internet"],
              ["IP manzillash va marshrutlash.", "IP addressing and routing."],
            ],
            [
              ["Kanal", "Link"],
              ["Ethernet va Wi-Fi.", "Ethernet and Wi-Fi."],
            ],
          ],
        },
        activity: [
          "Ikki ustunli jadval chizing: chapda TCP/IP qatlamlari, o‘ngda ularga mos keladigan OSI qatlamlari. Har bir qatorga bitta protokol misolini qo‘shing.",
          "Draw a two-column table: TCP/IP layers on the left, the matching OSI layers on the right. Add one protocol example to each row.",
        ],
        question: {
          prompt: [
            "TCP/IP modelida IP manzillash qaysi qatlamga tegishli?",
            "In the TCP/IP model, which layer does IP addressing belong to?",
          ],
          options: [
            ["Ilova qatlami.", "The application layer."],
            ["Transport qatlami.", "The transport layer."],
            ["Internet qatlami.", "The internet layer."],
          ],
          explanation: [
            "IP manzillash va marshrutlash internet qatlamida bajariladi, u OSI ning 3-qatlamiga mos keladi.",
            "IP addressing and routing happen on the internet layer, which matches OSI layer 3.",
          ],
        },
        summary: [
          "TCP/IP to‘rt qatlamli amaliy model; uning qatlamlari OSI qatlamlariga mos keladi.",
          "TCP/IP is the practical four-layer model, and its layers map onto the OSI layers.",
        ],
        minutes: 10,
      },
      {
        id: "net-packets",
        title: ["Paketlar va inkapsulyatsiya", "Packets and encapsulation"],
        objective: [
          "Ma’lumot qatlamlardan o‘tishda qanday sarlavhalar olishini tushuntiring.",
          "Explain how data gains headers as it passes down through the layers.",
        ],
        explanation: [
          "Ma’lumot yuborilganda har bir qatlam unga o‘z sarlavhasini qo‘shadi. Buni inkapsulyatsiya deyiladi. Transport qatlami segment yaratadi (portlar bilan), internet qatlami uni IP manzillar bilan paketga o‘raydi, kanal qatlami esa MAC manzillar bilan kadrga joylaydi. Qabul qiluvchi tomonda sarlavhalar teskari tartibda olib tashlanadi. Katta fayl ko‘plab kichik paketlarga bo‘linib yuboriladi.",
          "When data is sent, each layer adds its own header. This is called encapsulation. The transport layer creates a segment (with ports), the internet layer wraps it in a packet (with IP addresses), and the link layer places it in a frame (with MAC addresses). On the receiving side the headers come off in reverse order. A large file travels as many small packets.",
        ],
        example: {
          caption: ["Bitta xabar yo‘li", "The path of one message"],
          rows: [
            [
              ["Ma’lumot", "Data"],
              ["«Kitob 42 mavjudmi?» so‘rovi.", "The request “Is book 42 available?”"],
            ],
            [
              ["Segment", "Segment"],
              ["Ma’lumot + manba va manzil portlari.", "Data plus source and destination ports."],
            ],
            [
              ["Paket", "Packet"],
              [
                "Segment + manba va manzil IP manzillari.",
                "Segment plus source and destination IP addresses.",
              ],
            ],
            [
              ["Kadr", "Frame"],
              [
                "Paket + MAC manzillar va tekshiruv summasi.",
                "Packet plus MAC addresses and a checksum.",
              ],
            ],
          ],
        },
        activity: [
          "Bitta xabarni qog‘ozga yozing va uni uchta konvertga ketma-ket solayotganingizni tasavvur qiling: port, IP va MAC. Har bir konvert ustiga nima yozilishini belgilang.",
          "Write one message on paper and imagine putting it into three envelopes in turn: port, IP and MAC. Note what is written on each envelope.",
        ],
        question: {
          prompt: [
            "Qaysi qatlam paketga IP manzillarni qo‘shadi?",
            "Which layer adds IP addresses to the data?",
          ],
          options: [
            [
              "Internet (tarmoq) qatlami, natijada paket hosil bo‘ladi.",
              "The internet (network) layer, producing a packet.",
            ],
            [
              "Fizik qatlam, natijada signal hosil bo‘ladi.",
              "The physical layer, producing a signal.",
            ],
            [
              "Ilova qatlami, natijada sahifa hosil bo‘ladi.",
              "The application layer, producing a page.",
            ],
          ],
          explanation: [
            "IP manzillar internet qatlamida qo‘shiladi va segment paketga aylanadi. MAC manzillar keyin kanal qatlamida qo‘shiladi.",
            "IP addresses are added on the internet layer, turning the segment into a packet. MAC addresses come later, on the link layer.",
          ],
        },
        summary: [
          "Har bir qatlam o‘z sarlavhasini qo‘shadi: segment, paket, kadr; qabul qiluvchi ularni teskari tartibda ochadi.",
          "Each layer adds a header: segment, packet, frame; the receiver removes them in reverse order.",
        ],
        minutes: 10,
      },
    ],
  },
  {
    id: "network-addressing",
    title: ["Manzillash", "Addressing"],
    lessons: [
      {
        id: "net-mac-ip",
        title: ["MAC va IP manzillar", "MAC and IP addresses"],
        objective: [
          "MAC manzil va IP manzil qayerda va nima uchun ishlatilishini farqlang.",
          "Distinguish where and why MAC addresses and IP addresses are used.",
        ],
        explanation: [
          "MAC manzil — tarmoq kartasiga ishlab chiqarishda beriladigan 48 bitli identifikator, masalan 00:1A:2B:3C:4D:5E. U bitta LAN ichida kadrni yetkazish uchun ishlatiladi. IP manzil esa qurilmaga tarmoq tomonidan beriladi, masalan 192.168.1.20, va tarmoqlar orasida paketni yo‘naltirishga xizmat qiladi. Noutbuk boshqa Wi-Fi ga ulanganda MAC manzili odatda o‘zgarmaydi, IP manzili esa o‘zgaradi.",
          "A MAC address is a 48-bit identifier assigned to a network card at manufacture, for example 00:1A:2B:3C:4D:5E. It is used to deliver frames within one LAN. An IP address is assigned by the network, for example 192.168.1.20, and is used to route packets between networks. When a laptop joins a different Wi-Fi, its MAC address usually stays the same while its IP address changes.",
        ],
        example: {
          caption: ["Kutubxona kompyuterining ikki manzili", "Two addresses of a library computer"],
          rows: [
            [
              ["MAC manzil", "MAC address"],
              [
                "00:1A:2B:3C:4D:5E — 2-qatlam, LAN ichida ishlaydi.",
                "00:1A:2B:3C:4D:5E — layer 2, used inside the LAN.",
              ],
            ],
            [
              ["IP manzil", "IP address"],
              [
                "192.168.1.20 — 3-qatlam, tarmoqlar orasida ishlaydi.",
                "192.168.1.20 — layer 3, used between networks.",
              ],
            ],
          ],
        },
        activity: [
          "Telefoningiz yoki kompyuteringiz sozlamalaridan Wi-Fi bo‘limini toping. Qurilmaning MAC va IP manzillari qayerda ko‘rsatilishini yozing, lekin ularni hech kimga yubormang.",
          "Open the Wi-Fi section in your phone or computer settings. Note where the device's MAC and IP addresses are shown, but do not share them with anyone.",
        ],
        question: {
          prompt: [
            "Noutbuk uydagi Wi-Fi dan kutubxona Wi-Fi siga o‘tdi. Odatda qaysi manzil o‘zgaradi?",
            "A laptop moves from home Wi-Fi to the library Wi-Fi. Which address usually changes?",
          ],
          options: [
            ["MAC manzil, chunki xona o‘zgardi.", "The MAC address, because the room changed."],
            [
              "IP manzil, chunki uni yangi tarmoq beradi.",
              "The IP address, because the new network assigns it.",
            ],
            ["Hech qaysi manzil o‘zgarmaydi.", "Neither address changes."],
          ],
          explanation: [
            "IP manzilni qurilma ulangan tarmoq beradi, shuning uchun u o‘zgaradi. MAC manzil tarmoq kartasiga bog‘langan.",
            "The IP address comes from the network the device joins, so it changes. The MAC address belongs to the network card.",
          ],
        },
        summary: [
          "MAC manzil LAN ichida kadrni, IP manzil tarmoqlar orasida paketni yetkazadi.",
          "A MAC address delivers frames inside a LAN; an IP address delivers packets between networks.",
        ],
        minutes: 10,
      },
      {
        id: "net-ipv4-subnet",
        title: ["IPv4 va tarmoq niqobi", "IPv4 and subnet masks"],
        objective: [
          "IPv4 manzilning tarmoq va xost qismini ajrating hamda /24 tarmoqdagi manzillar sonini hisoblang.",
          "Separate the network and host parts of an IPv4 address and count the addresses in a /24 network.",
        ],
        explanation: [
          "IPv4 manzil 32 bitdan iborat va to‘rtta sonda yoziladi, masalan 192.168.1.20. Tarmoq niqobi qaysi bitlar tarmoqqa tegishli ekanini ko‘rsatadi. 255.255.255.0 niqobi /24 deb ham yoziladi: dastlabki 24 bit tarmoqni, oxirgi 8 bit xostni bildiradi. 8 bit 256 ta manzil beradi; birinchisi (192.168.1.0) tarmoq manzili, oxirgisi (192.168.1.255) keng tarqatish manzili, shuning uchun qurilmalarga 254 ta manzil qoladi. 192.168.x.x, 10.x.x.x va 172.16–31.x.x shaxsiy diapazonlar internetda to‘g‘ridan-to‘g‘ri yo‘naltirilmaydi.",
          "An IPv4 address has 32 bits written as four numbers, for example 192.168.1.20. The subnet mask shows which bits belong to the network. The mask 255.255.255.0 is also written /24: the first 24 bits identify the network and the last 8 bits the host. Eight bits give 256 addresses; the first (192.168.1.0) is the network address and the last (192.168.1.255) is the broadcast address, which leaves 254 for devices. The private ranges 192.168.x.x, 10.x.x.x and 172.16–31.x.x are not routed directly on the internet.",
        ],
        example: {
          caption: ["192.168.1.0/24 tarmog‘i", "The 192.168.1.0/24 network"],
          rows: [
            [
              ["Tarmoq manzili", "Network address"],
              ["192.168.1.0", "192.168.1.0"],
            ],
            [
              ["Qurilmalar uchun", "Usable for devices"],
              ["192.168.1.1 — 192.168.1.254 (254 ta)", "192.168.1.1 to 192.168.1.254 (254)"],
            ],
            [
              ["Keng tarqatish manzili", "Broadcast address"],
              ["192.168.1.255", "192.168.1.255"],
            ],
          ],
        },
        activity: [
          "10.0.5.0/24 tarmog‘i uchun tarmoq manzilini, birinchi va oxirgi qurilma manzilini hamda keng tarqatish manzilini yozing.",
          "For the network 10.0.5.0/24, write the network address, the first and last device addresses and the broadcast address.",
        ],
        question: {
          prompt: [
            "/24 tarmog‘ida qurilmalarga nechta manzil berish mumkin?",
            "How many addresses can be given to devices in a /24 network?",
          ],
          options: [
            ["256 ta.", "256."],
            ["24 ta.", "24."],
            ["254 ta.", "254."],
          ],
          explanation: [
            "8 bit 256 ta manzil beradi. Tarmoq va keng tarqatish manzillari ayirilgach, qurilmalarga 254 ta qoladi.",
            "Eight host bits give 256 addresses. After removing the network and broadcast addresses, 254 remain for devices.",
          ],
        },
        summary: [
          "Niqob manzilni tarmoq va xost qismlariga bo‘ladi; /24 tarmoqda 254 ta qurilma manzili bor.",
          "The mask splits an address into network and host parts; a /24 network has 254 device addresses.",
        ],
        minutes: 11,
      },
      {
        id: "net-dhcp-dns",
        title: ["DHCP va DNS", "DHCP and DNS"],
        objective: [
          "DHCP qurilmaga nima berishini va DNS nomni qanday manzilga aylantirishini tushuntiring.",
          "Explain what DHCP gives a device and how DNS turns a name into an address.",
        ],
        explanation: [
          "Qurilma tarmoqqa ulanganda DHCP serveri unga avtomatik ravishda IP manzil, tarmoq niqobi, standart shlyuz (router manzili) va DNS server manzilini beradi. Shu tufayli foydalanuvchi hech narsani qo‘lda sozlamaydi. DNS esa odamlar eslay oladigan nomni, masalan katalog.example, IP manzilga aylantiradi. Brauzer avval DNS dan manzilni so‘raydi, keyin shu manzilga ulanadi.",
          "When a device joins a network, a DHCP server automatically gives it an IP address, a subnet mask, a default gateway (the router's address) and a DNS server address. That is why users rarely configure anything by hand. DNS turns a name people can remember, such as catalog.example, into an IP address. A browser first asks DNS for the address, then connects to it.",
        ],
        example: {
          caption: ["Ulanishdan sahifagacha", "From joining to the page"],
          rows: [
            [
              ["DHCP", "DHCP"],
              [
                "Noutbuk 192.168.1.35 manzilini, niqob va shlyuz 192.168.1.1 ni oladi.",
                "The laptop receives 192.168.1.35, a mask and the gateway 192.168.1.1.",
              ],
            ],
            [
              ["DNS so‘rovi", "DNS query"],
              [
                "«katalog.example qayerda?» — javob: 203.0.113.10.",
                "“Where is catalog.example?” Answer: 203.0.113.10.",
              ],
            ],
            [
              ["Ulanish", "Connection"],
              ["Brauzer 203.0.113.10 manziliga ulanadi.", "The browser connects to 203.0.113.10."],
            ],
          ],
        },
        activity: [
          "Telefoningiz Wi-Fi ga ulanganda qaysi ma’lumotlarni avtomatik olganini sozlamalardan toping: IP manzil, shlyuz va DNS. Har biri nima uchun kerakligini bir jumlada yozing.",
          "Find, in your phone's Wi-Fi settings, what it received automatically: IP address, gateway and DNS. Write one sentence on why each is needed.",
        ],
        question: {
          prompt: [
            "Brauzer «katalog.example» nomini IP manzilga aylantirish uchun nimadan foydalanadi?",
            "What does the browser use to turn the name “catalog.example” into an IP address?",
          ],
          options: [
            ["DNS.", "DNS."],
            ["DHCP.", "DHCP."],
            ["Switch.", "A switch."],
          ],
          explanation: [
            "Nomni manzilga DNS aylantiradi. DHCP esa qurilmaning o‘ziga manzil va sozlamalarni beradi.",
            "DNS turns names into addresses. DHCP gives the device its own address and settings.",
          ],
        },
        summary: [
          "DHCP qurilmani avtomatik sozlaydi, DNS esa nomlarni IP manzillarga aylantiradi.",
          "DHCP configures a device automatically, and DNS turns names into IP addresses.",
        ],
        minutes: 10,
      },
    ],
  },
  {
    id: "network-transport",
    title: ["Transport va ilovalar", "Transport and applications"],
    lessons: [
      {
        id: "net-tcp-udp",
        title: ["TCP va UDP", "TCP and UDP"],
        objective: [
          "Vazifa uchun TCP yoki UDP mos kelishini ishonchlilik va tezlik bo‘yicha tanlang.",
          "Choose TCP or UDP for a task by weighing reliability against speed.",
        ],
        explanation: [
          "TCP ma’lumot yuborishdan oldin ulanish o‘rnatadi, har bir qism yetib kelganini tasdiqlaydi, yo‘qolganini qayta yuboradi va tartibni tiklaydi. Shuning uchun fayl, veb-sahifa va xatlar TCP orqali yuboriladi. UDP ulanish o‘rnatmaydi va tasdiq kutmaydi; u yengilroq va kechikishi kamroq. Ovozli qo‘ng‘iroq yoki onlayn o‘yinda bitta yo‘qolgan paketni kutishdan ko‘ra keyingisini olish muhimroq, shuning uchun ular ko‘pincha UDP dan foydalanadi.",
          "TCP sets up a connection before sending, confirms each part arrives, resends what is lost and restores the order. That is why files, web pages and email travel over TCP. UDP sets up no connection and waits for no confirmation; it is lighter and has less delay. In a voice call or an online game, getting the next packet matters more than waiting for a lost one, so they often use UDP.",
        ],
        example: {
          caption: ["Qaysi protokol mos keladi?", "Which protocol fits?"],
          rows: [
            [
              ["Katalog faylini yuklab olish", "Downloading the catalogue file"],
              [
                "TCP — har bir bayt to‘liq yetib kelishi kerak.",
                "TCP — every byte must arrive intact.",
              ],
            ],
            [
              ["Kutubxonachilar bilan ovozli qo‘ng‘iroq", "A voice call with librarians"],
              [
                "UDP — kechikish yo‘qotishdan muhimroq.",
                "UDP — low delay matters more than an occasional loss.",
              ],
            ],
          ],
        },
        activity: [
          "Beshta ilovani yozing, masalan xabar yuborish, video qo‘ng‘iroq va fayl yuklash. Har biri uchun TCP yoki UDP ni tanlang va sababini qisqa yozing.",
          "List five applications, such as messaging, a video call and a file download. Choose TCP or UDP for each and give a short reason.",
        ],
        question: {
          prompt: [
            "Kitoblar ro‘yxati faylini yuborishda har bir qator to‘liq yetib kelishi kerak. Qaysi protokol mos?",
            "A book-list file must arrive with every line intact. Which protocol fits?",
          ],
          options: [
            ["UDP, chunki u tezroq.", "UDP, because it is faster."],
            [
              "TCP, chunki u yetib kelishni tasdiqlaydi va yo‘qolganini qayta yuboradi.",
              "TCP, because it confirms delivery and resends what is lost.",
            ],
            [
              "Hech qaysi, fayllar tarmoqda yuborilmaydi.",
              "Neither, files are not sent over networks.",
            ],
          ],
          explanation: [
            "To‘liqlik muhim bo‘lsa, TCP tanlanadi. UDP yo‘qolgan paketni qayta yubormaydi.",
            "When completeness matters, choose TCP. UDP does not resend lost packets.",
          ],
        },
        summary: [
          "TCP ishonchli va tartibli, UDP yengil va tez; tanlov vazifaga bog‘liq.",
          "TCP is reliable and ordered, UDP is light and fast; the task decides.",
        ],
        minutes: 10,
      },
      {
        id: "net-ports",
        title: ["Portlar va xizmatlar", "Ports and services"],
        objective: [
          "Port raqami bitta qurilmadagi turli xizmatlarni qanday ajratishini tushuntiring.",
          "Explain how a port number separates different services on one device.",
        ],
        explanation: [
          "Bitta serverda bir vaqtda bir nechta xizmat ishlashi mumkin. IP manzil qurilmani, port raqami esa undagi xizmatni ko‘rsatadi. IP manzil bilan port birgalikda soket deyiladi, masalan 203.0.113.10:443. Ba’zi portlar odatiy: 80 — HTTP, 443 — HTTPS, 53 — DNS, 22 — SSH. Xavfsizlik uchun serverda faqat kerakli portlar ochiq qoldiriladi.",
          "One server can run several services at once. The IP address identifies the device and the port number identifies the service on it. An IP address and a port together form a socket, for example 203.0.113.10:443. Some ports are well known: 80 for HTTP, 443 for HTTPS, 53 for DNS, 22 for SSH. For safety, a server keeps only the ports it needs open.",
        ],
        example: {
          caption: ["Kutubxona serveridagi xizmatlar", "Services on the library server"],
          rows: [
            [
              ["443 (HTTPS)", "443 (HTTPS)"],
              ["Shifrlangan katalog sayti.", "The encrypted catalogue website."],
            ],
            [
              ["53 (DNS)", "53 (DNS)"],
              ["Ichki nomlarni manzilga aylantirish.", "Resolving internal names to addresses."],
            ],
            [
              ["22 (SSH)", "22 (SSH)"],
              [
                "Administrator uchun masofaviy boshqaruv, faqat ichki tarmoqdan.",
                "Remote administration, allowed only from the internal network.",
              ],
            ],
          ],
        },
        activity: [
          "Kutubxona serveri uchun ochiq qolishi kerak bo‘lgan portlar ro‘yxatini tuzing. Har biri qaysi xizmatga tegishli ekanini va kimga ochiq bo‘lishini yozing.",
          "Make a list of ports the library server should keep open. Write which service each belongs to and who it should be open to.",
        ],
        question: {
          prompt: [
            "Brauzer shifrlangan katalog saytini ochmoqda. Odatda qaysi portga ulanadi?",
            "A browser opens the encrypted catalogue site. Which port does it usually connect to?",
          ],
          options: [
            ["22-port.", "Port 22."],
            ["53-port.", "Port 53."],
            ["443-port.", "Port 443."],
          ],
          explanation: [
            "HTTPS odatda 443-portdan foydalanadi. 22 — SSH, 53 — DNS uchun.",
            "HTTPS usually uses port 443. Port 22 is for SSH and port 53 is for DNS.",
          ],
        },
        summary: [
          "IP manzil qurilmani, port esa xizmatni topadi; faqat kerakli portlarni oching.",
          "The IP address finds the device and the port finds the service; open only the ports you need.",
        ],
        minutes: 9,
      },
      {
        id: "net-http",
        title: ["Veb-so‘rov qanday yo‘l bosadi", "How a web request travels"],
        objective: [
          "Brauzerda manzil yozilgandan sahifa ochilgunicha bo‘lgan bosqichlarni tartib bilan ayting.",
          "List, in order, the steps from typing an address to seeing the page.",
        ],
        explanation: [
          "Brauzerga katalog.example yozilganda bir nechta bosqich ketma-ket bajariladi. Avval DNS nomni IP manzilga aylantiradi. Keyin brauzer serverning 443-portiga TCP ulanishini o‘rnatadi. TLS ulanishni shifrlaydi va server haqiqiyligini sertifikat orqali tekshiradi. Shundan so‘ng brauzer HTTP so‘rovini yuboradi va server sahifa bilan javob beradi. Har bir bosqich oldingisiga tayanadi.",
          "When you type catalog.example into a browser, several steps run in sequence. First, DNS turns the name into an IP address. Next, the browser opens a TCP connection to the server's port 443. TLS encrypts the connection and checks the server's identity with a certificate. Then the browser sends an HTTP request and the server replies with the page. Each step depends on the one before.",
        ],
        example: {
          caption: [
            "Brauzer yuboradigan HTTP so‘rovi (soddalashtirilgan)",
            "The HTTP request a browser sends (simplified)",
          ],
          source:
            "GET /kitoblar?nom=python HTTP/1.1\nHost: catalog.example\nAccept: text/html\n\nHTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8",
        },
        activity: [
          "Sayt ochilmay qolgan holatni tasavvur qiling. To‘rt bosqichning har biri (DNS, TCP, TLS, HTTP) ishlamasa, foydalanuvchi qanday belgi ko‘rishi mumkinligini yozing.",
          "Imagine a site will not open. For each of the four steps (DNS, TCP, TLS, HTTP), write what sign a user might see if that step failed.",
        ],
        question: {
          prompt: [
            "Brauzer sahifani so‘rashdan oldin birinchi navbatda nima qiladi?",
            "What does the browser do first, before requesting the page?",
          ],
          options: [
            [
              "DNS orqali nomni IP manzilga aylantiradi.",
              "It resolves the name to an IP address through DNS.",
            ],
            ["Sahifani ekranga chizadi.", "It draws the page on screen."],
            ["Serverga HTTP javobini yuboradi.", "It sends an HTTP response to the server."],
          ],
          explanation: [
            "Ulanish uchun manzil kerak, shuning uchun DNS birinchi keladi. Sahifani chizish oxirgi bosqich, javobni esa server yuboradi.",
            "A connection needs an address, so DNS comes first. Drawing the page is the last step, and the server is the one that sends the response.",
          ],
        },
        summary: [
          "Veb-so‘rov tartibi: DNS, TCP, TLS, HTTP so‘rovi va javob.",
          "A web request runs DNS, TCP, TLS, then the HTTP request and response.",
        ],
        minutes: 11,
      },
    ],
  },
  {
    id: "network-routing",
    title: ["Kommutatsiya va marshrutlash", "Switching and routing"],
    lessons: [
      {
        id: "net-vlan",
        title: [
          "VLAN: bitta kommutatorda bir nechta tarmoq",
          "VLANs: several networks on one switch",
        ],
        objective: [
          "VLAN nima uchun kerakligini va kommutator portlari VLAN larga qanday bo‘linishini tushuntiring.",
          "Explain why VLANs are used and how switch ports are split between them.",
        ],
        explanation: [
          "Bog‘ kutubxonasida o‘quvchilar zali va xodimlar xonasi bitta kommutatorga ulangan. Odatda bitta kommutatordagi hamma qurilma bitta tarmoqda bo‘ladi va bir-birini ko‘radi. VLAN (virtual LAN) kommutatorni mantiqan bir nechta alohida tarmoqqa bo‘ladi: har bir port qaysidir VLAN ga biriktiriladi. VLAN 10 dagi kompyuter VLAN 20 dagi kompyuterga router bo‘lmasa yeta olmaydi. Bu xavfsizlikni oshiradi va keng tarqatma (broadcast) xabarlarni kamaytiradi.",
          "In the Bog‘ library, the reading room and the staff office share one switch. Normally every device on a switch is in one network and can reach the others. A VLAN (virtual LAN) splits the switch logically into separate networks: each port is assigned to a VLAN. A computer in VLAN 10 cannot reach one in VLAN 20 without a router. This improves security and cuts down broadcast traffic.",
        ],
        example: {
          caption: ["Kutubxona kommutatoridagi VLAN lar", "VLANs on the library switch"],
          rows: [
            [
              ["VLAN 10 ZAL", "VLAN 10 ZAL"],
              ["Fa0/1–Fa0/2: o‘quvchilar kompyuterlari.", "Fa0/1–Fa0/2: reader computers."],
            ],
            [
              ["VLAN 20 XODIM", "VLAN 20 XODIM"],
              ["Fa0/3–Fa0/4: xodimlar kompyuterlari.", "Fa0/3–Fa0/4: staff computers."],
            ],
            [
              ["Buyruqlar", "Commands"],
              [
                "vlan 10, name ZAL, interface fa0/1, switchport access vlan 10.",
                "vlan 10, name ZAL, interface fa0/1, switchport access vlan 10.",
              ],
            ],
          ],
        },
        activity: [
          "O‘quv markazi yoki ofis uchun ikki-uchta VLAN o‘ylab toping. Har biriga raqam, nom va unda turadigan qurilmalarni yozing.",
          "Plan two or three VLANs for a training centre or an office. Give each a number, a name and the devices it holds.",
        ],
        question: {
          prompt: [
            "Bitta kommutatorda PC-A VLAN 10 da, PC-C VLAN 20 da. Router yo‘q. Ping natijasi qanday bo‘ladi?",
            "On one switch, PC-A is in VLAN 10 and PC-C is in VLAN 20. There is no router. What does a ping do?",
          ],
          options: [
            [
              "Ping o‘tadi, chunki ular bitta kommutatorda.",
              "It succeeds because they share a switch.",
            ],
            [
              "Ping o‘tmaydi: VLAN lar alohida tarmoq.",
              "It fails: the VLANs are separate networks.",
            ],
            ["Ping faqat kabel almashtirilsa o‘tadi.", "It only works after swapping cables."],
          ],
          explanation: [
            "VLAN lar bitta kommutatorni alohida tarmoqlarga bo‘ladi. Ularni faqat router (yoki 3-sath kommutator) bog‘laydi.",
            "VLANs split one switch into separate networks. Only a router (or a layer 3 switch) joins them.",
          ],
        },
        summary: [
          "VLAN kommutator portlarini alohida mantiqiy tarmoqlarga bo‘ladi.",
          "A VLAN splits switch ports into separate logical networks.",
        ],
        minutes: 10,
      },
      {
        id: "net-inter-vlan",
        title: [
          "Inter-VLAN: VLAN larni router bilan bog‘lash",
          "Inter-VLAN: joining VLANs with a router",
        ],
        objective: [
          "Trunk port va router subinterfeyslari VLAN lar orasida qanday yo‘l ochishini tushuntiring.",
          "Explain how a trunk port and router subinterfaces route between VLANs.",
        ],
        explanation: [
          "VLAN lar ajratilgan, lekin xodimlar o‘quvchilar zalidagi printerga chiqishi kerak. Har VLAN — alohida IP tarmoq, ularni router bog‘laydi. Har VLAN ga alohida kabel tortmaslik uchun kommutator va router orasida bitta trunk ishlatiladi: u barcha VLAN larni olib o‘tadi va har VLAN kadriga 802.1Q yorlig‘ini qo‘shadi. Router tomonda bitta fizik port subinterfeyslarga bo‘linadi (G0/0.10, G0/0.20). Har subinterfeys o‘z VLAN ining shlyuzi bo‘ladi. Bu usul “router-on-a-stick” deb ataladi.",
          "The VLANs are separated, but staff still need the printer in the reading room. Each VLAN is its own IP network, and a router joins them. Instead of one cable per VLAN, one trunk links the switch and the router: it carries every VLAN and tags each frame with 802.1Q. On the router, one physical port is split into subinterfaces (G0/0.10, G0/0.20), each the gateway for its VLAN. This is called router-on-a-stick.",
        ],
        example: {
          caption: ["Router-on-a-stick sozlamasi", "Router-on-a-stick setup"],
          rows: [
            [
              ["Kommutator", "Switch"],
              [
                "Routerga qaragan port: switchport mode trunk.",
                "The port facing the router: switchport mode trunk.",
              ],
            ],
            [
              ["G0/0.10", "G0/0.10"],
              [
                "encapsulation dot1Q 10, ip address 192.168.10.1 /24.",
                "encapsulation dot1Q 10, ip address 192.168.10.1 /24.",
              ],
            ],
            [
              ["Kompyuterlar", "Computers"],
              [
                "VLAN 10 dagilarning shlyuzi 192.168.10.1, VLAN 20 dagilarniki 192.168.20.1.",
                "Gateway 192.168.10.1 in VLAN 10 and 192.168.20.1 in VLAN 20.",
              ],
            ],
          ],
        },
        activity: [
          "Ikki VLAN uchun router subinterfeyslari jadvalini tuzing: nomi, dot1Q raqami, IP manzili va shu VLAN dagi kompyuterlar shlyuzi.",
          "Draw up a router subinterface table for two VLANs: name, dot1Q number, IP address and the gateway its computers use.",
        ],
        question: {
          prompt: [
            "Router subinterfeysi G0/0.20 qaysi VLAN niki ekanini nima belgilaydi?",
            "What decides which VLAN the subinterface G0/0.20 belongs to?",
          ],
          options: [
            ["Subinterfeys nomidagi .20 raqami.", "The .20 in its name."],
            ["Kommutatordagi port raqami.", "The port number on the switch."],
            ["encapsulation dot1Q 20 buyrug‘i.", "The encapsulation dot1Q 20 command."],
          ],
          explanation: [
            "VLAN ni encapsulation dot1Q buyrug‘i belgilaydi. Nomdagi raqam faqat qulaylik uchun mos qilib qo‘yiladi.",
            "The encapsulation dot1Q command sets the VLAN. The number in the name only matches it for convenience.",
          ],
        },
        summary: [
          "Trunk barcha VLAN larni olib o‘tadi, router subinterfeyslari esa har VLAN ga shlyuz bo‘ladi.",
          "A trunk carries every VLAN, and router subinterfaces act as each VLAN's gateway.",
        ],
        minutes: 11,
      },
      {
        id: "net-static-routing",
        title: ["Statik marshrutlash", "Static routing"],
        objective: [
          "Router uzoq tarmoqqa yo‘lni qanday bilishini va statik marshrut qanday yozilishini tushuntiring.",
          "Explain how a router learns a path to a remote network and how a static route is written.",
        ],
        explanation: [
          "Bog‘ kutubxonasining ikkinchi filiali ochildi: har filialda o‘z routeri bor, routerlar 10.0.0.0/30 tarmog‘i orqali ulangan. Router faqat o‘ziga to‘g‘ridan-to‘g‘ri ulangan tarmoqlarni biladi. Narigi filial tarmog‘iga yo‘lni unga aytish kerak. Statik marshrut shuni aytadi: “192.168.2.0/24 ga borish uchun paketni 10.0.0.2 ga ber”. Javob ham qaytishi uchun ikkinchi router ham birinchi filial tarmog‘iga yo‘lni bilishi shart.",
          "The Bog‘ library opened a second branch: each branch has its own router, joined over 10.0.0.0/30. A router only knows the networks connected to it directly, so it must be told the path to the other branch. A static route says: to reach 192.168.2.0/24, hand the packet to 10.0.0.2. For the reply to come back, the second router needs a route to the first branch as well.",
        ],
        example: {
          caption: ["Ikki filial marshrutlari", "Routes for two branches"],
          rows: [
            [
              ["R1", "R1"],
              [
                "ip route 192.168.2.0 255.255.255.0 10.0.0.2",
                "ip route 192.168.2.0 255.255.255.0 10.0.0.2",
              ],
            ],
            [
              ["R2", "R2"],
              [
                "ip route 192.168.1.0 255.255.255.0 10.0.0.1",
                "ip route 192.168.1.0 255.255.255.0 10.0.0.1",
              ],
            ],
            [
              ["Tekshirish", "Check"],
              [
                "show ip route: S belgili qator statik marshrut.",
                "show ip route: a line marked S is a static route.",
              ],
            ],
          ],
        },
        activity: [
          "Uchta filial zanjiri uchun (R1–R2–R3) har routerga qaysi statik marshrutlar kerakligini yozing. Nechta marshrut chiqdi?",
          "For a chain of three branches (R1–R2–R3), list the static routes each router needs. How many did you get?",
        ],
        question: {
          prompt: [
            "R1 da R2 orqasidagi tarmoqqa marshrut bor, R2 da esa R1 tarmog‘iga marshrut yo‘q. PC-A dan PC-B ga ping nima bo‘ladi?",
            "R1 has a route to the network behind R2, but R2 has no route back. What happens to a ping from PC-A to PC-B?",
          ],
          options: [
            [
              "So‘rov yetadi, lekin javob qaytmaydi: ping o‘tmaydi.",
              "The request arrives but no reply returns: the ping fails.",
            ],
            ["Ping o‘tadi, bitta marshrut yetarli.", "It succeeds; one route is enough."],
            ["Ping faqat R1 dan o‘tadi.", "It only works from R1."],
          ],
          explanation: [
            "Ping ikki yo‘nalishli: R2 javobni R1 tarafga yuborish uchun ham marshrutni bilishi kerak.",
            "A ping goes both ways: R2 also needs a route to send the reply back.",
          ],
        },
        summary: [
          "Statik marshrut routerga uzoq tarmoqqa keyingi hopni ko‘rsatadi; u ikki tomonda kerak.",
          "A static route gives a router the next hop to a remote network, and it is needed on both sides.",
        ],
        minutes: 11,
      },
      {
        id: "net-ospf",
        title: ["OSPF: dinamik marshrutlash", "OSPF: dynamic routing"],
        objective: [
          "Dinamik marshrutlash statikdan nimasi bilan farq qilishini va OSPF qo‘shnilari qanday yo‘l almashishini tushuntiring.",
          "Explain how dynamic routing differs from static routing and how OSPF neighbours share routes.",
        ],
        explanation: [
          "Filiallar uchtaga yetganda statik marshrutlar ko‘payib ketdi, yangi tarmoq qo‘shilsa, har routerni qayta sozlash kerak. Dinamik marshrutlash protokoli bu ishni routerlarning o‘ziga topshiradi. OSPF da qo‘shni routerlar bir-birini topadi (neighbor), o‘z tarmoqlari haqida xabar almashadi va har biri eng qisqa yo‘lni o‘zi hisoblaydi. network buyrug‘i qaysi interfeyslar OSPF da ishlashini belgilaydi; u wildcard (teskari maska) bilan yoziladi.",
          "With three branches, static routes multiplied, and every new network meant reconfiguring each router. A dynamic routing protocol hands that work to the routers. In OSPF, neighbouring routers find each other, exchange information about their networks, and each works out the shortest path itself. The network command chooses which interfaces run OSPF; it uses a wildcard (inverse mask).",
        ],
        example: {
          caption: ["OSPF ni yoqish", "Turning on OSPF"],
          rows: [
            [
              ["Buyruq", "Command"],
              [
                "router ospf 1, network 192.168.1.0 0.0.0.255 area 0",
                "router ospf 1, network 192.168.1.0 0.0.0.255 area 0",
              ],
            ],
            [
              ["Wildcard", "Wildcard"],
              ["/24 uchun 0.0.0.255, /30 uchun 0.0.0.3.", "0.0.0.255 for /24, 0.0.0.3 for /30."],
            ],
            [
              ["Tekshirish", "Check"],
              [
                "show ip ospf neighbor va show ip route: O belgili qatorlar.",
                "show ip ospf neighbor and show ip route: lines marked O.",
              ],
            ],
          ],
        },
        activity: [
          "Statik marshrut va OSPF ni solishtiring: sozlash vaqti, yangi tarmoq qo‘shilganda nima bo‘ladi, kabel uzilganda nima bo‘ladi. Har biri uchun bir jumla yozing.",
          "Compare static routes and OSPF: setup time, adding a network, and a cable failure. Write one sentence for each.",
        ],
        question: {
          prompt: [
            "255.255.255.252 maskali tarmoq uchun OSPF network buyrug‘ida qaysi wildcard yoziladi?",
            "Which wildcard goes in the OSPF network command for a 255.255.255.252 network?",
          ],
          options: [
            ["255.255.255.252", "255.255.255.252"],
            ["0.0.0.252", "0.0.0.252"],
            ["0.0.0.3", "0.0.0.3"],
          ],
          explanation: [
            "Wildcard — maskaning teskarisi: har oktetni 255 dan ayiramiz, 255 − 252 = 3.",
            "The wildcard is the inverse mask: subtract each octet from 255, and 255 − 252 = 3.",
          ],
        },
        summary: [
          "OSPF da routerlar qo‘shnilar bilan yo‘l almashadi va marshrut jadvalini o‘zi to‘ldiradi.",
          "In OSPF, routers share routes with neighbours and fill their routing tables themselves.",
        ],
        minutes: 12,
      },
      {
        id: "net-acl",
        title: ["ACL: kirishni cheklash", "ACLs: limiting access"],
        objective: [
          "Standart ACL qoidalari qanday tekshirilishini va ACL qaysi interfeysga qo‘yilishini tushuntiring.",
          "Explain how standard ACL rules are checked and which interface an ACL belongs on.",
        ],
        explanation: [
          "Kutubxonaning hisob-kitob serveri alohida tarmoqda. Mehmonlar kompyuteri unga kira olmasligi, xodimlar esa kira olishi kerak. ACL (access control list) — routerdagi qoidalar ro‘yxati: qaysi paket o‘tadi (permit), qaysi to‘xtaydi (deny). Qoidalar yuqoridan pastga tekshiriladi, birinchi mos kelgani ishlaydi. Ro‘yxat oxirida yashirin “deny any” bor. Standart ACL (1–99) faqat manba manzilini ko‘radi, shuning uchun u serverga (maqsadga) yaqin interfeysga, chiquvchi yo‘nalishda qo‘yiladi.",
          "The library's accounts server sits on its own network. The guest computer must not reach it, while staff must. An ACL (access control list) is a list of rules on a router: which packets pass (permit) and which stop (deny). Rules are checked from the top and the first match wins. A hidden deny any sits at the end. A standard ACL (1–99) only sees the source address, so it goes on the interface nearest the destination, outbound.",
        ],
        example: {
          caption: ["Serverni himoyalovchi ACL", "An ACL that protects the server"],
          rows: [
            [
              ["1-qoida", "Rule 1"],
              [
                "access-list 1 deny host 192.168.10.10 — mehmon kompyuteri.",
                "access-list 1 deny host 192.168.10.10 — the guest computer.",
              ],
            ],
            [
              ["2-qoida", "Rule 2"],
              [
                "access-list 1 permit any — qolgan hamma.",
                "access-list 1 permit any — everyone else.",
              ],
            ],
            [
              ["Qo‘llash", "Apply"],
              ["interface g0/1, ip access-group 1 out.", "interface g0/1, ip access-group 1 out."],
            ],
          ],
        },
        activity: [
          "O‘quv markazi uchun bitta ACL yozing: qaysi kompyuter qaysi serverga kira olmasligi kerak, qaysi qoidalar va qaysi interfeys. Qoidalar tartibini tekshiring.",
          "Write one ACL for a training centre: who must not reach which server, the rules, and the interface. Check the order of the rules.",
        ],
        question: {
          prompt: [
            "ACL da faqat “access-list 1 deny host 192.168.10.10” bor va u interfeysga qo‘yilgan. Boshqa kompyuterlar serverga kira oladimi?",
            "An ACL holds only “access-list 1 deny host 192.168.10.10” and is applied. Can the other computers reach the server?",
          ],
          options: [
            ["Ha, faqat bitta kompyuter to‘xtatilgan.", "Yes, only one computer is blocked."],
            [
              "Yo‘q: oxiridagi yashirin deny any qolganlarni ham to‘xtatadi.",
              "No: the hidden deny any at the end stops the rest too.",
            ],
            ["Faqat router qayta yuklangandan keyin.", "Only after the router restarts."],
          ],
          explanation: [
            "Hech bir qoida mos kelmasa, yashirin deny any ishlaydi. Shuning uchun permit any qatori kerak.",
            "When no rule matches, the hidden deny any applies. That is why the permit any line is needed.",
          ],
        },
        summary: [
          "ACL qoidalari tartib bilan tekshiriladi va oxirida yashirin deny any turadi.",
          "ACL rules are checked in order, and a hidden deny any sits at the end.",
        ],
        minutes: 11,
      },
    ],
  },
  {
    id: "network-project",
    title: ["Amaliy tarmoq", "Practical networking"],
    lessons: [
      {
        id: "net-troubleshoot",
        title: ["ping va traceroute bilan tekshirish", "Troubleshooting with ping and traceroute"],
        objective: [
          "Ulanish muammosini ping va traceroute natijalari asosida bosqichma-bosqich toping.",
          "Locate a connection problem step by step from ping and traceroute output.",
        ],
        explanation: [
          "ping manzilga ICMP so‘rovi yuboradi va javob qancha vaqtda kelganini ko‘rsatadi. traceroute (Windows da tracert) paket manzilga borguncha o‘tgan routerlarni birma-bir sanaydi. Tekshiruvni yaqindan uzoqqa olib boring: avval o‘z shlyuzingiz, keyin tashqi IP manzil, so‘ng nom. Agar IP manzilga ping o‘tsa-yu, nomga o‘tmasa, muammo ehtimol DNS da. Ba’zi serverlar ICMP ni bloklaydi, shuning uchun javob yo‘qligi har doim ham server ishlamayotganini anglatmaydi.",
          "ping sends an ICMP request to an address and shows how long the reply takes. traceroute (tracert on Windows) lists the routers a packet passes through on its way. Test from near to far: first your own gateway, then an outside IP address, then a name. If pinging the IP address works but the name fails, the problem is probably DNS. Some servers block ICMP, so a missing reply does not always mean the server is down.",
        ],
        example: {
          caption: [
            "Shlyuzni tekshirish (namunaviy natija)",
            "Checking the gateway (sample output)",
          ],
          source:
            "> ping 192.168.1.1\nReply from 192.168.1.1: bytes=32 time=2ms TTL=64\nReply from 192.168.1.1: bytes=32 time=1ms TTL=64\n\n> ping katalog.example\nPing request could not find host katalog.example.",
        },
        activity: [
          "Namunaviy natijani o‘qing: shlyuzga ping o‘tdi, nom esa topilmadi. Keyingi ikki tekshiruv qadamini va muammo qaysi xizmatda bo‘lishi mumkinligini yozing.",
          "Read the sample output: the gateway replies but the name is not found. Write your next two checks and which service is the likely cause.",
        ],
        question: {
          prompt: [
            "8.8.8.8 kabi tashqi IP manzilga ping o‘tadi, lekin sayt nomi topilmaydi. Muammo ehtimol qayerda?",
            "Pinging an outside IP such as 8.8.8.8 works, but a site name cannot be found. Where is the problem likely to be?",
          ],
          options: [
            ["Uzilgan kabelda.", "An unplugged cable."],
            ["DNS da.", "DNS."],
            ["Monitor sozlamalarida.", "The monitor settings."],
          ],
          explanation: [
            "IP manzilga ping o‘tgani fizik aloqa va marshrut ishlayotganini ko‘rsatadi. Faqat nom ishlamasa, DNS ni tekshiring.",
            "A working ping to an IP address shows the cable and the route are fine. When only names fail, check DNS.",
          ],
        },
        summary: [
          "Yaqindan uzoqqa tekshiring: shlyuz, tashqi IP, keyin nom; har bir natija muammoni toraytiradi.",
          "Test from near to far: gateway, outside IP, then name; each result narrows the problem.",
        ],
        minutes: 11,
      },
      {
        id: "net-security-basics",
        title: ["Xavfsiz tarmoq asoslari", "Network security basics"],
        objective: [
          "Kichik tarmoqni himoya qiladigan asosiy choralarni tanlang.",
          "Choose the basic measures that protect a small network.",
        ],
        explanation: [
          "Kichik tarmoqni himoya qilish oddiy qadamlardan boshlanadi. Routerning zavod parolini kuchli va noyob parolga almashtiring. Wi-Fi uchun WPA3 yoki hech bo‘lmaganda WPA2 shifrlashdan foydalaning. Mehmonlar uchun alohida tarmoq yarating, shunda ular xodimlar kompyuterlariga kira olmaydi. Firewall faqat ruxsat etilgan ulanishlarni o‘tkazadi. Router va qurilmalar dasturiy ta’minotini yangilab turing.",
          "Protecting a small network starts with simple steps. Replace the router's factory password with a strong, unique one. Use WPA3, or at least WPA2, encryption for Wi-Fi. Create a separate guest network so visitors cannot reach staff computers. A firewall lets through only the connections you allow. Keep router and device software up to date.",
        ],
        example: {
          caption: ["Kutubxona uchun himoya rejasi", "A protection plan for the library"],
          rows: [
            [
              ["Xodimlar tarmog‘i", "Staff network"],
              ["WPA3, kuchli parol, faqat xodimlar uchun.", "WPA3, a strong password, staff only."],
            ],
            [
              ["Mehmon tarmog‘i", "Guest network"],
              [
                "Faqat internetga chiqadi, ichki qurilmalarni ko‘rmaydi.",
                "Internet access only, internal devices hidden.",
              ],
            ],
            [
              ["Firewall", "Firewall"],
              ["Tashqaridan faqat 443-portga ruxsat.", "From outside, only port 443 is allowed."],
            ],
          ],
        },
        activity: [
          "O‘zingiz biladigan kichik tarmoq uchun beshta himoya chorasini ustuvorlik tartibida yozing. Birinchi o‘rinni nima uchun tanlaganingizni tushuntiring.",
          "For a small network you know, list five protection measures in priority order. Explain why you put the first one first.",
        ],
        question: {
          prompt: [
            "Kutubxona mehmonlari Wi-Fi dan foydalanadi. Xodimlar kompyuterlarini himoya qilish uchun eng to‘g‘ri yo‘l qaysi?",
            "Library visitors use the Wi-Fi. What is the best way to protect the staff computers?",
          ],
          options: [
            ["Wi-Fi nomini qiziqarliroq qilish.", "Giving the Wi-Fi a more interesting name."],
            [
              "Barcha qurilmalarni bitta ochiq tarmoqqa ulash.",
              "Putting every device on one open network.",
            ],
            [
              "Mehmonlar uchun ichki qurilmalardan ajratilgan alohida tarmoq yaratish.",
              "Creating a separate guest network isolated from internal devices.",
            ],
          ],
          explanation: [
            "Alohida mehmon tarmog‘i mehmonlarni xodimlar qurilmalaridan ajratadi. Tarmoq nomi himoya bermaydi, ochiq umumiy tarmoq esa xavfni oshiradi.",
            "A separate guest network keeps visitors away from staff devices. A network name gives no protection, and one open shared network raises the risk.",
          ],
        },
        summary: [
          "Zavod parolini almashtiring, WPA3 dan foydalaning, mehmonlarni ajrating va yangilab turing.",
          "Change default passwords, use WPA3, separate guests and keep software updated.",
        ],
        minutes: 10,
      },
      {
        id: "net-office-plan",
        title: ["Amaliy loyiha: kichik ofis tarmog‘i", "Project: plan a small office network"],
        objective: [
          "Kichik tashkilot uchun qurilmalar, manzillar va himoya choralarini o‘z ichiga olgan tarmoq rejasini tuzing.",
          "Plan a network for a small organisation, covering devices, addresses and protection.",
        ],
        explanation: [
          "Yaxshi tarmoq rejasi ehtiyojdan boshlanadi: nechta qurilma, qaysi xizmatlar va kim nimaga kirishi kerak. So‘ng qurilmalarni tanlang: router, switch va kirish nuqtasi. Manzillash rejasini yozing, masalan xodimlar uchun 192.168.10.0/24 va mehmonlar uchun 192.168.20.0/24. Printerga doimiy manzil bering, qolganlarini DHCP ga qoldiring. Oxirida himoya choralarini va nosozlikni tekshirish tartibini qo‘shing.",
          "A good network plan starts from needs: how many devices, which services and who must reach what. Then choose devices: a router, a switch and an access point. Write an addressing plan, for example 192.168.10.0/24 for staff and 192.168.20.0/24 for guests. Give the printer a fixed address and leave the rest to DHCP. Finish with the protection measures and a troubleshooting routine.",
        ],
        example: {
          caption: ["Bog‘ kutubxonasi rejasi", "The Bog‘ library plan"],
          rows: [
            [
              ["Xodimlar", "Staff"],
              [
                "192.168.10.0/24, 6 kompyuter, printer 192.168.10.50 (doimiy).",
                "192.168.10.0/24, 6 computers, printer at 192.168.10.50 (fixed).",
              ],
            ],
            [
              ["Mehmonlar", "Guests"],
              [
                "192.168.20.0/24, faqat internet, DHCP orqali.",
                "192.168.20.0/24, internet only, addresses from DHCP.",
              ],
            ],
            [
              ["Qurilmalar", "Devices"],
              [
                "1 router (firewall bilan), 1 switch, 2 kirish nuqtasi.",
                "1 router with firewall, 1 switch, 2 access points.",
              ],
            ],
          ],
        },
        activity: [
          "Xayoliy kichik ofis uchun bir sahifalik reja yozing: qurilmalar soni, ikki tarmoq manzili, printer manzili, uchta himoya chorasi va ulanish yo‘qolganda tekshiriladigan uch qadam.",
          "Write a one-page plan for a fictional small office: device count, two network addresses, the printer address, three protection measures and three checks to run when the connection drops.",
        ],
        question: {
          prompt: [
            "Rejada printerga doimiy manzil, qolgan qurilmalarga DHCP berilgan. Buning asosiy sababi nima?",
            "The plan gives the printer a fixed address and the other devices DHCP. What is the main reason?",
          ],
          options: [
            [
              "Kompyuterlar printerni har doim bir manzilda topishi uchun.",
              "So the computers can always find the printer at the same address.",
            ],
            ["Printer tezroq chop etishi uchun.", "So the printer prints faster."],
            [
              "DHCP printerlar bilan umuman ishlamagani uchun.",
              "Because DHCP never works with printers.",
            ],
          ],
          explanation: [
            "Umumiy qurilmalarga doimiy manzil berilsa, ularga ulanish sozlamasi o‘zgarmaydi. Manzil chop etish tezligiga ta’sir qilmaydi.",
            "A fixed address keeps the connection settings for a shared device stable. The address has no effect on print speed.",
          ],
        },
        summary: [
          "Reja ehtiyojdan boshlanadi, so‘ng qurilmalar, manzillar va himoya tartibi qo‘shiladi.",
          "A plan starts with needs, then adds devices, addresses and protection.",
        ],
        minutes: 12,
      },
    ],
  },
];
