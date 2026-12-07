import {
  collection,
  documentId,
  getDocsFromServer,
  getDocFromServer,
  doc,
  limit,
  orderBy,
  query,
  startAfter,
  where,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { db } from "./firebase";
import { parseDirectoryProfile } from "./discovery";
export const DIRECTORY_PAGE_SIZE = 24;
export async function directoryPage(cursor?: QueryDocumentSnapshot) {
  // Class-only students (Classroom) carry `class_only: true`; Rules allow only this filter.
  const base = [
    where("class_only", "==", false),
    orderBy(documentId()),
    limit(DIRECTORY_PAGE_SIZE),
  ];
  const snapshot = await getDocsFromServer(
    query(collection(db, "profiles"), ...base, ...(cursor ? [startAfter(cursor)] : [])),
  );
  return {
    rows: snapshot.docs.map((d) => parseDirectoryProfile(d.id, d.data())),
    cursor: snapshot.docs.at(-1),
    more: snapshot.size === DIRECTORY_PAGE_SIZE,
  };
}
/** Only owner-readable projections. Never read the peer's private block documents. */
export async function ownBlockedPeers(uid: string) {
  const blocked = new Set<string>();
  let cursor: QueryDocumentSnapshot | undefined;
  for (let page = 0; page < 20; page++) {
    const snapshot = await getDocsFromServer(
      query(
        collection(db, "profiles", uid, "chat_blocks"),
        orderBy(documentId()),
        limit(50),
        ...(cursor ? [startAfter(cursor)] : []),
      ),
    );
    for (const d of snapshot.docs) if (d.data()["blocked"] === true) blocked.add(d.id);
    if (snapshot.size < 50) return blocked;
    cursor = snapshot.docs.at(-1);
  }
  throw new Error("directory-block-limit");
}
export async function publicPartner(id: string) {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) return null;
  try {
    const snapshot = await getDocFromServer(doc(db, "profiles", id));
    return snapshot.exists() ? parseDirectoryProfile(snapshot.id, snapshot.data()) : null;
  } catch (error) {
    // A Classroom class-only student is hidden by Rules: show "unavailable", not a network error.
    if ((error as { code?: string }).code === "permission-denied") return null;
    throw error;
  }
}
