import { useMessageEntrance } from "../workspace/WorkspaceMotion";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "@/lib/i18n";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { collection, doc, limit, orderBy, query, type Timestamp } from "firebase/firestore";
import { ArrowLeft, LockKeyhole, Send, ArrowDown, EllipsisVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { auth, db } from "@/lib/firebase";
import {
  blockChatUser,
  unblockChatUser,
  initializeConversationReads,
  sendPrivateMessage,
} from "@/lib/chat-requests";
import { normalizePrivateMessage } from "../../../functions/src/chat-text";
import { fetchPrivateMessagePage, outgoingMessageReceipt } from "@/lib/private-message-history";
import { Peer, PeerProfile } from "./Peer";
import { Report } from "./Consent";
import { MessageBody, type MessageChange } from "./MessageBody";
import { conversationRef, useRows, useRecord } from "./data";
import { useAction, useActive, useOnline, chatError } from "./actions";
import { useDisplayRead } from "./useDisplayRead";

type Parent = Parameters<typeof outgoingMessageReceipt>[2] & {
  consent: string;
  originRequestId: string;
};
type ComposerDraft = { text: string; operation: { text: string; key: string } | null };

type Message = {
  id: string;
  sequence: number;
  senderId: string;
  text: string;
  createdAt: Timestamp;
  editedAt?: Timestamp | null;
  deletedAt?: Timestamp;
};
export function Conversation({ uid, id, back }: { uid: string; id: string; back: () => void }) {
  const { t } = useTranslation();
  const [retry, setRetry] = useState(0);
  const ref = useMemo(() => conversationRef(id), [id]);
  const parent = useRecord<Parent>(ref, uid, retry);
  if (
    parent.error ||
    (parent.loaded &&
      (!parent.value ||
        parent.value.consent !== "accepted" ||
        !parent.value.participantIds.includes(uid)))
  )
    return (
      <div className="p-6">
        <Button variant="ghost" onClick={back}>
          {t("redesign.copy.c18")}
        </Button>
        <p role="alert">{t("redesign.copy.c19")}</p>
        <Button onClick={() => setRetry((n) => n + 1)}>{t("redesign.copy.c17")}</Button>
      </div>
    );
  if (!parent.value)
    return (
      <p role="status" className="p-6">
        {t("redesign.copy.c20")}
      </p>
    );
  return <Thread uid={uid} id={id} parent={parent.value} synced={parent.synced} back={back} />;
}
function Thread({
  uid,
  id,
  parent,
  synced,
  back,
}: {
  uid: string;
  id: string;
  parent: Parent;
  synced: boolean;
  back: () => void;
}) {
  const { t } = useTranslation();
  const translate = useRef(t);
  translate.current = t;
  const peer = parent.participantIds.find((x) => x !== uid)!;
  const blockRef = useMemo(() => doc(db, "profiles", uid, "chat_blocks", peer), [uid, peer]);
  const [retry, setRetry] = useState(0);
  const blocked = useRecord<{ blocked: boolean }>(blockRef, uid, retry);
  const ready =
    parent.readState?.version === 1 &&
    parent.readState.target === parent.lastSequence &&
    parent.readState.through === parent.lastSequence;
  const online = useOnline(),
    alive = useActive(uid),
    action = useAction(uid);
  const [prep, setPrep] = useState(""),
    [attempt, setAttempt] = useState(0);
  const canAct =
    online &&
    synced &&
    blocked.synced &&
    blocked.loaded &&
    !blocked.error &&
    !blocked.value?.blocked;
  useEffect(() => {
    if (ready || !canAct) return;
    let live = true;
    setPrep("");
    (async () => {
      try {
        for (let i = 0; i < 4 && live && auth.currentUser?.uid === uid && navigator.onLine; i++) {
          const r = await initializeConversationReads(id);
          if (r.ready) return;
        }
        if (live) setPrep(translate.current("redesign.copy.c21"));
      } catch (e) {
        if (live) setPrep(chatError(e));
      }
    })();
    return () => {
      live = false;
    };
  }, [id, uid, ready, canAct, attempt]);
  return (
    <section aria-label={t("redesign.copy.c22")} className="chat-thread">
      <header className="chat-thread-header">
        <Button variant="ghost" size="icon" aria-label={t("redesign.copy.c23")} onClick={back}>
          <ArrowLeft />
        </Button>
        <div className="min-w-0 flex-1">
          <Peer uid={uid} peer={peer} skills />
        </div>
        <PeerProfile uid={uid} peer={peer} />
        <details
          className="relative"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.currentTarget.open = false;
              event.currentTarget.querySelector("summary")?.focus();
            }
          }}
        >
          <summary aria-label={t("redesign.copy.c24")} title={t("redesign.copy.c25")}>
            <EllipsisVertical aria-hidden size={20} />
          </summary>
          <div className="chat-menu">
            <Button
              variant="ghost"
              disabled={action.busy || !online || !blocked.loaded || blocked.error}
              onClick={() =>
                void action.run(blocked.value?.blocked ? "unblock" : "block", async (key) => {
                  await (blocked.value?.blocked ? unblockChatUser : blockChatUser)(peer, key);
                  if (alive()) setAttempt((n) => n + 1);
                })
              }
            >
              {blocked.value?.blocked ? t("redesign.copy.c26") : t("redesign.copy.c27")}
            </Button>
            <Report uid={uid} id={parent.originRequestId} />
          </div>
        </details>
      </header>
      {action.error && <p role="alert">{action.error}</p>}
      {blocked.error && (
        <button onClick={() => setRetry((n) => n + 1)}>{t("redesign.copy.c28")}</button>
      )}
      {!online && <p role="status">{t("redesign.copy.c13")}</p>}
      {blocked.value?.blocked && (
        <p className="chat-banner">
          <LockKeyhole size={15} />
          {t("redesign.copy.c29")}
        </p>
      )}
      {!ready ? (
        <div className="p-6">
          <p role="status">{t("redesign.copy.c30")}</p>
          {prep && (
            <>
              <p>{prep}</p>
              <Button disabled={!canAct} onClick={() => setAttempt((n) => n + 1)}>
                {t("redesign.copy.c31")}
              </Button>
            </>
          )}
        </div>
      ) : (
        <Messages id={id} uid={uid} parent={parent} enabled={canAct && !action.busy} />
      )}
    </section>
  );
}
function Messages({
  id,
  uid,
  parent,
  enabled,
}: {
  id: string;
  uid: string;
  parent: Parent;
  enabled: boolean;
}) {
  const { t, interfaceLanguage } = useTranslation();
  const cache = useQueryClient();
  const view = useRef<HTMLDivElement>(null),
    pin = useRef(true),
    anchor = useRef<{ id: string; top: number } | null>(null);
  const [retry, setRetry] = useState(0),
    [archive, setArchive] = useState<Message[]>([]),
    [error, setError] = useState(""),
    [jump, setJump] = useState(false),
    [paging, setPaging] = useState(false);
  const source = useMemo(
    () =>
      query(
        collection(db, "private_conversations", id, "messages"),
        orderBy("sequence", "desc"),
        limit(50),
      ),
    [id],
  );
  const head = useRows<Message>(source, uid, retry);
  const alive = useActive(uid);
  useEffect(() => {
    if (head.rows.length)
      setArchive((prev) => {
        const map = new Map(prev.map((m) => [m.id, m]));
        for (const m of head.rows) map.set(m.id, m);
        return [...map.values()];
      });
  }, [head.rows]);
  const rows = useMemo(() => archive.slice().sort((a, b) => a.sequence - b.sequence), [archive]);
  // Show an edit or delete at once; the live listener confirms it for recent messages.
  const patch = (messageId: string, change: MessageChange) =>
    setArchive((prev) =>
      prev.map((m) =>
        m.id !== messageId
          ? m
          : {
              ...m,
              text: change.text,
              ...(change.edited ? { editedAt: m.createdAt } : {}),
              ...(change.deleted ? { deletedAt: m.createdAt } : {}),
            },
      ),
    );
  const cursor = parent.readState?.readSequence[parent.participantIds.indexOf(uid)] ?? 0;
  const [draft, setDraft] = useState(
      () => cache.getQueryData<ComposerDraft>(["chat-draft", uid, id])?.text ?? "",
    ),
    [sending, setSending] = useState(false),
    [sendError, setSendError] = useState(""),
    [denied, setDenied] = useState(false);
  const pending = useRef<{ text: string; key: string } | null>(
      cache.getQueryData<ComposerDraft>(["chat-draft", uid, id])?.operation ?? null,
    ),
    lock = useRef(false);
  useEffect(() => {
    if (auth.currentUser?.uid === uid)
      cache.setQueryData(["chat-draft", uid, id], { text: draft, operation: pending.current });
  }, [cache, uid, id, draft, sending, sendError]);
  const receipts = useDisplayRead(
    view,
    rows,
    uid,
    id,
    cursor,
    enabled && head.synced && !denied && !head.error && !head.loading,
  );
  const [announcement, announce] = useState("");
  const last = rows.at(-1)?.sequence ?? 0,
    priorLast = useRef(0);
  useMessageEntrance(view, last, !head.loading && archive.length >= head.rows.length);
  useLayoutEffect(() => {
    const root = view.current;
    if (!root) return;
    if (anchor.current) {
      const a = anchor.current;
      const el = root.querySelector<HTMLElement>(`[data-message-id="${CSS.escape(a.id)}"]`);
      if (el) root.scrollTop += el.getBoundingClientRect().top - a.top;
      anchor.current = null;
    } else if (last > priorLast.current) {
      if (priorLast.current > 0 && rows.at(-1)?.senderId !== uid)
        announce("Yangi xabar keldi. " + last);
      if (pin.current) root.scrollTop = root.scrollHeight;
      else setJump(true);
    }
    priorLast.current = last;
  }, [rows, last, uid]);
  async function send() {
    if (!head.synced || !enabled || denied || head.error || lock.current || !alive()) return;
    let text;
    try {
      text = normalizePrivateMessage(draft);
    } catch (e) {
      setSendError((e as Error).message);
      return;
    }

    lock.current = true;
    setSending(true);
    setSendError("");
    try {
      // Keep only an opaque key and digest across tab reloads, never a private draft.
      const digest = Array.from(
        new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))),
        (b) => b.toString(16).padStart(2, "0"),
      ).join("");
      const storageKey = `peerswap:send:${uid}:${id}:${digest}`;
      if (!pending.current || pending.current.text !== text) {
        let key = crypto.randomUUID() as string;
        try {
          key = sessionStorage.getItem(storageKey) || key;
          sessionStorage.setItem(storageKey, key);
        } catch {
          /* In-memory retry remains available. */
        }
        pending.current = { text, key };
      }
      if (!alive()) return;
      await sendPrivateMessage({ conversationId: id, text, clientRequestId: pending.current.key });
      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        /* Storage may be disabled. */
      }
      if (alive()) {
        pending.current = null;
        setDraft("");
        pin.current = true;
        view.current?.scrollTo({ top: view.current.scrollHeight });
      }
    } catch (e) {
      if (alive()) {
        setSendError(chatError(e));
        if (
          ["functions/permission-denied", "functions/failed-precondition"].includes(
            (e as { code: string }).code,
          )
        )
          setDenied(true);
      }
    } finally {
      lock.current = false;
      if (alive()) setSending(false);
    }
  }
  // Fetch the next gap in the loaded window, including a live head that jumped by more than one page.
  let before = rows[0]?.sequence ?? 1;
  for (let i = 1; i < rows.length; i++)
    if (rows[i]!.sequence > rows[i - 1]!.sequence + 1) {
      before = rows[i]!.sequence;
      break;
    }
  async function older() {
    if (paging) return;
    setPaging(true);
    setError("");
    try {
      const page = await fetchPrivateMessagePage(db, id, before);
      if (!alive()) return;
      const root = view.current;
      const el =
        root &&
        Array.from(root.querySelectorAll<HTMLElement>("[data-message-id]")).find(
          (e) => e.getBoundingClientRect().bottom > root.getBoundingClientRect().top,
        );
      if (el)
        anchor.current = { id: el.dataset["messageId"]!, top: el.getBoundingClientRect().top };
      setArchive((prev) => [
        ...new Map(
          [...prev, ...page.map((m) => ({ ...m, id: m.messageId }))].map((m) => [m.id, m]),
        ).values(),
      ]);
    } catch (e) {
      if (alive()) setError(chatError(e));
    } finally {
      if (alive()) setPaging(false);
    }
  }
  const day = (m: Message) => {
    const date = m.createdAt.toDate();
    if (interfaceLanguage === "en")
      return date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    const months = [
      "yanvar",
      "fevral",
      "mart",
      "aprel",
      "may",
      "iyun",
      "iyul",
      "avgust",
      "sentabr",
      "oktabr",
      "noyabr",
      "dekabr",
    ];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };
  return (
    <>
      <span className="sr-only" role="status">
        {announcement}
      </span>
      {head.error ? (
        <p role="alert" className="p-3">
          {t("redesign.copy.c32")}
          <Button onClick={() => setRetry((n) => n + 1)}>{t("redesign.copy.c17")}</Button>
        </p>
      ) : null}
      <div
        className="chat-log"
        role="log"
        aria-live="off"
        ref={view}
        tabIndex={0}
        aria-label={t("redesign.copy.c33")}
        onScroll={() => {
          const el = view.current!;
          pin.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
          if (pin.current) setJump(false);
        }}
      >
        {!head.loading && !head.error && !rows.length && (
          <p role="status">{t("workspace.empty")}</p>
        )}
        {head.loading && <p role="status">{t("redesign.copy.c34")}</p>}
        {before > 1 && (
          <Button variant="outline" disabled={paging} onClick={older}>
            {t("redesign.olderMessages")}
          </Button>
        )}
        {error && <p role="alert">{error}</p>}
        {!head.error &&
          rows.map((m, i) => (
            <div key={m.id}>
              {(!i || day(rows[i - 1]!) !== day(m)) && <p className="chat-day">{day(m)}</p>}
              <div
                className={"chat-bubble " + (m.senderId === uid ? "mine" : "")}
                data-message-id={m.id}
                data-message-sequence={m.sequence}
              >
                <MessageBody
                  conversationId={id}
                  messageId={m.id}
                  text={m.text}
                  mine={m.senderId === uid}
                  sequence={m.sequence}
                  deleted={Boolean(m.deletedAt)}
                  onChanged={(change) => patch(m.id, change)}
                />
                <small>
                  {m.createdAt
                    .toDate()
                    .toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" })}
                  {m.editedAt && !m.deletedAt && " · " + t("chatMessage.edited")}
                  {m.senderId === uid &&
                    " · " +
                      (outgoingMessageReceipt(m, uid, parent) === "read"
                        ? t("redesign.copy.c35")
                        : t("redesign.copy.c36"))}
                </small>
              </div>
            </div>
          ))}
      </div>
      {jump && (
        <Button
          variant="outline"
          className="mx-auto"
          onClick={() => {
            pin.current = true;
            view.current?.scrollTo({ top: view.current.scrollHeight });
            setJump(false);
          }}
        >
          <ArrowDown />
          {t("redesign.copy.c37")}
        </Button>
      )}
      {receipts.error && <button onClick={receipts.retry}>{t("redesign.copy.c38")}</button>}
      <form
        className="chat-composer"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        {sendError && (
          <p role="alert">
            {sendError}{" "}
            {denied && (
              <button
                type="button"
                onClick={() => {
                  setDenied(false);
                  setSendError("");
                }}
              >
                {t("redesign.recheck")}
              </button>
            )}
          </p>
        )}
        <label className="sr-only" htmlFor="chat-message">
          {t("redesign.copy.c39")}
        </label>
        <div className="flex items-end gap-2">
          <Textarea
            id="chat-message"
            placeholder={t("redesign.composePlaceholder")}
            rows={1}
            className="min-h-12 resize-none"
            value={draft}
            disabled={sending || !enabled || !head.synced || head.error || denied}
            onChange={(e) => {
              setDraft(e.target.value);
              setSendError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void send();
              }
            }}
          />
          <Button
            aria-label={t("redesign.sendMessage")}
            size="icon"
            loading={sending}
            disabled={!enabled || !head.synced || head.error || denied || !draft.trim()}
          >
            <Send />
          </Button>
        </div>
        <small role="status">{sending ? t("redesign.copy.c59") : t("redesign.sendHint")}</small>
      </form>
    </>
  );
}
