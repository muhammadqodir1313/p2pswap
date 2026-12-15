import { hash, chatPairKey } from "./chat-keys";
export { chatPairKey } from "./chat-keys";
import { Timestamp, type Firestore, type DocumentData } from "firebase-admin/firestore";
import { HttpsError, type CallableRequest } from "firebase-functions/v2/https";
import { assertClassOnlyContact, eligibleChatProfile } from "./chat-access";
import {
  readOperation,
  newState,
  appendOrdinal,
  inboxProjection,
  notifyMessage,
} from "./chat-read";
import { sendMessage } from "./private-message";
import { changeMessage } from "./message-edit";
import { normalizeChatIntroduction } from "./chat-text";
import { d4QaEnvironment } from "./d4-qa";

export type ChatOperation =
  | "read"
  | "initialize"
  | "send"
  | "edit"
  | "delete"
  | "create"
  | "accept"
  | "reject"
  | "cancel"
  | "block"
  | "unblock"
  | "acknowledge"
  | "report";
type InputRequest = Pick<CallableRequest, "auth" | "data">;
const DAY = 24 * 60 * 60 * 1000;
const unavailable = () => new HttpsError("failed-precondition", "Bu amal hozir mavjud emas.");
const invalid = () => new HttpsError("invalid-argument", "So‘rov ma’lumotlari noto‘g‘ri.");
const id = (value: unknown): string => {
  if (typeof value !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(value)) throw invalid();
  return value;
};

/** No production override exists in Phase 2. Payloads and client flags cannot enable writes. */
export function chatEmulatorWritesEnabled(env = process.env): boolean {
  if (env.PEERSWAP_D4_QA === "true" || env.GCLOUD_PROJECT === "demo-peerswap-d4-qa") {
    try {
      return d4QaEnvironment(env) && env.CHAT_REQUESTS_EMULATOR_ENABLED === "true";
    } catch {
      return false;
    }
  }
  return (
    env.CHAT_REQUESTS_EMULATOR_ENABLED === "true" &&
    /^demo-peerswap-chat-[a-z0-9-]+$/.test(env.GCLOUD_PROJECT || "") &&
    /^(127\.0\.0\.1|localhost):\d+$/.test(env.FIRESTORE_EMULATOR_HOST || "")
  );
}

/** Staging (founder, 13 December 2026): chat writes on peerswap-staging only, never production. */
export function chatStagingWritesEnabled(env = process.env): boolean {
  return (
    env.CHAT_REQUESTS_STAGING_ENABLED === "true" &&
    env.GCLOUD_PROJECT === "peerswap-staging" &&
    env.PEERSWAP_LEARNING_TARGET === "staging" &&
    !env.FIRESTORE_EMULATOR_HOST
  );
}

function input(operation: ChatOperation, raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw invalid();
  const data = raw as Record<string, unknown>;
  const key =
    operation === "create"
      ? "recipientUid"
      : operation === "block" || operation === "unblock"
        ? "peerUid"
        : operation === "acknowledge"
          ? "notificationId"
          : "requestId";
  const keys = [
    key,
    "clientRequestId",
    ...(operation === "create" ? ["introduction"] : []),
    ...(operation === "report" ? ["reason", "details"] : []),
  ];
  if (
    Object.keys(data).some((field) => !keys.includes(field)) ||
    keys.some((field) => !(field in data))
  )
    throw invalid();
  const actionId = data.clientRequestId;
  if (typeof actionId !== "string" || !/^[a-zA-Z0-9_-]{16,80}$/.test(actionId)) throw invalid();
  const result: Record<string, string> = { [key]: id(data[key]), clientRequestId: actionId };
  if (operation === "create") {
    try {
      result.introduction = normalizeChatIntroduction(data.introduction);
    } catch (error) {
      throw new HttpsError("invalid-argument", (error as Error).message);
    }
  }
  if (operation === "report") {
    if (
      !["spam", "inappropriate_behavior", "cheating", "other"].includes(String(data.reason)) ||
      typeof data.details !== "string" ||
      [...data.details].length > 1000
    )
      throw invalid();
    result.reason = String(data.reason);
    result.details = data.details.normalize("NFC").trim();
  }
  return result;
}

