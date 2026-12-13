# PeerSwap — EdTech Demo Day MVP report

Assessment: November 20, 2026 (Asia/Tashkent). Demo Day: November 21, 2026. Track: EdTech / Education. Official presentation duration is unknown.

**Verdict: golden path verified for an isolated local emulator demonstration. Public beta remains NO-GO.** No application/security-policy change was needed to complete that path. AI inference is not implemented; no rushed integration was added. The whole repository is not green: the current backend has legacy financial-test incompatibilities and broad lint has existing formatting failures.

## 1. Baseline and scope

Branch: `fix/stage-3-2-stabilization`; HEAD: `f3c49b2`. The starting working tree contained extensive tracked/untracked changes, including prior deletions. No reset, checkout, commit, push, deployment, dependency installation, production access or account deletion was performed. A file-hash baseline was retained privately in `%TEMP%/peerswap-edtech-before.json`.

The latest sprint request takes precedence over the earlier Dashboard motion request. Dashboard layout, Phase 3/4 motion, UI styling, authentication, Rules, business logic, calendars, subscriptions and PeerPoints were preserved. This sprint changes rehearsal tooling and evidence/documentation only.

Local runtime: existing Node 24.22.2 for frontend/browser tests and Node 22.23.4 for Functions compilation/full backend tests. Existing Java and pinned Firestore emulator 1.22.0 were reused. The cached JAR SHA-256 was verified as `9b6498b7f62714d67f48f59b3818883cd682dbcd46b9f59511de81c97bb5166c`. No downloads were needed.

## 2. Actual MVP and EdTech relevance

| Area                                | Owning source                                                    | Verified status                                                                                                    |
| ----------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Email identity/profile provisioning | `src/lib/auth.tsx`, `profile-provisioning.ts`, `local-demo.ts`   | Demo creation uses real client Auth and owner-authorized provisioning; normal login/logout/re-login browser-tested |
| Teaching/learning profiles          | `src/routes/profile.tsx`, `SkillTags.tsx`                        | Browser adds HTML Flexbox and SQL JOIN to distinct fields, reloads, then removes only those test additions         |
| Discovery                           | `PartnerDiscovery.tsx`, `directory-data.ts`, `discovery.ts`      | React + Uzbek + advanced filter finds B from actual emulator data; profile inspection works                        |
| Consent request                     | `chat/Consent.tsx`, `functions/src/chat.ts`                      | Introduction sent, B receives and accepts; exactly one request/introduction                                        |
| Private messages                    | `chat/Conversation.tsx`, `private-message.ts`, `chat-access.ts`  | Two independent Auth sessions exchange messages, read feedback, reload and re-login persistence                    |
| Dashboard/notifications             | `PersonalDashboard.tsx`, chat directory/notifications components | Real demo profile counts, request display and responsive themes exercised; no fabricated unread counts             |
| Calendar / finance                  | product mode, calendar preview, `session-availability.ts`        | Preview/deferred functionality; no booking, settlement, subscription or payment demo                               |

The educational value is helping people find a complementary practical-skill learning partner and begin a voluntary conversation. It does not prove learning gains, instructor quality or adoption. The synthetic fixtures offer SQL/Excel and React/Frontend Development; they are not real user traction.

## 3. Golden-path evidence

Final run: `demo-peerswap-chat-demoday-readiness1795185572093`, emulator database `(default)`.

Evidence directory: `e2e/artifacts/demo-day-readiness/demo-peerswap-chat-demoday-readiness1795185572093/` (local generated/ignored artifacts).

- `certification.json`: **PASS**, independent contexts 2, request count 1, introduction count 1, no external browser origins, no attempted excluded financial calls, unchanged balances/quota/plan, private backup completed.
- `golden-path-output.txt`: **1 browser test passed, 0 failed**, approximately 56.5 seconds including setup; not a production test or a manual timing guarantee.
- `consent-checks.json`: sender's acceptance and a send targeting an unconsented/nonexistent conversation both rejected with `functions/failed-precondition`; a new create action while pending returns the existing request. The send denial does not separately prove every existing pre-consent document shape.
- `duplicate-message-check.json`: two concurrent retries of the actual UI message payload return the same acknowledgment/message ID. Message count remains 2 (introduction plus one message) before B replies.
- `responsive.json`: **32 combinations**: Dashboard, Profile, Discovery, Conversation × 390/768/1024/1440px × light/dark; all overflow checks passed. Preferences use the actual toolbar; compact conversations change theme through the list toolbar, then reopen the conversation.
- `00-dashboard.png` through `06-realtime.png` and named viewport/theme PNGs show the current UI. Representative desktop Dashboard and mobile dark Conversation were visually inspected. Full-page screenshots can include transient toasts/fixed overlays; this is not pixel-diff or all-state visual certification.

