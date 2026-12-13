import type { Bilingual } from "./client";

/** Splits a theory paragraph into short parts of at most two sentences. */
export function biteParts(text: Bilingual): Bilingual[] {
  const split = (value: string) => {
    const sentences = value.match(/[^.!?]+[.!?]+["”’)]*\s*/g)?.map((s) => s.trim()) ?? [value];
    const parts: string[] = [];
    for (let i = 0; i < sentences.length; i += 2) parts.push(sentences.slice(i, i + 2).join(" "));
    return parts;
  };
  const uz = split(text.uz);
  const en = split(text.en);
  // Locales can split differently; fall back to one part per locale pair when they disagree.
  if (uz.length !== en.length) return [text];
  return uz.map((part, i) => ({ uz: part, en: en[i]! }));
}
