import type { UpcomingCourse } from "./types.ts";

// Original PeerSwap outline. Only `js-values` is written; every other lesson is an outline (DEMO).
export const javascriptCourse: UpcomingCourse = {
  id: "javascript-fundamentals",
  order: 1,
  status: "skeleton",
  title: ["JavaScript asoslari", "JavaScript Fundamentals"],
  summary: [
    "HTML va CSS dan keyingi qadam: sahifani jonlantiradigan kichik dasturlar yozing.",
    "The next step after HTML and CSS: write small programs that make a page respond.",
  ],
  audience: [
    "HTML va CSS asoslarini tugatganlar uchun. Oldindan dasturlash tajribasi shart emas.",
    "For learners who finished HTML and CSS basics. No prior programming needed.",
  ],
  modules: [
    {
      id: "js-start",
      title: ["Qiymatlar va o‘zgaruvchilar", "Values and variables"],
      lessons: [
        { id: "js-values", title: ["let va const", "let and const"], minutes: 9 },
        {
          id: "js-types",
          title: ["Son, satr va mantiqiy qiymat", "Numbers, strings, booleans"],
          minutes: 10,
        },
        { id: "js-template", title: ["Shablon satrlar", "Template strings"], minutes: 9 },
        {
          id: "js-console",
          title: ["Konsol orqali tekshirish", "Checking with the console"],
          minutes: 10,
        },
      ],
    },
    {
      id: "js-logic",
      title: ["Shart va takrorlash", "Decisions and loops"],
      lessons: [
        { id: "js-compare", title: ["=== bilan solishtirish", "Comparing with ==="], minutes: 10 },
        { id: "js-if", title: ["if va else", "if and else"], minutes: 10 },
        { id: "js-loops", title: ["for va while", "for and while"], minutes: 11 },
        { id: "js-arrays", title: ["Massiv bo‘ylab yurish", "Walking an array"], minutes: 11 },
      ],
    },
    {
      id: "js-functions",
      title: ["Funksiyalar", "Functions"],
      lessons: [
        {
          id: "js-function",
          title: ["Funksiya e’lon qilish", "Declaring a function"],
          minutes: 10,
        },
        { id: "js-return", title: ["Qaytuvchi qiymat", "Return values"], minutes: 10 },
        { id: "js-arrow", title: ["Strelkali funksiyalar", "Arrow functions"], minutes: 9 },
        {
          id: "js-objects",
          title: ["Obyekt va xususiyatlar", "Objects and properties"],
          minutes: 11,
        },
      ],
    },
    {
      id: "js-dom",
      title: ["Sahifa bilan ishlash", "Working with the page"],
      lessons: [
        { id: "js-select", title: ["Elementni topish", "Selecting an element"], minutes: 10 },
        { id: "js-events", title: ["Bosish hodisasi", "Click events"], minutes: 11 },
        { id: "js-form", title: ["Forma qiymatini o‘qish", "Reading a form value"], minutes: 11 },
        {
          id: "js-project",
          title: ["Kutubxona navbati sahifasi", "Library queue page"],
          minutes: 12,
        },
      ],
    },
  ],
  sample: {
    id: "js-values",
    title: ["let va const", "let and const"],
    minutes: 9,
    language: "javascript",
    objective: [
      "Qaysi qiymat o‘zgarishi mumkinligini aniqlab, let yoki const ni tanlang.",
      "Decide whether a value may change, then choose let or const.",
    ],
    explanation: [
      "O‘zgaruvchi qiymatga nom beradi. const bilan e’lon qilingan nomga keyin yangi qiymat berib bo‘lmaydi. let bilan e’lon qilingan nomga esa berish mumkin.",
      "A variable gives a value a name. A name declared with const cannot be given a new value later. A name declared with let can.",
    ],
    steps: [
      [
        "O‘zgaruvchi qiymatga nom beradi. Masalan, kutubxonadagi bo‘sh o‘rinlar sonini seats deb atash mumkin.",
        "A variable gives a value a name. For example, call the number of free library seats seats.",
      ],
      [
        "const qiymat bir marta beriladigan nomlar uchun: kutubxona nomi kun davomida o‘zgarmaydi.",
        "const is for names given a value once: the library's name does not change during the day.",
      ],
      [
        "let qiymat keyin yangilanadigan nomlar uchun: bo‘sh o‘rinlar soni har bir kitobxon kelganda kamayadi.",
        "let is for names updated later: free seats drop each time a reader arrives.",
      ],
      [
        "Qoida: avval const yozing. Qiymatni keyin yangilash kerak bo‘lsagina let ga o‘ting.",
        "Rule of thumb: start with const. Switch to let only when the value must be updated later.",
      ],
    ],
    example: {
      caption: ["Kutubxona zalidagi bo‘sh o‘rinlar", "Free seats in the reading room"],
      source:
        'const library = "Markaziy zal";\nlet seats = 12;\nseats = seats - 1;\nconsole.log(library, seats);',
    },
    activity: [
      "Yana ikki kitobxon kelsa, qaysi satrni qo‘shasiz? Konsolda nima chiqishini yozing.",
      "Two more readers arrive. Which line would you add? Write what the console prints.",
    ],
    question: {
      prompt: [
        'Kod oxiriga library = "Kichik zal"; qo‘shilsa nima bo‘ladi?',
        'What happens if library = "Kichik zal"; is added at the end?',
      ],
      options: [
        [
          "Xato beradi: const nomga yangi qiymat berib bo‘lmaydi",
          "An error: a const name cannot be reassigned",
        ],
        ['library jimgina "Kichik zal" ga o‘zgaradi', 'library quietly becomes "Kichik zal"'],
        ["seats ham 12 ga qaytadi", "seats also resets to 12"],
      ],
      answer: 0,
      hint: [
        "library qaysi kalit so‘z bilan e’lon qilinganiga qarang. U nomga qayta qiymat berishga ruxsat beradimi?",
        "Look at which keyword declares library. Does it allow the name to be given a new value?",
      ],
      explanation: [
        "library const bilan e’lon qilingan, shuning uchun qayta qiymat berish xato beradi. seats ga ta’sir qilmaydi.",
        "library is declared with const, so reassigning it throws an error. It does not affect seats.",
      ],
    },
    summary: [
      "Odatiy tanlov const. Qiymat keyin yangilanishi kerak bo‘lsa, let ishlating.",
      "Default to const. Use let when the value must be updated later.",
    ],
  },
};
