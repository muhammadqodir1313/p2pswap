import { filterDirectory, parseDirectoryProfile } from "../src/lib/discovery.ts";
/** In-memory exact-match controls, independent of Auth, transport and Firestore data. */
export function filterContract() {
  const rows = [
    parseDirectoryProfile("qa-fixture", {
      teach: ["React", "SQL"],
      learn: [],
      spokenLanguages: ["Uzbek"],
      offeredLevels: { React: "intermediate", SQL: "beginner" },
    }),
  ];
  const count = (skill = "", language = "", level = "") =>
    filterDirectory(rows, "viewer", new Set(), { skill, language, level }).length;
  return {
    kind: "in-memory",
    skill: count(" react "),
    missingSkill: count("NoSuchSkillD43B"),
    exactLanguage: count("", "Uzbek"),
    differentLanguage: count("", "O'zbekcha"),
    level: count("", "", "intermediate"),
    combined: count("React", "", "intermediate"),
    wrongCombined: count("React", "", "beginner"),
  };
}
