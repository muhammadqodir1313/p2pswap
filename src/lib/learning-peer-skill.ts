export const learningPeerSkills = {
  cpp: "C++",
  python: "Python",
  "html-css": "HTML & CSS",
  "interface-design": "UI/UX Design",
  sql: "SQL",
  "digital-marketing": "Digital Marketing",
  "computer-networks": "Computer Networks",
  cybersecurity: "Cybersecurity",
  "data-structures-algorithms": "Data Structures & Algorithms",
  "prompt-engineering": "Prompt Engineering",
  "project-management": "Project Management",
  physics: "Physics",
  chemistry: "Chemistry",
} as const;

export type LearningPeerSkill = keyof typeof learningPeerSkills;

const aliases: Record<LearningPeerSkill, readonly string[]> = {
  cpp: ["cpp", "c plus plus"],
  python: ["python 3"],
  "html-css": ["html/css", "html and css", "html va css"],
  "interface-design": ["ui/ux dizayn", "interfeys dizayni", "ui design"],
  sql: ["sqlite", "postgresql"],
  "digital-marketing": ["marketing", "raqamli marketing"],
  "computer-networks": ["networking", "kompyuter tarmoqlari", "tarmoqlar"],
  cybersecurity: ["kiberxavfsizlik", "cyber security", "axborot xavfsizligi"],
  "data-structures-algorithms": ["dsa", "algoritmlar", "ma’lumotlar tuzilmalari"],
  "prompt-engineering": ["prompting", "prompt muhandisligi", "prompt yozish"],
  "project-management": ["pm", "loyiha boshqaruvi", "loyiha rahbarligi"],
  physics: ["fizika"],
  chemistry: ["kimyo", "ximiya"],
};

export const learningOrigins = [
  "cpp-foundations",
  "python-foundations",
  "web-foundations",
  "design-foundations",
  "sql-foundations",
  "marketing-foundations",
  "networks-foundations",
  "cyber-foundations",
  "dsa-foundations",
  "prompt-foundations",
  "pm-foundations",
  "physics-foundations",
  "chemistry-foundations",
  "expense-calculator",
] as const;
export type LearningOrigin = (typeof learningOrigins)[number];

export function isLearningPeerSkill(value: unknown): value is LearningPeerSkill {
  return typeof value === "string" && Object.hasOwn(learningPeerSkills, value);
}
export function isLearningOrigin(value: unknown): value is LearningOrigin {
  return learningOrigins.some((path) => path === value);
}

export function readLearningPeerSearch(search: Record<string, unknown>): {
  skill?: LearningPeerSkill;
  from?: LearningOrigin;
} {
  const skill = search["skill"];
  const from = search["from"];
  return isLearningPeerSkill(skill) ? (isLearningOrigin(from) ? { skill, from } : { skill }) : {};
}

export function learningSkillAliases(skill: LearningPeerSkill | undefined) {
  return skill ? aliases[skill] : [];
}
