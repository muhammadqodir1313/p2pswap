import type { LessonContent } from "../schema.ts";

export default {
  schemaVersion: 1,
  revisionId: "primary-action-v1",
  locales: {
    uz: [
      {
        id: "intro",
        type: "text",
        version: 1,
        text: "Xarajat hisoblagichini ochgan odam narx bilan miqdorni kiritib, jami summani bilmoqchi. Ekrandagi asosiy amal shu maqsadga olib borishi kerak.",
      },
      { id: "hierarchy", type: "heading", version: 1, text: "Tugmani vazifasiga qarab ajrating" },
      {
        id: "explanation",
        type: "text",
        version: 1,
        text: "Asosiy tugma nima qilishini matnning o‘zi bildirib tursin. «Jami xarajatni hisoblash» aniq amalni anglatadi. Uni maydonlardan keyin, osongina ko‘rinadigan joyga qo‘ying. «Tozalash» esa kamroq ishlatiladigan yordamchi amal, shuning uchun unga oddiy tugma ko‘rinishi kifoya.",
      },
      { id: "example-title", type: "heading", version: 1, text: "Ekran misoli" },
      {
        id: "example",
        type: "text",
        version: 1,
        text: "Avval «Bir dona narxi (so‘m)» va «Miqdor (dona)» maydonlari turadi. Ularning ostida «Jami xarajatni hisoblash» tugmasi, tagida esa «Jami xarajat» natijasi ko‘rinadi. «Tozalash» tugmasi oddiy uslubda, hisoblash tugmasidan ajratilgan joyda turadi.",
      },
      {
        id: "readability",
        type: "text",
        version: 1,
        text: "Rang asosiy amalni topishga yordam beradi. Matn, joylashuv va o‘lcham ham muhim. Ekranni oq-qora ko‘rinishda tasavvur qiling: foydalanuvchi tugmaning vazifasini baribir tushuna olishi kerak.",
      },
      {
        id: "practice",
        type: "practicalAssignment",
        version: 1,
        text: "Telefon uchun bitta xarajat hisoblagichi ekranini qog‘ozda yoki dizayn dasturida chizing.",
        steps: [
          "Narx va miqdor maydonlarini nomlang, o‘lchov birliklarini yozing.",
          "Asosiy hisoblash amalini va yordamchi tozalash amalini alohida ko‘rsating.",
          "Natija uchun oson topiladigan joy ajrating. Eskizni rangsiz ko‘rib, asosiy amal hali ham aniq ekanini tekshiring.",
        ],
      },
    ],
  },
} satisfies LessonContent;
