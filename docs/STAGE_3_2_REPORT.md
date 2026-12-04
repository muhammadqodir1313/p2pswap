# PeerSwap Stage 3.2 — Stabilization verification report

Date: 2026-11-02 (Asia/Tashkent).

Status: implementation and local verification completed. No commit, push, deployment, production database access, or migration was performed.

## Git and environment

- Initial branch: `main`; working tree was clean.
- Working branch: `fix/stage-3-2-stabilization`.
- Base and current HEAD: `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e`.
- New commits: none. All work is uncommitted for review.
- Host Node was `v26.13.0`. Verification used a separate local `v22.23.4` installation; npm was `11.20.0`. The system Node installation was not changed.
- Both npm manifests and lockfiles were inspected. The root lockfile lacked the already-declared i18n packages. It now includes them and the Firebase rules test dependency. No previously locked package version was changed. npm also normalized optional platform-package metadata.
- Root and functions dependencies were installed using npm. Firebase Tools `14.27.0` and Temurin JRE `21.0.13` were installed in temporary tooling directories for emulator verification.

## Baseline recorded before source fixes

Commands were run with Node 22.23.4 after dependency preparation, before editing application/backend source.

| Command                                    | Exit | Exact outcome                                                                                                      |
| ------------------------------------------ | ---- | ------------------------------------------------------------------------------------------------------------------ |
| `npx tsc --noEmit`                         | 0    | No diagnostics; 0 TypeScript errors.                                                                               |
| `npm run build`                            | 0    | Client, SSR, Nitro, and dist preparation completed; SSR index prerendered (4345 bytes).                            |
| `npm test --prefix functions`              | 0    | 29 tests; 29 passed; 0 failed; 6 suites; 0 skipped. This baseline used the previously checked-in compiled backend. |
| `npm run build --prefix functions`         | 0    | Backend TypeScript compiled successfully. `adminResolveSession` appeared in the rebuilt output.                    |
| `npm run lint` (JSON formatter for counts) | 1    | 18,686 errors, all `prettier/prettier`; 13 warnings. Most errors were CRLF line-ending complaints.                 |

The historical report of 28 TypeScript errors was not reproducible. Firebase UID handling was already correct: the dashboard maps `user.uid` to an application `{ id }` prop. No UID changes were made. The admin UI already called server settlement; its current TypeScript implementation was preserved rather than replaced with a historical fix.

## Root causes and changes

### Backend artifact consistency

`functions/lib/index.js` was older than `functions/src/index.ts` and lacked `adminResolveSession`. The backend test command previously imported that stale JavaScript without compiling first.

The backend now has a `pretest` build, and TypeScript has `noEmitOnError: true`. Compilation failure stops the normal test entry point before tests can use old output. All compiled JavaScript and source maps were regenerated from current source, including the calendar module. The admin callable delegates to an injectable handler so offline tests exercise the same authorization and transaction code as the callable. Its settlement semantics were not rewritten.

### Weekly usage

`fetchWeeklyPoints` previously projected a public profile without usage fields, then always returned zero used and a full allowance. It now reads the persisted Firestore counters directly. The calculation honors `weekly_lessons_used` first, falls back to `weekly_points_used`, subtracts usage for free/premium plans, and preserves unlimited Pro allowance. Counter reset remains server-controlled. Reset-date display uses the scheduler's Asia/Tashkent week boundary. Read failures propagate instead of inventing fresh quota.

### Calendar completion and settlement

The review modal previously wrote `status: completed` and one attendance flag directly from the browser without transferring PeerPoints.

The approved repair adds `confirmCalendarSessionAttendance`. It authenticates the caller, checks actual membership and slot state, and records the caller's existing attendance flag. After both confirmations, a Firestore transaction transfers the existing one-point lesson cost, completes the slot, and writes a deterministic `calendar_<slotId>` record into the existing ledger. Teach/learn direction is preserved. Duplicate calls return the prior settlement result; simultaneous confirmations retry safely. Missing profiles and insufficient balances abort all settlement writes.

Checked-in calendar rules now forbid direct completion/attendance writes, preconfirmed creation, self-joining, joining personal slots, changing booked roles/cost, and deleting/reopening completed slots. Ordinary creation, joining, rescheduling, and cancellation remain covered by emulator tests. These rule changes were separately approved by the user and have not been deployed.

No collection migration or new slot fields were introduced. Personal slots retain their zero-cost behavior; exchanging slots retain the existing one-point cost. Historical completed slots without a trusted ledger record are rejected for administrative review rather than charged retroactively.

### Safe reads and formatting

`fetchProfiles` no longer invokes demo seeding. The existing seed helper remains present, with no automatic callers. Reads therefore cannot automatically seed a production collection.

Prettier now accepts the checkout's native line endings. Small existing formatting violations were corrected in three files without changing their UI or behavior. TypeScript strictness and ESLint rules were not weakened.

## Final verification

| Check                                     | Result                                                                                    |
| ----------------------------------------- | ----------------------------------------------------------------------------------------- |
| `npx tsc --noEmit`                        | PASS, exit 0; 0 diagnostics. Before: 0 errors. After: 0 errors.                           |
| `npm run lint`                            | PASS, exit 0; 0 errors, 13 pre-existing warnings.                                         |
| `npm run build`                           | PASS, exit 0; client, SSR, Nitro and dist output generated; prerendered index 4345 bytes. |
| `npm run build --prefix functions`        | PASS, exit 0; also run automatically before backend and emulator tests.                   |
| `npm test --prefix functions`             | PASS; 44 tests passed, 0 failed, 9 suites, 0 skipped.                                     |
| `npm run test:unit`                       | PASS; 8 quota tests passed, 0 failed, 1 suite.                                            |
| Firestore Emulator / `npm run test:rules` | PASS; 13 tests passed, 0 failed, 2 suites.                                                |
| `git diff --check`                        | PASS.                                                                                     |

