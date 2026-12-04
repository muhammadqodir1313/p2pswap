import { expandedTracks } from "../content/expanded/releases.ts";
import { assessmentId } from "../content/expanded/load.ts";
import { courseLessons } from "../content/schema.ts";

type ActivityReference = {
  id: string;
  version: string;
  lessonId: string;
  lessonRevision: string;
  required: boolean;
};

type VerifiedActivity = ActivityReference & {
  prompt: string;
  promptEn?: string;
  retry?: { uz: string; en: string };
  success?: { uz: string; en: string };
} & (
    | {
        kind: "single" | "multiple";
        options: readonly { id: string; label: string; labelEn?: string }[];
      }
    | { kind: "output"; example: string }
  );

type VerifiedRelease = {
  courseId: string;
  activities: readonly (VerifiedActivity | ActivityReference)[];
};

export const verifiedReleases: Readonly<Record<string, VerifiedRelease>> = {
  ...Object.fromEntries(
    expandedTracks.map(({ course }) => [
      course.releaseId,
      {
        courseId: course.courseId,
        activities: courseLessons(course).map((lesson) => {
          const id = assessmentId(lesson.id);
          return {
            id,
            version: id + "-v1",
            lessonId: lesson.id,
            lessonRevision: lesson.revisionId,
            required: true,
          };
        }),
      },
    ]),
  ),
  "cpp-fundamentals-v1": {
    courseId: "cpp-fundamentals",
    activities: [
      {
        id: "stock-remaining",
        version: "stock-remaining-v1",
        lessonId: "stock-count",
        lessonRevision: "stock-count-v1",
        required: true,
        kind: "output",
        prompt: "Nozima 25 ta buyumdan 9 tasini berdi. Chiqadigan sonni yozing.",
        promptEn: "Nozima hands out 9 of 25 items. Enter the number the code prints.",
        retry: {
          uz: "Berilgan buyumlar zaxirani kamaytiradi. Dastlabki zaxiradan issued ni ayiring.",
          en: "Items leaving the workshop reduce the stock. Subtract issued from the starting stock.",
        },
        example: "int stock = 25;\nint issued = 9;\nstd::cout << stock - issued;",
      },
      {
        id: "restock-boundary",
        version: "restock-boundary-v1",
        lessonId: "stock-warning",
        lessonRevision: "stock-warning-v1",
        required: true,
        kind: "single",
        prompt: "Chegara 4 ta bo‘lsa, qaysi ifoda aynan 4 ta qolganda ham rost bo‘ladi?",
        promptEn: "The threshold is 4. Which condition also evaluates to true at exactly 4?",
        retry: {
          uz: "remaining ga 4 ni qo‘ying va har bir belgida tenglik borligini tekshiring.",
          en: "Substitute 4 for remaining and check which operator includes equality.",
        },
        options: [
          { id: "below", label: "remaining < 4", labelEn: "remaining < 4" },
          { id: "at-or-below", label: "remaining <= 4", labelEn: "remaining <= 4" },
          { id: "above", label: "remaining > 4", labelEn: "remaining > 4" },
        ],
      },
    ],
  },
  "interface-fundamentals-v1": {
    courseId: "interface-fundamentals",
    activities: [
      {
        id: "booking-hierarchy",
        version: "booking-hierarchy-v1",
        lessonId: "booking-action",
        lessonRevision: "booking-action-v1",
        required: true,
        kind: "single",
        prompt: "Vaqt tanlanganidan keyin qaysi asosiy tugma natijani aniq bildiradi?",
        promptEn:
          "After selecting a time, which primary button clearly tells the visitor what will happen?",
        retry: {
          uz: "Oynani yopish bilan xonani bron qilish boshqa-boshqa amallar. Natijani bevosita aytadigan tugmani tanlang.",
          en: "Closing the form and booking a room do different things. Pick the label that names the outcome.",
        },
        options: [
          { id: "ok", label: "OK", labelEn: "OK" },
          { id: "room", label: "Xonani bron qilish", labelEn: "Book room" },
          { id: "close", label: "Yopish", labelEn: "Close" },
        ],
      },
      {
        id: "slot-recovery",
        version: "slot-recovery-v1",
        lessonId: "booking-errors",
        lessonRevision: "booking-errors-v1",
        required: true,
        kind: "multiple",
        prompt:
          "14:00 band. Qaysi ikki yechim foydalanuvchiga bronni davom ettirishga yordam beradi?",
        promptEn: "The 2 pm slot is taken. Which two changes help the visitor finish booking?",
        retry: {
          uz: "Faqat vaqtni tuzatish kerak. Uni o‘zgartirish yo‘lini ko‘rsating va qolgan tanlovlarni saqlang.",
          en: "Only the time needs to change. Give a way to fix that field and preserve the other choices.",
        },
        options: [
          { id: "clear", label: "Butun formani tozalash", labelEn: "Clear the whole form" },
          { id: "keep", label: "Xona va sanani saqlash", labelEn: "Keep the room and date" },
          {
            id: "explain",
            label: "Vaqt yonida sababni yozish va boshqa vaqtni so‘rash",
            labelEn: "Explain beside the time field and ask for another slot",
          },
        ],
      },
    ],
  },
  "cpp-expenses-v2": {
    courseId: "cpp-expenses",
    activities: [
      {
        id: "basket-total",
        version: "basket-total-v1",
        lessonId: "calculate-expense",
        lessonRevision: "calculate-expense-v2",
        required: true,
        kind: "single",
        prompt: "Har biri 7 000 so‘mdan 6 ta daftar olindi. Jami xarajatni qaysi amal beradi?",
        options: [
          { id: "add", label: "Narxga miqdorni qo‘shish" },
          { id: "product", label: "Narxni miqdorga ko‘paytirish" },
          { id: "quotient", label: "Narxni miqdorga bo‘lish" },
        ],
      },
      {
        id: "ticket-output",
        version: "ticket-output-v1",
        lessonId: "calculate-expense",
        lessonRevision: "calculate-expense-v2",
        required: true,
        kind: "output",
        prompt: "Ushbu C++ kodi ekranga qaysi sonni chiqaradi?",
        example: "int chipta = 14000;\nint dona = 3;\nstd::cout << chipta * dona;",
      },
      {
        id: "budget-inputs",
        version: "budget-inputs-v1",
        lessonId: "calculate-expense",
        lessonRevision: "calculate-expense-v2",
        required: false,
        kind: "multiple",
        prompt:
          "Jami xarajatni hisoblash uchun kerak bo‘ladigan ma’lumotlarning barchasini belgilang.",
        options: [
          { id: "unit-price", label: "Bitta mahsulot narxi" },
          { id: "quantity", label: "Mahsulot soni" },
          { id: "shop-name", label: "Do‘kon nomi" },
        ],
      },
    ],
  },
  "calculator-design-v2": {
    courseId: "calculator-design",
    activities: [
      {
        id: "invoice-action",
        version: "invoice-action-v1",
        lessonId: "primary-action",
        lessonRevision: "primary-action-v2",
        required: true,
        kind: "multiple",
        prompt: "Hisoblash amalini topishni osonlashtiradigan yechimlarning barchasini belgilang.",
        options: [
          { id: "visible-label", label: "Tugmada «Hisoblash» deb yozish" },
          { id: "equal-weight", label: "Barcha amallarga bir xil vizual urg‘u berish" },
          { id: "near-input", label: "Tugmani narx va miqdor maydonlari yoniga joylash" },
        ],
      },
    ],
  },
};

