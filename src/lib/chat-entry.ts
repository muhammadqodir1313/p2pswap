export type EntryState =
  | "unavailable"
  | "loading"
  | "error"
  | "blocked"
  | "conversation"
  | "incoming"
  | "outgoing"
  | "eligible";
export function chatEntryState(input: {
  enabled: boolean;
  self: boolean;
  eligible: boolean;
  loading: boolean;
  error: boolean;
  blocked: boolean;
  conversation?: string | undefined;
  incoming?: string | undefined;
  outgoing?: string | undefined;
}): EntryState {
  if (!input.enabled || input.self || !input.eligible) return "unavailable";
  if (input.loading) return "loading";
  if (input.error) return "error";
  if (input.blocked) return "blocked";
  if (input.conversation) return "conversation";
  if (input.incoming) return "incoming";
  if (input.outgoing) return "outgoing";
  return "eligible";
}
export function pendingRequestCount(rows: { id: string; status: string }[]) {
  return new Set(rows.filter((r) => r.status === "pending").map((r) => r.id)).size;
}
