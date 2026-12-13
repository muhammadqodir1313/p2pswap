import {
  FieldPath,
  Timestamp,
  type DocumentData,
  type DocumentReference,
  type DocumentSnapshot,
  type Firestore,
  type Query,
  type QueryDocumentSnapshot,
  type Transaction,
} from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";
import {
  authorizeConversation,
  eligibleChatProfile,
  isChatUid,
  type ChatReader,
} from "./chat-access";
import { chatPairKey } from "./chat-keys";
import { requireReadyState } from "./chat-read";
import { normalizeChatIntroduction } from "./chat-text";

export const activityProject = "demo-peerswap-chat-activity";
export const activityRegion = "us-central1";
const PAGE_SIZE = 32;
const LOOKUP_BATCH = 96;
export const activityLimits = { requests: 512, conversations: 900, notifications: 384 };

type Metric = { state: "ready"; count: number } | { state: "unavailable" };
type Measurements = Partial<
  Record<keyof typeof activityLimits, { reads: number; reason?: string }>
>;
type Options = {
  onMeasure?: (measurements: Measurements) => void;
  // Trusted test seam for a deterministic write between reads.
  afterSubjectRead?: () => Promise<void>;
  deadlineMs?: number;
  now?: () => number;
};

export function activityEnvironment(
  env: NodeJS.ProcessEnv,
  configuredProject: string | undefined,
  requestHost: string | undefined,
) {
  return (
    env.ACTIVITY_COUNTERS_EMULATOR_ENABLED === "true" &&
    env.FUNCTIONS_EMULATOR === "true" &&
    env.FIREBASE_EMULATOR_HUB === "127.0.0.1:4400" &&
    env.GCLOUD_PROJECT === activityProject &&
    (!env.GOOGLE_CLOUD_PROJECT || env.GOOGLE_CLOUD_PROJECT === activityProject) &&
    !env.GOOGLE_APPLICATION_CREDENTIALS &&
    configuredProject === activityProject &&
    env.FIRESTORE_DATABASE_ID === "(default)" &&
    env.FIRESTORE_EMULATOR_HOST === "127.0.0.1:8187" &&
    env.FIREBASE_AUTH_EMULATOR_HOST === "127.0.0.1:9197" &&
    (!env.FUNCTION_REGION || env.FUNCTION_REGION === activityRegion) &&
    requestHost === "127.0.0.1:5187"
  );
}

export function validateActivityInput(input: unknown) {
  if (!input || Object.getPrototypeOf(input) !== Object.prototype || Object.keys(input).length) {
    throw new HttpsError("invalid-argument", "Expected an empty activity request.");
  }
}

class MetricUnavailable extends Error {}
const inconsistent = (): never => {
  throw new MetricUnavailable("inconsistent-data");
};

/** One tracker shared across the transaction, with an independent budget per metric. */
class SnapshotReader implements ChatReader {
  private readonly cache = new Map<string, DocumentSnapshot>();
  private timestamp: Timestamp | undefined;
  remaining = 1;
  spent = 0;

  constructor(
    private readonly tx: Transaction,
    private readonly deadline: number,
    private readonly now: () => number,
  ) {}

  get readTime() {
    if (!this.timestamp) throw new Error("Missing Firestore snapshot read time.");
    return this.timestamp;
  }

  startMetric(budget: number) {
    this.remaining = budget;
    this.spent = 0;
  }

  private check(count: number) {
    if (this.now() >= this.deadline) throw new MetricUnavailable("deadline");
    if (count > this.remaining) throw new MetricUnavailable("read-budget");
  }

  private observe(readTime: Timestamp, reads: number) {
    this.remaining -= reads;
    this.spent += reads;
    if (this.timestamp && !this.timestamp.isEqual(readTime)) {
      throw new Error("Firestore returned different read times in one activity snapshot.");
    }
    this.timestamp = readTime;
    this.check(0);
  }

  async get(ref: DocumentReference) {
    const [result] = await this.getAll(ref);
    return result;
  }

  async getAll(...refs: DocumentReference[]) {
    this.check(0);
    const missing = new Map(
      refs.filter((ref) => !this.cache.has(ref.path)).map((ref) => [ref.path, ref]),
    );
    const reads = [...missing.values()];
    this.check(reads.length);
    for (let i = 0; i < reads.length; i += LOOKUP_BATCH) {
      const rows = await this.tx.getAll(...reads.slice(i, i + LOOKUP_BATCH));
      for (const row of rows) {
        this.observe(row.readTime, 1);
        this.cache.set(row.ref.path, row);
      }
    }
    return refs.map((ref) => this.cache.get(ref.path)!);
  }

