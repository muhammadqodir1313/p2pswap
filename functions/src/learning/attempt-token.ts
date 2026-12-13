import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { learningBinding, learningError } from "./environment";
import { learningPolicy } from "./publication";

type Ticket = {
  binding: string;
  uid: string;
  generation: string;
  nonce: string;
  courseReleaseId: string;
  digest: string;
  activityId: string;
  activityVersionId: string;
  lessonRevisionId: string;
  evaluatorVersionId: string;
  until: number;
  policy: number;
};

export function learningKeys(active: string | undefined, entries: string | undefined) {
  const unavailable = () => learningError("failed-precondition", "keys");
  if (!active || !entries || entries.length > 512) throw unavailable();
  const keys = new Map<string, Buffer>();
  for (const entry of entries.split(",")) {
    const parts = entry.split(":");
    const [kid, key] = parts;
    if (
      parts.length !== 2 ||
      !/^[a-zA-Z0-9_-]{1,24}$/.test(kid) ||
      !/^[a-f0-9]{64}$/.test(key) ||
      keys.has(kid)
    )
      throw unavailable();
    keys.set(kid, Buffer.from(key, "hex"));
  }
  if (!keys.has(active)) throw unavailable();
  return { active, keys };
}

type Keys = ReturnType<typeof learningKeys>;

const mac = (key: Buffer, domain: string, value: string) =>
  createHmac("sha256", key).update(domain).update("\0").update(value).digest("hex");

export function safeMacEqual(left: unknown, right: string) {
  return (
    typeof left === "string" &&
    /^[a-f0-9]{64}$/.test(left) &&
    timingSafeEqual(Buffer.from(left, "hex"), Buffer.from(right, "hex"))
  );
}

export function signAttempt(issued: Omit<Ticket, "binding" | "policy">, ring: Keys) {
  const ticket = { ...issued, binding: learningBinding, policy: learningPolicy.version };
  const body = Buffer.from(JSON.stringify(ticket)).toString("base64url");
  const signed = `${ring.active}.${body}`;
  return `${signed}.${mac(ring.keys.get(ring.active)!, "attempt-v1", signed)}`;
}

export function readAttempt(token: unknown, uid: string, now: number, ring: Keys) {
  const invalid = () => learningError("invalid-argument", "attempt");
  if (typeof token !== "string" || token.length > 2_048) throw invalid();
  const match = /^([\w-]{1,24})\.([\w-]+)\.([a-f0-9]{64})$/.exec(token);
  if (!match) throw invalid();
  const [, kid, body, signature] = match;
  const key = ring.keys.get(kid);
  if (!key || !safeMacEqual(signature, mac(key, "attempt-v1", `${kid}.${body}`))) throw invalid();
  const ticket = JSON.parse(Buffer.from(body, "base64url").toString()) as Ticket;
  if (ticket.binding !== learningBinding || ticket.policy !== learningPolicy.version)
    throw invalid();
  if (ticket.uid !== uid) throw learningError("permission-denied", "identity");
  requireLiveAttempt(ticket.until, now);
  return { ticket, kid, key };
}

export function requireLiveAttempt(until: number, now: number) {
  if (!Number.isSafeInteger(until) || until <= now)
    throw learningError("failed-precondition", "attempt_expired");
}

export const receiptId = (ticket: Ticket) =>
  createHash("sha256")
    .update(JSON.stringify([ticket.generation, ticket.nonce]))
    .digest("hex");

export const answerMac = (token: string, answer: string | string[], key: Buffer) =>
  mac(key, "answer-v1", JSON.stringify([token, answer]));
