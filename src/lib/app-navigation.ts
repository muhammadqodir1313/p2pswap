/** Presentation destinations only. This model never grants service availability or permissions. */
export const appNavigation = [
  { id: "home", label: "Bosh sahifa", to: "/dashboard", group: "main" },
  { id: "discover", label: "Hamkorlar", to: "/matches", group: "main" },
  { id: "chats", label: "Chatlar", to: "/chats", group: "main" },
  { id: "learn", label: "O‘rganish", to: "/learn", group: "main" },
  { id: "groups", label: "Guruhlar", to: "/groups", group: "main" },
  { id: "calendar", label: "Taqvim", to: "/calendar", group: "activity" },
  { id: "notifications", label: "Bildirishnomalar", to: "/chats", group: "activity" },
  { id: "profile", label: "Profil", to: "/profile", group: "account" },
] as const;
export type AppNavigationItem = (typeof appNavigation)[number];
export type AppNavigationId = AppNavigationItem["id"];
export const mobilePrimary = ["home", "discover", "chats"] as const;
export const mobileMore = ["learn", "groups", "profile"] as const;
export const navigationGroups = [
  { id: "main", label: "Asosiy" },
  { id: "activity", label: "Faoliyat" },
  { id: "account", label: "Hisob" },
] as const;
export function conversationLocation(path: string, search: Record<string, unknown>) {
  return (
    path === "/chats" &&
    typeof search["conversation"] === "string" &&
    /^dm_[a-f0-9]{64}$/.test(search["conversation"])
  );
}
export function resolveAppNavigation(
  path: string,
  search: Record<string, unknown> = {},
): AppNavigationId | undefined {
  if (path === "/dashboard") return "home";
  if (path === "/learn" || path.startsWith("/learn/")) return "learn";
  if (path === "/groups" || path.startsWith("/groups/")) return "groups";
  if (path === "/matches" || path === "/partner") return "discover";
  if (path === "/chats")
    return !conversationLocation(path, search) &&
      !(typeof search["request"] === "string" && /^req_[a-f0-9]{64}$/.test(search["request"])) &&
      search["tab"] === "notifications"
      ? "notifications"
      : "chats";
  if (path === "/calendar") return "calendar";
  if (path === "/profile") return "profile";
  return undefined;
}
export function navigationSearch(id: AppNavigationId) {
  // Explicitly discard conversation/peer/request parameters when selecting a destination.
  return id === "chats" || id === "notifications"
    ? {
        tab: id === "notifications" ? ("notifications" as const) : undefined,
        conversation: undefined,
        request: undefined,
        peer: undefined,
        direction: undefined,
      }
    : {};
}

export function requestDirection(value: unknown) {
  return value === "received" || value === "sent" ? value : undefined;
}
