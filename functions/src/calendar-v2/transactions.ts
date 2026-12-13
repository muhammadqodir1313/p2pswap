import type { CallableRequest } from "firebase-functions/v2/https";
import { Timestamp, type Firestore, type Transaction } from "firebase-admin/firestore";
import { hash } from "../chat-keys";
import { context, eligibleProfile, teachableSkill, type Context } from "./access";
import { PATHS, POLICY, type Operation, type WritePlan, type Receipt } from "./contracts";
import {
  fail,
  identifier,
  interval,
  milliseconds,
  record,
  requestInput,
  withinHorizon,
} from "./validation";

type Environment = Record<string, string | undefined>;
export function requireFoundationEnvironment(db: Firestore, env: Environment = process.env) {
  const expectedDatabase = env.FIRESTORE_DATABASE_ID ?? "(default)";
  if (
    env.CALENDAR_V2_FOUNDATION_EMULATOR_ENABLED !== "true" ||
    !/^demo-peerswap-calendar-v2-[a-z0-9-]+$/.test(env.GCLOUD_PROJECT ?? "") ||
    !/^(127\.0\.0\.1|localhost):\d+$/.test(env.FIRESTORE_EMULATOR_HOST ?? "") ||
    (db as Firestore & { readonly projectId?: string }).projectId !== env.GCLOUD_PROJECT ||
    !/^(\(default\)|[a-z][a-z0-9-]{3,62})$/.test(expectedDatabase) ||
    db.databaseId !== expectedDatabase
  )
    fail("calendar-foundation-closed");
}

const limited = new Set<Operation>(["book", "cancel", "propose", "accept", "reject"]);
export async function prepareRateLimit(
  tx: Transaction,
  db: Firestore,
  ctx: Context,
  operation: Operation,
): Promise<WritePlan> {
  if (!limited.has(operation)) return () => {};
  const ref = db.collection(PATHS.limits(ctx.uid)).doc("mutations");
  const snap = await tx.get(ref);
  const times: unknown = snap.exists ? snap.get("times") : [];
  if (
    !Array.isArray(times) ||
    times.length > POLICY.mutationsPerMinute ||
    times.some((t) => !Number.isSafeInteger(t) || t < 0 || t > ctx.now) ||
    (snap.exists && (snap.get("schemaVersion") !== 2 || snap.get("uid") !== ctx.uid))
  )
    fail("invalid-rate-state");
  const recent = (times as number[]).filter((t) => t > ctx.now - 60_000);
  if (recent.length >= POLICY.mutationsPerMinute) fail("mutation-rate-limit", "resource-exhausted");
  return () =>
    tx.set(ref, { schemaVersion: 2, uid: ctx.uid, times: [...recent, ctx.now], updatedAt: ctx.at });
}

type OpenEntry = { slotId: string; startsAt: Timestamp; endsAt: Timestamp };
/** Authoritative index document, not a query/count vulnerable to competing creations. */
export async function prepareOpenSlots(
  tx: Transaction,
  db: Firestore,
  ctx: Context,
  remove: string[],
  add: OpenEntry[],
): Promise<WritePlan> {
  const ref = db.collection(PATHS.limits(ctx.uid)).doc("open_slots");
  const snap = await tx.get(ref);
  const raw: unknown = snap.exists ? snap.get("entries") : [];
  if (
    !Array.isArray(raw) ||
    raw.length > POLICY.openSlots ||
    (snap.exists && (snap.get("uid") !== ctx.uid || snap.get("schemaVersion") !== 2))
  )
    fail("invalid-slot-limit-state");
  const entries = raw as OpenEntry[];
  for (const e of entries) {
    identifier(e.slotId);
    interval(e);
  }
  if (
    new Set(entries.map((e) => e.slotId)).size !== entries.length ||
    new Set(remove).size !== remove.length ||
    new Set(add.map((e) => e.slotId)).size !== add.length
  )
    fail("duplicate-slot-limit-state");
  remove.forEach(identifier);
  for (const e of add) {
    identifier(e.slotId);
    withinHorizon(e, ctx.now);
  }
  const next = entries.filter(
    (e) => milliseconds(e.startsAt) > ctx.now && !remove.includes(e.slotId),
  );
  if (add.some((e) => next.some((v) => v.slotId === e.slotId))) fail("duplicate-slot");
  next.push(...add);
  if (next.length > POLICY.openSlots) fail("open-slot-limit", "resource-exhausted");
  return () => tx.set(ref, { schemaVersion: 2, uid: ctx.uid, entries: next, updatedAt: ctx.at });
}

