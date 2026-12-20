import {
  Timestamp,
  type Firestore,
  type Transaction,
  type DocumentReference,
  type DocumentData,
} from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";
import {
  assertClassOnlyPeer,
  authorizeConversation,
  isChatUid,
  unavailable,
  type ChatReader,
} from "./chat-access";
import { hash } from "./chat-keys";

const BATCH = 32;
const invalid = () => new HttpsError("invalid-argument", "O‘qilgan xabar chegarasi noto‘g‘ri.");
const integer = (n: unknown): n is number =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
type State = {
  version: number;
  target: number;
  through: number;
  incoming: number[];
  read: number[];
  readSequence: number[];
};
export function newState(): State {
  return {
    version: 1,
    target: 0,
    through: 0,
    incoming: [0, 0],
    read: [0, 0],
    readSequence: [0, 0],
  };
}
function checkedState(c: DocumentData): State {
  const s = c.readState as State | undefined;
  if (
    !s ||
    s.version !== 1 ||
    s.target !== c.lastSequence ||
    !integer(s.through) ||
    s.through < 1 ||
    s.through > s.target ||
    ![s.incoming, s.read, s.readSequence].every(
      (pair) => Array.isArray(pair) && pair.length === 2 && pair.every(integer),
    ) ||
    s.incoming[0] + s.incoming[1] !== s.through ||
    s.read.some(
      (r, i) =>
        r > s.incoming[i] ||
        r > s.readSequence[i] ||
        s.readSequence[i] > s.through ||
        (r === 0) !== (s.readSequence[i] === 0) ||
        (s.through < s.target && r !== 0),
    )
  )
    throw unavailable();
  return s;
}
const inbox = (db: Firestore, uid: string, id: string) =>
  db.doc(`profiles/${uid}/chat_inbox/${id}`);
const position = (ref: DocumentReference, seq: number) =>
  ref.collection("read_positions").doc(String(seq));
/** The documents requireReadyState will read, best effort, so a caller can fetch them early. */
export function readStateRefs(
  db: Firestore,
  ref: DocumentReference,
  c: DocumentData | undefined,
  members: unknown,
) {
  if (!Array.isArray(members) || !members.every(isChatUid)) return [];
  const s = c?.readState;
  const read: unknown[] = Array.isArray(s?.readSequence) ? s.readSequence : [];
  const sequences = [s?.through, ...read].filter((seq): seq is number => integer(seq) && seq > 0);
  return [
    ...members.map((uid: string) => inbox(db, uid, ref.id)),
    ...[...new Set(sequences)].map((seq) => position(ref, seq)),
  ];
}
export function inboxProjection(s: State, i: number) {
  return {
    readVersion: 1,
    incomingTotal: s.incoming[i],
    readOrdinal: s.read[i],
    readSequence: s.readSequence[i],
    unreadCount: s.incoming[i] - s.read[i],
  };
}
const pending = () =>
  new HttpsError("failed-precondition", "Suhbat tarixi tayyorlanmoqda.", {
    reason: "read-initialization-required",
  });
async function validateInboxes(
  db: Firestore,
  tx: ChatReader,
  ref: DocumentReference,
  members: string[],
  state?: State,
) {
  const snapshots = await tx.getAll(...members.map((uid) => inbox(db, uid, ref.id)));
  snapshots.forEach((doc, i) => {
    if (
      !doc.exists ||
      doc.get("conversationId") !== ref.id ||
      doc.get("peerUid") !== members[1 - i]
    )
      throw unavailable();
    for (const [key, value] of Object.entries(inboxProjection(state ?? newState(), i))) {
      if (doc.get(key) !== (state ? value : undefined)) throw unavailable();
    }
  });
}
/** Verify the bounded checkpoint and both cursors against immutable ordinal rows. */
async function validatePositions(
  tx: ChatReader,
  ref: DocumentReference,
  s: State,
  members: string[],
) {
  const sequences = [...new Set([s.through, ...s.readSequence.filter((seq) => seq > 0)])];
  const rows = await tx.getAll(...sequences.map((seq) => position(ref, seq)));
  for (const row of rows) {
    const seq = Number(row.id),
      recipient = members.indexOf(row.get("recipient")),
      ordinal = row.get("ordinal");
    if (
      recipient < 0 ||
      !integer(ordinal) ||
      ordinal < 1 ||
      ordinal > seq ||
      (seq === s.through && s.incoming[recipient] !== ordinal)
    )
      throw unavailable();
    for (let i = 0; i < 2; i++) {
      if (s.readSequence[i] === seq && (recipient !== i || s.read[i] !== ordinal))
        throw unavailable();
    }
  }
}
export async function requireReadyState(
  db: Firestore,
  tx: ChatReader,
  ref: DocumentReference,
  c: DocumentData,
  members: string[],
) {
  if (c.readState === undefined) throw pending();
  const s = checkedState(c);
  if (s.through !== s.target) throw pending();
  await validatePositions(tx, ref, s, members);
  await validateInboxes(db, tx, ref, members, s);
  return s;
}