  async scan(source: Query, countPage: (rows: QueryDocumentSnapshot[]) => Promise<number>) {
    const ordered = source.orderBy(FieldPath.documentId());
    let cursor: QueryDocumentSnapshot | undefined;
    let count = 0;
    for (;;) {
      this.check(1);
      const limit = Math.min(PAGE_SIZE, this.remaining);
      const page = await this.tx.get((cursor ? ordered.startAfter(cursor) : ordered).limit(limit));
      this.observe(page.readTime, Math.max(1, page.size));
      for (const row of page.docs) this.cache.set(row.ref.path, row);
      count += await countPage(page.docs);
      if (page.size < limit) return count;
      cursor = page.docs[page.size - 1];
    }
  }
}

function relationships(db: Firestore, uid: string, peer: string) {
  const key = chatPairKey(uid, peer);
  return {
    key,
    participants: [uid, peer].sort(),
    refs: [
      db.doc(`profiles/${peer}`),
      db.doc(`chat_pairs/${key}`),
      db.doc(`profiles/${uid}/chat_blocks/${peer}`),
      db.doc(`profiles/${peer}/chat_blocks/${uid}`),
    ],
  };
}

function usablePair(
  data: DocumentData | undefined,
  participants: string[],
): asserts data is DocumentData {
  if (
    !data ||
    JSON.stringify(data.participantIds) !== JSON.stringify(participants) ||
    !Array.isArray(data.blockedBy) ||
    new Set(data.blockedBy).size !== data.blockedBy.length ||
    !data.blockedBy.every((uid: string) => participants.includes(uid)) ||
    !Number.isSafeInteger(data.generation) ||
    data.generation < 1
  )
    inconsistent();
}

function blocked(
  pair: DocumentData,
  ownerBlock: DocumentSnapshot,
  peerBlock: DocumentSnapshot,
  uid: string,
  peer: string,
) {
  for (const [actor, target, row] of [
    [uid, peer, ownerBlock],
    [peer, uid, peerBlock],
  ] as const) {
    const projectedPeer = row.get("peerUid");
    if (
      row.exists &&
      ((projectedPeer !== undefined && projectedPeer !== target) ||
        row.get("blocked") !== pair.blockedBy.includes(actor))
    )
      inconsistent();
  }
  return pair.blockedBy.length > 0;
}

async function countRequests(db: Firestore, reader: SnapshotReader, uid: string) {
  const requests = db
    .collection("chat_requests")
    .where("recipientId", "==", uid)
    .where("status", "==", "pending");
  return reader.scan(requests, async (rows) => {
    const entries = rows
      .map((row) => {
        const peer: unknown = row.get("senderId");
        if (peer === uid) return null;
        if (!isChatUid(peer) || !/^req_[a-f0-9]{64}$/.test(row.id)) return inconsistent();
        const relation = relationships(db, uid, peer);
        return { row, peer, ...relation };
      })
      .filter((entry) => entry !== null);
    await reader.getAll(...entries.flatMap((entry) => entry.refs));
    const ready: DocumentReference[][] = [];
    for (const { row, peer, key, participants, refs } of entries) {
      const [profile, pairDoc, ownerBlock, peerBlock] = await reader.getAll(...refs);
      if (!eligibleChatProfile(profile.data(), peer)) continue;
      const pair = pairDoc.data();
      usablePair(pair, participants);
      if (blocked(pair, ownerBlock, peerBlock, uid, peer)) continue;
      if (pair.pendingRequestId !== row.id || pair.generation !== row.get("generation")) continue;
      if (row.get("pairKey") !== key) inconsistent();
      if (row.get("conversationId") || pair.conversationId) continue;
      try {
        normalizeChatIntroduction(row.get("introduction"));
      } catch {
        inconsistent();
      }
      const conversation = db.doc(`private_conversations/dm_${key}`);
      ready.push([
        db.doc(`profiles/${uid}/notifications/incoming_${row.id}`),
        conversation,
        conversation.collection("messages").doc(`intro_${row.id}`),
      ]);
    }
    await reader.getAll(...ready.flat());
    let count = 0;
    for (const refs of ready) {
      const [notice, conversation, introduction] = await reader.getAll(...refs);
      if (conversation.exists || introduction.exists) continue;
      if (
        !notice.exists ||
        notice.get("kind") !== "chat_request" ||
        notice.get("requestId") !== notice.id.slice("incoming_".length)
      )
        inconsistent();
      count++;
    }
    return count;
  });
}

