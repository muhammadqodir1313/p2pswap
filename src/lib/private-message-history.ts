import {
  collection,
  getDocsFromServer,
  limit,
  orderBy,
  query,
  startAfter,
  type Firestore,
  type Timestamp,
} from "firebase/firestore";

/** The exclusive cursor is the oldest sequence on the preceding descending page. */
export async function fetchPrivateMessagePage(
  db: Firestore,
  conversationId: string,
  beforeSequence?: number,
  pageSize = 50,
) {
  if (
    !/^dm_[a-f0-9]{64}$/.test(conversationId) ||
    !Number.isInteger(pageSize) ||
    pageSize < 1 ||
    pageSize > 50 ||
    (beforeSequence !== undefined && (!Number.isSafeInteger(beforeSequence) || beforeSequence < 1))
  ) {
    throw new RangeError("Xabarlar sahifasi parametrlari noto‘g‘ri.");
  }
  const snapshot = await getDocsFromServer(
    query(
      collection(db, "private_conversations", conversationId, "messages"),
      orderBy("sequence", "desc"),
      ...(beforeSequence === undefined ? [] : [startAfter(beforeSequence)]),
      limit(pageSize),
    ),
  );
  return snapshot.docs.map((doc) => ({
    messageId: doc.id,
    ...(doc.data() as {
      senderId: string;
      text: string;
      sequence: number;
      createdAt: Timestamp;
      originRequestId?: string;
      submittedAt?: Timestamp;
    }),
  }));
}

/** Call only for the current sender's committed message, using a server-confirmed parent snapshot. */
export function outgoingMessageReceipt(
  message: { senderId: string; sequence: number },
  senderUid: string,
  conversation: {
    participantIds: string[];
    lastSequence: number;
    readState?: { version: number; through: number; target: number; readSequence: number[] };
  },
): "sent" | "read" {
  const index = conversation.participantIds.indexOf(senderUid);
  if (message.senderId !== senderUid || index < 0 || conversation.participantIds.length !== 2)
    throw new RangeError("Xabar yuboruvchisi noto‘g‘ri.");
  const state = conversation.readState;
  const peerCursor = state?.readSequence?.[1 - index];
  return typeof peerCursor === "number" &&
    Number.isSafeInteger(peerCursor) &&
    Number.isSafeInteger(message.sequence) &&
    message.sequence >= 1 &&
    state?.version === 1 &&
    state.through === conversation.lastSequence &&
    state.target === state.through &&
    peerCursor <= state.through &&
    message.sequence <= peerCursor
    ? "read"
    : "sent";
}
