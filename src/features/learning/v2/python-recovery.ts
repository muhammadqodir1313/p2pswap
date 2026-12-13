import { pythonPractice } from "./python-practice.ts";

type Question = (typeof pythonPractice)[string];

export const pythonTransfer: Partial<Record<string, Question>> = {
  "py-basics": {
    kind: "predict",
    source: "seats = 5\nprint(seats)\nseats = 2\nprint(seats)",
    prompt: [
      "Birinchi satrga qaysi qiymat chiqadi?",
      "What value appears on the first output line?",
    ],
    answers: ["5"],
    hints: [
      ["Birinchi print gacha o‘qing.", "Read up to the first print."],
      [
        "Keyingi qiymat avvalgi chiqishni o‘zgartirmaydi.",
        "A later assignment cannot change earlier output.",
      ],
    ],
    feedback: ["Birinchi print vaqtida seats qiymati 5.", "At the first print, seats is still 5."],
  },
  "py-print": {
    kind: "choose",
    source: 'print("North")\nprint("South")',
    prompt: ["Natija necha satrda chiqadi?", "How many lines of output are printed?"],
    answers: ["2"],
    choices: ["1", "2", "4"],
    hints: [
      ["print chaqiruvlarini sanang.", "Count the print calls."],
      ["Har chaqiruv yangi satr bilan tugaydi.", "Each call ends with a newline."],
    ],
    feedback: ["Ikki chaqiruv ikki satr chiqaradi.", "Two calls write two separate lines."],
  },
  "py-variables": {
    kind: "predict",
    source: "tickets = 6\nused = 2\ntickets = tickets - used\nprint(tickets)",
    prompt: ["Nechta chipta qoladi?", "How many tickets remain?"],
    answers: ["4"],
    hints: [
      ["tickets ning avvalgi qiymatini kuzating.", "Track the previous value of tickets."],
      [
        "Ayirish natijasi tickets ga yoziladi.",
        "The result of subtraction is assigned to tickets.",
      ],
    ],
    feedback: ["6 dan 2 ayrilganda 4 qoladi.", "Subtracting 2 from 6 leaves 4."],
  },
  "py-types": {
    kind: "choose",
    source: 'room = "12"\nseats = 12',
    prompt: ["seats ning turi nima?", "What is the type of seats?"],
    answers: ["int"],
    choices: ["bool", "str", "int"],
    hints: [
      ["Ikki qiymatning yozilishini solishtiring.", "Compare how the two values are written."],
      ["seats tirnoqsiz butun son.", "seats is a whole number without quotes."],
    ],
    feedback: ["Tirnoqsiz 12 qiymatining turi int.", "The unquoted whole number 12 is an int."],
  },
};

export function recoveryQuestions(lessonId: string) {
  const practice = pythonPractice[lessonId];
  const followup = pythonTransfer[lessonId];
  return [
    ...(practice ? [{ id: "practice-v1", question: practice }] : []),
    ...(followup ? [{ id: "transfer-v1", question: followup }] : []),
  ];
}

type RecoveryState = {
  next: number;
  missed: string[];
};

export function readRecovery(text: string, ids: readonly string[]): RecoveryState {
  try {
    const record = JSON.parse(text);
    if (
      Number.isInteger(record?.next) &&
      record.next >= 0 &&
      record.next <= ids.length &&
      Array.isArray(record.missed) &&
      record.missed.length <= record.next &&
      new Set(record.missed).size === record.missed.length &&
      record.missed.every(
        (id: unknown) => typeof id === "string" && ids.slice(0, record.next).includes(id),
      )
    ) {
      return { next: record.next, missed: record.missed };
    }
  } catch {
    // Invalid or absent local state starts a fresh formative session.
  }
  return { next: 0, missed: [] };
}

export function advanceRecovery(
  state: RecoveryState,
  ids: readonly string[],
  correct: boolean,
): RecoveryState {
  const id = ids[state.next] ?? state.missed[0];
  if (!id) return state;
  if (state.next < ids.length) {
    return { next: state.next + 1, missed: correct ? state.missed : [...state.missed, id] };
  }
  const rest = state.missed.slice(1);
  return { next: state.next, missed: correct ? rest : [...rest, id] };
}