export type { VerifiedActivity };

export function lessonAssessments(
  releaseId: string,
  revision: string | undefined,
  authored: VerifiedActivity | undefined,
) {
  return (
    verifiedRelease(releaseId)
      ?.activities.filter((activity) => activity.lessonRevision === revision)
      .flatMap((activity) => {
        if ("kind" in activity) return [activity];
        return authored?.id === activity.id &&
          authored.version === activity.version &&
          authored.lessonRevision === activity.lessonRevision &&
          authored.lessonId === activity.lessonId &&
          authored.required === activity.required &&
          authored.kind === "single" &&
          authored.options.length === 3 &&
          authored.options.every(
            (option, index) =>
              option.id === ["a", "b", "c"][index] && option.label && option.labelEn,
          )
          ? [authored]
          : [];
      }) ?? []
  );
}

export function verifiedRelease(id: string) {
  return Object.prototype.hasOwnProperty.call(verifiedReleases, id)
    ? verifiedReleases[id]
    : undefined;
}

export function lessonProgress(releaseId: string, passed: readonly string[]) {
  const required =
    verifiedRelease(releaseId)?.activities.filter((activity) => activity.required) ?? [];
  const lessons = new Set(required.map((activity) => activity.lessonId));
  const completed = new Set(
    [...lessons].filter((lesson) =>
      required.every((activity) => activity.lessonId !== lesson || passed.includes(activity.id)),
    ),
  );
  return { total: lessons.size, completed };
}

export function nextRequired(releaseId: string, passed: readonly string[]) {
  return verifiedRelease(releaseId)?.activities.find(
    (activity) => activity.required && !passed.includes(activity.id),
  );
}
