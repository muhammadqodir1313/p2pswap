import type { LessonStep } from "../course/types";

/**
 * Networks course, module 1, in the step format (docs/networks-course-steps/). The published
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
};
