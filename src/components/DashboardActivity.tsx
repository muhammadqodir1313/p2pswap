import type { ReactNode } from "react";
import { ArrowUpRight, Inbox as InboxIcon, MessagesSquare, Send } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { messagePreview } from "@/lib/chat-workspace";
import {
  incomingPreviews,
  previewState,
  sentPreviews,
  unreadPreviews,
} from "@/lib/dashboard-preview";
import { chatWorkspaceEnabled } from "@/lib/firebase";
import { useTranslation } from "@/lib/i18n";
import { useDirectory, usePeer, type Inbox, type RequestRow } from "./chat/data";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import { HomeActivityCount } from "./ActivityCount";
import type { ActivityMetricName } from "@/lib/activity-counts-state";

type ActivityProps = { uid: string } & (
  | { stage: "sent" }
  | {
      stage: "received";
      blocked: ReadonlySet<string> | undefined;
      loadingBlocks: boolean;
      errorBlocks: boolean;
      retryBlocks: () => void;
    }
);

export function DashboardActivity(props: ActivityProps) {
  const { t } = useTranslation();
  const directory = useDirectory();
  const d = chatWorkspaceEnabled && directory?.uid === props.uid ? directory : undefined;
  if (props.stage === "sent") {
    const state = previewState(d?.outgoing);
    const sent = state === "ready" && d ? sentPreviews(d.outgoing.firstPageRows, props.uid) : [];
    return (
      <ActivityPanel
        id="home-sent"
        title={t("redesign.outgoing")}
        icon={<Send size={19} aria-hidden />}
        state={state}
        empty={t("exchangeHome.sentEmpty")}
        retry={d?.retry}
        action={d && <RequestsLink direction="sent" />}
      >
        {sent.map((request) => (
          <RequestPreview key={request.id} request={request} uid={props.uid} />
        ))}
      </ActivityPanel>
    );
  }

  const incomingState = previewState(d?.incoming);
  const receivedState =
    incomingState !== "ready"
      ? incomingState
      : props.errorBlocks
        ? "error"
        : props.loadingBlocks
          ? "loading"
          : props.blocked
            ? "ready"
            : "stale";
  const received =
    receivedState === "ready" && d && props.blocked
      ? incomingPreviews(d.incoming.firstPageRows, props.uid, props.blocked)
      : [];
  const chatsState = previewState(d?.chats);
  const chats = chatsState === "ready" && d ? unreadPreviews(d.chats.firstPageRows) : [];

  return (
    <section className="exchange-activity" aria-labelledby="home-exchange">
      <div className="exchange-section-head">
        <h2 id="home-exchange">{t("exchangeHome.activity")}</h2>
        {d && <p>{t("exchangeHome.activityScope")}</p>}
      </div>
      <div className="exchange-activity-grid">
        <ActivityPanel
          id="home-received"
          metric="actionableIncomingRequests"
          title={t("redesign.incoming")}
          icon={<InboxIcon size={20} aria-hidden />}
          nested
          state={receivedState}
          empty={t("exchangeHome.receivedEmpty")}
          retry={
            d &&
            (() => {
              d.retry();
              if (props.errorBlocks) props.retryBlocks();
            })
          }
          action={d && <RequestsLink direction="received" />}
        >
          {received.map((request) => (
            <RequestPreview key={request.id} request={request} uid={props.uid} received />
          ))}
        </ActivityPanel>
        <ActivityPanel
          id="home-unread"
          metric="unreadConversations"
          title={t("exchangeHome.unread")}
          icon={<MessagesSquare size={20} aria-hidden />}
          nested
          state={chatsState}
          empty={t("exchangeHome.unreadEmpty")}
          retry={d?.retry}
          action={
            d && (
              <Link to="/chats" search={{}} className="exchange-link">
                {t("redesign.openChats")} <ArrowUpRight size={16} aria-hidden />
              </Link>
            )
          }
        >
          {chats.map((chat) => (
            <UnreadPreview key={chat.id} chat={chat} uid={props.uid} />
          ))}
        </ActivityPanel>
      </div>
    </section>
  );
}

function RequestsLink({ direction }: { direction: "received" | "sent" }) {
  const { t } = useTranslation();
  return (
    <Link to="/chats" search={{ tab: "requests", direction }} className="exchange-link">
      {t(direction === "received" ? "exchangeHome.openReceived" : "exchangeHome.openSent")}
      <ArrowUpRight size={16} aria-hidden />
    </Link>
  );
}

