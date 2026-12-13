/** Product policy never grants Firebase permissions or enables chat writes. */
export const productMode = { chatFirst: true, financialUI: false, sessions: false } as const;
export function activeMvpItem(path: string, tab?: unknown) {
  if (["/matches", "/dashboard", "/partner"].includes(path)) return "discover";
  if (path === "/chats") return tab === "notifications" ? "notifications" : "chats";
  if (["/profile", "/onboarding"].includes(path)) return "profile";
  return undefined;
}
export const mvpNavigation = [
  { to: "/matches", label: "discover" },
  { to: "/chats", label: "chats" },
  { to: "/chats", label: "notifications", search: { tab: "notifications" as const } },
  { to: "/profile", label: "profile" },
] as const;