The golden path signs in prepared users rather than newly registering through the complete signup/onboarding UI. Profile editing is exercised through the UI with normal owner Rules. Supplemental consent/idempotency checks call the existing client API from an authenticated browser; they are distinguished from the user-click journey. No direct Admin writes are used to make consent/messages pass. Admin emulator access is used for read-only assertions/ownership checks and local export tooling; no remote target is used.

Earlier attempts are retained under the same artifact parent:

1. `readiness1795185048007`: disposable build passed; full tests exposed a missing copied root test helper and legacy expectations; no services launched.
2. `readiness1795185116148`: helper copied; login/dashboard/profile passed; obsolete mojibake label caused a test timeout.
3. `readiness1795185299091`: core messages/reload succeeded; test tried to click intentionally hidden conversation preferences.
4. `readiness1795185441226`: responsive/theme path and skill edits succeeded; test incorrectly required landing after logout, while the protected-route redirect ended on `/login`.
5. `readiness1795185572093`: corrected harness plus focused consent/retry coverage passed. Earlier failures were not relabeled as passes.

## 4. Bugs fixed / changes made

Only QA tooling defects were corrected:

- Rehearsal now compiles current Functions source into a disposable directory instead of trusting stale root `functions/lib`.
- Root test helpers are copied with Functions tests; source-extraction tests run with the correct workspace working directory.
- Service stdout/stderr continues draining while tests run, preventing a synchronous parent wait from stalling verbose emulator output.
- Browser selectors/navigation match the current Dashboard/Discover routes and valid UTF-8 Uzbek labels.
- Responsive theme checks respect compact-chat design; logout asserts a cleared identity and permits the public/login redirect outcome.
- Failure screenshots and JSON are retained; a private local export is attempted before owned service cleanup even when browser checks fail.
- Full backend failures are explicitly recorded, not asserted green. Current containment and golden-path checks remain required.

No application P0 defect was reproduced in the final demo path. The logout landing-vs-login navigation race exists in source (`AppNavigation.logout` versus `useRequireAuth`); it clears identity and did not prevent re-login. This low-impact consistency issue is deferred rather than changing Auth during a final rehearsal sprint.

## 5. Exact files changed

Existing uncommitted tooling revised:

- `scripts/demo-day-rehearsal.mjs`
- `e2e/demo-day-readiness.browser.mjs`

New deliverables:

- `docs/DEMO_DAY_EDTECH_MVP_REPORT.md`
- `docs/DEMO_DAY_GOLDEN_PATH.md`
- `docs/DEMO_DAY_PITCH_FACTS.md`
- `docs/evidence/demo-day-edtech/verification.json`

New output from the unchanged existing Rules test launcher:

- `docs/evidence/d43h2-stage1/2026-11-20T14-35-17-256Z-eaa0ed/environment.json`
- `docs/evidence/d43h2-stage1/2026-11-20T14-35-55-973Z-1a3dea/environment.json`
- `docs/evidence/d43h2-stage1/2026-11-20T14-35-55-973Z-1a3dea/containment-results.json`
- `docs/evidence/d43h2-stage1/2026-11-20T14-35-55-973Z-1a3dea/containment-startup-output.txt`
- `docs/evidence/d43h2-stage1/2026-11-20T14-35-55-973Z-1a3dea/containment-test-output.txt`

Generated build output and browser artifacts were regenerated locally under ignored build/artifact directories. Private temporary Functions builds, service logs, DPAPI vaults and Auth exports stay outside the repository. The tracked/nonignored baseline comparison found no application, backend, Rules, dependency, environment or existing report changes.

## 6. Test results

