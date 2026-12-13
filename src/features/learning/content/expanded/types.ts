export type Words = [uz: string, en: string];
export type ExpandedLanguage = "cpp" | "python" | "html" | "css" | "sql";

export type ExpansionLesson = {
  id: string;
  title: Words;
  objective: Words;
  explanation: Words;
  example: { caption: Words; source: string } | { caption: Words; rows: [Words, Words][] };
  activity: Words;
  question: { prompt: Words; options: [Words, Words, Words]; explanation: Words };
  summary: Words;
  minutes: number;
  language?: ExpandedLanguage;
};

export type ExpansionModule = {
  id: string;
  title: Words;
  lessons: ExpansionLesson[];
};

export type ModuleInventory = Omit<ExpansionModule, "lessons"> & {
  lessons: Pick<ExpansionLesson, "id" | "title" | "minutes">[];
};

export function bilingual([uz, en]: Words) {
  return { uz, en };
}
