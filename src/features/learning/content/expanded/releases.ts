import { curriculum } from "./inventory.ts";
import { bilingual, type ExpandedLanguage, type Words } from "./types.ts";
import type { CourseRelease, PathRelease } from "../schema.ts";

type Discipline = keyof typeof curriculum;

const definitions = {
  cpp: [
    "cpp-fundamentals",
    "cpp-foundations",
    2,
    "programming",
    "cpp",
    "cpp",
    ["C++ asoslari", "C++ Fundamentals"],
    [
      "Natijalar, shartlar, takrorlash va funksiyalar orqali kichik ombor dasturini tuzing.",
      "Build a small workshop inventory program with output, decisions, loops and functions.",
    ],
    [
      "Qiymatlarni hisoblang, chegara holatlarini sinang va yechimni kichik funksiyalarga ajrating.",
      "Calculate values, test boundary cases and divide a solution into small functions.",
    ],
  ],
  python: [
    "python-fundamentals",
    "python-foundations",
    1,
    "programming",
    "python",
    "python",
    ["Python asoslari", "Python Fundamentals"],
    [
      "Python 3 da kichik amaliy dasturlar yozish uchun asos yarating.",
      "Learn Python 3 through small, practical programs.",
    ],
    [
      "Satr va sonlarni qayta ishlang, ma’lumotlarni to‘plang va mantiqni funksiyalarga ajrating.",
      "Process text and numbers, organize collections and extract reusable functions.",
    ],
  ],
  web: [
    "web-fundamentals",
    "web-foundations",
    1,
    "web-development",
    "html-css",
    "html",
    ["HTML va CSS asoslari", "HTML & CSS Fundamentals"],
    [
      "Mazmunli HTML va moslashuvchan CSS yordamida kirish sahifasini loyihalang.",
      "Design a landing page with semantic HTML and responsive CSS.",
    ],
    [
      "Formalarni tartiblang, sahifa maketini tuzing va uni kichik ekranlarga moslang.",
      "Structure forms, build layouts and adapt a page to small screens.",
    ],
  ],
  design: [
    "interface-fundamentals",
    "design-foundations",
    2,
    "design",
    "interface-design",
    undefined,
    ["Interfeys dizayni asoslari", "Interface Design Fundamentals"],
    [
      "Kutubxona bronlash oqimini foydalanuvchi maqsadidan qayta chizishgacha o‘rganing.",
      "Take a library booking flow from user needs to a tested redesign.",
    ],
    [
      "Vizual tartib va holatlarni tuzing, so‘ng eskizni vazifa bo‘yicha tekshiring.",
      "Design visual hierarchy and interaction states, then evaluate the sketch against a task.",
    ],
  ],
  sql: [
    "sql-fundamentals",
    "sql-foundations",
    1,
    "ai-data",
    "sql",
    "sql",
    ["SQL asoslari", "SQL Fundamentals"],
    [
      "Kichik sun’iy jadvallardan foydali hisobotlar oling.",
      "Turn small fictional tables into useful reports.",
    ],
    [
      "Qatorlarni tanlang, guruhlang va birlashtiring. Yetishmayotgan ma’lumotni tushuntiring.",
      "Select, group and join rows, then explain what missing data means.",
    ],
  ],
  marketing: [
    "marketing-fundamentals",
    "marketing-foundations",
    1,
    "marketing",
    "digital-marketing",
    undefined,
    ["Raqamli marketing asoslari", "Digital Marketing Fundamentals"],
    [
      "O‘quv kampaniyasi misolida auditoriya, kanal va o‘lchovlarni bog‘lang.",
      "Connect audience, channels and measurement through a fictional campaign.",
    ],
    [
      "Kampaniya maqsadini yozing, mos metrikani hisoblang va natijani ehtiyotkorlik bilan talqin qiling.",
      "Write a campaign objective, calculate a relevant metric and interpret the result with care.",
    ],
  ],
  networks: [
    "networks-fundamentals",
    "networks-foundations",
    2,
    "other-skills",
    "computer-networks",
    undefined,
    ["Kompyuter tarmoqlari asoslari", "Computer Networks Fundamentals"],
    [
      "Xayoliy kutubxona tarmog‘i misolida qurilmalar, qatlamlar va manzillashni o‘rganing.",
      "Learn devices, layers and addressing through a fictional library network.",
    ],
    [
      "Kichik tarmoqni rejalashtiring, manzillarni hisoblang va ulanish muammosini bosqichma-bosqich toping.",
      "Plan a small network, work out its addresses and trace a connection problem step by step.",
    ],
  ],
  cyber: [
    "cyber-fundamentals",
    "cyber-foundations",
    1,
    "cybersecurity",
    "cybersecurity",
    undefined,
    ["Kiberxavfsizlik asoslari", "Cybersecurity Fundamentals"],
    [
      "Xayoliy o‘quv markazi misolida hisoblar, qurilmalar va ma’lumotni himoya qilishni o‘rganing.",
      "Learn to protect accounts, devices and data through a fictional learning centre.",
    ],
    [
      "Fishingni taniy oling, hisoblarni himoyalang va kichik tashkilot uchun xavfsizlik rejasini tuzing.",
      "Spot phishing, secure accounts and write a security plan for a small organisation.",
    ],
  ],
  dsa: [
    "dsa-fundamentals",
    "dsa-foundations",
    1,
    "programming",
    "data-structures-algorithms",
    "python",
    ["Ma’lumotlar tuzilmalari va algoritmlar", "Data Structures and Algorithms"],
    [
      "Ro‘yxat, stek, navbat, lug‘at, daraxt va graflarni qisqa Python misollarida o‘rganing.",
      "Learn lists, stacks, queues, dictionaries, trees and graphs through short Python examples.",
    ],
    [
      "Algoritm murakkabligini Big O bilan baholang va vazifaga mos tuzilmani tanlang.",
      "Estimate an algorithm's cost with Big O and choose the right structure for a task.",
    ],
  ],
  prompt: [
    "prompt-fundamentals",
    "prompt-foundations",
    1,
    "ai-data",
    "prompt-engineering",
    undefined,
    ["Prompt muhandisligi asoslari", "Prompt Engineering Fundamentals"],
    [
      "Xayoliy kutubxona misolida sun’iy intellekt yordamchisiga aniq va xavfsiz ko‘rsatma yozishni o‘rganing.",
      "Learn to write clear, safe instructions for an AI assistant through a fictional library.",
    ],
    [
      "Prompt shablonini tuzing, natijani mezonlar bilan baholang va to‘qima javoblarni kamaytiring.",
      "Build a prompt template, evaluate output against criteria and reduce made-up answers.",
    ],
  ],
  pm: [
    "pm-fundamentals",
    "pm-foundations",
    1,
    "other-skills",
    "project-management",
    undefined,
    ["Loyiha boshqaruvi asoslari", "Project Management Fundamentals"],
    [
      "Xayoliy maktabning o‘qish burchagi loyihasida maqsad, reja, jadval va jamoani boshqarishni o‘rganing.",
      "Learn to manage goals, plans, schedules and people through a fictional school reading-corner project.",
    ],
    [
      "Kichik loyiha uchun bir sahifalik reja tuzing: maqsad, muhim nuqtalar, rollar, xavflar va o‘zgarishlar tartibi.",
      "Build a one-page plan for a small project: goal, milestones, roles, risks and change control.",
    ],
  ],
  physics: [
    "physics-fundamentals",
    "physics-foundations",
    1,
    "natural-sciences",
    "physics",
    undefined,
    ["Fizika asoslari", "Physics Fundamentals"],
    [
      "Harakat, kuch, energiya, elektr va to‘lqinlarni kundalik hayotdagi misollarda o‘rganing.",
      "Learn motion, forces, energy, electricity and waves through everyday examples.",
    ],
    [
      "Kattaliklarni birligi bilan yozing, oddiy formulalar bilan hisoblang va o‘z o‘lchovingizni o‘tkazing.",
      "Write quantities with units, calculate with simple formulas and run your own measurement.",
    ],
  ],
  chemistry: [
    "chemistry-fundamentals",
    "chemistry-foundations",
    1,
    "natural-sciences",
    "chemistry",
    undefined,
    ["Kimyo asoslari", "Chemistry Fundamentals"],
    [
      "Modda, atom, bog‘lanish, reaksiya va eritmalarni uydagi tanish moddalar misolida o‘rganing.",
      "Learn matter, atoms, bonding, reactions and solutions through familiar substances at home.",
    ],
    [
      "Formulani o‘qing, oddiy tenglamani tenglashtiring va eritma konsentratsiyasini hisoblang.",
      "Read a formula, balance a simple equation and calculate the concentration of a solution.",
    ],
  ],
} satisfies Record<
  Discipline,
  [string, string, number, string, string, ExpandedLanguage | undefined, Words, Words, Words]
