export type GroupTab = "tasks" | "posts" | "review" | "gradebook" | "students" | "settings";

export const groupTabs: readonly GroupTab[] = [
  "tasks",
  "posts",
  "review",
  "gradebook",
  "students",
  "settings",
];

/** Value for <input type="datetime-local">, in the browser's own time zone. */
export function localInput(ms: number | null | undefined) {
  if (ms === null || ms === undefined) return "";
  const date = new Date(ms - new Date(ms).getTimezoneOffset() * 60_000);
  return date.toISOString().slice(0, 16);
}
