# MVP-1F Demo Identity Update — 2026-11-12

## A. Summary

**PASS**, local identity-label update only. User A: **Aziz Karimov → Abdullajonov Muhammadqodir**. User B: **Madina Rahimova → Baxodirov Javlonbek**. Canonical fixture field order preserves the requested full-name spelling exactly; A's first_name is Abdullajonov and last_name Muhammadqodir, B's first_name Baxodirov and last_name Javlonbek. Emails remain `aziz@peerswap-demo.example.test` and `madina@peerswap-demo.example.test`.

Existing namespace: `demo-peerswap-chat-demoday-final`. Separate new screenshot namespace: `demo-peerswap-chat-demoday-identity`. Both are disposable local demo projects; neither is a real Firebase project. Public beta remains **NO-GO**.

## B. Exact files changed

- `scripts/demo-fixtures.mjs`: canonical current names, label formatting, historical-name allowlist, immutable credential-label resolution and identity preflight validation.
- `scripts/demo-tools.mjs`: resolve current labels from canonical fixtures without rewriting the DPAPI vault.
- `scripts/demo-start.mjs`: canonical `User A/B — <full name>` labels and console summary; existing browser-only/continue/smoke behavior retained.
- `scripts/demo-identity.mjs` (new): explicit confirmed, guarded, backed-up owner-SDK name reconciliation and preservation verification.
- `src/lib/local-demo.ts`: demo-only owner name update without account creation/provisioning; set Auth displayName for newly prepared fixture profiles. Existing provisioning implementation unchanged.
- `package.json`: separate `demo:identity` command. No new dependency.
- `e2e/demoday.browser.mjs`: canonical-name assertions; current-name screenshots default to a new artifact directory, preserving historical evidence.
- `e2e/demo-identity.browser.mjs` (new): existing-account idempotency, credential/UID/history/name checks and mobile layout verification.
- `test/demo.unit.test.mjs`: three focused identity/immutability/rejection tests.
- `docs/DEMO_DAY_RUNBOOK.md`: current names, explicit reconciliation procedure, recovery and current screenshot paths.
- `docs/DEMO_DAY_SCRIPT_UZ.md`: Muhammadqodir/Javlonbek in the existing Uzbek pitch sequence.
- `docs/MVP_1F_IMPLEMENTATION.md`: dated clarification only; original execution results retained.
- `docs/MVP_1F_ENVIRONMENT_AUDIT.md`: dated clarification only; original audit retained.
- `docs/MVP_1F_DEMO_IDENTITY_UPDATE.md` (new): this report.

`scripts/demo-prepare.mjs`, `scripts/demo-check.mjs` and `scripts/demo-credentials.mjs` were inspected; their current labels now come through canonical fixtures/credential resolution without duplicate identity definitions. Normal preparation still refuses prior request history or mismatched profiles and never silently reconciles existing users.

Generated, Git-ignored evidence: `e2e/artifacts/demoday-identity-update/` contains six new journey PNGs, certification.json, existing-A.png, existing-B.png, existing-mobile.png, reconciliation-initial.json and the latest reconciliation.json. Original `e2e/artifacts/demoday/` evidence was not overwritten. No secret material is included in these reports/images.

## C. Existing account reconciliation

The operator explicitly confirmed reconciliation of only the two synthetic identities in `demo-peerswap-chat-demoday-final` through the clarification prompt. The executed command was:

```powershell
$env:DEMO_PROJECT='demo-peerswap-chat-demoday-final'
node scripts/demo-identity.mjs --confirm=demo-peerswap-chat-demoday-final
```

Node 24.22.2 was selected using the installed runtime path in DEMO_DAY_RUNBOOK.md. Connections were verified on loopback: Auth 9297, Firestore 8287, Functions 5287, frontend 3000; database `(default)` is the deliberately isolated emulator database. Production named-database configuration was unchanged.

Preflight resolved both exact emails, required exactly two Auth users, verified profile document ID and profile.id against Auth UID, rejected disabled/unknown identities or unexpected names, and checked existing skills/languages/proficiency against the canonical fixture. Existing Auth names were either missing or approved old/current names. Both identities were validated before any name write.

A validated existing backup was taken before updates. Only `profiles/{uid}.first_name`, `.last_name` and owner Auth `displayName` changed. Ordinary profile writes used signed-in owner Web SDK calls and unchanged Rules. Auth updates used each authenticated owner's updateProfile; no Admin update was necessary. No account creation, provisioning, credential regeneration, migration or reset occurred during reconciliation.

Backups and the unchanged DPAPI vault remain outside the repository. Both namespaces were exported before any owned emulator-process shutdown; original state was subsequently imported and checked. No unrelated emulator was reset or stopped.

## D. Data preservation

The reconciliation took recursive snapshots of **all 38 existing Firestore documents**, excluding only the two permitted profile name fields. Exact before/after comparisons passed. This covers the existing request, conversation, five historical messages, timestamps, sender/recipient IDs, message projections, read state, operation records, profile skills/language/proficiency, financial fields and any existing ledger data. No historical text/name snapshot was rewritten.

