import { learningPeerSkills, type LearningPeerSkill } from "@/lib/learning-peer-skill";
import { resolveChatEntry } from "./entry-data";
import { useTranslation } from "@/lib/i18n";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useRef, useState } from "react";
import { dismissVisual } from "../workspace/motion-runtime";
import { doc, getDocFromServer } from "firebase/firestore";
import { db } from "@/lib/firebase";
import * as api from "@/lib/chat-requests";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Peer, PeerProfile } from "./Peer";
import { useAction, useActive, useOnline } from "./actions";
import { usePeer, useRecord, type RequestRow } from "./data";
export function Report({ uid, id }: { uid: string; id: string }) {
  const { t } = useTranslation();
  const [open, set] = useState(false),
    [reason, choose] = useState<"spam" | "other" | "inappropriate_behavior" | "cheating">("spam"),
    [details, edit] = useState(""),
    [done, finish] = useState(false);
  const action = useAction(uid),
    alive = useActive(uid);
  return (
    <Dialog open={open} onOpenChange={set}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          {t("redesign.copy.c50")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("redesign.copy.c51")}</DialogTitle>
          <DialogDescription>{t("redesign.copy.c52")}</DialogDescription>
        </DialogHeader>
        {done ? (
          <p role="status">{t("redesign.copy.c53")}</p>
        ) : (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void action.run(JSON.stringify([reason, details]), async (clientRequestId) => {
                await api.reportChatRequest({ requestId: id, reason, details, clientRequestId });
                if (alive()) finish(true);
              });
            }}
          >
            <label>
              {t("redesign.copy.c58")}
              <select
                className="block w-full rounded border p-2"
                value={reason}
                onChange={(e) => choose(e.target.value as typeof reason)}
              >
                <option value="spam">Spam</option>
                <option value="inappropriate_behavior">{t("redesign.inappropriate")}</option>
                <option value="cheating">{t("redesign.cheating")}</option>
                <option value="other">{t("redesign.other")}</option>
              </select>
            </label>
            <label>
              {t("redesign.details")}
              <Textarea maxLength={1000} value={details} onChange={(e) => edit(e.target.value)} />
            </label>
            {action.error && <p role="alert">{action.error}</p>}
            <Button loading={action.busy}>{t("redesign.reportSend")}</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
export function Introduction({
  uid,
  peer,
  learningSkill,
  close,
  go,
}: {
  uid: string;
  peer: string;
  learningSkill?: LearningPeerSkill | undefined;
  close: () => void;
  go: (id?: string, request?: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const [intro, set] = useState(""),
    [error, fail] = useState("");
  const introField = useRef<HTMLTextAreaElement>(null);
  const p = usePeer(uid, peer),
    action = useAction(uid),
    alive = useActive(uid),
    online = useOnline();
  // The bounded sidebar may omit an older pair. Resolve just this peer before opening a new draft.
  const pair = useQuery({
    queryKey: ["chat-entry", uid, peer],
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    queryFn: () => resolveChatEntry(uid, peer),
  });
  const existingRequest = pair.data?.incoming ?? pair.data?.outgoing;
  const blockDoc = useMemo(() => doc(db, "profiles", uid, "chat_blocks", peer), [uid, peer]);
  const [attempt, retry] = useState(0);
  const block = useRecord<{ blocked: boolean }>(blockDoc, uid, attempt);
  const dialog = useRef<HTMLDivElement>(null);
  const closingToWorkspace = useRef(false);
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          closingToWorkspace.current = true;
          dismissVisual(dialog.current);
          close();
        }
      }}
    >
      <DialogContent
        ref={dialog}
        onCloseAutoFocus={(event) => {
          // The workspace focuses its heading when the peer dialog is dismissed.
          if (closingToWorkspace.current) event.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>{t("requests.title")}</DialogTitle>
          <DialogDescription>
            {p.data?.name ?? t("redesign.copy.c42")} — {t("redesign.introDescription")}
          </DialogDescription>
        </DialogHeader>
        {pair.isFetching || !block.loaded ? (
          <p role="status">{t("redesign.introChecking")}</p>
        ) : pair.isError || block.error || p.isError ? (
          <p role="alert">
            {t("redesign.introError")}{" "}
            <Button
              variant="link"
              onClick={() => {
                retry((n) => n + 1);
                void pair.refetch();
                void p.refetch();
              }}
            >
              {t("redesign.copy.c17")}
            </Button>
          </p>
        ) : block.value?.blocked ? (
          <>
            <p>{t("redesign.copy.c29")}</p>
            <Button
              loading={action.busy}
              onClick={() =>
                void action.run("unblock", async (k) => {
                  await api.unblockChatUser(peer, k);
                })
              }
            >
              {t("redesign.copy.c26")}
            </Button>
            {action.error && <p role="alert">{action.error}</p>}
          </>
        ) : pair.data?.chat ? (
          <Button onClick={() => go(pair.data.chat)}>{t("redesign.goChat")}</Button>
        ) : existingRequest ? (
          <Button onClick={() => go(undefined, existingRequest)}>
            {t("redesign.existingRequest")}
          </Button>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              let text;
              try {
                text = api.normalizeChatIntroduction(intro);
              } catch (err) {
                fail((err as Error).message);
                return;
              }
              fail("");
              void action.run(text, async (clientRequestId) => {
                const r = await api.createChatRequest({
                  recipientUid: peer,
                  introduction: text,
                  clientRequestId,
                });
                if (!alive()) return;
                if (r.requestId) {
                  const actual = await getDocFromServer(doc(db, "chat_requests", r.requestId));
                  if (alive())
                    go(
                      actual.get("status") === "accepted"
                        ? actual.get("conversationId")
                        : undefined,
                      r.requestId,
                    );
                } else go(r.conversationId);
              });
            }}
          >
            <label>
              {t("requests.intro")}
              <Textarea
                autoFocus
                ref={introField}
                aria-describedby="chat-intro-hint"
                aria-invalid={!!error}
                value={intro}
                onChange={(e) => set(e.target.value)}
                disabled={action.busy}
              />
            </label>
            <p id="chat-intro-hint" className="text-sm text-muted-foreground">
              {t("requests.introHint")}
            </p>
            {learningSkill && !intro.trim() && (
              <Button
                type="button"
                variant="outline"
                disabled={action.busy}
                onClick={() => {
                  set(
                    i18n.t("learning.expansion.introSuggestion", {
                      skill: learningPeerSkills[learningSkill],
                    }),
                  );
                  introField.current?.focus();
                }}
              >
                {t("learning.expansion.addSuggestion")}
              </Button>
            )}
            {(error || action.error) && <p role="alert">{error || action.error}</p>}
            <Button
              loading={action.busy}
              disabled={action.busy || !online || !p.data?.eligible || peer === uid}
            >
              {action.busy ? t("requests.sending") : t("requests.send")}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
export function RequestCard({
  r,
  uid,
  open,
}: {
  r: RequestRow;
  uid: string;
  open: (id: string) => void;
}) {
  const { t } = useTranslation();
  const incoming = r.recipientId === uid,
    peer = incoming ? r.senderId : r.recipientId;
  const action = useAction(uid),
    alive = useActive(uid),
    online = useOnline();
  function change(kind: "accept" | "cancel" | "reject") {
    void action.run(kind, async (key) => {
      await {
        accept: api.acceptChatRequest,
        cancel: api.cancelChatRequest,
        reject: api.rejectChatRequest,
      }[kind](r.id, key);
      const snap = await getDocFromServer(doc(db, "chat_requests", r.id));
      if (alive() && kind === "accept" && snap.get("status") === "accepted")
        open(snap.get("conversationId"));
    });
  }
  return (
    <article className="chat-item">
      <div className="flex items-center justify-between">
        <Peer uid={uid} peer={peer} />
        <PeerProfile uid={uid} peer={peer} />
      </div>
      <p className="my-3 whitespace-pre-wrap">{r.introduction}</p>
      <small role="status">
        {t(`redesign.requestStatus.${r.status}`)} ·{" "}
        {r.createdAt.toDate().toLocaleDateString("uz-UZ")}
      </small>
      <div className="mt-2 flex flex-wrap gap-1">
        {r.status === "pending" && (
          <>
            {incoming && (
              <Button size="sm" disabled={action.busy || !online} onClick={() => change("accept")}>
                {t("redesign.copy.c54")}
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              disabled={action.busy || !online}
              onClick={() => change(incoming ? "reject" : "cancel")}
            >
              {incoming ? t("redesign.copy.c55") : t("redesign.copy.c56")}
            </Button>
          </>
        )}
        {r.status === "accepted" && r.conversationId && (
          <Button size="sm" onClick={() => open(r.conversationId!)}>
            {t("redesign.goChat")}
          </Button>
        )}
        {incoming && r.status === "pending" && (
          <Button
            size="sm"
            variant="ghost"
            disabled={action.busy || !online}
            onClick={() =>
              void action.run("block", async (k) => {
                await api.blockChatUser(peer, k);
              })
            }
          >
            {t("redesign.copy.c27")}
          </Button>
        )}
        {incoming && <Report uid={uid} id={r.id} />}
      </div>
      {action.error && <p role="alert">{action.error}</p>}
    </article>
  );
}

export function SelectedRequest({
  id,
  uid,
  open,
}: {
  id: string;
  uid: string;
  open: (id: string) => void;
}) {
  const { t } = useTranslation();
  const ref = useMemo(() => doc(db, "chat_requests", id), [id]);
  const [retry, set] = useState(0);
  const row = useRecord<RequestRow>(ref, uid, retry);
  if (row.error || (row.loaded && !row.value))
    return (
      <p role="alert">
        {t("redesign.requestError")}{" "}
        <Button onClick={() => set((n) => n + 1)}>{t("redesign.copy.c17")}</Button>
      </p>
    );
  return row.value ? (
    <RequestCard r={{ ...row.value, id }} uid={uid} open={open} />
  ) : (
    <p role="status">{t("redesign.requestLoading")}</p>
  );
}