| Check actually executed                                                                                  | Result                                                 | Evidence / limits                                                                                                                        |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend `tsc --noEmit --incremental false`                                                              | PASS                                                   | Installed Node 24 / existing compiler                                                                                                    |
| E2E TS project, same flags                                                                               | PASS                                                   | `e2e/tsconfig.json`                                                                                                                      |
| Backend `tsc --noEmit`                                                                                   | PASS                                                   | Existing Functions compiler under Node 22                                                                                                |
| Fresh disposable backend compile                                                                         | PASS                                                   | Final run `backend-build.txt`, exit 0; root artifacts preserved                                                                          |
| Root unit command (`test/weekly-points.test.mjs test/*.unit.test.mjs`)                                   | **233 passed, 0 failed**                               | `%TEMP%/peerswap-edtech-unit.log`; some pre-existing tests inspect root compiled code, so this alone is not fresh-backend certification  |
| Full fresh backend tests                                                                                 | **99 passed, 17 failed / 116**                         | Final run `backend-tests.txt`; enabled-finance expectations conflict with current fail-closed policy; no skips                           |
| Current-source financial/session containment, Node 24                                                    | **37 passed, 0 failed**                                | Final run `containment-tests.txt`; IO-poisoned source tests; same 37 are included in full backend counts, do not sum twice               |
| Rules/emulator containment                                                                               | **177 passed, 0 failed**                               | Existing strict launcher, current Rules, synthetic clients and provisioning; evidence directory listed above                             |
| Current authenticated Playwright rehearsal                                                               | **1 passed, 0 failed**                                 | Actual Auth/Firestore/Functions emulators; two contexts; no FFmpeg or video capture                                                      |
| Layout matrix                                                                                            | **32 passed**                                          | Assertions/screenshots inside the browser scenario, not 32 independent E2E tests                                                         |
| ESLint over current TS/ESM source/tests/tooling, excluding generated artifacts and legacy `.cjs` scripts | PASS, **0 errors / 12 existing Fast Refresh warnings** | `%TEMP%/peerswap-edtech-current-lint.log`                                                                                                |
| Changed rehearsal files ESLint                                                                           | PASS                                                   | No errors/warnings                                                                                                                       |
| Final broader source/tooling lint including legacy `.cjs`                                                | FAIL, **184 formatting errors / 12 warnings**          | `%TEMP%/peerswap-edtech-final-broad-lint.log`; errors are in four old `.cjs` scripts, left intact. Earlier pre-format run had 186 errors |
| Lint including `e2e/artifacts`                                                                           | FAIL, **253 errors / 12 warnings**                     | `%TEMP%/peerswap-edtech-lint.log`; includes generated artifact scripts; not an application runtime defect                                |
| Exact repository-wide `eslint .`                                                                         | Not completed                                          | Earlier inherited scan was stopped after confirming owned PID; generated evidence trees make it impractical. Not claimed green           |
| `npm run build`                                                                                          | PASS                                                   | `%TEMP%/peerswap-edtech-build.log`; production-env guard, Vite/Nitro and dist preparation; existing >500 kB chunk warning                |

The first Rules launcher attempt refused a Java path containing spaces **before emulator startup**. A second attempt used the already present offline Java copy at a path without spaces, with no guard change or installation. Its strict listener snapshots, transport guard, 177 checks and owned cleanup passed. Windows Sandbox was not started or troubleshot.

Seventeen backend failures are five enabled-session settlement expectations in `security_hardening.test.mjs`, six admin-resolution expectations, one simultaneous swap-confirmation expectation and five calendar expectations in `stabilization.test.mjs`. They fail at the deliberate availability gate. Some other legacy rejection tests can pass for an earlier gate than originally intended. They do not validate dormant settlement algorithms today. Do not remove gates or weaken assertions to make the suite look green; reconcile legacy test policy in a separately reviewed test-maintenance phase.

## 7. Security verification and limits

- Demo-only project/default database and loopback emulator addresses are checked before credentials are entered. Functions were built under Node 22 from current source; frontend checks its exact emulator binding.
- Browser external HTTP requests/WebSockets are blocked and recorded; final external-attempt and excluded-financial-attempt arrays are empty. Minimal child environment excludes inherited Google/Firebase credential values; dead proxy/nonexistent ADC path are safeguards, **not verified process-wide offline isolation**.
- Existing request-consent and message transaction boundaries were preserved. Sender self-accept denial, duplicate request prevention, actual-message retry idempotency, unauthenticated callable rejection and representative Rules outsider denials are verified locally.
- Financial state stayed at initial synthetic values (10 points, zero quota usage, free plan); no ledger entry was created. Schedulers/financial callbacks remain fail closed in current source.
- All owned demo/Rules test ports were checked after cleanup; no listener remained on 3000/8287/9297/5287/4417/4517/9250/8487/8488/9487.
- No deployed token issuer/audience, IAM, indexes, active Rules revision, production network isolation, old client retirement or live scheduled job policy was certified. Production/private-chat release approval is still required.
- Existing `build` prepares nested SSR/server output in `dist`. A successful local build is not evidence that these directories are safe public hosting assets; use the separately reviewed Workers hosting plan before any release.
- Raw temporary service logs and local Auth exports may contain test authentication material. They were not printed or copied into public evidence. Sanitized screenshots/JSON identify synthetic accounts only.

## 8. AI feasibility gate and secure proposal