function ActivityPanel({
  id,
  metric,
  title,
  icon,
  nested,
  state,
  retry,
  empty,
  action,
  children,
}: {
  id: string;
  metric?: ActivityMetricName;
  title: string;
  icon: ReactNode;
  nested?: boolean;
  state: ReturnType<typeof previewState>;
  retry: (() => void) | undefined;
  empty: string;
  action: ReactNode;
  children: ReactNode[];
}) {
  const { t } = useTranslation();
  const Heading = nested ? "h3" : "h2";
  return (
    <section aria-labelledby={id} className="exchange-panel">
      <div className="exchange-panel-head">
        <span className="exchange-panel-icon" aria-hidden>
          {icon}
        </span>
        <Heading id={id}>{title}</Heading>
      </div>
      {metric && <HomeActivityCount name={metric} />}
      {state === "ready" ? (
        children.length ? (
          <ul className="exchange-rows">{children}</ul>
        ) : (
          <p className="exchange-state">{empty}</p>
        )
      ) : state === "loading" ? (
        <div className="exchange-state" role="status">
          <span className="sr-only">{t("exchangeHome.loading")}</span>
          <Skeleton className="h-4 w-2/3" aria-hidden />
          <Skeleton className="h-3 w-1/2" aria-hidden />
        </div>
      ) : (
        <div className="exchange-state" role={state === "error" ? "alert" : "status"}>
          <p>
            {t(
              state === "unavailable"
                ? "redesign.chatUnavailable"
                : state === "stale"
                  ? "exchangeHome.stale"
                  : "exchangeHome.activityError",
            )}
          </p>
          {state !== "unavailable" && retry && (
            <Button variant="outline" onClick={retry}>
              {t("mvp.retry")}
            </Button>
          )}
        </div>
      )}
      {action && <div className="exchange-panel-footer">{action}</div>}
    </section>
  );
}

function RequestPreview({
  request,
  uid,
  received,
}: {
  request: RequestRow;
  uid: string;
  received?: boolean;
}) {
  const { t } = useTranslation();
  const peer = usePeer(uid, received ? request.senderId : request.recipientId);
  const person = peer.isError ? undefined : peer.data;
  const name = person?.name ?? t("exchangeHome.peer");
  const skills = person?.teach.slice(0, 2).join(" · ");
  const introduction = received && person?.eligible ? messagePreview(request.introduction) : "";
  return (
    <li>
      <Link
        to="/chats"
        search={{ tab: "requests", direction: received ? "received" : "sent", request: request.id }}
        className="exchange-row"
      >
        <span className="exchange-initial" aria-hidden>
          {Array.from(name)[0]}
        </span>
        <span className="exchange-row-copy">
          <strong>{name}</strong>
          {skills && <span>{skills}</span>}
          {introduction && <span className="exchange-row-excerpt">{introduction}</span>}
          {received && !person?.eligible && <span>{t("exchangeHome.reviewInChats")}</span>}
        </span>
        <span className="exchange-status" data-status={request.status}>
          {t(`redesign.requestStatus.${request.status}`)}
        </span>
        <ArrowUpRight size={15} aria-hidden className="exchange-row-arrow" />
      </Link>
    </li>
  );
}

function UnreadPreview({ chat, uid }: { chat: Inbox; uid: string }) {
  const { t } = useTranslation();
  const peer = usePeer(uid, chat.peerUid);
  const name = (!peer.isError && peer.data?.name) || t("exchangeHome.peer");
  return (
    <li>
      <Link to="/chats" search={{ conversation: chat.id }} className="exchange-row">
        <span className="exchange-initial" aria-hidden>
          {Array.from(name)[0]}
        </span>
        <span className="exchange-row-copy">
          <strong>{name}</strong>
          <span className="exchange-row-excerpt">
            {messagePreview(chat.lastMessagePreview) || t("workspace.previewMissing")}
          </span>
        </span>
        <span className="exchange-status" data-status="unread">
          {t("exchangeHome.unreadLabel")}
        </span>
        <ArrowUpRight size={15} aria-hidden className="exchange-row-arrow" />
      </Link>
    </li>
  );
}