export type Preparation = { result: Record<string, unknown>; writes: WritePlan[] };
export type FoundationOptions = { env?: Environment; clock?: () => number };
function jsonResult(value: unknown, depth = 0): void {
  if (depth > 8) fail("invalid-result");
  if (value === null || typeof value === "string" || typeof value === "boolean") return;
  if (typeof value === "number" && Number.isFinite(value)) return;
  if (Array.isArray(value)) {
    value.forEach((v) => jsonResult(v, depth + 1));
    return;
  }
  if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
    Object.values(value).forEach((v) => jsonResult(v, depth + 1));
    return;
  }
  fail("invalid-result");
}
/** Trusted, emulator-only transaction harness. NOT an onCall export or booking workflow.
 * Prepare must only read and return write plans. Effects occur after all reads.
 * request.auth must come from onCall verification in any future production wrapper.
 */
export async function runFoundationTransaction(
  db: Firestore,
  request: Pick<CallableRequest, "auth" | "data">,
  operation: Operation,
  prepare: (tx: Transaction, ctx: Context, input: Record<string, unknown>) => Promise<Preparation>,
  options: FoundationOptions = {},
) {
  requireFoundationEnvironment(db, options.env);
  const actor = context(request.auth, options.clock);
  const parsed = requestInput(operation, request.data);
  const payloadHash = hash([operation, parsed.input]);
  const ref = db
    .collection(PATHS.receipts(actor.uid))
    .doc(hash([operation, parsed.clientRequestId]));
  return db.runTransaction(async (tx) => {
    const ctx = context(request.auth, options.clock);
    const [receipt, profile] = await tx.getAll(ref, db.doc(`profiles/${ctx.uid}`));
    const actorProfile = eligibleProfile(
      profile.data(),
      ctx.uid,
      operation === "createSlot" || operation === "book",
    );
    if (receipt.exists) {
      const stored = receipt.data() as Receipt;
      if (
        stored.schemaVersion !== 2 ||
        stored.uid !== ctx.uid ||
        stored.operation !== operation ||
        stored.payloadHash !== payloadHash
      )
        fail("request-id-reused", "invalid-argument");
      milliseconds(stored.createdAt);
      if (!stored.result || typeof stored.result !== "object" || Array.isArray(stored.result))
        fail("invalid-receipt");
      return stored.result;
    }
    if (operation === "createSlot") teachableSkill(actorProfile, parsed.input.skill);
    if (operation === "createSlot" || operation === "propose")
      withinHorizon(
        {
          startsAt: Timestamp.fromDate(new Date(parsed.input.startsAt as string)),
          endsAt: Timestamp.fromDate(new Date(parsed.input.endsAt as string)),
        },
        ctx.now,
      );
    const rate = await prepareRateLimit(tx, db, ctx, operation);
    const prepared = await prepare(tx, ctx, parsed.input);
    // Limit receipt size and require a plain JSON result (no undefined/NaN/functions).
    const result = record(prepared.result, Object.keys(prepared.result));
    jsonResult(result);
    const serialized = JSON.stringify(result);
    if (serialized.length > 8192 || JSON.stringify(JSON.parse(serialized)) !== serialized)
      fail("invalid-result");
    rate();
    for (const write of prepared.writes) write();
    tx.create(ref, {
      schemaVersion: 2,
      uid: ctx.uid,
      operation,
      payloadHash,
      result,
      createdAt: ctx.at,
    } satisfies Receipt);
    return result;
  });
}
