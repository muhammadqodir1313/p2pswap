export const CHAT_PAGE_SIZE = 50;
export function conversationMatches(name: string, search: string) {
  return name.toLocaleLowerCase("uz").includes(search.trim().toLocaleLowerCase("uz"));
}
export function messagePreview(value: unknown, maximum = 120) {
  if (typeof value !== "string") return "";
  const chars = [...value.replace(/\s+/gu, " ").trim()];
  return chars.length > maximum ? chars.slice(0, maximum).join("") + "…" : chars.join("");
}
export function activityTime(milliseconds: number) {
  if (!Number.isFinite(milliseconds)) return "";
  return new Date(milliseconds).toLocaleString("uz-UZ", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
