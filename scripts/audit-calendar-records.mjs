import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

/** Pure offline classification. This module imports no database SDK and never writes records. */
export function auditCalendarRecords({ slots, transactions }) {
  if (!Array.isArray(slots) || !Array.isArray(transactions)) {
    throw new Error("Expected local JSON with slots[] and transactions[].");
  }
  if (
    [...slots, ...transactions].some(
      (record) => !record || typeof record !== "object" || Array.isArray(record),
    )
  ) {
    throw new Error("Audit records must be objects; malformed exports require manual review.");
  }
  const slotIds = new Set(slots.map((slot) => slot.id));
  const idCounts = new Map();
  const ledgerBySession = new Map();
  const ledgerById = new Map();
  for (const slot of slots) idCounts.set(slot.id, (idCounts.get(slot.id) ?? 0) + 1);
  for (const entry of transactions) {
    const group = ledgerBySession.get(entry.session_id) ?? [];
    group.push(entry);
    ledgerBySession.set(entry.session_id, group);
    const byId = ledgerById.get(entry.id) ?? [];
    byId.push(entry);
    ledgerById.set(entry.id, byId);
  }
  const records = slots.map((slot) => {
    const entries = ledgerBySession.get(slot.id) ?? [];
    const reasons = [];
    if (typeof slot.owner_done !== "boolean" || typeof slot.partner_done !== "boolean")
      reasons.push("invalid_attendance_flags");
    // Runtime checks this document ID before inspecting its payload. Grouping only
    // by session_id would miss a marker that incorrectly refers to another slot.
    if ((ledgerById.get(`calendar_${slot.id}`) ?? []).some((entry) => entry.session_id !== slot.id))
      reasons.push("canonical_ledger_session_mismatch");
    if (typeof slot.id !== "string" || !/^[a-zA-Z0-9_-]{1,128}$/.test(slot.id))
      reasons.push("invalid_document_id");
    if (idCounts.get(slot.id) > 1) reasons.push("duplicate_slot_ids_in_export");
    const personal = slot.kind === "personal";
    if (personal && slot.partner_id !== null) reasons.push("personal_slot_has_partner");
    if (
      !personal &&
      ["requested", "confirmed", "in_progress", "completed"].includes(slot.status) &&
      !slot.partner_id
    )
      reasons.push("booked_slot_missing_partner");
    const validMembers =
      typeof slot.owner_id === "string" &&
      slot.owner_id.length > 0 &&
      (slot.partner_id === null ||
        (typeof slot.partner_id === "string" &&
          slot.partner_id.length > 0 &&
          slot.partner_id !== slot.owner_id));
    if (!validMembers) reasons.push("invalid_participants");
    if (
      !["teach", "learn", "personal"].includes(slot.kind) ||
      slot.peerpoint_cost !== (personal ? 0 : 1)
    ) {
      reasons.push("invalid_or_legacy_kind_cost");
    }
    if (
      !["open", "requested", "confirmed", "in_progress", "completed", "cancelled"].includes(
        slot.status,
      )
    ) {
      reasons.push("legacy_or_unknown_status");
    }
    if (slot.status === "completed" && !personal && entries.length === 0) {
      reasons.push("completed_without_trusted_ledger");
    }
    if (slot.status !== "completed" && (slot.owner_done === true || slot.partner_done === true)) {
      reasons.push("legacy_attendance_requires_provenance");
    }
    if (entries.length > 1) reasons.push("duplicate_settlement_records");
    // The runtime only treats calendar_<slotId> as its idempotency marker.
    // A random/legacy ledger ID cannot safely be assumed to prevent a later transfer.
    if (entries.some((entry) => entry.id !== `calendar_${slot.id}`))
      reasons.push("noncanonical_or_missing_ledger_id");
    if (entries.some((entry) => entry.type !== "calendar_session"))
      reasons.push("unverified_ledger_type");
    if (entries.length && slot.status !== "completed") reasons.push("ledger_status_conflict");
    const learner = slot.kind === "teach" ? slot.partner_id : slot.owner_id;
    const teacher = slot.kind === "teach" ? slot.owner_id : slot.partner_id;
    if (
      entries.some(
        (entry) =>
          entry.points !== 1 || entry.learner_id !== learner || entry.teacher_id !== teacher,
      )
    ) {
      reasons.push("ledger_role_or_amount_conflict");
    }
    if (slot.status === "completed" && entries.length && (!slot.owner_done || !slot.partner_done)) {
      reasons.push("ledger_attendance_conflict");
    }
    return { id: slot.id, requiresReview: reasons.length > 0, reasons };
  });
  return {
    source: "local-file-only",
    productionAccessed: false,
    automaticMigrationSafe: false,
    total: records.length,
    requiresReview: records.filter((r) => r.requiresReview).length,
    orphanLedgerIds: transactions
      .filter((entry) => entry.type === "calendar_session" && !slotIds.has(entry.session_id))
      .map((entry) => entry.id ?? "missing-document-id"),
    records,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (!file || /^https?:/i.test(file)) throw new Error("Supply an explicit local JSON file path.");
  const result = auditCalendarRecords(JSON.parse(await readFile(file, "utf8")));
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}
