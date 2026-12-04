# Historical calendar read-only audit and recovery runbook

Date: 2026-11-02. This is a procedure, not authorization to access a live service. No production query, export, backup, migration or restore was executed. Use together with [the migration proposal](HISTORICAL_CALENDAR_MIGRATION_PROPOSAL.md).

## Approval boundary

The current authorized phase ends at local synthetic-data validation. Stop before any live-environment action and obtain explicit approval naming the project, database, operator, read scope, retention, cost and destination. The configured candidate is project `beaming-multiplexer-qsmzh`, database `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`; do not infer that it is the correct live environment from its name. No default-database fallback is acceptable in the future audit.

An owner should provide an approved offline dataset. Keep raw exports, account identifiers, balances and credentials outside this repository and browser artifacts. Do not paste records into chat or commit them. The local auditor uses no Firebase SDK and does not require credentials.

## Future owner-operated acquisition, requiring approval

1. Confirm project and **named database** independently, capture database location, deployed rule version and the application/backend database configuration. Use least-privilege read-only access for record inspection; never grant write privileges merely to audit data. Managed export/backup operations require separately approved service/bucket permissions and create backup objects even though they do not change source documents.
2. Choose and document a consistent capture method. An ordinary paginated export while writes continue is not automatically a consistent cross-collection snapshot. Establish an approved maintenance/write-quiescence window, or use a supported point-in-time method after confirming availability and retention. Scheduled writers must be accounted for. Do not assume PITR or managed backups are enabled.
3. Capture `calendar_slots`, all `point_transactions` needed to detect conflicting markers, relevant profile balances and available administrative adjustments/audit evidence. Include cancelled/open/active/completed slots; filtering only completed slots misses dangerous legacy attendance. Preserve actual document IDs from Firestore metadata, full paths and any available update times. Preserve nested message history in the backup if recovery scope includes it; the classifier does not need chat content.
4. Store the raw capture encrypted in an access-restricted location. Record source project/database, read/snapshot time, operator/tool version, collection/document counts, collection scope, filters, pagination completion, errors, file sizes and SHA-256 hashes. Mark partial or inconsistent captures **inconclusive**, never clean. Firestore managed exports are not the classifier's JSON format and require a reviewed offline conversion. Consult [Firebase export/import documentation](https://firebase.google.com/docs/firestore/manage-data/export-import).
5. Produce the normalized local JSON described in the proposal, overwriting any mutable document `id` field with its authoritative metadata ID. Preserve original values/types and missing fields; do not coerce strings to booleans, infer roles/costs or invent settlement records. Keep the provenance manifest and normalization script/version with the dataset outside Git.

## Authorized offline execution

These commands read local files only. Replace the example path with an explicitly approved file outside the checkout. Hash and report destinations must also remain outside Git.

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath 'C:\approved-audit\calendar-normalized.json'
node scripts/audit-calendar-records.mjs 'C:\approved-audit\calendar-normalized.json' > 'C:\approved-audit\calendar-classification.json'
Get-FileHash -Algorithm SHA256 -LiteralPath 'C:\approved-audit\calendar-normalized.json'
```

Use root Node 24.22.2. Compare hashes before/after and inspect input completeness/errors. Exit 0 means classification ran, **not** that records are safe or a migration is authorized. `automaticMigrationSafe` always remains false. Review `requiresReview`, every reason and `orphanLedgerIds`; the summary slot count alone omits orphan-ledger risk. Preserve the full machine report with restricted access; publish only approved aggregates.

## Triage and settlement hazards

| Signal | Required review before release |
| --- | --- |
| Completed without canonical ledger | Determine whether a transfer occurred elsewhere. Never automatically retrocharge. The current callable refuses these completed records. |
| Active slot with historical attendance | Establish consent provenance; a later confirmation could use an old client-written flag. Approve re-confirmation/hold policy before release. |
| Random/noncanonical ledger ID | A previous transfer may not protect against a subsequent runtime transfer. Reconcile evidence before creating any marker or changing state. |
| `canonical_ledger_session_mismatch` | Runtime checks `calendar_<slotId>` existence before validating payload. A marker naming another slot may suppress a legitimate transfer; investigate both slots and balances. Do not blindly delete or duplicate the marker. |
| `invalid_attendance_flags` | Missing flags or truthy strings are not equivalent to boolean confirmation. Never certify them through coercion. |
| Multiple ledgers, wrong type/amount/roles, ledger/state conflict | Establish actual movements and administrative provenance; duplicate bookkeeping alone does not prove duplicate debits. |
| Orphan ledger, duplicate IDs, invalid participants/costs/status | Verify snapshot completeness and identity first, then booking and economy policy. Personal slots are zero-cost and have no partner. |

Even a syntactically consistent record is not independent proof of balance conservation. The classifier does not reconcile starting balances, all non-calendar movements, historical admin writes or real-world attendance. Any financial conclusion requires that broader evidence. Production counts and affected IDs remain unknown until an approved capture exists.

## Backup, rollback and recovery strategy

Before a future release, approve a restore-tested backup of the exact named database and the relevant Auth/admin-claim configuration, deployed rules/index definitions, Functions/frontend immutable artifacts, environment variable **names** and secured secret versions. Credentials belong in a secret manager, not Git. Define an owner, recovery point/time objectives, verification criteria and a retention policy before executing a backup. Back up dependencies/lockfiles and record artifact hashes and target region.

Rehearse recovery in an isolated approved environment. Emulator fixtures validate code and rules but do not prove a managed production backup is restorable. Never import a backup into a live database as an ad hoc rollback. Confirm import/restore overwrite behavior, named target, index handling and post-snapshot writes through a separately approved recovery plan.

For application rollback, close traffic/write paths through an approved maintenance mechanism and account for scheduled writers. Keep the new strict rules and compatible settlement callables; roll forward or use a known compatible frontend. An old client that writes attendance directly is not a safe fallback. Do not re-enable permissive rules to make it work.

For a suspected financial defect, preserve evidence and stop new settlements through approved operational controls. Do not restore old profile balances or ledger snapshots while later transactions exist. Reconcile post-snapshot movements and approve compensating entries individually; retain original ledger history. Any migration, marker repair, compensating transfer, backup creation or restore requires a separate explicit approval and reviewable plan.

Reopen only after balances/ledger conservation, idempotency, user consent, Auth authorization and rules enforcement are verified. Record who approved the decision and unresolved exceptions. This stage supplies no migration or live-access tool.
