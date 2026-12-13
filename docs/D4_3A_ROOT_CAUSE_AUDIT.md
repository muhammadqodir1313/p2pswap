# D4.3A — Firebase Read-Path & Authenticated QA Root Cause Audit

## 1. Executive summary and verdict

**D4.3A PARTIAL — ADDITIONAL EVIDENCE REQUIRED**

The strongest explanation supported by the retained evidence is that server-backed directory reads did not settle reliably while Firestore's WebChannel transport was failing, and the QA runner asserted against the UI before it had established data readiness. The evidence does **not** establish which of the two partner queries failed, why WebChannel failed, or whether deployed rules differ from checked-in rules. No confirmed authenticated rules denial or incorrect database selection was found.

Confirmed findings are the runner's insufficient readiness/error diagnostics, its two corrected test assumptions, the historical false-success process exit status, the intentional emulator-only chat gate, and the missing heading in the gated chat fallback. The blank 1024px profile capture remains inconclusive; it does not justify a CSS change.

This audit changed only this report. No application/test implementation, Firebase configuration, rules, Functions, transport settings or business logic was changed. No server/emulator was started, no new authenticated session or account was created, no Firestore operation was issued, and no deployment/commit/push occurred. Windows Sandbox remains paused.

## 2. Scope, baseline and target verification

Branch: `fix/stage-3-2-stabilization`; HEAD: `f3c49b2`. The checkout was already dirty. A pre-audit SHA-256 inventory covered **576 existing tracked/untracked files**. Final comparison found no changes or removals among those existing files; this report is the sole addition.

Read the complete `docs/D4_2_AUTHENTICATED_QA_REPORT.md`, current source, retained D4.2 results/resource inventory/console summary and the relevant failure screenshots. The report's historical results are not new live verification.

| Target element | Current source evidence | Runtime evidence / limit |
| --- | --- | --- |
| Project | `firebase-applet-config.json`: `beaming-multiplexer-qsmzh` | Prior D4.2 signup audience/issuer checks matched; no new token was obtained here |
| Project number | `617480624840` | D4.2 Auth configuration response matched this number |
| Database | `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1` | Passed explicitly to shared `getFirestore(app, databaseId)` in `src/lib/firebase.ts:32` |
| Deployment rules target | Same named database in `firebase.json` | No deployment performed or remote release inspected |
| Alias | `.firebaserc` calls this project `production`; emulator alias is `demo-peerswap` | User explicitly approved this same non-public development target in D4.2; alias naming alone is not evidence of another project |
| Emulator selection | `src/lib/firebase-environment.ts` requires explicit flags and approved loopback/demo identities | No relevant process overrides or Firebase flags in local `.env` were found during this audit |
| Functions | `src/lib/functions.ts` uses default `us-central1`; `functions/src/index.ts` defaults to the same named DB and rejects alternate non-emulator DB IDs | Remote environment/IAM/deployment remains unverified |

Both partner helpers and Discovery import **the same exported `db`** from `src/lib/firebase.ts`; neither constructs a default-database client. The D4.2 runner's HTTP route handler matched the expected database path before continuing Firestore requests. Its evidence contains hosts, not a complete request/resource trace, so it is not independently sufficient to prove every historical RPC's database selection. Static initialization and historical identity checks are consistent; no current inconsistent target was found.

No Firebase network operation was necessary or performed in this phase. Official documentation was consulted separately. Local `.env` variable names were inspected without printing values; they are Supabase settings, not Firebase overrides. D4.2's temporary source copy omitted `.env` and used the unchanged Firebase JSON configuration. No additional target was introduced.

## 3. Failure-by-failure classification

Each item below has one primary classification. Severity concerns workflow impact or diagnostic reliability; it does not automatically indicate a security vulnerability.

