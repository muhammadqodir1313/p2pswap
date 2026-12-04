import type { ActivityDefinition, PublicPracticeRule } from "../../activities/schema.ts";
import type { LessonContent } from "../schema.ts";
import phase2 from "./primary-action-v1.ts";

export default {
  ...phase2,
  revisionId: "primary-action-v2",
  locales: {
    uz: [
      ...phase2.locales.uz,
      {
        id: "button-question",
        type: "activity",
        version: 1,
        activityVersionId: "calculator-button-v1",
      },
      {
        id: "hierarchy-question",
        type: "activity",
        version: 1,
        activityVersionId: "calculator-hierarchy-v1",
      },
      {
        id: "reflection-question",
        type: "activity",
        version: 1,
        activityVersionId: "calculator-reflection-v1",
      },
    ],
  },
} satisfies LessonContent;

export const activities = [
  {
    id: "calculator-button",
    version: 1,
    versionId: "calculator-button-v1",
    kind: "singleChoice",
    mode: "practice",
    retry: "editAndRetry",
    title: { uz: "Asosiy amalga nom bering" },
    prompt: { uz: "Qaysi tugma nomi bosilganda jami xarajat hisoblanishini aniq bildiradi?" },
    answer: {
      format: "singleChoice",
      options: [
        { id: "next", label: { uz: "Davom etish" } },
        { id: "calculate", label: { uz: "Jami xarajatni hisoblash" } },
        { id: "clear", label: { uz: "Maydonlarni tozalash" } },
      ],
    },
    hintSteps: [{ uz: "Tugma nomi amalni ham, uning natijasini ham aytib tursin." }],
  },
  {
    id: "calculator-hierarchy",
    version: 1,
    versionId: "calculator-hierarchy-v1",
    kind: "multipleSelect",
    mode: "practice",
    retry: "editAndRetry",
    title: { uz: "Rangsiz ekranni tekshiring" },
    prompt: {
      uz: "Rang ishlatilmasa ham asosiy amalni topishni osonlashtiradigan usullarni belgilang.",
    },
    answer: {
      format: "multipleSelect",
      maxSelections: 3,
      options: [
        { id: "action-label", label: { uz: "Tugmada bajariladigan amalni aniq yozish" } },
        { id: "color-alone", label: { uz: "Farqni faqat rang bilan ifodalash" } },
        {
          id: "predictable-position",
          label: { uz: "Tugmani narx va miqdor maydonlaridan keyin qo‘yish" },
        },
        {
          id: "same-weight",
          label: { uz: "Hisoblash va tozalash amallariga bir xil urg‘u berish" },
        },
      ],
    },
    hintSteps: [
      { uz: "Foydalanuvchi tugmani ko‘rganda matndan nimani bilib oladi?" },
      { uz: "Narx va miqdorni kiritgan odam keyingi amalni qayerdan izlashini o‘ylang." },
    ],
  },
  {
    id: "calculator-reflection",
    version: 1,
    versionId: "calculator-reflection-v1",
    kind: "practicalAssignment",
    mode: "selfReported",
    retry: "editAndRetry",
    title: { uz: "Eskizingizni tekshiring" },
    prompt: {
      uz: "Yuqoridagi topshiriq bo‘yicha chizgan eskizingizni mezonlar bilan solishtiring. Xohlasangiz, nimani o‘zgartirganingizni yozing.",
    },
    answer: { format: "reflection", maxLength: 300 },
    criteria: [
      { uz: "Narx va miqdor maydonlari nomi bilan birga o‘lchov birligini ko‘rsatadi." },
      { uz: "Hisoblash tugmasi tozalash amalidan ko‘ra ko‘zga yaqqol tashlanadi." },
      { uz: "Jami natija oson topiladi va tugma vazifasi rangsiz ham tushunarli." },
    ],
    acknowledgment: { uz: "Eskizingizni o‘zingiz mezonlar bilan solishtirib belgiladingiz." },
    hintSteps: [
      { uz: "Eskizga birinchi marta qarayotgan odam qayerdan boshlashini tasavvur qiling." },
    ],
  },
] satisfies ActivityDefinition[];

export const publicPracticeRules = [
  {
    activityVersionId: "calculator-button-v1",
    match: "calculate",
    feedback: {
      correct: { uz: "Bu matn hisoblash amalini va olinadigan natijani aniq aytadi." },
      incorrect: {
        uz: "Tugma nomini ko‘rgan odam bosganda nima bo‘lishini oldindan bilishi kerak. Umumiy nom yoki boshqa amal bunga yordam bermaydi.",
      },
    },
  },
  {
    activityVersionId: "calculator-hierarchy-v1",
    match: ["action-label", "predictable-position"],
    feedback: {
      correct: {
        uz: "Aniq matn amalni tushuntiradi. Maydonlardan keyingi joylashuv esa uni kerakli paytda topishga yordam beradi.",
      },
      incorrect: {
        uz: "Belgilar to‘plamini qayta ko‘rib chiqing. Faqat rangga tayanish yoki ikki amalga bir xil urg‘u berish asosiy amalni ajratib ko‘rsatmaydi.",
      },
    },
  },
] satisfies PublicPracticeRule[];
