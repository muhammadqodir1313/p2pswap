import {
  collection,
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
  runTransaction,
} from "firebase/firestore";
import { withDeadline } from "./async-deadline";
import { db, auth } from "@/lib/firebase";
import { supabase } from "@/integrations/supabase/client";

export type LogisticsProposal = {
  proposedDate?: string | undefined; // e.g. "2026-10-10"
  proposedTime?: string | undefined; // e.g. "19:00"
  platform?: ("peerswap" | "google_meet" | "zoom" | "telegram" | "offline") | undefined;
  agenda?: string | undefined;
  status?: ("pending" | "accepted" | "declined") | undefined;
};

export type ChatMessage = {
  id: string;
  sessionId: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: string;
  type?: ("message" | "system" | "logistics_proposal" | "logistics_accepted") | undefined;
  logistics?: LogisticsProposal | undefined;
};

export type SessionRecording = {
  id: string;
  sessionId: string;
  title: string;
  videoUrl: string;
  durationSeconds: number;
  sizeBytes: number;
  createdAt: string;
};

export type SessionAttendance = {
  sessionId: string;
  ownerAttended: boolean;
  partnerAttended: boolean;
  updatedAt: string;
};

// --- Firestore Persistent Chat API (swap_sessions/{sessionId}/messages/{messageId}) ---

function getSessionMessagesCollection(sessionId: string) {
  if (sessionId.startsWith("demo-slot-") || sessionId.startsWith("slot_")) {
    return collection(db, "calendar_slots", sessionId, "messages");
  }
  return collection(db, "swap_sessions", sessionId, "messages");
}

function getSessionMessageDoc(sessionId: string, messageId: string) {
  if (sessionId.startsWith("demo-slot-") || sessionId.startsWith("slot_")) {
    return doc(db, "calendar_slots", sessionId, "messages", messageId);
  }
  return doc(db, "swap_sessions", sessionId, "messages", messageId);
}

/**
 * Real-time listener for session messages from Firestore.
 * Subscribes via onSnapshot, ordered chronologically by createdAt.
 * Handles unresolved server timestamps gracefully via { serverTimestamps: "estimate" }.
 */
export function subscribeSessionMessages(
  sessionId: string,
  onUpdate: (messages: ChatMessage[]) => void,
  onError?: (error: Error) => void,
): () => void {
  const colRef = getSessionMessagesCollection(sessionId);
  const q = query(colRef, orderBy("createdAt", "asc"));

  return onSnapshot(
    q,
    (snapshot) => {
      const msgs: ChatMessage[] = [];
      const seenIds = new Set<string>();
      snapshot.forEach((d) => {
        if (seenIds.has(d.id)) return;
        seenIds.add(d.id);
        const data = d.data({ serverTimestamps: "estimate" });

        const rawCreatedAt = data["createdAt"];
        let createdAtIso: string;
        if (rawCreatedAt instanceof Timestamp) {
          createdAtIso = rawCreatedAt.toDate().toISOString();
        } else if (typeof rawCreatedAt === "string") {
          createdAtIso = rawCreatedAt;
        } else if (
          rawCreatedAt &&
          typeof (rawCreatedAt as { toDate?: () => Date }).toDate === "function"
        ) {
          createdAtIso = (rawCreatedAt as { toDate: () => Date }).toDate().toISOString();
        } else {
          createdAtIso = new Date().toISOString();
        }

        msgs.push({
          id: d.id,
          sessionId: (data["sessionId"] as string) || sessionId,
          senderId: (data["senderId"] as string) || "",
          senderName: (data["senderName"] as string) || "PeerSwap a’zosi",
          text: (data["text"] as string) || "",
          createdAt: createdAtIso,
          type: (data["type"] as ChatMessage["type"]) || "message",
          ...(data["logistics"] ? { logistics: data["logistics"] as LogisticsProposal } : {}),
        });
      });
      onUpdate(msgs);
    },
    (err) => {
      console.error("[PeerSwap Chat] Firestore onSnapshot error:", err);
      onError?.(err instanceof Error ? err : new Error(String(err)));
    },
  );
}

/**
 * Send a message to Firestore with server timestamp.
 * Enforces senderId matching current authenticated user and length limits.
 */