| Item | Classification | Severity | Finding |
| --- | --- | --- | --- |
| D42-01: six synthetic partner failures | **INCONCLUSIVE — MORE EVIDENCE REQUIRED** | High workflow impact | Error state confirmed; failing query and underlying cause not retained |
| Observed WebChannel `Listen` / `unavailable` | **ENVIRONMENT / TRANSPORT ISSUE** | High QA impact | Transport failure symptom confirmed by retained console summary; responsible network/instrumentation layer unknown |
| D42-05: Discovery empty-state assertion | **CONFIRMED TEST DEFECT** | Medium | No data-settled prerequisite; screenshot shows loading. Filter failure is not established |
| D42-04: blank 1024px profile case | **INCONCLUSIVE — MORE EVIDENCE REQUIRED** | Medium | Recorded `TimeoutError`, no stage or timing; not a measured overflow/sidebar-width assertion failure |
| Close-button assumption | **CONFIRMED TEST DEFECT** | Low | Actual label `Yopish`; original runner searched `Close`; source corrected, live rerun absent |
| Logout URL assumption | **CONFIRMED TEST DEFECT** | Medium | `/login` is a valid protected-route outcome; original test accepted only `/`; source corrected |
| Historical runner exit 0 despite failed checks | **CONFIRMED TEST DEFECT** | Medium | Corrected final `process.exitCode` logic exists; historical 44/10 result must not be read as a passing process |
| Query-stage/error capture and broad readiness | **CONFIRMED TEST DEFECT** | High diagnostic impact | Records `e.name` without failing stage, error code, request result or auth/query timeline |
| D42-02: live chat unavailable | **INTENTIONAL PRODUCT GATE** | High coverage impact | Frontend and backend require approved emulator conditions; no live enable switch exists |
| D42-03: gated chat lacks main heading | **CONFIRMED APPLICATION DEFECT** | Low | Fallback is a paragraph/link without a page heading |

No confirmed security bypass, missing composite index, malformed live profile, wrong named database or responsive geometry defect was demonstrated by these failures.

## 4. Partner profile diagnosis

### Independent read paths

| Query | Exact implementation | Expected result / access |
| --- | --- | --- |
| Public synthetic profile | `src/lib/directory-data.ts:46`, `publicPartner(id)` calls `getDocFromServer(doc(db, "profiles", id))` | Valid ASCII UID; existing document parses to a public directory projection; absent document returns `null` |
| Viewer's private block projection | `src/lib/directory-data.ts:28`, `ownBlockedPeers(uid)` lists `profiles/{viewerUid}/chat_blocks`, `orderBy(documentId())`, `limit(50)`, exclusive cursor | Owner-only list. Fresh QA account is expected to have no blocks; empty snapshot is a successful empty set |

The synthetic target UID `aqsIF3aG3OS78ZegF90dfrhnVsp1` satisfies the ID regex. D4.2's viewer was `D0dW89IStmXUI9hXbW1xQqgTuiv1`. The block query uses the **viewer**, not the partner. There is no peer-private-block read in this route.

`src/routes/partner.tsx:21` and `:26` start two distinct React Query hooks. They are not one Firestore transaction or one `Promise.all`. At `:31`, a pending query takes precedence over the error branch; at `:34`, either error produces the same `mvp.network` message. Thus:

- One query can fail while the other remains pending, leaving a loading presentation.
- Once the error branch renders, it does not expose which query or error code caused it.
- `permission-denied`, `unavailable`, a malformed result and the explicit `directory-block-limit` guard can all reach the generic branch. The retained screenshot does not distinguish them.
- A missing profile normally returns `null` and displays `partnerUnavailable`, rather than throwing a network error. This makes simple document absence alone a poor explanation for the observed branch, although the actual document was not reread here.

Checked-in rules: `firestore.rules:233` allows signed-in profile reads; `:222`–`:225` allows owner block get/list with `request.query.limit <= 50`. The implemented list is bounded at 50 and uses the current authenticated viewer UID. Therefore the source read paths are compatible with these checked-in rules. **This does not establish deployed rule parity.**