/** Caller owns the transaction-local state. History documents are never rewritten. */
export function appendOrdinal(
  tx: Transaction,
  ref: DocumentReference,
  s: State,
  index: number,
  recipient: string,
  messageId: string,
  sequence: number,
) {
  if (
    (index !== 0 && index !== 1) ||
    !integer(sequence) ||
    sequence !== s.through + 1 ||
    !integer(s.incoming[index] + 1)
  )
    throw unavailable();
  s.incoming[index]++;
  s.through = sequence;
  s.target = Math.max(s.target, sequence);
  tx.create(position(ref, sequence), { messageId, recipient, ordinal: s.incoming[index] });
}
export function notifyMessage(
  db: Firestore,
  tx: Transaction,
  recipient: string,
  conversationId: string,
  messageId: string,
  sequence: number,
  at: Timestamp,
) {
  tx.create(db.doc(`profiles/${recipient}/notifications/message_${messageId}`), {
    kind: "private_message",
    conversationId,
    messageId,
    sequence,
    createdAt: at,
    readAt: null,
  });
}

async function initializeBatch(
  db: Firestore,
  tx: Transaction,
  ref: DocumentReference,
  c: DocumentData,
  members: string[],
) {
  const s = c.readState === undefined ? newState() : checkedState(c);
  if (s.through) await validatePositions(tx, ref, s, members);
  if (s.through && s.through === s.target) {
    await validateInboxes(db, tx, ref, members, s);
    return { ready: true, through: s.through };
  }
  await validateInboxes(db, tx, ref, members);
  s.target = c.lastSequence;
  const history = ref.collection("messages").orderBy("sequence");
  // One row of lookahead catches duplicate sequence values at a batch boundary.
  const rows = await tx.get((s.through ? history.startAfter(s.through) : history).limit(BATCH + 1));
  const expected = Math.min(BATCH + 1, s.target - s.through);
  if (
    rows.size !== expected ||
    rows.docs.some(
      (d, i) =>
        d.get("sequence") !== s.through + i + 1 ||
        !members.includes(d.get("senderId")) ||
        (s.through + i === 0 && d.id !== `intro_${c.originRequestId}`),
    )
  )
    throw unavailable();
  for (const doc of rows.docs.slice(0, BATCH)) {
    const i = 1 - members.indexOf(doc.get("senderId"));
    appendOrdinal(tx, ref, s, i, members[i], doc.id, doc.get("sequence"));
  }
  const ready = s.through === s.target;
  tx.update(ref, { readState: s });
  if (ready) members.forEach((uid, i) => tx.update(inbox(db, uid, ref.id), inboxProjection(s, i)));
  return { ready, through: s.through };
}

export async function readOperation(
  db: Firestore,
  actor: string,
  operation: "read" | "initialize",
  raw: unknown,
) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw invalid();
  const keys =
    operation === "initialize"
      ? ["conversationId"]
      : ["conversationId", "clientRequestId", "upToSequence", "messageId"];
  if (
    Object.keys(raw).length !== keys.length ||
    !keys.every((k) => Object.prototype.hasOwnProperty.call(raw, k))
  )
    throw invalid();
  const { conversationId, clientRequestId, messageId, upToSequence } = raw as Record<
    string,
    unknown
  >;
  if (typeof conversationId !== "string" || !/^dm_[a-f0-9]{64}$/.test(conversationId))
    throw invalid();
  const ref = db.doc(`private_conversations/${conversationId}`);
  return db.runTransaction(async (tx) => {
    const { c, members, peer } = await authorizeConversation(db, tx, ref, actor);
    await assertClassOnlyPeer(db, tx, actor, peer);
    if (operation === "initialize") return initializeBatch(db, tx, ref, c, members);
    if (
      typeof clientRequestId !== "string" ||
      !/^[A-Za-z0-9_-]{16,80}$/.test(clientRequestId) ||
      typeof messageId !== "string" ||
      !/^[A-Za-z0-9_-]{1,128}$/.test(messageId) ||
      !integer(upToSequence) ||
      upToSequence < 1 ||
      upToSequence > c.lastSequence
    )
      throw invalid();
    const s = await requireReadyState(db, tx, ref, c, members);
    const i = members.indexOf(actor);
    const receipt = db.doc(`profiles/${actor}/chat_operations/${hash(["read", clientRequestId])}`);
    const [msg, pos, prior] = await tx.getAll(
      ref.collection("messages").doc(messageId),
      position(ref, upToSequence),
      receipt,
    );
    if (msg.get("sequence") !== upToSequence || msg.get("senderId") !== peer) throw invalid();
    const ordinal = pos.get("ordinal");
    if (
      pos.get("messageId") !== messageId ||
      pos.get("recipient") !== actor ||
      !integer(ordinal) ||
      ordinal < 1 ||
      ordinal > s.incoming[i] ||
      ordinal > upToSequence ||
      Math.sign(ordinal - s.read[i]) !== Math.sign(upToSequence - s.readSequence[i])
    )
      throw unavailable();
    const payloadHash = hash([conversationId, upToSequence, messageId]);
    if (prior.exists && prior.get("payloadHash") !== payloadHash) throw invalid();
    if (prior.exists && (prior.get("operation") !== "read" || ordinal > s.read[i]))
      throw unavailable();
    if (ordinal > s.read[i]) {
      s.read[i] = ordinal;
      s.readSequence[i] = upToSequence;
      tx.update(ref, { readState: s });
      tx.update(inbox(db, actor, ref.id), inboxProjection(s, i));
    }
    if (!prior.exists)
      tx.create(receipt, { operation: "read", payloadHash, createdAt: Timestamp.now() });
    return { success: true, conversationId, ...inboxProjection(s, i) };
  });
}
