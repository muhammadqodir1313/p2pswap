import type { ActivityDefinition, PublicPracticeRule } from "../../activities/schema.ts";
import type { LessonContent, LessonBlock } from "../schema.ts";

type Words = [uz: string, en: string];
type Guide = { caption: Words; headers: [Words, Words]; rows: [Words, Words][] };

function lesson(
  revisionId: string,
  content: {
    objective: Words;
    explanation: Words;
    mistake: Words;
    example: { caption: Words; source: string } | Guide;
    assignment: Words;
    steps: Words[];
    summary: Words;
    practiceVersion?: string;
  },
): LessonContent {
  function blocks(index: 0 | 1): LessonBlock[] {
    const example = content.example;
    return [
      { id: "objective", version: 1, type: "heading", text: ["Maqsad", "Objective"][index]! },
      { id: "objective-copy", version: 1, type: "text", text: content.objective[index] },
      { id: "explanation", version: 1, type: "text", text: content.explanation[index] },
      "source" in example
        ? {
            id: "example",
            version: 1,
            type: "codeExample",
            language: "cpp",
            source: example.source,
            caption: example.caption[index],
          }
        : {
            id: "example",
            version: 1,
            type: "comparison",
            caption: example.caption[index],
            headers: [example.headers[0][index], example.headers[1][index]],
            rows: example.rows.map(([left, right]) => [left[index], right[index]]),
          },
      { id: "mistake", version: 1, type: "text", text: content.mistake[index] },
      {
        id: "practice",
        version: 1,
        type: "practicalAssignment",
        text: content.assignment[index],
        steps: content.steps.map((step) => step[index]),
      },
      ...(content.practiceVersion
        ? [
            {
              id: "practice-check",
              version: 1,
              type: "activity",
              activityVersionId: content.practiceVersion,
            } as const,
          ]
        : []),
      { id: "takeaway", version: 1, type: "heading", text: ["Xulosa", "Takeaway"][index]! },
      { id: "summary", version: 1, type: "text", text: content.summary[index] },
    ];
  }
  return { revisionId, schemaVersion: 1, locales: { uz: blocks(0), en: blocks(1) } };
}

export const stockCount = lesson("stock-count-v1", {
  practiceVersion: "stock-trace-v1",
  objective: [
    "Butun sonni o‘zgaruvchida saqlang va ifoda natijasini oldindan ayting.",
    "Store whole numbers in variables and predict the result of an expression.",
  ],
  explanation: [
    "Ustaxonada kun boshida 18 ta qo‘lqop bor. int butun sonni saqlaydi. issued berilgan buyumlar soni, remaining esa qolgan buyumlar soni.",
    "The workshop starts with 18 gloves. An int stores a whole number. The variable issued records how many were handed out. remaining holds what is left.",
  ],
  example: {
    caption: ["Qolgan 13 ta qo‘lqopni chiqarish", "Print the 13 gloves still in stock"],
    source:
      "#include <iostream>\n\nint main() {\n  int stock = 18;\n  int issued = 5;\n  int remaining = stock - issued;\n  std::cout << remaining;\n}",
  },
  mistake: [
    "stock + issued sonni oshiradi. Buyumlar ombordan chiqsa, ularni ayiring.",
    "stock + issued increases the total. Subtract items when they leave the workshop.",
  ],
  assignment: ["Misolni qog‘ozda kuzating.", "Trace the example on paper."],
  steps: [
    ["issued qiymatini 8 ga almashtiring.", "Change issued to 8."],
    [
      "Natijani hisoblang va ushbu holatni 0 ta buyum berilgandagi natija bilan solishtiring.",
      "Work out the output and compare it with the case where no items leave.",
    ],
  ],
  summary: [
    "Qiymatlarga mazmunli nom bering va hisob yo‘nalishini tekshiring.",
    "Give values meaningful names and check the direction of the calculation.",
  ],
});

