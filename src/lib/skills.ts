export const POPULAR_TAGS = [
  "React",
  "Python",
  "SQL JOIN",
  "Node.js",
  "TypeScript",
  "Figma",
  "Ingliz tili",
  "Tailwind CSS",
  "Docker",
  "PostgreSQL",
];
export const POPULAR_TEACH_SUGGESTIONS = [
  "React",
  "Python",
  "TypeScript",
  "Figma",
  "Ingliz tili",
  "SQL",
  "Docker",
  "Node.js",
  "UI/UX Dizayn",
];
export const POPULAR_LEARN_SUGGESTIONS = [
  "Go (Golang)",
  "Prompt Engineering",
  "Data Science",
  "Nemis tili",
  "PostgreSQL",
  "Flutter",
  "Marketing",
  "Sun’iy intellekt",
];
export const SKILL_OPTIONS = [
  ...new Set([...POPULAR_TAGS, ...POPULAR_TEACH_SUGGESTIONS, ...POPULAR_LEARN_SUGGESTIONS]),
];
export const MAX_SKILLS = 30;
export function normalizeSkill(value: string): string {
  const clean = value.normalize("NFKC").trim().replace(/\s+/g, " ");
  if (!clean || clean.length > 80) throw new Error("Ko‘nikma nomi 1–80 belgidan iborat bo‘lsin.");
  return (
    SKILL_OPTIONS.find((s) => s.toLocaleLowerCase("uz") === clean.toLocaleLowerCase("uz")) ??
    clean.charAt(0).toLocaleUpperCase("uz") + clean.slice(1)
  );
}
export function normalizeSkills(values: string[]): string[] {
  const result: string[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    const skill = normalizeSkill(value);
    const key = skill.toLocaleLowerCase("uz");
    if (!seen.has(key)) {
      result.push(skill);
      seen.add(key);
    }
  }
  if (result.length > MAX_SKILLS)
    throw new Error("Har bir ro‘yxatda ko‘pi bilan 30 ta ko‘nikma tanlang.");
  return result;
}
