import type { Bilingual } from "./client";

/**
 * Original hint ladder for the V2 pilot activities (docs/learning-platform-research/RESEARCH.md,
 * rules 4 and 5). Tier 1 is the lesson's free common-mistakes note. Tier 2 (`hint`) nudges
 * toward the method. Tier 3 (`method`) walks through the solving steps. Neither tier states an
 * option or an answer key: the learner still has to apply the method to the prompt.
 */
// Walkthroughs exist only for knowledge checks, so mastery evidence stays independent.
export type ActivityHelp = { hint: Bilingual; method: Bilingual[] };

const b = (uz: string, en: string): Bilingual => ({ uz, en });

export const activityHelp: Record<string, ActivityHelp> = {
  "cascade-specificity": {
    hint: b(
      "Ikkala qoida ham tugmaga mos keladi. Endi ularning selektorlarini “og‘irligi” bo‘yicha solishtiring, tartibi bo‘yicha emas.",
      "Both rules match the button. Compare their selectors by weight, not by their order.",
    ),
    method: [
      b(
        "Har bir selektordagi ID, klass va element sonini sanang.",
        "Count IDs, classes and elements in each selector.",
      ),
      b(
        "Sanoqlarni chapdan o‘ngga solishtiring: ID, keyin klass, keyin element.",
        "Compare the counts left to right: IDs, then classes, then elements.",
      ),
      b(
        "Birinchi farq qilgan ustunda kattasi g‘olib. Tartib faqat to‘liq tenglikda hal qiladi.",
        "The first column that differs decides. Order only matters on a full tie.",
      ),
    ],
  },
  "cascade-order": {
    hint: b(
      "Ikkala selektor bir xil bo‘lsa, ustuvorlik teng. Teng holatda brauzer nimaga qaraydi?",
      "With identical selectors, the weight ties. What does the browser look at on a tie?",
    ),
    method: [
      b(
        "Selektorlar ustuvorligi tengligini tasdiqlang.",
        "Confirm the selectors carry equal weight.",
      ),
      b(
        "Teng holatda fayldagi joylashuvni ko‘ring.",
        "On a tie, look at the position in the file.",
      ),
      b(
        "Qiymatning uzunligi yoki mazmuni hech qachon hal qilmaydi.",
        "The length or content of a value never decides.",
      ),
    ],
  },
  "cascade-practical": {
    hint: b(
      "Avval hozirgi g‘olibni toping, so‘ng faqat savdo paneli ichidagi tugmaga tegadigan tuzatishni tanlang.",
      "Find today's winner first, then pick a repair that touches only the button inside the sale panel.",
    ),
    // Independent and transfer checks are mastery evidence: no walkthrough tier.
    method: [],
  },
  "cascade-transfer": {
    hint: b(
      "Ikkala .shelf qoidasi bir xil. Teng holatda qaysi biri g‘olib va uni o‘chirmasdan qanday o‘zgartirish mumkin?",
      "Both .shelf rules are identical. Which wins on a tie, and how can you change that without deleting anything?",
    ),
    // Independent and transfer checks are mastery evidence: no walkthrough tier.
    method: [],
  },
  "flex-width": {
    hint: b(
      "Elementlar kengligini qo‘shganda ular orasidagi oraliqni ham hisobga oling.",
      "When adding the widths, include the gap between the items.",
    ),
    method: [
      b("Birinchi element kengligini yozing.", "Write down the first item's width."),
      b(
        "Oraliq va ikkinchi element kengligini qo‘shing.",
        "Add the gap and the second item's width.",
      ),
      b(
        "Yig‘indini konteyner kengligi bilan solishtiring. Sig‘masa, element yangi qatorga o‘tadi.",
        "Compare the total with the container. If it does not fit, the item wraps.",
      ),
    ],
  },
  "flex-source": {
    hint: b(
      "Klaviatura fokusi ekrandagi ko‘rinishga emas, boshqa narsaga tayanadi. Nimaga?",
      "Keyboard focus does not follow what you see on screen. What does it follow?",
    ),
    method: [
      b("CSS faqat ko‘rinishni o‘zgartirishini eslang.", "Remember CSS only changes presentation."),
      b(
        "Fokus tartibi HTML hujjatdagi tartibdan olinadi.",
        "Focus order comes from the order in the HTML document.",
      ),
    ],
  },
  "flex-practical": {
    hint: b(
      "Uch qismni alohida yeching: sig‘ish siyosati, HTML tartibi va bir qator uchun zarur kenglik.",
      "Solve the three parts separately: fit policy, HTML order and the width one line needs.",
    ),
    // Independent and transfer checks are mastery evidence: no walkthrough tier.
    method: [],
  },
  "flex-transfer": {
    hint: b(
      "Elementlarni chapdan bittalab qo‘shib boring va har safar yangi oraliqni ham qo‘shing.",
      "Add items one at a time from the left, and add a new gap each time.",
    ),
    // Independent and transfer checks are mastery evidence: no walkthrough tier.
    method: [],
  },
};
