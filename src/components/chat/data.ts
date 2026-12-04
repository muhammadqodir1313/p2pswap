import { usePagedRows } from "./usePagedRows";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
  type Query,
  type DocumentReference,
  type Timestamp,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useQuery } from "@tanstack/react-query";
import { getDocFromServer } from "firebase/firestore";
export type Inbox = {
  id: string;
  peerUid: string;
  lastMessageAt: Timestamp;
  lastMessagePreview?: string;
  readVersion?: number;
  unreadCount?: number;
};
export type RequestRow = {
  id: string;
  senderId: string;
  recipientId: string;
  status: string;
  introduction: string;
  createdAt: Timestamp;
  conversationId?: string;
};
export type Notice = {
  id: string;
  kind: string;
  status?: string;
  conversationId?: string;
  requestId?: string;
  createdAt: Timestamp;
  readAt: Timestamp | null;
};
export function useRows<T>(source: Query, uid: string, retry: number) {
  const [state, set] = useState<{ rows: T[]; loading: boolean; error: boolean; synced: boolean }>({
    rows: [],
    synced: false,
    loading: true,
    error: false,
  });
  useEffect(() => {
    let live = true;
    set({ rows: [], synced: false, loading: true, error: false });
    const stop = onSnapshot(
      source,
      { includeMetadataChanges: true },
      (s) => {
        if (!live || auth.currentUser?.uid !== uid) return;
        if (s.metadata.fromCache) {
          set((prev) => (prev.synced ? { ...prev, synced: false } : prev));
          return;
        }

        set({
          rows: s.docs.map((d) => ({ ...d.data(), id: d.id }) as T),
          synced: true,
          loading: false,
          error: false,
        });
      },
      () => {
        if (live) set({ rows: [], synced: false, loading: false, error: true });
      },
    );
    return () => {
      live = false;
      stop();
    };
  }, [source, uid, retry]);
  return state;
}
export function useRecord<T>(source: DocumentReference, uid: string, retry: number) {
  const [state, set] = useState<{
    value: T | null;
    loaded: boolean;
    error: boolean;
    synced: boolean;
  }>({
    value: null,
    synced: false,
    loaded: false,
    error: false,
  });
  useEffect(() => {
    let live = true;
    set({ value: null, synced: false, loaded: false, error: false });
    const stop = onSnapshot(
      source,
      { includeMetadataChanges: true },
      (s) => {
        if (!live || auth.currentUser?.uid !== uid) return;
        if (s.metadata.fromCache) {
          set((prev) => (prev.synced ? { ...prev, synced: false } : prev));
          return;
        }

        set({
          value: s.exists() ? (s.data() as T) : null,
          synced: true,
          loaded: true,
          error: false,
        });
      },
      () => {
        if (live) set({ value: null, synced: false, loaded: true, error: true });
      },
    );
    return () => {
      live = false;
      stop();
    };
  }, [source, uid, retry]);
  return state;
}
export function useDirectoryData(uid: string) {
  const [attempt, set] = useState(0);
  const sources = useMemo(
    () => ({
      chats: query(
        collection(db, "profiles", uid, "chat_inbox"),
        orderBy("lastMessageAt", "desc"),
        limit(50),
      ),
      incoming: query(
        collection(db, "chat_requests"),
        where("recipientId", "==", uid),
        orderBy("createdAt", "desc"),
        limit(50),
      ),
      outgoing: query(
        collection(db, "chat_requests"),
        where("senderId", "==", uid),
        orderBy("createdAt", "desc"),
        limit(50),
      ),
      notices: query(
        collection(db, "profiles", uid, "notifications"),
        orderBy("createdAt", "desc"),
        limit(50),
      ),
    }),
    [uid],
  );
  const chats = usePagedRows<Inbox>(sources.chats, uid, attempt, "lastMessageAt"),
    incoming = usePagedRows<RequestRow>(sources.incoming, uid, attempt),
    outgoing = usePagedRows<RequestRow>(sources.outgoing, uid, attempt);
  return {
    uid,
    chats,
    incoming,
    outgoing,
    notices: sources.notices,
    retry: () => set((n) => n + 1),
  };
}
export const Directory = createContext<ReturnType<typeof useDirectoryData> | null>(null);
export const useDirectory = () => useContext(Directory);
export const conversationRef = (id: string) => doc(db, "private_conversations", id);
export function usePeer(uid: string, peer: string) {
  return useQuery({
    queryKey: ["chat-peer", uid, peer],
    staleTime: 60000,
    queryFn: () => readChatPeer(peer),
  });
}
export async function readChatPeer(peer: string) {
  const s = await getDocFromServer(doc(db, "profiles", peer));
  if (!s.exists()) return null;
  const d = s.data();
  return {
    name: [d["first_name"], d["last_name"]].filter(Boolean).join(" ") || "Hamkor",
    bio: String(d["bio"] || ""),
    teach: Array.isArray(d["teach"]) ? d["teach"].map(String) : [],
    learn: Array.isArray(d["learn"]) ? d["learn"].map(String) : [],
    eligible: d["is_active"] === true && d["is_demo"] !== true,
  };
}

export const statuses: Record<string, string> = {
  pending: "Javob kutilmoqda",
  accepted: "Qabul qilindi",
  rejected: "Rad etildi",
  cancelled: "Bekor qilindi",
};
