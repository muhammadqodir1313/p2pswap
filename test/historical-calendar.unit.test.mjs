import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { auditCalendarRecords } from "../scripts/audit-calendar-records.mjs";

const base = {
  id: "slot_example",
  owner_id: "teacher",
  partner_id: "learner",
  kind: "teach",
  peerpoint_cost: 1,
  owner_done: false,
  partner_done: false,
  status: "requested",
};
const entry = {
  id: `calendar_${base.id}`,
  type: "calendar_session",
  session_id: base.id,
  learner_id: "learner",
  teacher_id: "teacher",
  points: 1,
};
const audit = (slot = base, transactions = []) =>
  auditCalendarRecords({ slots: [slot], transactions });
describe("offline historical calendar classification", () => {
  it("flags completed records without charging or claiming a safe automatic migration", () => {
    const result = audit({ ...base, status: "completed" });
    assert.equal(result.requiresReview, 1);
    assert.equal(result.automaticMigrationSafe, false);
    assert.deepEqual(result.records[0].reasons, ["completed_without_trusted_ledger"]);
  });
  it("flags untrusted historical attendance on active slots", () => {
    assert.ok(
      audit({ ...base, owner_done: true }).records[0].reasons.includes(
        "legacy_attendance_requires_provenance",
      ),
    );
  });
  it("recognizes a consistent settled record", () => {
    assert.equal(
      audit({ ...base, status: "completed", owner_done: true, partner_done: true }, [entry])
        .requiresReview,
      0,
    );
  });
  it("flags duplicate ledgers, mismatched amounts and state conflicts", () => {
    const reasons = audit(base, [entry, { ...entry, points: 10 }]).records[0].reasons;
    for (const expected of [
      "duplicate_settlement_records",
      "ledger_status_conflict",
      "ledger_role_or_amount_conflict",
    ])
      assert.ok(reasons.includes(expected));
  });
  it("flags legacy status, role and cost formats", () => {
    const reasons = audit({
      ...base,
      status: "joined",
      partner_id: "teacher",
      peerpoint_cost: undefined,
    }).records[0].reasons;
    assert.ok(reasons.includes("legacy_or_unknown_status"));
    assert.ok(reasons.includes("invalid_participants"));
    assert.ok(reasons.includes("invalid_or_legacy_kind_cost"));
  });
  it("preserves inputs and handles zero-cost personal records", () => {
    const input = structuredClone(base);
    audit(input);
    assert.deepEqual(input, base);
    assert.equal(
      audit({ ...base, partner_id: null, kind: "personal", peerpoint_cost: 0, status: "completed" })
        .requiresReview,
      0,
    );
  });
  it("does not mistake a legacy random ledger ID for the runtime idempotency marker", () => {
    const result = audit({ ...base, status: "completed", owner_done: true, partner_done: true }, [
      { ...entry, id: "old_random_id", type: "legacy" },
    ]);
    assert.ok(result.records[0].reasons.includes("noncanonical_or_missing_ledger_id"));
    assert.ok(result.records[0].reasons.includes("unverified_ledger_type"));
  });
  it("reports orphan calendar ledgers and duplicate slot identities in an export", () => {
    const result = auditCalendarRecords({
      slots: [base, { ...base }],
      transactions: [{ ...entry, id: "calendar_missing", session_id: "missing" }],
    });
    assert.deepEqual(result.orphanLedgerIds, ["calendar_missing"]);
    assert.ok(result.records.every((r) => r.reasons.includes("duplicate_slot_ids_in_export")));
  });
  it("flags invalid document IDs and impossible booking participants", () => {
    assert.ok(audit({ ...base, id: "bad/id" }).records[0].reasons.includes("invalid_document_id"));
    assert.ok(
      audit({ ...base, partner_id: null }).records[0].reasons.includes(
        "booked_slot_missing_partner",
      ),
    );
    assert.ok(
      audit({ ...base, kind: "personal", peerpoint_cost: 0 }).records[0].reasons.includes(
        "personal_slot_has_partner",
      ),
    );
  });
  it("refuses malformed export entries rather than treating them as safe", () => {
    assert.throws(
      () => auditCalendarRecords({ slots: [null], transactions: [] }),
      /must be objects/,
    );
  });
  it("flags canonical marker collisions even when the ledger payload names a different slot", () => {
    const result = audit(base, [{ ...entry, session_id: "different_slot" }]);
    assert.ok(result.records[0].reasons.includes("canonical_ledger_session_mismatch"));
    assert.deepEqual(result.orphanLedgerIds, [entry.id]);
  });
  it("does not certify truthy legacy strings or missing attendance flags as valid booleans", () => {
    for (const owner_done of ["true", 1, undefined]) {
      const result = audit({ ...base, status: "completed", owner_done, partner_done: true }, [
        entry,
      ]);
      assert.equal(result.requiresReview, 1);
      assert.ok(result.records[0].reasons.includes("invalid_attendance_flags"));
    }
  });
});
