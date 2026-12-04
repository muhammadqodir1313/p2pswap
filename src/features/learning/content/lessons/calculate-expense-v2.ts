import type { ActivityDefinition, PublicPracticeRule } from "../../activities/schema.ts";
import type { LessonContent } from "../schema.ts";
import phase2 from "./calculate-expense-v1.ts";

export default {
  ...phase2,
  revisionId: "calculate-expense-v2",
  locales: {
    uz: [
      ...phase2.locales.uz,
      {
        id: "output-question",
        type: "activity",
        version: 1,
        activityVersionId: "expense-output-v1",
      },
      {
        id: "arithmetic-question",
        type: "activity",
        version: 1,
        activityVersionId: "expense-multiply-v1",
      },
      {
        id: "validation-question",
        type: "activity",
        version: 1,
        activityVersionId: "expense-quantity-v1",
      },
    ],
  },
} satisfies LessonContent;

export const activities = [
  {
    id: "expense-output",
    version: 1,
    versionId: "expense-output-v1",
    kind: "codeOutput",
    mode: "practice",
    retry: "editAndRetry",
    title: { uz: "Dastur natijasini taxmin qiling" },
    prompt: { uz: "Dastur ekranga yozadigan ikki sonni tartib bilan kiriting." },
    code: {
      language: "cpp",
      caption: { uz: "Narx va jami xarajatni chiqaradigan C++ dasturi" },
      source:
        "#include <iostream>\n\nint main() {\n  int narx = 6500;\n  int soni = 4;\n  int jami = narx * soni;\n  std::cout << narx << ' ' << jami;\n}",
    },
    answer: { format: "fixedText", pattern: "integerPair" },
    hintSteps: [
      { uz: "Dastur avval qaysi o‘zgaruvchini chiqarishini std::cout qatoridan toping." },
      { uz: "Ikkinchi son uchun narxni miqdorga ko‘paytiring." },
    ],
  },
  {
    id: "expense-multiply",
    version: 1,
    versionId: "expense-multiply-v1",
    kind: "shortAnswer",
    mode: "practice",
    retry: "editAndRetry",
    title: { uz: "Jami xarajatni hisoblang" },
    prompt: { uz: "Bitta ruchka 4500 so‘m turadi. To‘rtta ruchka necha so‘m bo‘ladi?" },
    answer: { format: "integer" },
    hintSteps: [{ uz: "Bir dona ruchka narxini dona soniga ko‘paytiring." }],
  },
  {
    id: "expense-quantity",
    version: 1,
    versionId: "expense-quantity-v1",
    kind: "shortAnswer",
    mode: "practice",
    retry: "editAndRetry",
    title: { uz: "Miqdorni tekshiring" },
    prompt: {
      uz: "Bu xarid hisoblagichida nol dona xaridga ruxsat bor. Foydalanuvchi −2 dona kiritsa, dastur nima qilishi kerak?",
    },
    answer: {
      format: "enum",
      options: [
        { id: "accept", label: { uz: "−2 ni qabul qilib, xarajatni hisoblash" } },
        { id: "ask-correction", label: { uz: "Xabar berib, miqdorni qayta kiritishni so‘rash" } },
        { id: "silently-change", label: { uz: "Miqdorni bildirmasdan 2 ga almashtirish" } },
      ],
    },
    hintSteps: [{ uz: "Xarid qilinadigan buyumlar soni noldan kichik bo‘la oladimi?" }],
  },
] satisfies ActivityDefinition[];

// These answers and explanations are intentionally distributable practice material.
export const publicPracticeRules = [
  {
    activityVersionId: "expense-output-v1",
    match: "6500 26000",
    feedback: {
      correct: {
        uz: "Avval bir dona narxi chiqadi. Undan so‘ng dastur 6500 × 4 hisobining natijasi bo‘lgan 26000 ni yozadi.",
      },
      incorrect: {
        uz: "std::cout narx va jami qiymatlarini shu tartibda chiqaradi. Miqdor 4 hisoblashda qatnashadi, lekin alohida chiqarilmaydi.",
      },
    },
  },
  {
    activityVersionId: "expense-multiply-v1",
    match: "18000",
    feedback: {
      correct: { uz: "4500 × 4 = 18000. Natija to‘rtta ruchkaning so‘mdagi jami narxi." },
      incorrect: {
        uz: "4500 so‘m bitta ruchkaning narxi. To‘rttasining narxini topish uchun bu qiymatni 4 ga ko‘paytiring.",
      },
    },
  },
  {
    activityVersionId: "expense-quantity-v1",
    match: "ask-correction",
    feedback: {
      correct: {
        uz: "Miqdor manfiy bo‘lsa, hisoblashdan oldin xabar bering. Qiymatni foydalanuvchi tuzatishi kerak.",
      },
      incorrect: {
        uz: "−2 dona real xarid miqdori emas. Qiymatni jim o‘zgartirish ham foydalanuvchining niyatini buzishi mumkin.",
      },
    },
  },
] satisfies PublicPracticeRule[];
