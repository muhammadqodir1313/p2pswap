import { useQueries } from "@tanstack/react-query";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";
import { activityTime, conversationMatches, messagePreview } from "@/lib/chat-workspace";
import { readChatPeer, useDirectory } from "./data";
import { Peer } from "./Peer";
import { Search } from "lucide-react";
import { RevealGroup } from "../workspace/WorkspaceReveal";
export function ConversationSidebar({
  selected,
  open,
}: {
  selected?: string | undefined;
  open: (id: string) => void;
}) {
  const d = useDirectory()!,
    { t } = useTranslation();
  const [search, setSearch] = useState("");
  const peers = useQueries({
    queries: d.chats.rows.map((c) => ({
      queryKey: ["chat-peer", d.uid, c.peerUid],
      queryFn: () => readChatPeer(c.peerUid),
      staleTime: 60000,
    })),
  });
  const rows = d.chats.rows.filter(
    (_, i) => !search.trim() || conversationMatches(peers[i]?.data?.name ?? "", search),
  );
  return (
    <>
      <label className="chat-search block p-3">
        <span className="sr-only">{t("workspace.search")}</span>
        <Search aria-hidden size={18} />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t("workspace.search")}
        />
      </label>
      <p className="px-3 text-xs text-muted-foreground">{t("workspace.scope")}</p>
      {search && (
        <Button variant="ghost" onClick={() => setSearch("")}>
          {t("workspace.clear")}
        </Button>
      )}
      {d.chats.loading ? (
        <p role="status">{t("workspace.loading")}</p>
      ) : d.chats.error ? (
        <p role="alert">
          {t("mvp.network")}
          <Button onClick={d.retry}>{t("mvp.retry")}</Button>
        </p>
      ) : (
        <>
          {!rows.length && !peers.some((p) => p.isPending || p.isError) && (
            <p role="status" className="p-4">
              {search.trim() ? t("workspace.noResults") : t("workspace.emptyList")}
            </p>
          )}
          <RevealGroup className="workspace-conversation-rows" motionLimit={12}>
            {rows.map((c) => (
              <button
                key={c.id}
                className={"chat-row " + (selected === c.id ? "selected" : "")}
                aria-current={selected === c.id ? "page" : undefined}
                onClick={() => open(c.id)}
              >
                <span className="min-w-0 flex-1">
                  <Peer uid={d.uid} peer={c.peerUid} />
                  <span className="mt-1 block truncate text-sm text-muted-foreground">
                    {messagePreview(c.lastMessagePreview) || t("workspace.previewMissing")}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-2">
                  <small>{activityTime(c.lastMessageAt.toMillis())}</small>
                  {c.readVersion === 1 && Number(c.unreadCount) > 0 && (
                    <b
                      className="chat-count"
                      aria-label={c.unreadCount + " " + t("workspace.unread")}
                    >
                      {c.unreadCount}
                    </b>
                  )}
                </span>
              </button>
            ))}
          </RevealGroup>
          {peers.some((p) => p.isPending) && search && (
            <p role="status">{t("workspace.loading")}</p>
          )}
          {peers.some((p) => p.isError) && (
            <p role="alert">
              {t("mvp.network")}
              <Button onClick={() => peers.forEach((p) => void p.refetch())}>
                {t("mvp.retry")}
              </Button>
            </p>
          )}
          {d.chats.pageCount > 1 && (
            <Button variant="ghost" onClick={d.chats.reset}>
              {t("workspace.compact")}
            </Button>
          )}
          {d.chats.more && (
            <Button variant="outline" disabled={d.chats.paging} onClick={d.chats.loadMore}>
              {t("workspace.older")}
            </Button>
          )}
        </>
      )}
    </>
  );
}
