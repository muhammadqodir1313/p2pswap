const PREVIEW_SIZE = 3;

type RequestPreview = {
  id: string;
  senderId: string;
  recipientId: string;
  status: string;
  conversationId?: string;
};

type ConversationPreview = {
  id: string;
  peerUid: string;
  readVersion?: number;
  unreadCount?: number;
};

export function incomingPreviews<T extends RequestPreview>(
  rows: readonly T[],
  uid: string,
  blocked: ReadonlySet<string>,
) {
  return rows
    .filter(
      (row) =>
        /^req_[a-f0-9]{64}$/.test(row.id) &&
        row.recipientId === uid &&
        row.senderId !== uid &&
        row.status === "pending" &&
        !row.conversationId &&
        !blocked.has(row.senderId),
    )
    .slice(0, PREVIEW_SIZE);
}

export function sentPreviews<T extends RequestPreview>(rows: readonly T[], uid: string) {
  return rows
    .filter(
      (row) =>
        /^req_[a-f0-9]{64}$/.test(row.id) &&
        row.senderId === uid &&
        row.recipientId !== uid &&
        ["pending", "accepted", "rejected", "cancelled"].includes(row.status),
    )
    .slice(0, PREVIEW_SIZE);
}

export function unreadPreviews<T extends ConversationPreview>(rows: readonly T[]) {
  return rows
    .filter(
      (row) =>
        /^dm_[a-f0-9]{64}$/.test(row.id) &&
        row.readVersion === 1 &&
        Number.isSafeInteger(row.unreadCount) &&
        (row.unreadCount ?? 0) > 0,
    )
    .slice(0, PREVIEW_SIZE);
}

export function previewState(
  page: { loading: boolean; error: boolean; synced: boolean } | undefined,
) {
  if (!page) return "unavailable";
  if (page.error) return "error";
  if (page.loading) return "loading";
  return page.synced ? "ready" : "stale";
}
