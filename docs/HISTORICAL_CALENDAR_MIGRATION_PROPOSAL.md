# Historical calendar audit and migration proposal

Status: proposal only. No production connection, export, migration or financial adjustment has been performed.

## Scope and authoritative inputs

The current calendar model uses `owner_id`, `partner_id`, `kind`, `peerpoint_cost`, `status`, `owner_done` and `partner_done`. Server settlement transfers one PeerPoint for teach/learn slots and writes `point_transactions/calendar_<slotId>` with `type: calendar_session`. The runtime checks that deterministic document ID for idempotency. A legacy random-ID ledger record is not an equivalent runtime marker.

The production candidate project/database pair is the one explicitly configured in `.firebaserc`, `firebase.json` and `firebase-applet-config.json`. Its live existence, deployed rules and historical contents are not verified by this proposal. An authorized owner must confirm the environment separately.

For a future approved read-only export, capture calendar slots, point transactions, relevant profile balances, and available adjustment/audit evidence at a consistent time. Record the source project, database, capture time, exporter identity/version, document counts and SHA-256 file hashes. Export document IDs from Firestore metadata, not a mutable `id` field inside a document. Keep personal data and the raw export outside Git. The agent must receive an expressly approved local export before reviewing actual production records.

Normalize the calendar/ledger subset into the existing offline tool's input:

```json
{
  "slots": [
    {
      "id": "slot_example",
      "owner_id": "teacher",
      "partner_id": "learner",
      "kind": "teach",
      "peerpoint_cost": 1,
      "status": "completed",
      "owner_done": true,
      "partner_done": true
    }
  ],
  "transactions": [
    {
      "id": "calendar_slot_example",
      "session_id": "slot_example",
      "learner_id": "learner",
      "teacher_id": "teacher",
      "points": 1,
      "type": "calendar_session"
    }
  ]
}
```

Run `npm run audit:calendar -- <explicit-local-file.json>`. The tool imports no database SDK, makes no network calls, never writes input records, and always reports `automaticMigrationSafe: false`. The checked-in fixture is synthetic: four records, three review candidates. Those counts are not production statistics.

## Record classification and proposed disposition

| Classification                                                                                                       | Risk                                                                                                               | Proposed action, requiring separate approval before writes                                                                                                                                                          |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Completed, canonical ledger, matching roles/amount and both flags                                                    | Consistent with the new flow; not independent proof of historic balance changes                                    | Retain. Reconcile against approved balance/adjustment evidence before certifying history.                                                                                                                           |
| Completed without a ledger                                                                                           | Transfer may be missing, or may have happened outside the current ledger                                           | Manual review. Never automatically debit a learner retroactively. Current runtime already refuses to charge these records again.                                                                                    |
| Active slot with one/both historical confirmation flags                                                              | Old clients could have written attendance; another confirmation may settle without trusted prior consent           | Hold the affected slot from rollout until provenance is reviewed. Propose an owner-approved reset/re-confirmation process. Preserve original evidence.                                                              |
| Noncanonical/random/missing ledger document ID or unknown ledger type                                                | A genuine old transfer may not prevent future runtime settlement; a foreign ledger entry may also be misattributed | Verify whether a transfer actually occurred. Do not create a second financial transfer. If a migration marker is needed, propose its schema and runtime/auditor handling in a separately approved code/data change. |
| Multiple ledger records for a slot                                                                                   | Could represent duplicate transfers or duplicate bookkeeping                                                       | Reconcile document identity, timestamps, original transactions and balance evidence. Never refund/debit merely from ledger count.                                                                                   |
| Ledger exists but slot is active/cancelled or confirmations conflict                                                 | State/idempotency conflict; risk of duplicate settlement or a misleading settled result                            | Quarantine for manual reconciliation. Approve a state repair only after confirming the original transfer; no implicit money movement.                                                                               |
| Calendar ledger refers to no exported slot                                                                           | Incomplete export or orphan history                                                                                | Confirm snapshot completeness and source database first; recover evidence rather than deleting the ledger.                                                                                                          |
| Old status such as joined, invalid IDs, duplicate IDs in an export, missing partner, self-pairing, invalid kind/cost | Current server may refuse completion, or historical direction/cost may be ambiguous                                | Review export quality and booking evidence. Define an explicit mapping only after business approval. Personal slots must remain zero-cost with no exchange partner.                                                 |

## Conditional migration execution plan

1. Obtain separate approval for the dataset, field-level proposal, financial policy and execution window. No destructive migration is authorized by this stage.
2. Review the read-only report. Attach each proposed record change to its original hash and evidence; distinguish bookkeeping repair from actual financial adjustments.
3. Rehearse the exact proposal against a copy in `demo-peerswap`, using the named-database rule configuration and concurrent/duplicate settlement regressions. Do not use production credentials in rehearsal.
4. Take an owner-approved backup and establish a maintenance window before any future execution. Record expected preconditions so a changed source record causes an abort.
5. Use a separately reviewed, resumable migration with a durable run ID, per-record provenance, idempotent writes, and an explicit rollback/compensation policy. Define and approve any new marker/archive schema before implementation. Do not rewrite or delete original financial evidence.
6. Re-audit after a future approved migration and verify profile/ledger conservation against the established baseline and documented adjustments. Counts alone cannot prove money movement.
7. Reopen calendar actions only after trusted confirmation and idempotency policies are satisfied. Preserve strict rules during any rollback; use maintenance or roll-forward rather than restoring client-controlled settlement.

No migration code is included. Production inventory, the number of affected records, and any required financial corrections remain unknown until an approved offline dataset exists.
