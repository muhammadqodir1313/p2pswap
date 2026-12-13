import type { LessonContent } from "../schema.ts";

export default {
  schemaVersion: 1,
  revisionId: "calculate-expense-v1",
  locales: {
    uz: [
      {
        id: "intro",
        type: "text",
        version: 1,
        text: "Uchta daftar bir xil narxda sotilsa, jami xarajatni topish uchun bitta daftar narxini daftarlar soniga ko‘paytirasiz. Dasturda ham shu amalni bajaramiz.",
      },
      { id: "variables", type: "heading", version: 1, text: "Qiymatlarga nom bering" },
      {
        id: "explanation",
        type: "text",
        version: 1,
        text: "O‘zgaruvchi — qiymatni nom bilan saqlash usuli. Bu misolda narx bir dona daftar uchun necha so‘m to‘lanishini, soni esa nechta daftar olinganini bildiradi. Har ikkisi butun son bo‘lgani uchun int turidan foydalanamiz.",
      },
      {
        id: "example",
        type: "codeExample",
        version: 1,
        language: "cpp",
        caption: "Bitta mahsulot uchun hisoblash misoli",
        source: "int narx = 7000;\nint soni = 3;\nint jami = narx * soni;",
      },
      {
        id: "reading",
        type: "text",
        version: 1,
        text: "Yulduzcha ko‘paytirish amalini bildiradi. Uchinchi qator hisoblangan qiymatni jami o‘zgaruvchisida saqlaydi. Nomlar narx (so‘m) va miqdor (dona) nimani anglatishini ajratib turadi.",
      },
      {
        id: "practice",
        type: "practicalAssignment",
        version: 1,
        text: "Daftar va ruchkadan iborat xaridning umumiy xarajatini hisoblang. Qog‘ozda yoki o‘zingiz foydalanadigan C++ muhitida mashq qilishingiz mumkin.",
        steps: [
          "Daftar va ruchka uchun narx hamda miqdor belgilang.",
          "Har bir mahsulot xarajatini alohida hisoblab, chiqqan qiymatlarni qo‘shing.",
          "Ruchka sonini nolga o‘zgartiring. Jami xarajat qanday o‘zgarganini tushuntiring.",
        ],
      },
    ],
  },
} satisfies LessonContent;