Total: 65 passing tests, 0 failing tests. The old 29-test suite remains included in the 44 backend tests. The root `npm test` runs backend tests and quota unit tests. Emulator tests run separately.

Emulator invocation used the equivalent of:

```sh
npm run test:emulator
```

For this run, the same pinned Firebase CLI was invoked from its temporary installation, with Java 21 on PATH. It started only Firestore with `firebase.test.json` and project `demo-peerswap`, executed `npm run test:rules`, and shut the emulator down successfully. Tests have a hard guard requiring `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080` before importing backend Admin SDK code. Test fixtures and cleanup target only that demo emulator. The actual callable handlers were invoked through their `.run()` interfaces; transaction concurrency was tested on the real Firestore Emulator as well as optimistic mocks.

Security assertions covered:

- Admin completion, normal and inverted lesson direction, authorization rejection, cancellation, duplicate prevention, insufficient balance, and invalid/missing sessions.
- Simultaneous swap and calendar confirmations, including retry/conflict handling and exactly one ledger entry.
- Calendar teach/learn settlement direction, first-confirmation behavior, rollback, outsiders, malformed slots, and historical completed slots.
- Actual rules rejection of direct completion, forged attendance/costs, profile-balance and ledger writes by ordinary users, booked role changes, completed-slot reopening/deletion, and unauthorized cancellation.
- Persisted quota precedence, current zero values, legacy counters, exhaustion, Pro usage, week boundaries, and usage after the actual swap-creation callable.

The legacy Python browser E2E was not run: it assumes an outdated reward and UI and requires missing Playwright dependencies. No browser was pointed at production.

## Exact files changed

| File                                        | Change                                                                       |
| ------------------------------------------- | ---------------------------------------------------------------------------- |
| `.prettierrc`                               | Native line-ending handling.                                                 |
| `package.json`                              | Typecheck/unit/emulator test commands and rules-test development dependency. |
| `package-lock.json`                         | Reconciled npm dependency lock.                                              |
| `firebase.test.json`                        | Loopback demo Firestore emulator configuration.                              |
| `firestore.rules`                           | Approved calendar settlement and lifecycle protections.                      |
| `functions/package.json`                    | Build before tests; include all backend test files.                          |
| `functions/tsconfig.json`                   | Do not emit backend artifacts on compilation errors.                         |
| `functions/src/index.ts`                    | Calendar callable; injectable existing admin handler.                        |
| `functions/src/calendar.ts`                 | Server calendar confirmation and atomic settlement.                          |
| `functions/lib/index.js`                    | Regenerated backend entry.                                                   |
| `functions/lib/index.js.map`                | Regenerated source map.                                                      |
| `functions/lib/calendar.js`                 | Compiled calendar module.                                                    |
| `functions/lib/calendar.js.map`             | Compiled calendar source map.                                                |
| `functions/test/helpers/mock-firestore.mjs` | Atomic optimistic transaction mock with retries.                             |
| `functions/test/stabilization.test.mjs`     | Admin, concurrency, and calendar regressions.                                |
| `src/lib/peerswap.ts`                       | Persisted quota read; remove automatic seeding from reads.                   |
| `src/lib/weekly-points.ts`                  | Tested quota projection and Tashkent week calculation.                       |
| `src/lib/functions.ts`                      | Calendar callable client wrapper.                                            |
| `src/components/SessionReviewModal.tsx`     | Route calendar completion through server settlement.                         |
| `src/components/RealtimeSessionChat.tsx`    | Formatting only.                                                             |
| `src/lib/calendar.ts`                       | Formatting only.                                                             |
| `src/routes/admin.tsx`                      | Formatting only.                                                             |
| `test/weekly-points.test.mjs`               | Eight quota regressions.                                                     |
| `test/firestore-rules.test.mjs`             | Thirteen emulator rules/callable regressions.                                |
| `docs/STAGE_3_2_REPORT.md`                  | This implementation and verification record.                                 |

Generated route content is unchanged. Functions lockfile required no dependency change. Build outputs, installed dependencies, emulator logs, and temporary tool installations are not part of the source changes.

## Remaining limitations and deployment readiness

This is locally verified work ready for code review, not an approved production release.

1. The existing Firebase 13 frontend dependencies, and their matching rules-test package, declare Node >=24.12.0. The backend declares Node 22. All recorded checks passed under Node 22.23.4, but npm reports engine warnings. Align frontend tooling/runtime support separately from the backend before release; no existing package versions were changed to conceal this mismatch.
2. Thirteen existing lint warnings remain: twelve Fast Refresh export warnings and one missing `userId` dependency in a matches-page `useMemo`.
3. Existing historical client-completed calendar slots and any old client-written attendance flags require a separate data audit before rollout. No historical records were read, repaired, or migrated. The new callable does not retroactively settle completed slots with no ledger record.
4. Calendar bookings still do not increment the swap-request weekly quota. This preserves the current quota policy; defining a unified booking quota requires a separately agreed behavior change.
5. The old browser E2E remains stale; authenticated browser/WebRTC cross-device behavior was not validated in this task. WebRTC still uses STUN without TURN.
6. Existing admin resolution does not update related report documents, despite its old comment describing that behavior. Report resolution remains a separate admin action. No reporting workflow was added.
7. Frontend and calendar backend/rules must be released through a coordinated, separately approved rollout. The new frontend callable will be unavailable until its backend exists. Rules protections only apply after a future rules deployment. Nothing has been deployed here.

Recommended next stage: Stage 3.3 — emulator-backed browser E2E and release preflight, including runtime compatibility, historical-session review planning, and coordinated rollout validation before new features or payment integration.
