import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/lib/i18n";
import { deletePrivateMessage, editPrivateMessage } from "@/lib/chat-requests";
import { normalizePrivateMessage } from "../../../functions/src/chat-text";
import { chatError } from "./actions";

export type MessageChange = { text: string; edited?: boolean; deleted?: boolean };

/**
 * A message's text with edit and delete for the sender (founder, 14 December 2026). The request
 * introduction (sequence 1) cannot change. The server re-checks everything.
 */
export function MessageBody({
  conversationId,
  messageId,
  text,
  mine,
  sequence,
  deleted,
  onChanged,
}: {
  conversationId: string;
  messageId: string;
  text: string;
  mine: boolean;
  sequence: number;
  deleted: boolean;
  onChanged: (change: MessageChange) => void;
}) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<"view" | "edit" | "confirm">("view");
  const [draft, setDraft] = useState(text);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (deleted) return <p className="chat-deleted">{t("chatMessage.deleted")}</p>;

  async function run(work: () => Promise<unknown>, change: MessageChange) {
    setBusy(true);
    setError("");
    try {
      await work();
      onChanged(change);
      setMode("view");
    } catch (e) {
      setError(chatError(e));
    } finally {
      setBusy(false);
    }
  }

  function save() {
    let next: string;
    try {
      next = normalizePrivateMessage(draft);
    } catch (e) {
      setError((e as Error).message);
      return;
    }
    if (next === text) return setMode("view");
    void run(() => editPrivateMessage({ conversationId, messageId, text: next }), {
      text: next,
      edited: true,
    });
  }

  return (
    <>
      {mode === "edit" ? (
        <form
          className="chat-edit"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <Textarea
            aria-label={t("chatMessage.editLabel")}
            rows={2}
            value={draft}
            autoFocus
            disabled={busy}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setMode("view");
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                save();
              }
            }}
          />
          <div className="chat-edit-actions">
            <Button type="button" variant="ghost" size="sm" onClick={() => setMode("view")}>
              {t("chatMessage.cancel")}
            </Button>
            <Button type="submit" size="sm" loading={busy} disabled={!draft.trim()}>
              {t("chatMessage.save")}
            </Button>
          </div>
        </form>
      ) : (
        <p>{text}</p>
      )}
      {mode === "confirm" && (
        <div className="chat-edit-actions" role="group" aria-label={t("chatMessage.confirmDelete")}>
          <span>{t("chatMessage.confirmDelete")}</span>
          <Button type="button" variant="ghost" size="sm" onClick={() => setMode("view")}>
            {t("chatMessage.cancel")}
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            loading={busy}
            onClick={() =>
              void run(() => deletePrivateMessage({ conversationId, messageId }), {
                text: "",
                deleted: true,
              })
            }
          >
            {t("chatMessage.yes")}
          </Button>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {mine && sequence > 1 && mode === "view" && (
        <span className="chat-message-actions" role="group" aria-label={t("chatMessage.actions")}>
          <button
            type="button"
            aria-label={t("chatMessage.edit")}
            title={t("chatMessage.edit")}
            onClick={() => {
              setDraft(text);
              setMode("edit");
            }}
          >
            <Pencil aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={t("chatMessage.delete")}
            title={t("chatMessage.delete")}
            onClick={() => setMode("confirm")}
          >
            <Trash2 aria-hidden="true" />
          </button>
        </span>
      )}
    </>
  );
}
