import type { UpcomingCourse } from "./types.ts";

// Original PeerSwap outline. Only `git-status` is written; every other lesson is an outline (DEMO).
export const gitCourse: UpcomingCourse = {
  id: "git-terminal-fundamentals",
  order: 2,
  status: "skeleton",
  title: ["Git va terminal", "Git and the Terminal"],
  summary: [
    "Terminalda fayllar bilan ishlang va loyiha tarixini Git yordamida xavfsiz saqlang.",
    "Work with files in the terminal and keep a project's history safe with Git.",
  ],
  audience: [
    "Istalgan dasturlash kursi bilan birga o‘tish mumkin. Kompyuterda fayl va papkalarni bilish kifoya.",
    "Pairs with any programming course. Knowing files and folders on a computer is enough.",
  ],
  modules: [
    {
      id: "git-terminal",
      title: ["Terminal bilan tanishuv", "Meeting the terminal"],
      lessons: [
        { id: "git-shell", title: ["Buyruq qatori nima?", "What a command line is"], minutes: 8 },
        { id: "git-paths", title: ["Papkalar va yo‘llar", "Folders and paths"], minutes: 10 },
        {
          id: "git-files",
          title: ["Fayl yaratish va ko‘chirish", "Creating and moving files"],
          minutes: 10,
        },
        {
          id: "git-safety",
          title: ["Xavfli buyruqlardan ehtiyot bo‘lish", "Careful with risky commands"],
          minutes: 9,
        },
      ],
    },
    {
      id: "git-history",
      title: ["Birinchi tarix", "A first history"],
      lessons: [
        { id: "git-init", title: ["Omborni boshlash", "Starting a repository"], minutes: 9 },
        { id: "git-status", title: ["git status ni o‘qish", "Reading git status"], minutes: 9 },
        {
          id: "git-commit",
          title: ["Commit va yaxshi xabar", "Commits and good messages"],
          minutes: 10,
        },
        { id: "git-log", title: ["Tarixni ko‘rish", "Reading the history"], minutes: 9 },
      ],
    },
    {
      id: "git-branches",
      title: ["Tarmoqlar", "Branches"],
      lessons: [
        { id: "git-branch", title: ["Tarmoq ochish", "Creating a branch"], minutes: 10 },
        { id: "git-switch", title: ["Tarmoqlar orasida o‘tish", "Switching branches"], minutes: 9 },
        { id: "git-merge", title: ["Birlashtirish", "Merging"], minutes: 11 },
        {
          id: "git-conflict",
          title: ["Ziddiyatni hal qilish", "Resolving a conflict"],
          minutes: 12,
        },
      ],
    },
    {
      id: "git-remote",
      title: ["Masofaviy ombor va hamkorlik", "Remotes and collaboration"],
      lessons: [
        { id: "git-remote-add", title: ["Masofaviy ombor ulash", "Adding a remote"], minutes: 9 },
        { id: "git-push-pull", title: ["push va pull", "push and pull"], minutes: 10 },
        {
          id: "git-review",
          title: ["O‘zgarishni ko‘rib chiqishga berish", "Proposing a change for review"],
          minutes: 11,
        },
        {
          id: "git-project",
          title: ["Hamkorlikdagi kichik loyiha", "A small shared project"],
          minutes: 12,
        },
      ],
    },
  ],
  sample: {
    id: "git-status",
    title: ["git status ni o‘qish", "Reading git status"],
    minutes: 9,
    language: "shell",
    objective: [
      "git status chiqishidan faylning qaysi holatda ekanini aniqlang.",
      "Tell from git status output which state each file is in.",
    ],
    explanation: [
      "Git har bir faylni uch joyda kuzatadi: ishchi papka, tayyorlov hududi va commit qilingan tarix. git status fayl hozir qayerdaligini ko‘rsatadi.",
      "Git tracks each file in three places: the working folder, the staging area and committed history. git status shows where a file is now.",
    ],
    steps: [
      [
        "Ishchi papka: siz tahrir qilayotgan fayllar. O‘zgarish shu yerda boshlanadi.",
        "Working folder: the files you edit. A change starts here.",
      ],
      [
        "git add faylni tayyorlov hududiga qo‘yadi. Bu “keyingi commit ga shu kiradi” degani.",
        "git add puts a file in the staging area. It means: this goes into the next commit.",
      ],
      [
        "git commit tayyorlov hududidagi hamma narsani tarixga yozadi.",
        "git commit writes everything in the staging area into history.",
      ],
      [
        "git status har bir bo‘limda fayllarni ro‘yxatlaydi. Avval sarlavhani, keyin fayl nomini o‘qing.",
        "git status lists files under each heading. Read the heading first, then the file name.",
      ],
    ],
    example: {
      caption: ["Kitob ro‘yxati loyihasining holati", "Status of a book-list project"],
      source:
        "$ git status\nChanges to be committed:\n        modified:   books.txt\n\nChanges not staged for commit:\n        modified:   readers.txt\n\nUntracked files:\n        notes.txt",
    },
    activity: [
      "Faqat readers.txt ni keyingi commit ga qo‘shish uchun qaysi buyruqni yozasiz?",
      "Which command adds only readers.txt to the next commit?",
    ],
    question: {
      prompt: [
        "Hozir git commit bajarilsa, tarixga qaysi fayl yoziladi?",
        "If git commit runs now, which file goes into history?",
      ],
      options: [
        ["books.txt va readers.txt", "books.txt and readers.txt"],
        ["Faqat notes.txt", "Only notes.txt"],
        ["Faqat books.txt", "Only books.txt"],
      ],
      answer: 2,
      hint: [
        "commit faqat bitta bo‘limdagi fayllarni oladi. Qaysi sarlavha “commit” so‘zini o‘z ichiga oladi?",
        "commit takes files from one heading only. Which heading mentions committing?",
      ],
      explanation: [
        "Faqat “Changes to be committed” ostidagi fayl tayyorlangan. readers.txt hali tayyorlanmagan, notes.txt esa umuman kuzatilmaydi.",
        "Only the file under the staged heading is prepared. readers.txt is not staged yet, and notes.txt is not tracked at all.",
      ],
    },
    summary: [
      "git status — Git dagi xaritangiz: commit dan oldin har doim uni o‘qing.",
      "git status is your map in Git: read it before every commit.",
    ],
  },
};