**Decision: do not implement inference in this sprint.** AI SDK packages are installed, but searching application/Functions source finds no provider invocation (`generateText`, `streamText`, embeddings, `createOpenAI`) or approved server-side provider/secret integration. `ai-match.functions.ts` implements deterministic keyword/language/reciprocal-skill scoring; the active chat-first route uses ordinary discovery. An installed dependency is not an approved AI service. Existing secret files were not printed; no inference credential was provisioned or tested.

| Mandatory prerequisite                    | Finding                                                  |
| ----------------------------------------- | -------------------------------------------------------- |
| Approved provider and data-sharing design | Not evidenced/approved                                   |
| Existing secure inference endpoint        | Absent in inspected application source                   |
| Secure inference secret binding           | Not established; do not put provider keys in `VITE_*`    |
| Preserve authorization                    | Feasible design, not implemented/tested                  |
| Test safely before event                  | Not justified with missing prerequisites                 |
| Graceful ordinary-discovery fallback      | Existing deterministic discovery can remain the fallback |

Proposed next phase, requiring review: authenticated server-side matching adapter in existing Functions; provider secret managed on the server; explicit consent and minimal permitted skill/objective fields only (no email, private messages, hidden profiles or raw bios). Fetch an authorized bounded candidate set, enforce blocks/eligibility on the server, compute semantic relevance, and validate returned candidate IDs against that set. Prefer a small structured output with explanations derived from matched actual skill fields; treat objectives/profile text as untrusted input. No automatic messages, chat creation or claims of verified expertise/availability. Add per-user request/budget limits, deadlines, cache/version policy, no sensitive prompt logging and deterministic fallback on provider failure. Evaluate semantic equivalence, reciprocal skills, false positives, blocked/inactive users, prompt injection, fabricated IDs/explanations, language quality, cost and latency on consented synthetic fixtures before activation. No provider or model is selected by this proposal.

## 9. Scalability assessment

Current Firestore use is appropriate for a small demonstrated transactional workflow, without a measured capacity claim. Discovery pages are bounded at 24; owner blocks at 50 per page with a 20-page fail-closed ceiling. Filtering occurs on loaded profiles, so matching is not exhaustive across all unseen pages. The Dashboard shows only the first few loaded profiles and explicitly says it is not AI matching. Larger discovery requires a reviewed query/search architecture, not an unsupported claim of global ranking.

Private messages use transactional consent/block/profile checks, deterministic message IDs, operation receipts, sequence ordering, inbox projections and notifications. This protects retry correctness but adds reads/writes and can make a busy conversation a contention point. Request creation limits new requests per day; message sends limit recent sends to 30/minute in current source. These are implementation limits, not load-tested anti-abuse guarantees.

Costs depend on active listeners, reconnects, message volume, transaction retries and fan-out updates. Receipts, notifications, quotas and message history grow; retention/deletion rules, privacy/export requirements and moderation procedures need design and evidence. The checked-in request composite indexes must be reviewed for the exact named production database; an emulator pass does not certify remote index deployment. No numeric user capacity, monthly cost, latency SLO or learning outcome is claimed. Load tests should cover skewed hot conversations, cold starts, multi-page discovery, large block lists, reconnection/read-state recovery, rate-limit contention and notification growth.

## 10. Remaining risks and review decision

| Risk / gap                                                                                                           | Impact and next action                                                                                    |
| -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| AI absent                                                                                                            | Clearly label future development; judge innovation on the real educational workflow and secure proposal   |
| Legacy financial tests fail                                                                                          | Local demo uses disabled operations; reconcile tests separately, never reactivate finance to satisfy them |
| Full lint not green                                                                                                  | Preserve unrelated legacy formatting; schedule scoped cleanup after demo                                  |
| Headed operator/projector rehearsal not newly executed                                                               | Run the two-window operator rehearsal before the event; headless E2E is not presentation certification    |
| Fresh signup/onboarding UI, Google provider, virtual keyboards, screen readers, all error states not newly exercised | Report as gaps; use the verified email sign-in path and prepared accounts                                 |
| Export restore not rehearsed                                                                                         | Keep screenshot backup; do not claim disaster-recovery certification                                      |
| Process-wide egress containment not certified                                                                        | Local application/browser guards only; no claim of Sandbox Gate B or public release readiness             |
| Production chat/hosting/security evidence incomplete                                                                 | Public beta NO-GO; require separately scoped approvals and target certification                           |

Review the accompanying golden-path script and pitch facts. The recommended immediate action is a timed, headed local rehearsal and founder review of truthful scope. Do not start new AI, payment, WebRTC, calendar or release work automatically. No deployment/commit/push occurred.
