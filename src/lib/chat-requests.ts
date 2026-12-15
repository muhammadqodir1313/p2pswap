import { httpsCallable } from "firebase/functions";
import { functions } from "./functions";
import { auth } from "./firebase";
import { signalActivityChange } from "./activity-counts-state";
import { normalizeChatIntroduction } from "../../functions/src/chat-text";
// Pure shared validation; this module does not import server code or Firebase Admin.
export {
  normalizeChatIntroduction,
  CHAT_INTRO_MAX_POINTS,
  CHAT_INTRO_MAX_BYTES,
} from "../../functions/src/chat-text";

export type ChatConsentResult = {
  success: boolean;
  status?: "pending" | "accepted" | "rejected" | "cancelled";
  requestId?: string;
  conversationId?: string;
  direction?: "incoming" | "outgoing";
  blocked?: boolean;
  reportId?: string;
};

/** Persist the action ID across uncertain retries. Never fall back to direct database writes. */
export function createChatRequest(payload: {
  recipientUid: string;
  introduction: string;
  clientRequestId: string;
}) {
  return invoke("createChatRequest", {
    ...payload,
    introduction: normalizeChatIntroduction(payload.introduction),
  });
}
export const acceptChatRequest = (requestId: string, clientRequestId: string) =>
  invoke("acceptChatRequest", { requestId, clientRequestId });
export const rejectChatRequest = (requestId: string, clientRequestId: string) =>
  invoke("rejectChatRequest", { requestId, clientRequestId });
export const cancelChatRequest = (requestId: string, clientRequestId: string) =>
  invoke("cancelChatRequest", { requestId, clientRequestId });
export const blockChatUser = (peerUid: string, clientRequestId: string) =>
  invoke("blockChatUser", { peerUid, clientRequestId });
export const unblockChatUser = (peerUid: string, clientRequestId: string) =>
  invoke("unblockChatUser", { peerUid, clientRequestId });
export const acknowledgeChatNotification = (notificationId: string, clientRequestId: string) =>
  invoke("acknowledgeChatNotification", { notificationId, clientRequestId });
export const reportChatRequest = (payload: {
  requestId: string;
  reason: "spam" | "inappropriate_behavior" | "cheating" | "other";
  details: string;
  clientRequestId: string;
}) => invoke("reportChatRequest", payload);

async function invoke(name: string, payload: object) {
  return withActivitySignal(
    async () => (await httpsCallable<object, ChatConsentResult>(functions, name)(payload)).data,
    (result) => name !== "reportChatRequest" && result.success,
  );
}

async function withActivitySignal<T>(
  operation: () => Promise<T>,
  qualifies: (result: T) => boolean,
) {
  const user = auth.currentUser;
  const result = await operation();
  if (user && user === auth.currentUser && qualifies(result)) signalActivityChange(user.uid);
  return result;
}

/** Reuse the same clientRequestId on every retry of an uncertain send. createdAt is epoch milliseconds. */
export async function sendPrivateMessage(payload: {
  conversationId: string;
  text: string;
  clientRequestId: string;
}) {
  return withActivitySignal(
    async () =>
      (
        await httpsCallable<
          typeof payload,
          {
            success: true;
            conversationId: string;
            messageId: string;
            sequence: number;
            createdAt: number;
          }
        >(
          functions,
          "sendPrivateMessage",
        )(payload)
      ).data,
    (result) => result.success,
  );
}

export type ConversationReadResult = {
  success: true;
  conversationId: string;
  readVersion: 1;
  incomingTotal: number;
  readOrdinal: number;
  readSequence: number;
  unreadCount: number;
};
export async function markConversationRead(payload: {
  conversationId: string;
  messageId: string;
  upToSequence: number;
  clientRequestId: string;
}) {
  return withActivitySignal(
    async () =>
      (
        await httpsCallable<typeof payload, ConversationReadResult>(
          functions,
          "markConversationRead",
        )(payload)
      ).data,
    (result) => result.success,
  );
}
export async function initializeConversationReads(conversationId: string) {
  return withActivitySignal(
    async () =>
      (
        await httpsCallable<{ conversationId: string }, { ready: boolean; through: number }>(
          functions,
          "initializeConversationReads",
        )({ conversationId })
      ).data,
    (result) => result.ready,
  );
}

/** Edit or delete your own message. The server checks the sender; delete clears the text. */
export async function editPrivateMessage(payload: {
  conversationId: string;
  messageId: string;
  text: string;
}) {
  return (
    await httpsCallable<typeof payload, { success: true; messageId: string }>(
      functions,
      "editPrivateMessage",
    )(payload)
  ).data;
}
export async function deletePrivateMessage(payload: { conversationId: string; messageId: string }) {
  return (
    await httpsCallable<typeof payload, { success: true; messageId: string }>(
      functions,
      "deletePrivateMessage",
    )(payload)
  ).data;
}