/** Injectable clock/gate only for trusted server tests; neither is accepted in callable data. */
export function createChatService(
  db: Firestore,
  options: { enabled: boolean; now?: () => number },
) {
  return async (operation: ChatOperation, request: InputRequest) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Avval hisobingizga kiring.");
    const actor = id(request.auth.uid);
    if (!options.enabled) throw unavailable();
    if (operation === "send") return sendMessage(db, actor, request.data, options.now);
    if (operation === "edit" || operation === "delete")
      return changeMessage(db, actor, operation, request.data, options.now);
    if (operation === "read" || operation === "initialize")
      return readOperation(db, actor, operation, request.data);
    const data = input(operation, request.data);
    const receiptRef = db.doc(
      `profiles/${actor}/chat_operations/${hash([operation, data.clientRequestId])}`,
    );
    const payloadHash = hash(data);
    return db.runTransaction(async (t) => {
      const now = options.now?.() ?? Date.now();
      const at = Timestamp.fromMillis(now);
      const receipt = await t.get(receiptRef);
      const actorProfile = await t.get(db.doc(`profiles/${actor}`));
      if (!eligibleChatProfile(actorProfile.data(), actor)) throw unavailable();
      const save = (result: Record<string, unknown>) => {
        t.set(receiptRef, { operation, payloadHash, result, createdAt: at });
        return result;
      };
      const retry = () => {
        if (receipt.data()?.payloadHash !== payloadHash) throw invalid();
        return receipt.data()!.result as Record<string, unknown>;
      };
      if (receipt.exists && receipt.data()?.payloadHash !== payloadHash) throw invalid();

      if (operation === "acknowledge") {
        const notificationRef = db.doc(`profiles/${actor}/notifications/${data.notificationId}`);
        const notification = await t.get(notificationRef);
        if (!notification.exists) throw unavailable();
        if (receipt.exists) return retry();
        t.update(notificationRef, { readAt: notification.data()!.readAt ?? at });
        return save({ success: true });
      }

      let chatRequest: DocumentData | undefined;
      let requestRef;
      let peer: string;
      if (["accept", "reject", "cancel", "report"].includes(operation)) {
        requestRef = db.doc(`chat_requests/${data.requestId}`);
        const snap = await t.get(requestRef);
        chatRequest = snap.data();
        if (!chatRequest || ![chatRequest.senderId, chatRequest.recipientId].includes(actor))
          throw unavailable();
        if ((operation === "accept" || operation === "reject") && chatRequest.recipientId !== actor)
          throw unavailable();
        if (operation === "cancel" && chatRequest.senderId !== actor) throw unavailable();
        peer = id(chatRequest.senderId === actor ? chatRequest.recipientId : chatRequest.senderId);
      } else peer = data.recipientUid || data.peerUid;
      if (peer === actor) throw invalid();
      const peerProfile = await t.get(db.doc(`profiles/${peer}`));
      if (!eligibleChatProfile(peerProfile.data(), peer)) throw unavailable();
      // Classroom class-only mode: new contact only between a student and their group teachers.
      if (operation === "create" || operation === "accept")
        await assertClassOnlyContact(db, t, [
          [actor, actorProfile.data()],
          [peer, peerProfile.data()],
        ]);
      const pairKey = chatPairKey(actor, peer);
      const pairRef = db.doc(`chat_pairs/${pairKey}`);
      const pairSnap = await t.get(pairRef);
      const pair = pairSnap.data() || {
        participantIds: [actor, peer].sort(),
        generation: 0,
        pendingRequestId: null,
        conversationId: null,
        blockedBy: [],
        cooldownUntilMs: 0,
      };
      if (
        JSON.stringify(pair.participantIds) !== JSON.stringify([actor, peer].sort()) ||
        (chatRequest && chatRequest.pairKey !== pairKey)
      )
        throw unavailable();
      const blocked = (pair.blockedBy as string[]).length > 0;
      // Block/unblock, report, cancel and notification acknowledgment remain available for recovery.
      if (blocked && ["create", "accept", "reject"].includes(operation)) throw unavailable();
      if (receipt.exists) return retry();

      const notify = (uid: string, event: string, kind: string, requestId: string) => {
        t.set(db.doc(`profiles/${uid}/notifications/${event}`), {
          kind,
          requestId,
          createdAt: at,
          readAt: null,
        });
      };
      const closePending = (status: string) => {
        t.update(requestRef!, { status, updatedAt: at, respondedAt: at });
        t.update(
          db.doc(`profiles/${chatRequest!.recipientId}/notifications/incoming_${requestRef!.id}`),
          { status },
        );
        t.set(pairRef, {
          ...pair,
          pendingRequestId: null,
          cooldownUntilMs: status === "rejected" ? now + DAY : pair.cooldownUntilMs,
          updatedAt: at,
        });
      };

      if (operation === "block" || operation === "unblock") {
        const pendingRef = pair.pendingRequestId
          ? db.doc(`chat_requests/${pair.pendingRequestId}`)
          : null;
        const pending = pendingRef ? (await t.get(pendingRef)).data() : undefined;
        const blocks = new Set<string>(pair.blockedBy);
        if (operation === "block") blocks.add(actor);
        else blocks.delete(actor);
        t.set(pairRef, {
          ...pair,
          blockedBy: [...blocks].sort(),
          pendingRequestId: operation === "block" ? null : pair.pendingRequestId,
          updatedAt: at,
        });
        t.set(db.doc(`profiles/${actor}/chat_blocks/${peer}`), {
          peerUid: peer,
          blocked: blocks.has(actor),
          updatedAt: at,
        });
        if (operation === "block" && pending?.status === "pending") {
          t.update(pendingRef!, { status: "cancelled", updatedAt: at, respondedAt: at });
          t.update(
            db.doc(`profiles/${pending.recipientId}/notifications/incoming_${pendingRef!.id}`),
            { status: "cancelled" },
          );
        }
        return save({ success: true, blocked: blocks.has(actor) });
      }

      if (operation === "report") {
        // Request-linked reports cover consent abuse only, not arbitrary conversation evidence.
        const limiterRef = db.doc(`profiles/${actor}/chat_limits/reports`);
        const limiter = (await t.get(limiterRef)).data();
        const recent = ((limiter?.createdMs || []) as number[]).filter((ms) => ms > now - DAY);
        if (recent.length >= 5)
          throw new HttpsError("resource-exhausted", "Bugungi shikoyatlar limiti tugadi.");
        const reportId = `chat_${hash([actor, data.clientRequestId])}`;
        t.set(db.doc(`reports/${reportId}`), {
          id: reportId,
          reporter_id: actor,
          reported_user_id: peer,
          chat_request_id: data.requestId,
          reason: data.reason,
          details: data.details,
          status: "pending",
          source: "chat_request",
          // Preserve the existing admin reports' ISO timestamp contract.
          created_at: at.toDate().toISOString(),
        });
        t.set(limiterRef, { createdMs: [...recent, now] });
        return save({ success: true, reportId });
      }

      if (operation === "create") {
        if (pair.conversationId)
          return save({ success: true, status: "accepted", conversationId: pair.conversationId });
        if (pair.pendingRequestId) {
          const pending = (await t.get(db.doc(`chat_requests/${pair.pendingRequestId}`))).data();
          if (pending?.status !== "pending") throw unavailable();
          return save({
            success: true,
            status: "pending",
            requestId: pair.pendingRequestId,
            direction: pending.senderId === actor ? "outgoing" : "incoming",
          });
        }
        if (pair.cooldownUntilMs > now) throw unavailable();
        const limiterRef = db.doc(`profiles/${actor}/chat_limits/requests`);
        const limiter = (await t.get(limiterRef)).data();
        const recent = ((limiter?.createdMs || []) as number[]).filter((ms) => ms > now - DAY);
        if (recent.length >= 5)
          throw new HttpsError(
            "resource-exhausted",
            "24 soat ichida faqat 5 ta yangi chat so‘rovi yuborish mumkin.",
          );
        const requestId = `req_${hash([actor, data.clientRequestId])}`;
        t.set(db.doc(`chat_requests/${requestId}`), {
          senderId: actor,
          recipientId: peer,
          pairKey,
          generation: pair.generation + 1,
          introduction: data.introduction,
          status: "pending",
          createdAt: at,
          updatedAt: at,
        });
        t.set(pairRef, {
          ...pair,
          generation: pair.generation + 1,
          pendingRequestId: requestId,
          updatedAt: at,
        });
        t.set(limiterRef, { createdMs: [...recent, now] });
        notify(peer, `incoming_${requestId}`, "chat_request", requestId);
        return save({ success: true, status: "pending", requestId, direction: "outgoing" });
      }

      if (
        operation === "accept" &&
        chatRequest!.status === "accepted" &&
        pair.conversationId === chatRequest!.conversationId
      ) {
        return save({ success: true, status: "accepted", conversationId: pair.conversationId });
      }
      if (
        chatRequest!.status !== "pending" ||
        pair.pendingRequestId !== data.requestId ||
        pair.generation !== chatRequest!.generation
      )
        throw unavailable();
      if (operation === "reject" || operation === "cancel") {
        const status = operation === "reject" ? "rejected" : "cancelled";
        closePending(status);
        if (operation === "reject")
          notify(peer, `rejected_${data.requestId}`, "chat_request_closed", data.requestId);
        return save({ success: true, status, requestId: data.requestId });
      }

      const conversationId = `dm_${pairKey}`;
      const conversationRef = db.doc(`private_conversations/${conversationId}`);
      const introRef = db.doc(
        `private_conversations/${conversationId}/messages/intro_${data.requestId}`,
      );
      const [conversation, intro] = await Promise.all([t.get(conversationRef), t.get(introRef)]);
      // Inconsistent/migrated records require review; never overwrite history or append a second intro.
      if (conversation.exists || intro.exists || pair.conversationId) throw unavailable();
      const state = newState();
      appendOrdinal(
        t,
        conversationRef,
        state,
        pair.participantIds.indexOf(actor),
        actor,
        introRef.id,
        1,
      );
      notifyMessage(db, t, actor, conversationId, introRef.id, 1, at);
      t.set(conversationRef, {
        readState: state,
        pairKey,
        participantIds: pair.participantIds,
        consent: "accepted",
        originRequestId: data.requestId,
        createdAt: at,
        lastMessageAt: at,
        lastSequence: 1,
      });
      t.set(introRef, {
        senderId: chatRequest!.senderId,
        text: chatRequest!.introduction,
        sequence: 1,
        originRequestId: data.requestId,
        submittedAt: chatRequest!.createdAt,
        createdAt: at,
      });
      t.update(requestRef!, { status: "accepted", conversationId, respondedAt: at, updatedAt: at });
      t.set(pairRef, { ...pair, pendingRequestId: null, conversationId, updatedAt: at });
      for (const uid of pair.participantIds as string[]) {
        t.set(db.doc(`profiles/${uid}/chat_inbox/${conversationId}`), {
          conversationId,
          ...inboxProjection(state, pair.participantIds.indexOf(uid)),
          peerUid: uid === actor ? peer : actor,
          originRequestId: data.requestId,
          lastMessagePreview: [...chatRequest!.introduction].slice(0, 160).join(""),
          lastMessageAt: at,
        });
      }
      t.update(db.doc(`profiles/${actor}/notifications/incoming_${data.requestId}`), {
        status: "accepted",
      });
      notify(peer, `accepted_${data.requestId}`, "chat_request_accepted", data.requestId);
      return save({ success: true, status: "accepted", conversationId });
    });
  };
}
