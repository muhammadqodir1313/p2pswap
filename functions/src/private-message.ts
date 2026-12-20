import { Timestamp, type Firestore } from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";
import {
  assertClassOnlyPeer,
  authorizeConversation,
  conversationRefs,
  prefetchedReader,
} from "./chat-access";
import {
  requireReadyState,
  appendOrdinal,
  inboxProjection,
  notifyMessage,
  readStateRefs,
} from "./chat-read";
import { hash } from "./chat-keys";
import { normalizePrivateMessage } from "./chat-text";

const unavailable = () =>
  new HttpsError("failed-precondition", "Xabar yuborish hozir mumkin emas.");
const invalid = () => new HttpsError("invalid-argument", "Xabar ma’lumotlari noto‘g‘ri.");

export async function sendMessage(db: Firestore, actor: string, raw: unknown, clock = Date.now) {
  if (
    !raw ||
    typeof raw !== "object" ||
    Array.isArray(raw) ||
    Object.keys(raw).sort().join(",") !== "clientRequestId,conversationId,text"
  )
    throw invalid();
  const { conversationId, clientRequestId, text: body } = raw as Record<string, unknown>;
  if (
    typeof conversationId !== "string" ||
    !/^dm_[a-f0-9]{64}$/.test(conversationId) ||
    typeof clientRequestId !== "string" ||
    !/^[a-zA-Z0-9_-]{16,80}$/.test(clientRequestId)
  )
    throw invalid();
  let text: string;
  try {
    text = normalizePrivateMessage(body);
  } catch (error) {
    throw new HttpsError("invalid-argument", (error as Error).message);
  }

  const conversation = db.doc(`private_conversations/${conversationId}`);
  const messageId = `msg_${hash([actor, clientRequestId])}`;
  const messages = conversation.collection("messages");
  const message = messages.doc(messageId);
  const owner = db.doc(`profiles/${actor}`);
  const receipt = owner.collection("chat_operations").doc(hash(["send", clientRequestId]));
  const limiter = owner.collection("chat_limits").doc("messages");
  const payloadHash = hash([conversationId, text]);

  return db.runTransaction(async (tx) => {
    // Firestore is a region away (~250 ms a round trip): read everything the checks below need in
    // one parallel wave after the conversation, then run the unchanged checks against it.
    const first = await tx.get(conversation);
    const data = first.data();
    const refs = [
      receipt,
      message,
      limiter,
      ...conversationRefs(db, conversation, data, actor),
      ...readStateRefs(db, conversation, data, data?.participantIds),
    ];
    const [snapshots, tail] = await Promise.all([
      tx.getAll(...refs),
      tx.get(messages.orderBy("sequence", "desc").limit(1)),
    ]);
    const reader = prefetchedReader(tx, [conversation, ...refs], [first, ...snapshots]);
    const { c, members, peer } = await authorizeConversation(db, reader, conversation, actor);
    await assertClassOnlyPeer(db, reader, actor, peer);
    const [previous, stored, quota] = await reader.getAll(receipt, message, limiter);
    if (previous.exists) {
      if (previous.get("payloadHash") !== payloadHash) throw invalid();
      const ack = previous.get("result");
      if (
        previous.get("operation") !== "send" ||
        ack?.success !== true ||
        ack.conversationId !== conversationId ||
        ack.messageId !== messageId ||
        !Number.isSafeInteger(ack.sequence) ||
        ack.sequence < 2 ||
        ack.sequence > c.lastSequence ||
        stored.get("sequence") !== ack.sequence ||
        stored.get("senderId") !== actor ||
        stored.get("text") !== text ||
        !(stored.get("createdAt") instanceof Timestamp) ||
        stored.get("createdAt").toMillis() !== ack.createdAt
      )
        throw unavailable();
      return {
        success: true,
        conversationId,
        messageId,
        sequence: ack.sequence as number,
        createdAt: ack.createdAt as number,
      };
    }
    if (stored.exists || !Number.isSafeInteger(c.lastSequence + 1)) throw unavailable();
    if (tail.docs[0]?.get("sequence") !== c.lastSequence) throw unavailable();
    const now = clock();
    const slots: unknown = quota.exists ? quota.get("createdMs") : [];
    if (
      !Array.isArray(slots) ||
      slots.length > 30 ||
      slots.some((ms) => !Number.isSafeInteger(ms) || ms < 0)
    )
      throw unavailable();
    const recent = slots.filter((ms) => ms > now - 60000);
    if (recent.length >= 30)
      throw new HttpsError("resource-exhausted", "Bir daqiqadagi xabarlar limiti tugadi.");
    const at = Timestamp.fromMillis(now);
    const sequence = c.lastSequence + 1;
    const result = { success: true, conversationId, messageId, sequence, createdAt: now };
    const state = await requireReadyState(db, reader, conversation, c, members);
    appendOrdinal(tx, conversation, state, members.indexOf(peer), peer, messageId, sequence);
    notifyMessage(db, tx, peer, conversationId, messageId, sequence, at);
    tx.create(message, { senderId: actor, text, sequence, createdAt: at });
    tx.update(conversation, { lastSequence: sequence, lastMessageAt: at, readState: state });
    for (const uid of members) {
      tx.update(db.doc(`profiles/${uid}/chat_inbox/${conversationId}`), {
        lastMessageAt: at,
        lastMessagePreview: [...text].slice(0, 160).join(""),
        ...inboxProjection(state, members.indexOf(uid)),
      });
    }
    tx.set(limiter, { createdMs: [...recent, now] });
    tx.create(receipt, { operation: "send", payloadHash, result, createdAt: at });
    return result;
  });
}