These reads do not combine field filters and sort orders that would require the chat-request composite indexes. The profile operation is a document get; the two lists order by document ID with a limit/cursor. No evidence of `failed-precondition` or an index-creation error was retained. The checked-in `firestore.indexes.json` contains no field exemption relevant to these reads. See [Firebase's index documentation](https://firebase.google.com/docs/firestore/query-data/index-overview).

### Synthetic document structure

D4.2's inventory records the two Auth UIDs/profile paths, not a complete Firestore document export. The runner and registration/onboarding source show the expected fields: matching `id`, name, `is_active: true`, `is_demo: false`, string skill arrays, valid offered-level maps and completed onboarding. The first account offered React/intermediate and learned Figma; the second offered Figma/beginner and learned React. Their language string was `Uzbek`.

Successful historical onboarding and own-profile rendering support successful provisioning. They do not certify the first profile's current contents or both independent partner reads. `parseDirectoryProfile` tolerates absent optional fields; no concrete schema violation was found statically.

### Missing evidence

We still need one read result for the synthetic public profile and one for the viewer's own block collection, separately labelled with SDK error code, server/cache status, elapsed time and current authenticated UID/project/database. D4.2 preserved no reusable password/token/storage state. Its browser context was non-persistent and closed. No existing synthetic session was available in the retained evidence. This audit did not search private browser credential stores, reset passwords, mint privileged tokens or create an account to get around that limitation.

Deployed-rule inspection would require an authorized read-only Firebase Rules/IAM tool session for this project. None was established or used; no local CLI credential cache was treated as implicit permission. Do not infer deployment drift from the absence of this evidence.

## 5. Firestore transport and lifecycle analysis

### What `Listen` establishes

Firebase SDK version is 13.0.0. Current app initialization calls `getFirestore` without custom host, force-long-polling or streaming overrides. Installed SDK source confirms:

- `node_modules/@firebase/firestore/dist/index.esm.js:1177`: `getDocFromServer` calls `__PRIVATE_firestoreClientGetDocumentViaSnapshotListener` with `source: "server"`.
- `node_modules/@firebase/firestore/dist/common-D9UYuXJO.esm.js:28156` and `:28203`: one-shot document/query reads internally attach a QueryListener with `waitForSyncWhenOnline: true`, and unlisten when completed.
- Those server-only reads reject cache/offline-only results as `unavailable`.
- SDK settings around `:10273` already default long-polling auto-detection to true when force polling is not set.

Consequently, the observed `Listen` errors can arise from ordinary profile/directory reads. They do not prove that the gated chat workspace mounted or leaked listeners. Firebase documents automatic detection and the tradeoffs of forced polling in its [FirestoreSettings reference](https://firebase.google.com/docs/reference/js/firestore.firestoresettings). No transport setting was changed.

### Evidence versus hypotheses

| Candidate cause | Evidence assessment |
| --- | --- |
| Actual client transport/connectivity failure | Observed `WebChannelConnection RPC 'Listen'`, `code=unavailable`, offline warnings at 04:29:00, 04:31:58 and 04:38:03 UTC in the D4.2 sanitized summary. Confirms the symptom, not a Google service outage |
| Playwright interception interference | Plausible but unproven. Every HTTP request was routed through `context.route("**/*")`; the handler continued allowed requests. No uninstrumented comparison, failed-request details or response timings were captured |
| Allowlist deliberately denied expected Firebase traffic | `denied: []`, `violation: false` contradict an observed explicit block. This does not prove every continued stream completed |
| Rules denial for authenticated partner read | No query-specific authenticated `permission-denied` evidence retained. Checked-in source permissions allow the intended reads; remote parity unknown |
| Incorrect database/query | Shared named handle and valid read shapes argue against it. No invalid-query/index error captured; actual per-RPC resource trace missing |
| Application listener leak | No evidence in D4.2. AppShell directory and chat Workspace are gated off against this project. One-shot SDK reads explain Listen activity without a chat leak |
| Navigation/page teardown | Forty-two hard `page.goto` cases repeatedly recreate SDK/auth state. Page transitions can cancel in-flight browser streams. No request-to-navigation correlation was recorded |
| Transient host/proxy/network condition | Compatible with transport errors and successful Auth/provisioning at other times, but no proxy/network diagnosis or control run proves it |

Playwright routing disables HTTP cache and changes the test environment; [its BrowserContext documentation](https://playwright.dev/docs/api/class-browsercontext#browser-context-route) documents that behavior. That fact alone is not proof that routing broke Firestore. Service workers were blocked; the test did not deliberately call `setOffline`. The allowlist is a URL substring check, not a full protocol/resource trace or process-wide containment guarantee.

### Retry, timing and auth lifecycle

`src/router.tsx` creates a default QueryClient. The installed TanStack retryer defaults to three client retries with increasing delay starting at one second. Partner/Discovery hooks do not override retry or impose a query-specific deadline. SDK stream retry/online detection and React Query retry are separate layers; a five-second UI assertion is not a terminal-query test.

`src/lib/async-deadline.ts` bounds Auth preparation at 15 seconds via `Promise.race`, but does not cancel the underlying operation. It is not used by `publicPartner`, `ownBlockedPeers` or `directoryPage`. They may remain pending beyond the runner's UI windows.

`src/lib/auth.tsx` publishes the user and performs profile/admin preparation; partner/profile hooks enable on `!!user` rather than complete Auth preparation. This is a readiness observation, not proof of an invalid token or denied read. UID-scoped query keys limit cross-user cache reuse, but no logout-time QueryClient cancellation/clear was found. A read begun earlier can finish/log after sign-out. The recorded post-logout error had no authenticated user and must not be reclassified as denial of the authenticated viewer.

Existing chat subscriptions in `src/components/chat/data.ts` and `usePagedRows.ts` have unsubscribe/liveness/UID checks; paged listeners use `createSubscriptionScope`. These are positive source controls, not fresh runtime leak certification. No lifecycle change is justified by the current logs alone.

## 6. Discovery and filter findings

`PartnerDiscovery` starts a paged profile query plus the same owner block query. It shows loading while either is pending and only renders `.ui-discovery-empty` after successful data settlement and zero filtered matches. Its filters run locally over loaded pages, not through a Firestore skill/language composite query.

`failure-51.png` shows `NoSuchSkillD42Synthetic` entered while directory skeletons are still visible. `ready()` only rejects blank main text or “Sahifa yuklanmoqda”; the page heading/filter labels satisfy it even when the data query is pending. The subsequent empty-state assertion therefore had no established precondition. Later language/level selections in that composite were never executed.

`filterDirectory` matches normalized exact language strings. `Uzbek` and `O'zbekcha` are distinct under the current contract. Case/trim normalization is not translation or alias normalization. A no-match for those two values is expected under this implementation; it is not proof of a filtering bug. Do not alter either profile during this audit.

Independent tests proposed for a future approved rerun:

1. **Skill only:** after a successful settled list, assert synthetic React matches case/trim variants and a nonexistent skill gives an empty state; keep language/level empty.
2. **Language only:** assert exact stored `Uzbek` through a pure-function fixture; separately test the predefined `O'zbekcha` option using matching preexisting data or an in-memory unit fixture. Do not claim synonym support.
3. **Level only:** with skill/language cleared, assert known offered levels and `unknown` behavior.
4. **Skill + level:** React/intermediate matches the first QA account; React/beginner does not match that same offered skill. Do not combine a level from another skill.
5. **Error versus empty:** a rejected query shows an error, never a successful empty result. Test with local mocks/unit fixtures rather than inducing live permission changes.

Existing `test/discovery.unit.test.mjs` exercises combined skill/level, language filtering, malformed levels, blocked/inactive/demo/self exclusions and empty/error mapping. These passed in the current unit suite. They do not replace settled real-backend Discovery evidence.

## 7. The 1024px profile case

Retained case #39 records **`TimeoutError`**, and its screenshot is blank. This is more specific than simply “a failed layout assertion”: the runner uses Node `assert.equal` for horizontal overflow and 240px width, which would yield `AssertionError`, not the recorded class. A direct failure of either measurement is therefore not supported.

Possible timeout stages include hard navigation, waiting for DOM/readiness, locator operations or screenshot acquisition. The runner retained neither the error message nor the failing stage. Blank pixels cannot distinguish them. Same-route captures passed at 375, 390, 768, 1023 and 1440px, while other 1024px routes passed.

`src/routes/profile.tsx:46` enables its query once a user exists, returns AppLoading when auth is loading, and returns `null` if no user while an effect redirects. AppShell selects responsive presentation and existing CSS reserves 240px from 1024px. No width-specific Firestore query or auth action exists. These facts make an unproven CSS fix inappropriate; they do not rule out every visual defect.

Required rerun stages: navigation commit → Firebase auth UID → Auth preparation complete → adaptive shell → profile query success/error → stable geometry → screenshot. Save the stage that times out and capture DOM/console diagnostics, not just blank pixels.

## 8. QA runner reliability and proposed changes

Current corrections verified statically in `e2e/d42-development.browser.mjs`:

- `:292` uses the actual `Yopish` close label.
- `:299` accepts `/` or `/login` after sign-out.
- `:320` sets nonzero process exit status when recorded checks fail.

They were not rerun against live Firebase in this audit. The D4.2 44/10 evidence remains unchanged.

Other confirmed limitations:

- `ready()` at `:101` checks shell/text, not success of directory/profile queries.
- `check()` at `:83` saves only error class. `pageerror` does not capture handled SDK warnings/errors, `requestfailed`, response codes or query identities.
- Timeouts differ: explicit 20-second readiness checks versus implicit locator/assertion/action windows. Multiple dependent assertions form one composite test, obscuring partial progress.
- Repeated hard reloads conflate auth boot, SDK connection establishment, loading states and layout assertions.
- `authenticated: true` is suite metadata, not a per-request UID assertion after logout.
- Inventory count prevents a casual repeat with the existing inventory, but is not server-side duplicate-account prevention. Its normal path always signs up and writes onboarding fields, so it is not an audit-safe replay tool. Reinitializing the inventory would recreate accounts. **Do not run it here.**

Proposed D4.3B changes, not implemented:

- Separate creation/seeding from a **read-only reuse mode**, validating exact allowed QA UIDs/project/database and refusing signup/profile updates/delete/financial/chat-write calls.
- Obtain an owner-authorized session for one existing synthetic account through a secure interactive flow; do not request credentials in reports or reset a password automatically. Avoid application bootstrap that could provision/repair a missing profile; a diagnostic reader should invoke only explicit reads under normal rules.
- Independently label `partner-profile`, `owner-blocks`, `directory-page` and `own-profile` operations with sanitized `{code, elapsed, settled, authUid, expectedDatabase}` evidence. Never retain tokens, API-key query strings, message bodies or full HAR/auth state.
- Separate auth, shell and data checks with explicit bounded timeouts and distinct failure IDs. Preserve actual cause on failure rather than converting every error into a generic timeout.
- Observe console/request/response failures with strict redaction. Record navigation times and stream lifecycle. Keep navigation assertions separate from optional loaded data.
- Compare a tightly scoped allowed read in a plain browser/reader and Playwright. A no-interception comparison requires separately approved alternative target enforcement; do not silently remove guardrails. Only after evidence implicates transport should an isolated experimental transport variant be proposed.
- Keep corrected close/logout checks as independent tests so one selector/URL failure does not erase later coverage. Verify nonzero failure exit behavior without creating users.

## 9. Chat gates, implementation and future QA

### Why live development chat is unavailable

The frontend `chatWorkspaceEnabled` condition in `src/lib/firebase.ts:15` requires Vite development mode, emulator settings and one of the approved `demo-peerswap-chat-ui`, Demo Day or D4 QA identities. A real project cannot satisfy it.

The backend `chatCallable` in `functions/src/index.ts:31` checks `request.auth`, then `chatEmulatorWritesEnabled` **before obtaining a database handle**. `functions/src/chat.ts:38` requires an explicit chat flag, approved demo project and loopback Firestore host; the special D4 identity additionally validates its exact environment. Client flags/payloads cannot grant server availability. `getChatDb` shares the fail-closed named/default emulator database selector.

This is intentional staged availability, not a missing text-chat implementation. Current source implements requests, consent, acceptance/cancellation/rejection, blocks, reports, message transactions, read cursors, inbox projections and notifications. It uses actor UID, eligibility/membership checks, bounded payloads, operation receipts/payload hashes and transactional deduplication. `functions/src/private-message.ts:85` enforces a rolling sender limit of 30 messages/minute; request creation has a separate five-per-day limiter in chat service. No privileged mutation is exposed merely by showing navigation.

`firestore.rules:169`–`:199` restricts accepted conversation/message reads to participants, denies global conversation lists and direct writes, and keeps ordinal read-position documents server-only. Owner projections are separately bounded. Callable Auth token verification is provided by the Firebase callable runtime; the service consumes trusted `request.auth`. [Firebase's callable protocol](https://firebase.google.com/docs/functions/callable-reference) documents rejection of invalid tokens. Emulator unsigned-token tests do not certify deployed signature/audience/issuer enforcement or IAM.

### Existing test coverage versus missing evidence

`test/chat-consent.emulator.mjs` already defines tests for unauthorized actors, forged fields, race/idempotency behavior, acceptance, limits/cooldowns, blocks, participant privacy, direct-write denial, message normalization/sequence/read cursors, pagination, reports and financial isolation. `test/chat-consent.http.mjs` exercises emulator callable transport. `e2e/chat-requests.browser.mjs`, `chat-workspace.browser.mjs` and `chat-workspace-mvp.browser.mjs` define authenticated browser journeys and account/listener isolation checks.

These files are implementation/coverage evidence, **not freshly executed security certification**. Missing evidence includes fresh compilation + emulator execution after current changes, real consent/send/reload/read-state regression with D4 navigation, simultaneous user/device tests, logout/listener cleanup, physical keyboard behavior, and any deployed/live-token/IAM/index/abuse monitoring review. Gate changes cannot be justified solely by unit-test results.

### Existing local alternative without Windows Sandbox

Technically, the repository already supports dedicated local chat emulators through `firebase.chat-test.json`: Auth `9197`, Firestore `8187`, Functions `5187`, all loopback, project `demo-peerswap-chat-ui`, database `(default)`. Frontend requires the existing `VITE_FIREBASE_EMULATORS=true` and `VITE_CHAT_WORKSPACE=true` selection; backend requires its existing demo identity/loopback/chat flag. Node 22 serves Functions; existing Node 24 browser tooling and compatible Java/cached emulator binaries are prerequisites.

This can test the real SDK/Functions/Rules path without live chat, as a **future separately approved local-write test workflow**. It cannot run in this read-only phase. Loopback project separation and browser allowlisting are not certified OS-level outbound containment. `scripts/d4-qa/contract.mjs:113` intentionally refuses its own unproven Gate B; do not edit/bypass that guard or treat a different emulator runner as passing it. The Demo Day launcher also seeds/persists/backups state and inherits host environment; it should not be started casually as a disposable read-only audit.

Risk-ranked future options:

1. **Lowest live-data risk:** explicitly approve a disposable dedicated chat-emulator run using existing ports/config and no live credentials. Decide the accepted network-boundary model explicitly; keep Sandbox and its gates untouched. Compile/test in disposable output and seed only that authorized emulator namespace.
2. **Moderate risk:** repair read-only QA session reuse and diagnose the approved real development read paths; no chat writes or gate changes.
3. **Highest risk / not recommended now:** live development chat enablement. Requires a separately approved availability design on both frontend/backend, named-DB/rules/index/IAM parity, deployed Auth/token and abuse-control evidence, environment-specific gating, monitoring and rollback. There is no safe one-flag live enablement in the current code. App Check/abuse controls require explicit review rather than assuming local tests establish internet readiness.

No option was executed.

## 10. Accessibility finding

`src/routes/chats.tsx:58`–`:61` renders only the gated paragraph/link. The smallest correction is an existing-styled semantic `h1` for “Chatlar” (or the appropriate notifications title) immediately before that fallback, retaining the current availability message and destinations. No new component, behavior or backend access is needed. This is the only directly confirmed application UI defect in this audit and was **not fixed**.

## 11. Evidence and tests executed

Current evidence reviewed:

`C:/Users/farho/AppData/Local/Temp/peerswap-d42-f51ff9a22d334b058c868da06e56429b/d42-evidence/`

- `results.json`: 54 historical checks, 44 passed/10 failed; six partner errors; profile #39 specifically `TimeoutError`.
- `resources.json`: two authorized synthetic account/profile identifiers; no credentials.
- `observed-vite-console-summary.json`: sanitized secondary observation, not full timestamp-correlated stream/query logs.
- `failure-9.png`: generic partner load error; `failure-39.png`: blank capture; `failure-51.png`: Discovery still loading; `failure-53.png`/`failure-54.png`: selector/logout composite outcomes.
- `axe.json` and other screenshots: historical state-specific evidence only.

| D4.3A verification | Actual result |
| --- | --- |
| Existing root unit suite | **194 passed, 0 failed, 0 skipped** |
| Frontend TypeScript, no emit/incremental output | PASS |
| E2E TypeScript, no emit/incremental output | PASS |
| Scoped ESLint on partner, Discovery, directory/filter helpers, profile, AppHeader, Firebase environment/initialization and D4.2 runner | PASS |
| New authenticated/live read tests | NOT EXECUTED — no reusable authorized synthetic session retained |
| Backend rebuild/emulator/security integration/browser rerun | NOT EXECUTED — outside read-only phase; no writes/startup authorized |
| Production build | Not rerun; not needed for a report-only audit; prior D4.2 result remains historical |

Unit log: `C:/Users/farho/AppData/Local/Temp/peerswap-d43a-unit.log`. Some existing unit tests inspect/use checked-in compiled backend artifacts; this phase did not rebuild them. The 194 count must not be described as fresh source-compiled backend security coverage.

Official references consulted: Firebase index overview, FirestoreSettings reference, callable protocol and Playwright BrowserContext route documentation linked above. No third-party hypothesis is treated as incident proof.

## 12. Recommended targeted actions and approval boundaries

**Proposed D4.3B — Read-only QA reuse and query-specific diagnostics**, requiring explicit approval before implementation:

1. Add a no-signup/no-provisioning/no-write reuse mode for the two existing QA identities. Establish a secure existing-account session without account resets or new users.
2. Capture the four independent reads and explicit Auth/shell/data readiness stages with sanitized error/timing evidence. Re-run only reads and non-persistent UI checks, including 1024px profile geometry.
3. Recheck the corrected close/logout expectations independently, with known prerequisites. Do not count login persistence as passed merely because registration authenticated a user.
4. Compare instrumented and approved minimally instrumented transport only if safely authorized. If a read returns `permission-denied`, seek authorized read-only deployed-rule evidence; if `failed-precondition`, inspect its sanitized index detail; if `unavailable`, correlate stream/navigation timing before proposing SDK changes.
5. Approve the tiny gated-chat heading correction separately if desired. Keep that fix independent of transport diagnosis.

Approval is required for test-code changes, any transport configuration experiment, new emulator fixtures/writes, live chat policy changes, remote administrative inspection beyond an established authorized read-only session, or application fixes. Account creation, data repair/deletion, rule loosening and deployment are not recommended diagnostic shortcuts.

The immediate blocker is **missing discriminating evidence**, not a proven need for a backend security change or heavier infrastructure. Preserve existing work and stay at Public Beta NO-GO. This audit does not proceed to D4.3B.