export const stockWarning = lesson("stock-warning-v1", {
  objective: [
    "if sharti yordamida zaxira chegarasini tekshiring.",
    "Use an if condition to check a stock threshold.",
  ],
  explanation: [
    "Zaxira 4 ta yoki undan kam bo‘lsa, ustaxona yangi buyurtma beradi. <= belgisi kichik va teng qiymatlarni qabul qiladi.",
    "The workshop reorders at four items or fewer. The <= operator includes values below the threshold and the threshold itself.",
  ],
  example: {
    caption: ["Qolgan zaxira chegaraga teng", "Stock sits exactly on the threshold"],
    source:
      'int remaining = 4;\nint threshold = 4;\nif (remaining <= threshold) {\n  std::cout << "Restock";\n}',
  },
  mistake: [
    "Faqat < belgisi ishlatilsa, zaxira aynan 4 ta bo‘lganda xabar chiqmaydi.",
    "Using < alone skips the exact boundary, so no warning appears at four items.",
  ],
  assignment: [
    "Ogohlantirish qoidasini uchta qiymat bilan tekshiring.",
    "Trace the rule with three values.",
  ],
  steps: [
    [
      "remaining uchun 3, 4 va 5 ni alohida qo‘ying.",
      "Try 3, 4, and 5 as separate values for remaining.",
    ],
    [
      "Har bir qiymat uchun xabar chiqishi yoki chiqmasligini yozing.",
      "Record whether each value triggers a warning.",
    ],
  ],
  summary: [
    "Chegaradan past, unga teng va undan yuqori qiymatlarni tekshiring.",
    "Check the value below the boundary, the boundary itself, and the value above it.",
  ],
});

export const bookingAction = lesson("booking-action-v1", {
  practiceVersion: "booking-sketch-v1",
  objective: [
    "Bron oynasida eng muhim amalni matn va joylashuv orqali ajrating.",
    "Make the main action in a booking form easy to find through wording and placement.",
  ],
  explanation: [
    "Kutubxonada foydalanuvchi vaqtni tanlaydi va xonani bron qiladi. Asosiy tugma aynan nima bo‘lishini aytishi va vaqt tanlovidan keyin kelishi kerak.",
    "A library visitor picks a time and books a room. Place the main button after the time field and label it with what will happen.",
  ],
  example: {
    caption: ["Tugmalar tartibi", "Compare two action layouts"],
    headers: [
      ["Tushunarsiz", "Hard to scan"],
      ["Aniq", "Easy to scan"],
    ],
    rows: [
      [
        ["Ikkita bir xil tugma: OK, Yopish", "Two matching buttons: OK, Close"],
        [
          "Asosiy: Xonani bron qilish. Ikkinchi: Bekor qilish.",
          "Primary: Book room. Secondary: Cancel.",
        ],
      ],
      [
        ["Tugmalar vaqt maydonidan oldin", "Buttons come before the time field"],
        ["Amal vaqt tanlovidan keyin", "Action follows the time field"],
      ],
    ],
  },
  mistake: [
    "Faqat rangga tayanmang. Amalni ifodalovchi matn va mantiqiy tartib ham yordam beradi.",
    "Colour alone is a weak cue. Pair emphasis with a clear action label and logical order.",
  ],
  assignment: ["Ikki variantdan iborat kichik eskiz chizing.", "Sketch the two versions on paper."],
  steps: [
    ["Har ikkala eskizga vaqt maydonini qo‘shing.", "Include a time field in both sketches."],
    [
      "Eskizlarni oq-qora holda solishtiring. Asosiy amal bir qarashda topiladimi?",
      "Compare them in black and white. Can you still spot the main action?",
    ],
  ],
  summary: [
    "Amalni aniq nomlang va uni foydalanuvchi qaror qiladigan joyga qo‘ying.",
    "Use a specific action label and put it where the user makes the decision.",
  ],
});