async function countConversations(db: Firestore, reader: SnapshotReader, uid: string) {
  const parents = db
    .collection("private_conversations")
    .where("participantIds", "array-contains", uid)
    .where("consent", "==", "accepted");
  return reader.scan(parents, async (rows) => {
    const entries = rows.map((row) => {
      const members: unknown = row.get("participantIds");
      if (!Array.isArray(members) || members.length !== 2 || !members.every(isChatUid)) {
        return inconsistent();
      }
      const peer = members.find((member) => member !== uid);
      if (!isChatUid(peer)) return inconsistent();
      return { row, peer, members, ...relationships(db, uid, peer) };
    });
    await reader.getAll(...entries.flatMap((entry) => entry.refs));
    const eligible: QueryDocumentSnapshot[] = [];
    const candidates: DocumentReference[] = [];
    for (const { row, peer, members, participants, key, refs } of entries) {
      const [profile, pairDoc, ownerBlock, peerBlock] = await reader.getAll(...refs);
      if (!eligibleChatProfile(profile.data(), peer)) continue;
      const pair = pairDoc.data();
      usablePair(pair, participants);
      if (blocked(pair, ownerBlock, peerBlock, uid, peer)) continue;
      const requestId = row.get("originRequestId");
      if (
        row.id !== `dm_${key}` ||
        typeof requestId !== "string" ||
        !/^req_[a-f0-9]{64}$/.test(requestId)
      )
        inconsistent();
      candidates.push(
        db.doc(`chat_requests/${requestId}`),
        row.ref.collection("messages").doc(`intro_${requestId}`),
        ...members.map((member) => db.doc(`profiles/${member}/chat_inbox/${row.id}`)),
      );
      const state = row.get("readState");
      if (Array.isArray(state?.readSequence) && state.readSequence.length === 2) {
        const positions = new Set([state.through, ...state.readSequence]);
        for (const sequence of positions) {
          if (Number.isSafeInteger(sequence) && sequence > 0) {
            candidates.push(row.ref.collection("read_positions").doc(String(sequence)));
          }
        }
      }
      eligible.push(row);
    }
    await reader.getAll(...candidates);
    let count = 0;
    for (const row of eligible) {
      try {
        const { c, members } = await authorizeConversation(db, reader, row.ref, uid);
        const state = await requireReadyState(db, reader, row.ref, c, members);
        const i = members.indexOf(uid);
        if (state.incoming[i] > state.read[i]) count++;
      } catch (error) {
        if (error instanceof HttpsError && error.code === "failed-precondition") inconsistent();
        throw error;
      }
    }
    return count;
  });
}

export function isUnreadChatNotice(id: string, data: DocumentData) {
  if (["calendar-v2", "calendar-preview", "learning"].includes(data.source)) return false;
  if (
    !isChatUid(id) ||
    typeof data.kind !== "string" ||
    !data.kind.trim() ||
    !(data.createdAt instanceof Timestamp) ||
    (data.readAt !== undefined && data.readAt !== null && !(data.readAt instanceof Timestamp))
  )
    return inconsistent();
  return data.readAt == null;
}

export async function readActivityCounts(db: Firestore, uid: string, options: Options = {}) {
  if (!isChatUid(uid)) throw new HttpsError("unauthenticated", "Invalid activity subject.");
  const now = options.now ?? (() => performance.now());
  const deadline = now() + (options.deadlineMs ?? 3_500);
  const measurements: Measurements = {};
  const result = await db.runTransaction(
    async (tx) => {
      const reader = new SnapshotReader(tx, deadline, now);
      const actor = await reader.get(db.doc(`profiles/${uid}`));
      if (!eligibleChatProfile(actor.data(), uid)) {
        throw new HttpsError("permission-denied", "Activity is unavailable for this account.");
      }
      const asOfMs = Math.floor(reader.readTime.toMillis());
      await options.afterSubjectRead?.();
      async function measure(
        key: keyof typeof activityLimits,
        count: () => Promise<number>,
      ): Promise<Metric> {
        reader.startMetric(activityLimits[key]);
        try {
          const total = await count();
          measurements[key] = { reads: reader.spent };
          return { state: "ready", count: total };
        } catch (error) {
          if (!(error instanceof MetricUnavailable)) throw error;
          measurements[key] = { reads: reader.spent, reason: error.message };
          return { state: "unavailable" };
        }
      }
      return {
        schemaVersion: 1 as const,
        subjectUid: uid,
        asOfMs,
        actionableIncomingRequests: await measure("requests", () => countRequests(db, reader, uid)),
        unreadConversations: await measure("conversations", () =>
          countConversations(db, reader, uid),
        ),
        unreadNotifications: await measure("notifications", () =>
          reader.scan(
            db.collection(`profiles/${uid}/notifications`),
            async (rows) => rows.filter((row) => isUnreadChatNotice(row.id, row.data())).length,
          ),
        ),
      };
    },
    { readOnly: true },
  );
  options.onMeasure?.(measurements);
  return result;
}

const admissions = new Map<string, { until: number; calls: number }>();
let active = 0;
/** Instance-local limits complement the per-call Firestore budget. No persistent writes. */
export async function admitActivityRead<T>(uid: string, work: () => Promise<T>): Promise<T> {
  const now = Date.now();
  for (const [key, entry] of admissions) if (entry.until <= now) admissions.delete(key);
  const entry = admissions.get(uid) ?? { until: now + 10_000, calls: 0 };
  if (active >= 4 || entry.calls >= 6 || (!admissions.has(uid) && admissions.size >= 512)) {
    throw new HttpsError("resource-exhausted", "Activity refresh limit reached.");
  }
  entry.calls++;
  admissions.set(uid, entry);
  active++;
  try {
    return await work();
  } finally {
    active--;
  }
}
