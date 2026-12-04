import { normalizeSkill, SKILL_OPTIONS } from "../../lib/skills.ts";

// Editorial groups only. Every rendered option is sourced from SKILL_OPTIONS.
const groups = [
  {
    id: "code",
    label: "Dasturlash",
    pattern: /React|Python|TypeScript|Node\.js|Go \(Golang\)|Flutter|Tailwind CSS/,
  },
  { id: "data", label: "Ma’lumotlar va vositalar", pattern: /SQL|Docker|Data Science/ },
  { id: "design", label: "Dizayn", pattern: /Figma|UI\/UX/ },
  { id: "language", label: "Tillar", pattern: /tili/ },
  { id: "marketing", label: "Marketing", pattern: /^Marketing$/ },
  { id: "ai", label: "Sun’iy intellekt vositalari", pattern: /Prompt Engineering|intellekt/ },
];

export const skillCategories = groups.map(({ pattern, ...category }) => ({
  ...category,
  skills: SKILL_OPTIONS.filter((skill) => pattern.test(skill)),
}));

function searchKey(value: string) {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("uz")
    .trim()
    .replace(/[‘’ʻʼ`']/g, "")
    .replace(/[.\s_-]+/g, "");
}

export function skillSuggestions(query: string, options: readonly string[] = SKILL_OPTIONS) {
  const key = searchKey(query);
  const seen = new Set<string>();
  return options
    .filter((skill) => {
      const normalized = searchKey(skill);
      if (seen.has(normalized)) return false;
      seen.add(normalized);
      return normalized.includes(key);
    })
    .slice(0, 6);
}

export function selectExistingSkill(value: string) {
  const existing = SKILL_OPTIONS.find((skill) => searchKey(skill) === searchKey(value));
  return existing ? normalizeSkill(existing) : null;
}
