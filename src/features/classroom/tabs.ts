export type GroupTab =
  "tasks" | "posts" | "review" | "gradebook" | "attendance" | "students" | "settings";

export const groupTabs: readonly GroupTab[] = [
  "tasks",
  "posts",
  "review",
  "gradebook",
  "attendance",
  "students",
  "settings",
];

/** Value for <input type="datetime-local">, in the browser's own time zone. */
export function localInput(ms: number | null | undefined) {
  if (ms === null || ms === undefined) return "";
  const date = new Date(ms - new Date(ms).getTimezoneOffset() * 60_000);
  return date.toISOString().slice(0, 16);
}

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