>;

export const expandedTracks = (Object.keys(definitions) as Discipline[]).map((discipline) => {
  const [courseId, pathId, version, category, skill, language, title, summary, outcome] =
    definitions[discipline];
  const modules = curriculum[discipline];
  const course: CourseRelease = {
    courseId,
    releaseId: courseId + "-v" + version,
    version,
    status: "published",
    title: bilingual(title),
    summary: bilingual(summary),
    outcome: bilingual(outcome),
    categoryIds: [category],
    skillIds: [skill],
    difficulty: "beginner",
    estimatedMinutes: modules
      .flatMap((module) => module.lessons)
      .reduce((total, lesson) => total + lesson.minutes, 0),
    prerequisites: [],
    outline: modules.map((module) => ({
      type: "section",
      id: module.id,
      title: bilingual(module.title),
      children: module.lessons.map((lesson) => ({
        type: "lesson",
        id: lesson.id,
        title: bilingual(lesson.title),
        revisionId: lesson.id + "-v1",
      })),
    })),
  };
  const path: PathRelease = {
    pathId,
    releaseId: pathId + "-v" + version,
    version,
    status: "published",
    title: course.title,
    summary: course.summary,
    courseReleaseIds: [course.releaseId],
  };
  return { discipline, language, course, path };
});
