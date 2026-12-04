import type { ActivityDefinition, PublicPracticeRule } from "../../activities/schema.ts";
import { bilingual, type Words } from "./types.ts";

type Practice = { activity: ActivityDefinition; rule?: PublicPracticeRule };
type ObjectiveActivity = Extract<ActivityDefinition, { mode: "practice" }>;

function identity(id: string, title: Words, prompt: Words, hint?: Words) {
  return {
    id,
    version: 1,
    versionId: id + "-v1",
    title: bilingual(title),
    prompt: bilingual(prompt),
    retry: "editAndRetry" as const,
    hintSteps: hint ? [bilingual(hint)] : [],
  };
}

function check(
  activity: ObjectiveActivity,
  match: string | string[],
  correct: Words,
  incorrect: Words,
): Practice {
  return {
    activity,
    rule: {
      activityVersionId: activity.versionId,
      match,
      feedback: { correct: bilingual(correct), incorrect: bilingual(incorrect) },
    },
  };
}

const option = (id: string, uz: string, en: string) => ({ id, label: { uz, en } });

function project(id: string, title: Words, instruction: Words, criteria: Words[]): Practice {
  return {
    activity: {
      ...identity(id, title, instruction),
      kind: "practicalAssignment",
      mode: "selfReported",
      answer: { format: "reflection", maxLength: 300 },
      criteria: criteria.map(bilingual),
      acknowledgeCriteria: true,
      acknowledgment: bilingual([
        "Ishingizni mezonlar asosida ko‘rib chiqdingiz. Bu faqat o‘z bahoyingiz.",
        "You reviewed your work against the criteria. This is your own assessment.",
      ]),
    },
  };
}