Protected Auth identity fields and UIDs compared equal before/after. The encrypted credential-vault bytes compared equal. Both original passwords then signed in successfully through the actual login UI; no password/hash was printed. Authentication naturally updates operational sign-in metadata; this is not password or identity recreation. Initial financial allocation/provisioning history was not changed.

The separate browser regression verified historical messages as they actually existed, including repeated text if present, rather than assuming the historical certification's three-message fixture still described the current namespace. Both accounts saw their peer's new name in the header and conversation row. Full non-name Firestore/credential snapshot comparison also passed after these browser checks.

The chat name source is `src/components/chat/data.ts:readChatPeer`, which reads first_name/last_name from the peer profile with an account-scoped query cache. Discovery/profile and chat therefore show current profile names. A reload/fresh session avoids an already-open query's normal cache interval. A recursive read-only scan of the existing namespace found no fields containing either previous full display name. No denormalized-name repair was required, and no historical snapshots were edited. Previously opened launcher title badges are static; relaunch them for updated badges.

## E. Demo artifacts and operations

Launcher labels are exactly:

- `User A — Abdullajonov Muhammadqodir`
- `User B — Baxodirov Javlonbek`

All six new screenshots were produced by the full externally restricted journey in the **new** `demo-peerswap-chat-demoday-identity` namespace: 01-discover.png, 02-partner.png, 03-request.png, 04-notification.png, 05-accepted.png, 06-realtime.png. This left the original accepted conversation untouched. New screenshots are separate evidence, not replacements for the prior MVP-1F execution.

The original namespace is restored on port 3000 for continuation. Health correctly warns of an existing accepted conversation. Do not run clean-request certification/preparation against it; use continuation or an explicitly new namespace.

## F. Commands and newly executed results

Use the installed Node 24 PATH from the runbook; Functions regression uses installed Node 22. No package installation occurred.

| Command | Final result |
|---|---|
| `npm run test:unit` | 57 passed, 0 failed/skipped (three new identity cases) |
| Node 22 `scripts/test-chat-consent.mjs` | 54 passed, 0 failed/skipped on dedicated local 8187 with its own fresh demo project |
| `DEMO_PROJECT=...-final node --test --test-reporter=tap e2e/demo-identity.browser.mjs` | 2 passed, 0 failed/skipped; existing reconciliation idempotency and actual login/history/current-name/mobile checks |
| `DEMO_PROJECT=...-identity node --test --test-reporter=tap e2e/demoday.browser.mjs` | 1 passed, 0 failed/skipped; new full request/accept/realtime/read/refresh/financial-isolation journey and six screenshots |
| `demo:start --browser-only --continue --smoke` | Passed headed A/B sign-in, exact canonical labels and closing A without signing B out |
| `demo:check` | All service/binding/profile/block/financial checks PASS; expected continuation WARNING |
| Explicit reconciliation, then repeated reconciliation | Passed; repeated operations report no profile/Auth name changes; all protected data unchanged |
| `npm run typecheck` | Passed after correcting index-signature access in the new helper |
| Focused ESLint below | Passed |
| `npm run build` | Passed locally; not deployed |

The table's environment notation is descriptive: set `$env:DEMO_PROJECT` in PowerShell, not POSIX inline syntax. Focused lint command:

```powershell
node node_modules/eslint/bin/eslint.js scripts/demo-*.mjs src/lib/local-demo.ts test/demo.unit.test.mjs e2e/demoday.browser.mjs e2e/demo-identity.browser.mjs
```

**114 unique test cases** (57 unit + 54 emulator + 3 browser), not repeated-run totals or assertion counts. Operational smoke/health/reconciliation checks are not added to that count. Intermediate failures are not passing results: the first TypeScript check found index-signature access errors, corrected; an early browser assertion incorrectly expected three messages, corrected to preserve/verify actual history. An initial concurrent test invocation failed before useful final reporting and was stopped; the final serial runs and explicit command passed. No authorization or gates were weakened to resolve failures.

## G. Remaining issues and recovery

No identity-update acceptance blocker remains. Original unopened/historical screenshots and dated reports intentionally retain old names. The immutable credential vault also retains historical label metadata; only the in-memory display view changes. That is intentional preservation, not a stale runtime name.

If a future preflight fails, stop without changes. If a partial owner operation fails, the command prints exact current first_name/last_name/displayName fields and completed users. Review the saved snapshot and rerun only the confirmed name command after fixing the cause; old/current names are accepted for safe retries. Never restore a whole old database over newer messages just to reverse a label. Unexpected names require manual review, not an expanded allowlist or automatic overwrite.

Browser external traffic was blocked and recorded; whole-machine offline operation and physical mobile-device behavior remain unverified. No new public-beta, financial or other MVP work was started. Public beta remains NO-GO under the existing release gates.

## H. Safety and readiness

**Demo Day identity readiness: PASS.** No staging/production access, remote policies, Firestore Rules edits, financial/provisioning logic changes, account recreation, destructive reset, historical message edit/delete, deployment, commit or push occurred. All existing user data outside the designated local synthetic identities was untouched. Stop after this update.
