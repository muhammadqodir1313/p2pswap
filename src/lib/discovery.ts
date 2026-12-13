export const proficiencyLevels = ["beginner", "intermediate", "advanced"] as const;
export type Proficiency = (typeof proficiencyLevels)[number];
export type DirectoryProfile = {
  id: string;
  first_name: string;
  last_name: string;
  bio: string;
  teach: string[];
  learn: string[];
  spokenLanguages: string[];
  offeredLevels: Record<string, Proficiency>;
  is_active: boolean;
  is_demo: boolean;
};
export function parseDirectoryProfile(id: string, data: Record<string, unknown>): DirectoryProfile {
  const strings = (value: unknown) =>
    Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  const teach = strings(data["teach"]);
  const raw = data["offeredLevels"];
  const offeredLevels: Record<string, Proficiency> = {};
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    for (const [skill, value] of Object.entries(raw)) {
      if (teach.includes(skill) && proficiencyLevels.includes(value as Proficiency))
        offeredLevels[skill] = value as Proficiency;
    }
  }
  return {
    id,
    first_name: typeof data["first_name"] === "string" ? data["first_name"] : "",
    last_name: typeof data["last_name"] === "string" ? data["last_name"] : "",
    bio: typeof data["bio"] === "string" ? data["bio"] : "",
    teach,
    learn: strings(data["learn"]),
    spokenLanguages: strings(data["spokenLanguages"] ?? data["languages"]),
    offeredLevels,
    is_active: data["is_active"] !== false,
    is_demo: data["is_demo"] === true,
  };
}
export function filterDirectory(
  profiles: DirectoryProfile[],
  uid: string,
  blocked: Set<string>,
  filters: { skill: string; language: string; level: string; aliases?: readonly string[] },
) {
  const norm = (s: string) => s.trim().toLocaleLowerCase("uz");
  const terms = [filters.skill, ...(filters.aliases ?? [])].map(norm);
  return profiles.filter(
    (p) =>
      p.id !== uid &&
      p.is_active &&
      !p.is_demo &&
      !blocked.has(p.id) &&
      (!filters.language || p.spokenLanguages.some((l) => norm(l) === norm(filters.language))) &&
      ((!filters.skill && !filters.level) ||
        p.teach.some(
          (s) =>
            (!filters.skill || terms.some((term) => norm(s).includes(term))) &&
            (!filters.level || (p.offeredLevels[s] ?? "unknown") === filters.level),
        )),
  );
}
export function directoryError(code?: string) {
  return code === "permission-denied" ? "permission" : "network";
}