export const chapterPractice: Record<string, Practice> = {
  "design-redesign": project(
    "design-project-review",
    ["Qayta loyihalash mezonlari", "Redesign checklist"],
    ["Eskizingizni mezonlar asosida tekshiring.", "Compare your sketch against these criteria."],
    [
      [
        "Foydalanuvchi bitta aniq yo‘l bilan vaqtni tanlaydi va bronni tasdiqlaydi.",
        "The user follows one clear path to choose a time and confirm the booking.",
      ],
      [
        "Band vaqt xabari sababni tushuntiradi va qolgan tanlovlarni saqlaydi.",
        "An occupied-slot message states the cause and preserves other choices.",
      ],
      [
        "Matn va klaviatura tartibi orqali asosiy amalni topish mumkin.",
        "The main action can be found from its label and keyboard order.",
      ],
    ],
  ),
  "marketing-strategy": project(
    "marketing-project-review",
    ["Kampaniya rejasini tekshiring", "Review your campaign plan"],
    [
      "Xayoliy kampaniya rejangizni ushbu mezonlarga solishtiring.",
      "Review your fictional campaign plan against these criteria.",
    ],
    [
      [
        "Auditoriya va istiqboldagi aniq harakat ko‘rsatilgan.",
        "The audience and one intended action are named.",
      ],
      [
        "Kanal tanlovi auditoriya haqida berilgan dalilga bog‘langan.",
        "The channel choice is tied to evidence about the audience.",
      ],
      [
        "Metrikaning kasr surati, maxraji va davri aniq yozilgan.",
        "The metric names a numerator, denominator and measurement period.",
      ],
    ],
  ),
  "marketing-conversion-rate": check(
    {
      ...identity(
        "marketing-rate-exercise",
        ["Konversiyani hisoblang", "Calculate the conversion rate"],
        [
          "200 tashrifdan 10 tasi ro‘yxatdan o‘tdi. Foizni belgisiz butun son qilib kiriting.",
          "10 of 200 visits led to sign-ups. Enter the percentage as a whole number without the percent sign.",
        ],
      ),
      mode: "practice",
      kind: "shortAnswer",
      answer: { format: "integer" },
    },
    "5",
    ["10 ÷ 200 × 100 = 5%.", "10 ÷ 200 × 100 = 5%."],
    [
      "Ro‘yxatdan o‘tishlar sonini tashriflar soniga bo‘ling va 100 ga ko‘paytiring.",
      "Divide sign-ups by visits and multiply by 100.",
    ],
  ),
  "cpp-output": check(
    {
      ...identity(
        "cpp-predict-output",
        ["Chiqishni oldindan ayting", "Predict the output"],
        [
          "Dastur ekranga yozadigan butun sonni kiriting.",
          "Enter the whole number this program prints.",
        ],
        [
          "std::cout qavs ichidagi ifodani chiqaradi.",
          "std::cout prints the value of the expression in parentheses.",
        ],
      ),
      mode: "practice",
      kind: "codeOutput",
      answer: { format: "integer" },
      code: {
        language: "cpp",
        caption: { uz: "Ifoda natijasi", en: "An expression result" },
        source: "#include <iostream>\n\nint main() {\n  std::cout << (3 * 4);\n}",
      },
    },
    "12",
    [
      "3 × 4 = 12. Dastur ifoda qiymatini chiqaradi.",
      "3 × 4 = 12. The program prints the evaluated expression.",
    ],
    [
      "Kodni nusxalash shart emas. Qavs ichidagi ko‘paytirishni hisoblang.",
      "Work out the multiplication inside the parentheses and enter the number.",
    ],
  ),
  "py-returns": check(
    {
      ...identity(
        "py-complete-return",
        ["Funksiyani to‘ldiring", "Complete the function"],
        [
          "def total(price, count): ___ price * count. Bo‘sh joyga bitta Python kalit so‘zini kiriting.",
          "In def total(price, count): ___ price * count, enter the one missing Python keyword.",
        ],
        [
          "Chaqiruvchi keyin ishlata oladigan qiymat kerak.",
          "The caller needs a value it can use later.",
        ],
      ),
      mode: "practice",
      kind: "shortAnswer",
      answer: { format: "shortText", caseSensitive: true },
    },
    "return",
    [
      "return hisoblangan qiymatni funksiyadan qaytaradi.",
      "return hands the calculated value back to the caller.",
    ],
    [
      "print faqat ko‘rsatadi. Qiymatni chaqiruvchiga uzatadigan kalit so‘zni tanlang.",
      "print displays a value. Use the keyword that sends a value back to the caller.",
    ],
  ),
  "web-document": check(
    {
      ...identity(
        "web-order-document",
        ["Hujjat tuzilishini tartiblang", "Put the document structure in order"],
        [
          "Bloklarni hujjatda uchraydigan tartibga keltiring.",
          "Reorder the parts as they appear in the document.",
        ],
        [
          "Avval hujjat turi keladi. metadata mazmundan oldin yoziladi.",
          "The document type comes first. Metadata precedes the visible content.",
        ],
      ),
      mode: "practice",
      kind: "ordering",
      answer: {
        format: "order",
        options: [
          option("body", "body · sahifa mazmuni", "body · page content"),
          option("type", "DOCTYPE · hujjat turi", "DOCTYPE · document type"),
          option("head", "head · metadata", "head · metadata"),
        ],
      },
    },
    ["type", "head", "body"],
    [
      "DOCTYPE dan keyin html boshlanadi. Uning ichida head body dan oldin yoziladi.",
      "After DOCTYPE, the html element contains head before body.",
    ],
    [
      "Brauzer hujjat turini mazmunni o‘qishdan oldin bilishi kerak.",
      "The browser needs to know the document type before reading the content.",
    ],
  ),
  "sql-select": check(
    {
      ...identity(
        "sql-select-columns",
        ["So‘rovga mos ustunlarni ajrating", "Identify the selected columns"],
        [
          "SELECT title, copies FROM book; qaysi ikkita ustunni qaytaradi?",
          "Which two columns does SELECT title, copies FROM book; return?",
        ],
      ),
      mode: "practice",
      kind: "multipleSelect",
      answer: {
        format: "multipleSelect",
        maxSelections: 2,
        options: [
          option("copies", "copies · nusxalar", "copies"),
          option("added", "added_at · qo‘shilgan sana", "added_at"),
          option("title", "title · nom", "title"),
        ],
      },
    },
    ["title", "copies"],
    [
      "SELECT ro‘yxatidagi title va copies natijaga kiradi.",
      "Only title and copies appear in the SELECT list.",
    ],
    [
      "SELECT va FROM orasidagi ustun nomlarini tekshiring.",
      "Look at the column names between SELECT and FROM.",
    ],
  ),
  "sql-where": check(
    {
      ...identity(
        "sql-fill-filter",
        ["Filtr kalit so‘zini to‘ldiring", "Fill in the filter keyword"],
        [
          "SELECT title FROM book ___ copies > 0; bo‘sh joyga kalit so‘zni kiriting.",
          "Enter the missing keyword in SELECT title FROM book ___ copies > 0;",
        ],
      ),
      mode: "practice",
      kind: "shortAnswer",
      answer: { format: "shortText", caseSensitive: false },
    },
    "where",
    [
      "WHERE nusxasi mavjud qatorlarnigina qoldiradi.",
      "WHERE keeps rows that have copies available.",
    ],
    [
      "FROM jadvalni tanlaydi. Qatorlarni shart bo‘yicha cheklaydigan kalit so‘z kerak.",
      "FROM selects the table. Use the clause that restricts its rows.",
    ],
  ),
};
