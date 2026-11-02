export type RecommendQuality = "fast" | "balanced" | "deep";

export type PartnerRecommendation = {
  id: string;
  score: number;
  reason: string;
};

export type RecommendPartnersResult = {
  recommendations: PartnerRecommendation[];
  note: string;
};

export type Candidate = {
  id: string;
  name: string;
  bio: string;
  teach: string[];
  learn: string[];
  spokenLanguages?: string[] | undefined;
  learningLanguages?: string[] | undefined;
};

function normalizeText(text: string): string {
  return text.toLowerCase().trim();
}

const LANGUAGE_KEYWORDS: Record<string, string[]> = {
  English: ["english", "ingliz", "inglizcha", "английский", "англ", "ielts", "toefl"],
  "O'zbekcha": ["uzbek", "o'zbek", "o‘zbek", "o'zbekcha", "узбекский", "ўзбек"],
  Русский: ["russian", "rus", "ruscha", "русский", "рус"],
  Türkçe: ["turkish", "turk", "turkcha", "турецкий", "türkçe"],
  Deutsch: ["german", "nemis", "nemischa", "немецкий", "deutsch"],
  Français: ["french", "fransuz", "fransuzcha", "французский", "français"],
  Español: ["spanish", "ispan", "ispancha", "испанский", "español"],
};

export function calculateMatch(
  need: string,
  userTeach: string[],
  userLearn: string[],
  candidate: Candidate,
  userSpokenLanguages?: string[],
): { score: number; reason: string } {
  const normNeed = normalizeText(need);
  const needWords = normNeed.split(/[\s,.;:!?/()]+/).filter((w) => w.length >= 2);

  let directTeachMatch: string | null = null;
  let partialTeachMatch: string | null = null;

  for (const skill of candidate.teach) {
    const normSkill = normalizeText(skill);
    if (normNeed.includes(normSkill) || normSkill.includes(normNeed)) {
      directTeachMatch = skill;
      break;
    }
    if (needWords.some((w) => normSkill.includes(w) || w.includes(normSkill))) {
      partialTeachMatch = skill;
    }
  }

  // Check reciprocal learning match (candidate wants what user teaches)
  let reciprocalMatch: string | null = null;
  for (const mySkill of userTeach) {
    const normMySkill = normalizeText(mySkill);
    for (const candLearn of candidate.learn) {
      const normCandLearn = normalizeText(candLearn);
      if (normCandLearn.includes(normMySkill) || normMySkill.includes(normCandLearn)) {
        reciprocalMatch = mySkill;
        break;
      }
    }
    if (reciprocalMatch) break;
  }

  // Language Preference & Communication Detection
  const candidateSpoken = candidate.spokenLanguages || ["O'zbekcha"];
  const mySpoken = userSpokenLanguages || ["O'zbekcha"];

  // 1. Detect if the user explicitly requested or mentioned a language in 'need'
  const matchedTargetLanguages: string[] = [];
  for (const [langName, keywords] of Object.entries(LANGUAGE_KEYWORDS)) {
    if (keywords.some((kw) => normNeed.includes(kw))) {
      matchedTargetLanguages.push(langName);
    }
  }

  let requestedLangFulfilled = false;
  if (matchedTargetLanguages.length > 0) {
    requestedLangFulfilled = candidateSpoken.some((candLang) =>
      matchedTargetLanguages.some(
        (target) =>
          normalizeText(candLang).includes(normalizeText(target)) ||
          normalizeText(target).includes(normalizeText(candLang)),
      ),
    );
  }

  // 2. Direct shared spoken languages between users
  const sharedSpoken = candidateSpoken.filter((cLang) =>
    mySpoken.some((m) => normalizeText(m) === normalizeText(cLang)),
  );

  // Base score calculation
  let score = 50;
  const reasons: string[] = [];

  if (directTeachMatch) {
    score += 30;
    reasons.push(`"${directTeachMatch}" bo‘yicha aynan siz izlagan bilimlarni o‘rgata oladi.`);
  } else if (partialTeachMatch) {
    score += 20;
    reasons.push(`"${partialTeachMatch}" ko‘nikmasi sizning ehtiyojingiz bilan yaqin mos keladi.`);
  } else if (candidate.teach.length > 0) {
    score += 10;
    reasons.push(
      `"${candidate.teach.slice(0, 2).join(", ")}" yo‘nalishlarida kuchli tajribaga ega.`,
    );
  }

  if (reciprocalMatch) {
    score += 15;
    reasons.push(
      `Siz o‘rgata oladigan "${reciprocalMatch}" hamkorga ham qiziq (o‘zaro almashinuv!).`,
    );
  }

  // Language scoring adjustments
  if (matchedTargetLanguages.length > 0) {
    if (requestedLangFulfilled) {
      score += 15;
      reasons.push(
        `Siz so‘ragan muloqot tilida (${matchedTargetLanguages.join(", ")}) ravon dars o‘ta oladi.`,
      );
    } else {
      score -= 10;
      reasons.push(
        `Izoh: Hamkor profilingizda so‘ralgan ${matchedTargetLanguages.join(", ")} tilini ko‘rsatmagan.`,
      );
    }
  } else if (sharedSpoken.length > 0) {
    score += 10;
    reasons.push(`Umumiy muloqot tili: ${sharedSpoken.join(", ")}.`);
  } else {
    score -= 15;
    reasons.push(`Ogohlantirish: To‘g‘ridan-to‘g‘ri umumiy muloqot tili aniqlanmadi.`);
  }

  if (candidate.bio && needWords.some((w) => normalizeText(candidate.bio).includes(w))) {
    score += 5;
  }

  // Clamp score
  score = Math.min(99, Math.max(35, score));

  const reasonText =
    reasons.length > 0
      ? reasons.join(" ")
      : `Hamkor ko‘nikmalari va muloqot tillari sizning qiziqishlaringizga mos keladi.`;

  return { score, reason: reasonText };
}