export const bookingErrors = lesson("booking-errors-v1", {
  objective: [
    "Xatoni tushuntiring va foydalanuvchiga ishni davom ettirish yo‘lini ko‘rsating.",
    "Explain a form error and give the user a way to recover.",
  ],
  explanation: [
    "Vaqt boshqa odam tomonidan band qilingan bo‘lsa, xabarni vaqt maydoni yonida ko‘rsating. Xona va sanani saqlab, faqat boshqa vaqtni tanlashni so‘rang.",
    "If someone else takes the slot, place the error beside the time field. Keep the room and date and ask the visitor to pick a different time.",
  ],
  example: {
    caption: ["Xato xabari misollari", "Compare two error states"],
    headers: [
      ["Noaniq", "Vague"],
      ["Tuzatish mumkin", "Recoverable"],
    ],
    rows: [
      [
        ["Xato. Qaytadan urinib ko‘ring.", "Error. Try again."],
        ["14:00 band. Boshqa vaqtni tanlang.", "2 pm is taken. Choose another time."],
      ],
      [
        ["Butun forma tozalanadi", "The whole form resets"],
        ["Xona va sana saqlanadi", "Room and date are preserved"],
      ],
    ],
  },
  mistake: [
    "Xatoni faqat qizil chegara bilan bildirish hamma uchun tushunarli emas. Sabab va keyingi amalni matnda yozing.",
    "A red border alone does not tell everyone what happened. State the reason and the next action in text.",
  ],
  assignment: [
    "Vaqt band bo‘lib qolgan holatni qayta chizing.",
    "Sketch how the form looks when a slot is taken.",
  ],
  steps: [
    ["Sana va xona tanlovini o‘zgartirmang.", "Keep the selected date and room."],
    [
      "Vaqt maydoni yonida sababni va keyingi qadamni yozing.",
      "Put the reason and next step beside the time field.",
    ],
  ],
  summary: [
    "Yaxshi xabar muammoni tushuntiradi, keyingi qadamni aytadi va bajarilgan ishni asraydi.",
    "A helpful error explains the problem, gives a next step, and preserves the user’s work.",
  ],
});

export const stockPractice = {
  id: "stock-trace",
  version: 1,
  versionId: "stock-trace-v1",
  mode: "practice",
  kind: "shortAnswer",
  title: { uz: "Hisobni kuzating", en: "Trace the calculation" },
  prompt: {
    uz: "18 ta qo‘lqopdan 8 tasi berilsa, nechta qoladi?",
    en: "There are 18 gloves and 8 are handed out. How many remain?",
  },
  answer: { format: "integer" },
  retry: "editAndRetry",
  hintSteps: [
    {
      uz: "Dastlabki zaxiradan berilgan sonni ayiring.",
      en: "Subtract the number handed out from the starting stock.",
    },
  ],
} satisfies ActivityDefinition;

export const stockRule = {
  activityVersionId: stockPractice.versionId,
  match: "10",
  feedback: {
    correct: { uz: "18 − 8 = 10. Zaxira 10 ta qoldi.", en: "18 − 8 = 10. Ten gloves remain." },
    incorrect: {
      uz: "18 ga 8 ni qo‘shmang. Berilgan 8 ta buyum zaxiradan chiqdi.",
      en: "Check the direction of the calculation. The eight handed out leave the stock.",
    },
  },
} satisfies PublicPracticeRule;

export const bookingPractice = {
  id: "booking-sketch",
  version: 1,
  versionId: "booking-sketch-v1",
  mode: "selfReported",
  kind: "practicalAssignment",
  title: { uz: "Eskizni tekshiring", en: "Review your sketch" },
  prompt: {
    uz: "Oq-qora eskizingizni quyidagi mezonlar bilan solishtiring.",
    en: "Compare your black-and-white sketch with these criteria.",
  },
  answer: { format: "reflection", maxLength: 300 },
  retry: "editAndRetry",
  hintSteps: [],
  criteria: [
    { uz: "Asosiy tugmada amal nomi yozilgan.", en: "The primary button names the action." },
    {
      uz: "Asosiy amal vaqt tanlovidan keyin topiladi.",
      en: "The primary action appears after the time field.",
    },
  ],
  acknowledgment: {
    uz: "Eskizingizni o‘zingiz tekshirdingiz. Saqlanadigan natija uchun quyidagi topshiriqqa javob bering.",
    en: "You reviewed your sketch. Complete the verified check below to save lesson progress.",
  },
} satisfies ActivityDefinition;