export async function sendSessionChatMessage(
  sessionId: string,
  message: {
    sessionId: string;
    senderId: string;
    senderName: string;
    text: string;
    type?: ("message" | "system" | "logistics_proposal" | "logistics_accepted") | undefined;
    logistics?: LogisticsProposal | undefined;
    messageId?: string;
  },
): Promise<string> {
  const currentUid = auth.currentUser?.uid;
  if (!currentUid) {
    throw new Error("Xabar yuborish uchun tizimga kirgan bo‘lishingiz lozim.");
  }
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    throw new Error(
      "Internet aloqasi yo‘q. Xabaringiz saqlanib turibdi — aloqa qaytganda qayta yuboring.",
    );
  }

  const trimmedText = message.text.trim();
  if (!trimmedText) {
    throw new Error("Bo‘sh xabar yuborib bo‘lmaydi.");
  }
  if (trimmedText.length > 4000) {
    throw new Error("Xabar matni juda uzun (maksimal 4000 ta belgi).");
  }

  const colRef = getSessionMessagesCollection(sessionId);
  if (message.messageId && !/^[a-zA-Z0-9_-]{1,128}$/.test(message.messageId))
    throw new Error("Xabar identifikatori noto‘g‘ri.");
  const docRef = message.messageId ? doc(colRef, message.messageId) : doc(colRef);

  const payload: Record<string, unknown> = {
    id: docRef.id,
    sessionId,
    senderId: currentUid,
    senderName: message.senderName || "PeerSwap a’zosi",
    text: trimmedText,
    createdAt: serverTimestamp(),
    type: message.type || "message",
  };

  if (message.logistics) {
    payload["logistics"] = message.logistics;
  }

  // Transactions fail offline instead of leaving an unresolved queued send.
  // A retry keeps its document ID and never rewrites a delivered message.
  await withDeadline(
    runTransaction(db, async (transaction) => {
      const existing = await transaction.get(docRef);
      if (existing.exists()) {
        const saved = existing.data();
        if (saved["senderId"] !== currentUid || saved["text"] !== trimmedText)
          throw new Error("Bu xabar identifikatori avval ishlatilgan.");
        return;
      }
      transaction.set(docRef, payload);
    }),
  );
  return docRef.id;
}

/**
 * Update an existing message in Firestore (e.g. logistics proposal status).
 */
export async function updateSessionChatMessage(
  sessionId: string,
  messageId: string,
  updates: {
    logistics?: LogisticsProposal;
  },
): Promise<void> {
  const currentUid = auth.currentUser?.uid;
  if (!currentUid) {
    throw new Error("Amalni bajarish uchun tizimga kirgan bo‘lishingiz lozim.");
  }

  const docRef = getSessionMessageDoc(sessionId, messageId);
  const updatePayload: Record<string, unknown> = {};
  if (updates.logistics) {
    updatePayload["logistics"] = updates.logistics;
  }

  await updateDoc(docRef, updatePayload);
}

// --- LocalStorage & IndexedDB helpers for reliable media & chat storage ---
const ATTENDANCE_STORAGE_KEY = "peerswap_attendance_v1";
const DB_NAME = "peerswap_recordings_db";
const STORE_NAME = "recordings";

function openRecordingsDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      return reject(new Error("IndexedDB not supported"));
    }
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveSessionRecording(params: {
  sessionId: string;
  title: string;
  blob: Blob;
  durationSeconds: number;
}): Promise<SessionRecording> {
  const id = `rec_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  const recordingItem = {
    id,
    sessionId: params.sessionId,
    title: params.title,
    blob: params.blob,
    durationSeconds: params.durationSeconds,
    sizeBytes: params.blob.size,
    createdAt: new Date().toISOString(),
  };

  try {
    const db = await openRecordingsDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(recordingItem);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn("Could not save blob into IndexedDB, falling back to memory/blob URL", err);
  }

  const videoUrl = URL.createObjectURL(params.blob);
  return {
    id,
    sessionId: params.sessionId,
    title: params.title,
    videoUrl,
    durationSeconds: params.durationSeconds,
    sizeBytes: params.blob.size,
    createdAt: recordingItem.createdAt,
  };
}

export async function fetchSessionRecordings(sessionId: string): Promise<SessionRecording[]> {
  try {
    const db = await openRecordingsDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = (req.result || []) as Array<{
          id: string;
          sessionId: string;
          title: string;
          blob: Blob;
          durationSeconds: number;
          sizeBytes: number;
          createdAt: string;
        }>;
        const matching = rows
          .filter((r) => r.sessionId === sessionId)
          .map((r) => ({
            id: r.id,
            sessionId: r.sessionId,
            title: r.title,
            videoUrl: URL.createObjectURL(r.blob),
            durationSeconds: r.durationSeconds,
            sizeBytes: r.sizeBytes,
            createdAt: r.createdAt,
          }));
        resolve(matching);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function deleteSessionRecording(id: string): Promise<void> {
  try {
    const db = await openRecordingsDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.error("Failed to delete recording", err);
  }
}

// --- Attendance Management to prevent unfair coin deduction ---
export function getAttendanceState(sessionId: string): SessionAttendance {
  if (typeof window === "undefined") {
    return {
      sessionId,
      ownerAttended: false,
      partnerAttended: false,
      updatedAt: new Date().toISOString(),
    };
  }
  try {
    const raw = localStorage.getItem(`${ATTENDANCE_STORAGE_KEY}_${sessionId}`);
    if (raw) return JSON.parse(raw);
  } catch {
    // Return default fallback
  }
  return {
    sessionId,
    ownerAttended: false,
    partnerAttended: false,
    updatedAt: new Date().toISOString(),
  };
}

export function markUserAttended(sessionId: string, isOwner: boolean): SessionAttendance {
  const current = getAttendanceState(sessionId);
  if (isOwner) {
    current.ownerAttended = true;
  } else {
    current.partnerAttended = true;
  }
  current.updatedAt = new Date().toISOString();
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(`${ATTENDANCE_STORAGE_KEY}_${sessionId}`, JSON.stringify(current));
    } catch {
      // Storage unavailable
    }
  }
  return current;
}

// --- Realtime Channel for Messaging & Signaling ---
export function createSessionChannel(
  sessionId: string,
  callbacks: {
    onTyping?: (data: { userId: string; userName: string; isTyping: boolean }) => void;
    onAttendance?: (data: { userId: string; isOwner: boolean }) => void;
    onUnavailable?: () => void;
    onSignal?: (data: unknown) => void;
  },
) {
  const channel = supabase.channel(`session-room:${sessionId}`, {
    config: { broadcast: { self: false } },
  });

  const uid = auth.currentUser?.uid;
  let closed = false;
  const active = () => !closed && !!uid && auth.currentUser?.uid === uid;
  const stopAuth = auth.onAuthStateChanged((user) => {
    if (!uid || user?.uid !== uid) unavailable();
  });
  function unsubscribe() {
    if (closed) return;
    closed = true;
    stopAuth();
    void supabase.removeChannel(channel);
  }
  function unavailable() {
    if (closed) return;
    unsubscribe();
    callbacks.onUnavailable?.();
  }
  async function send(event: string, payload: Record<string, unknown>) {
    if (!active()) return;
    try {
      if ((await channel.send({ type: "broadcast", event, payload })) !== "ok") unavailable();
    } catch {
      unavailable();
    }
  }
  channel
    .on("broadcast", { event: "typing" }, ({ payload }) => {
      if (active() && typeof payload?.isTyping === "boolean" && typeof payload?.userId === "string")
        callbacks.onTyping?.(payload);
    })
    .on("broadcast", { event: "attendance" }, ({ payload }) => {
      if (active() && typeof payload?.isOwner === "boolean" && typeof payload?.userId === "string")
        callbacks.onAttendance?.(payload);
    })
    .on("broadcast", { event: "webrtc-signal" }, ({ payload }) => {
      if (active()) callbacks.onSignal?.(payload);
    })
    .subscribe((status) => {
      if (["CHANNEL_ERROR", "TIMED_OUT", "CLOSED"].includes(status)) unavailable();
    });
  return {
    sendTyping: (data: { userId: string; userName: string; isTyping: boolean }) =>
      send("typing", { ...data, userId: uid }),
    broadcastAttendance: (data: { userId: string; isOwner: boolean }) =>
      send("attendance", { ...data, userId: uid }),
    sendSignal: (signal: Record<string, unknown>) =>
      send("webrtc-signal", { ...signal, senderId: uid }),
    unsubscribe,
  };
}
