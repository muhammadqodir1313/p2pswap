import {
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  limit,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
/** Resolve a single pair even when the bounded sidebar omits its older records. */
export async function resolveChatEntry(uid: string, peer: string) {
  const block = await getDocFromServer(doc(db, "profiles", uid, "chat_blocks", peer));
  const entries = await getDocsFromServer(
    query(collection(db, "profiles", uid, "chat_inbox"), where("peerUid", "==", peer), limit(1)),
  );
  if (entries.docs[0])
    return { chat: entries.docs[0].id, blocked: block.data()?.["blocked"] === true };
  const match = (from: string, to: string) =>
    getDocsFromServer(
      query(
        collection(db, "chat_requests"),
        where("senderId", "==", from),
        where("recipientId", "==", to),
        where("status", "==", "pending"),
        limit(1),
      ),
    );
  const [incoming, outgoing] = await Promise.all([match(peer, uid), match(uid, peer)]);
  return {
    incoming: incoming.docs[0]?.id,
    outgoing: outgoing.docs[0]?.id,
    blocked: block.data()?.["blocked"] === true,
  };
}
