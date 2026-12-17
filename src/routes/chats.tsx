import { RevealGroup } from "@/components/workspace/WorkspaceReveal";
import { ActivityBadge } from "@/components/ActivityCount";
import { useActivityBadge } from "@/components/useActivityCounts";
import { CalendarNotificationItems } from "@/components/calendar-v2/CalendarNotificationItems";
import { ConversationSidebar } from "@/components/chat/ConversationSidebar";
import { usePagedRows } from "@/components/chat/usePagedRows";
import { isLearningPeerSkill, type LearningPeerSkill } from "@/lib/learning-peer-skill";
import { requestDirection } from "@/lib/app-navigation";
import { useTranslation } from "@/lib/i18n";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, MessageCircle, MessagesSquare, Inbox as InboxIcon, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRequireAuth, useAuth } from "@/lib/auth";
import { chatWorkspaceEnabled } from "@/lib/firebase";
import { AppShell, AppLoading } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { Conversation } from "@/components/chat/Conversation";
import { Introduction, RequestCard, SelectedRequest } from "@/components/chat/Consent";
import { useDirectory, type Notice } from "@/components/chat/data";
import { useAction, useOnline } from "@/components/chat/actions";
import { acknowledgeChatNotification } from "@/lib/chat-requests";
import "@/components/chat/chat.css";
type Search = {
  tab?: "requests" | "notifications";
  direction?: "received" | "sent";
  peer?: string;
  skill?: LearningPeerSkill;
  request?: string;
  conversation?: string;
};
export const Route = createFileRoute("/chats")({
  validateSearch: (raw: Record<string, unknown>): Search => {
    const s: Search = {};
    if (raw["tab"] === "requests" || raw["tab"] === "notifications") s.tab = raw["tab"];
    if (typeof raw["conversation"] === "string" && /^dm_[a-f0-9]{64}$/.test(raw["conversation"]))
      s.conversation = raw["conversation"];
    if (typeof raw["peer"] === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(raw["peer"]))
      s.peer = raw["peer"];
    if (s.peer && isLearningPeerSkill(raw["skill"])) s.skill = raw["skill"];
    if (typeof raw["request"] === "string" && /^req_[a-f0-9]{64}$/.test(raw["request"])) {
      s.request = raw["request"];
      s.tab = "requests";
    }
    const direction = requestDirection(raw["direction"]);
    if (s.tab === "requests" && direction) s.direction = direction;
    return s;
  },
  head: () => ({ meta: [{ title: "Chatlar — PeerSwap" }] }),
  component: ChatRoute,
});
function ChatRoute() {
  const { t } = useTranslation();
  const search = Route.useSearch();
  const { user, loading } = useRequireAuth();
  const { onboardingStatus, profileIssue } = useAuth();
  if (loading || !user || onboardingStatus === "pending" || profileIssue) return <AppLoading />;
  return (
    <AppShell>
      {chatWorkspaceEnabled ? (
        <Workspace key={user.uid} />
      ) : (
        <>
          <h1 className="mb-4 text-3xl font-semibold">{t("redesign.nav.chats")}</h1>
          <p>
            {t("redesign.chatUnavailable")} <Link to="/dashboard">{t("redesign.backHome")}</Link>
          </p>
        </>
      )}
      {search.tab === "notifications" && <CalendarNotificationItems />}
    </AppShell>
  );
}
function Workspace() {
  const { t } = useTranslation();
  const receivedBadge = useActivityBadge("actionableIncomingRequests");
  const title = useRef<HTMLHeadingElement>(null);
  const previousPeer = useRef<string | undefined>(undefined);
  const d = useDirectory()!,
    s = Route.useSearch(),
    navigate = Route.useNavigate(),
    online = useOnline();
  const go = (search: Search) => void navigate({ search }),
    open = (id: string) => go({ conversation: id });
  useEffect(() => {
    if (previousPeer.current && !s.peer && !s.conversation) title.current?.focus();
    previousPeer.current = s.peer;
  }, [s.peer, s.conversation]);
  const tab = s.tab ?? "chats";
  const directions =
    s.direction === "sent"
      ? (["outgoing"] as const)
      : s.direction === "received"
        ? (["incoming"] as const)
        : (["incoming", "outgoing"] as const);
  const items = [
    ["chats", t("redesign.nav.chats"), MessagesSquare],
    ["requests", t("redesign.requestTitle"), InboxIcon],
    ["notifications", t("redesign.nav.notifications"), Bell],
  ] as const;

  return (
    <div data-section={tab} className={"dm-workspace " + (s.conversation ? "dm-selected" : "")}>
      {!online && <p role="status">{t("redesign.copy.c13")}</p>}
      <div className="dm-grid">
        <aside className="dm-list">
          {/* Heading, subtitle and the find-partner button sit inside the list card, as in the sample. */}
          <div className="chat-heading">
            <div className="min-w-0">
              <h1 ref={title} tabIndex={-1}>
                {items.find(([key]) => key === tab)?.[1]}
              </h1>
              <p>{t("redesign.chatsSubtitle")}</p>
              <small className="chat-environment">{t("redesign.local")}</small>
            </div>
            <Button asChild>
              <Link to="/matches">
                <Plus /> {t("redesign.find")}
              </Link>
            </Button>
          </div>
          {/* Notifications have their own sidebar entry, so the tabs hold only chats and requests. */}
          {tab !== "notifications" && (
            <nav aria-label={t("exchangeHome.chatSections")} className="chat-tabs">
              {items.slice(0, 2).map(([key, label, Icon]) => (
                <button
                  key={key}
                  aria-current={tab === key ? "page" : undefined}
                  onClick={() => go(key === "chats" ? {} : { tab: key })}
                >
                  <Icon aria-hidden size={17} />
                  {label}
                </button>
              ))}
            </nav>
          )}
          <div className="dm-scroll">
            {tab === "chats" ? (
              <ConversationSidebar selected={s.conversation} open={open} />
            ) : tab === "requests" && s.request ? (
              <>
                <Button
                  variant="link"
                  onClick={() =>
                    go(
                      s.direction
                        ? { tab: "requests", direction: s.direction }
                        : { tab: "requests" },
                    )
                  }
                >
                  {t("redesign.copy.c14")}
                </Button>
                <SelectedRequest key={s.request} id={s.request} uid={d.uid} open={open} />
              </>
            ) : tab === "requests" ? (
              <>
                <div
                  className="exchange-request-switch"
                  role="group"
                  aria-label={t("redesign.requestTitle")}
                >
                  {([undefined, "received", "sent"] as const).map((direction) => (
                    <Button
                      key={direction ?? "all"}
                      variant="ghost"
                      aria-pressed={s.direction === direction}
                      aria-label={
                        direction === "received" && receivedBadge
                          ? `${t("exchangeHome.received")} — ${receivedBadge.label}`
                          : undefined
                      }
                      onClick={() =>
                        go(direction ? { tab: "requests", direction } : { tab: "requests" })
                      }
                    >
                      {t(
                        direction === "received"
                          ? "exchangeHome.received"
                          : direction === "sent"
                            ? "exchangeHome.sent"
                            : "exchangeHome.allRequests",
                      )}
                      {direction === "received" && receivedBadge && (
                        <ActivityBadge text={receivedBadge.text} />
                      )}
                    </Button>
                  ))}
                </div>
                {directions.map((dir) => (
                  <section key={dir}>
                    <h2 className="chat-list-title">
                      {t(dir === "incoming" ? "redesign.incoming" : "redesign.outgoing")}
                    </h2>
                    {d[dir].error ? (
                      <Retry retry={d.retry} />
                    ) : d[dir].loading ? (
                      <p>{t("redesign.copy.c15")}</p>
                    ) : d[dir].rows.length ? (
                      <RevealGroup>
                        {d[dir].rows
                          .slice()
                          .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis())
                          .map((r) => (
                            <RequestCard key={r.id} r={r} uid={d.uid} open={open} />
                          ))}
                      </RevealGroup>
                    ) : (
                      <p className="chat-item text-muted-foreground">{t("redesign.noRequests")}</p>
                    )}
                    {d[dir].pageCount > 1 && (
                      <Button variant="ghost" onClick={d[dir].reset}>
                        {t("workspace.compact")}
                      </Button>
                    )}
                    {d[dir].more && (
                      <Button variant="outline" disabled={d[dir].paging} onClick={d[dir].loadMore}>
                        {t("workspace.older")}
                      </Button>
                    )}
                  </section>
                ))}
              </>
            ) : (
              <Notifications
                open={open}
                requests={(request) =>
                  go(request ? { tab: "requests", request } : { tab: "requests" })
                }
              />
            )}
          </div>
        </aside>
        <div className="dm-detail">
          {s.conversation ? (
            <Conversation
              key={s.conversation}
              uid={d.uid}
              id={s.conversation}
              back={() => go({})}
            />
          ) : (
            <div className="chat-empty">
              <MessageCircle aria-hidden />
              <h2>{t("redesign.chooseChat")}</h2>
              <p>{t("redesign.chooseChatBody")}</p>
            </div>
          )}
        </div>
      </div>
      {s.peer && (
        <Introduction
          key={s.peer}
          uid={d.uid}
          peer={s.peer}
          learningSkill={s.skill}
          close={() => go({})}
          go={(id, request) =>
            id ? open(id) : go(request ? { tab: "requests", request } : { tab: "requests" })
          }
        />
      )}
    </div>
  );
}
function Retry({ retry }: { retry: () => void }) {
  const { t } = useTranslation();
  return (
    <p role="alert" className="chat-item">
      Ma’lumot yuklanmadi.{" "}
      <Button variant="link" onClick={retry}>
        {t("redesign.copy.c17")}
      </Button>
    </p>
  );
}
function Notifications({
  open,
  requests,
}: {
  open: (id: string) => void;
  requests: (id?: string) => void;
}) {
  const { t } = useTranslation();
  const d = useDirectory()!,
    [retry, set] = useState(0),
    n = usePagedRows<Notice>(d.notices, d.uid, retry),
    action = useAction(d.uid);
  const labels: Record<string, string> = {
    private_message: t("redesign.newMessage"),
    chat_request: t("redesign.chatRequest"),
    chat_request_accepted: t("redesign.requestAccepted"),
    chat_request_closed: t("redesign.requestClosed"),
  };
  return (
    <>
      {n.error ? (
        <Retry retry={() => set((i) => i + 1)} />
      ) : n.loading ? (
        <p>{t("redesign.copy.c15")}</p>
      ) : !n.rows.length ? (
        <div className="workspace-empty">
          <Bell size={26} aria-hidden />
          <h2>{t("redesign.notificationsEmpty")}</h2>
          <p>{t("redesign.notificationsEmptyBody")}</p>
        </div>
      ) : (
        <RevealGroup className="workspace-notifications">
          {n.rows.map((row) => (
            <article key={row.id} className="chat-item" data-unread={!row.readAt || undefined}>
              <strong>
                <Bell size={16} aria-hidden />
                {labels[row.kind] ?? t("redesign.notification")}
              </strong>
              <span className="ui-notice-state" aria-live="polite" aria-atomic="true">
                {t(row.readAt ? "ui1.readNotice" : "ui1.unreadNotice")}
              </span>
              {row.requestId && row.kind === "chat_request" && (
                <SelectedRequest id={row.requestId} uid={d.uid} open={open} />
              )}
              <small className="block">
                {row.createdAt.toDate().toLocaleString("uz-UZ")}{" "}
                {row.status && t(`redesign.requestStatus.${row.status}`)}
              </small>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    row.conversationId ? open(row.conversationId) : requests(row.requestId)
                  }
                >
                  {row.conversationId ? t("redesign.copy.c10") : t("redesign.copy.c11")}
                </Button>
                {!row.readAt && (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={action.busy}
                    onClick={() =>
                      void action.run(row.id, async (k) => {
                        await acknowledgeChatNotification(row.id, k);
                      })
                    }
                  >
                    {t("redesign.copy.c12")}
                  </Button>
                )}
              </div>
            </article>
          ))}
        </RevealGroup>
      )}
      {n.pageCount > 1 && (
        <Button variant="ghost" onClick={n.reset}>
          {t("workspace.compact")}
        </Button>
      )}
      {n.more && (
        <Button variant="outline" disabled={n.paging} onClick={n.loadMore}>
          {t("workspace.older")}
        </Button>
      )}
      {action.error && <p role="alert">{action.error}</p>}
    </>
  );
}
