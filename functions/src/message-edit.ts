import { Timestamp, type Firestore } from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";
import { assertClassOnlyPeer, authorizeConversation } from "./chat-access";
import { normalizePrivateMessage } from "./chat-text";

const unavailable = () =>
  new HttpsError("failed-precondition", "Bu xabarni o‘zgartirib bo‘lmaydi.");
const invalid = () => new HttpsError("invalid-argument", "Xabar ma’lumotlari noto‘g‘ri.");
/** Inbox preview for a deleted last message. */
export const DELETED_PREVIEW = "Xabar o‘chirildi";

/**
 * Edit or delete your own private message (founder, 14 December 2026). Only the sender may change
 * a message, never the request introduction (sequence 1). Delete is soft: the text is cleared and
 * the sequence stays, so ordering and read receipts hold. The previous text is kept in the
 * backend-only `message_history` collection so reports can still be reviewed.
 */
export async function changeMessage(
  db: Firestore,
  actor: string,
  kind: "edit" | "delete",
  raw: unknown,
  clock = Date.now,
) {
  const fields = kind === "edit" ? "conversationId,messageId,text" : "conversationId,messageId";
  if (
    !raw ||
    typeof raw !== "object" ||
    Array.isArray(raw) ||
    Object.keys(raw).sort().join(",") !== fields
  )
    throw invalid();
  const { conversationId, messageId, text: body } = raw as Record<string, unknown>;
  if (
    typeof conversationId !== "string" ||
    !/^dm_[a-f0-9]{64}$/.test(conversationId) ||
    typeof messageId !== "string" ||
    !/^msg_[a-f0-9]{64}$/.test(messageId)
  )
    throw invalid();
  let text = "";
  if (kind === "edit") {
    try {
      text = normalizePrivateMessage(body);
    } catch (error) {
      throw new HttpsError("invalid-argument", (error as Error).message);
    }
  }

  const conversation = db.doc(`private_conversations/${conversationId}`);
  const message = conversation.collection("messages").doc(messageId);
  return db.runTransaction(async (tx) => {
    const { c, members, peer } = await authorizeConversation(db, tx, conversation, actor);
    await assertClassOnlyPeer(db, tx, actor, peer);
    const stored = await tx.get(message);
    const sequence: unknown = stored.get("sequence");
    if (
      !stored.exists ||
      stored.get("senderId") !== actor ||
      !Number.isSafeInteger(sequence) ||
      (sequence as number) < 2 ||
      stored.get("deletedAt") !== undefined
    )
      throw unavailable();
    const previous = stored.get("text");
    if (kind === "edit" && previous === text) return { success: true, messageId };
    const at = Timestamp.fromMillis(clock());
    tx.create(conversation.collection("message_history").doc(), {
      messageId,
      senderId: actor,
      kind,
      text: previous,
      changedAt: at,
    });
    tx.update(
      message,
      kind === "edit" ? { text, editedAt: at } : { text: "", deletedAt: at, editedAt: null },
    );
    if (sequence === c.lastSequence) {
      const preview = kind === "edit" ? [...text].slice(0, 160).join("") : DELETED_PREVIEW;
      for (const uid of members)
        tx.update(db.doc(`profiles/${uid}/chat_inbox/${conversationId}`), {
          lastMessagePreview: preview,
        });
    }
    return { success: true, messageId };
  });
}
