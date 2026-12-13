# PeerSwap — Phase 2B.2B Activity Counters Implementation

24 November 2026, Tashkent

## A. Executive summary

**Local Phase 2B.2B is GO.** The implementation adds one authenticated, read-only activity callable and one shared authenticated client state. The three values represent a single verified Firestore snapshot. The existing page-limited previews, notification history, and consent writes retain their existing paths. Exactness beyond 50 records, account isolation, feature rollback, authenticated Chrome and the default-disabled production build passed.

## B. Approved decisions

Actionable pending requests have no age cutoff. Unread conversations count once each, with blocked or ineligible read actions excluded while history and ordinals are retained. Notification acknowledgement stays independent of requests and conversations. The client uses bounded foreground refresh rather than strict realtime counters. Legacy records are classified as read-time inputs and unresolved records can make one metric unavailable. Bulk acknowledgement and migration are deferred.

## C. Baseline and environment

The checkout began on `fix/stage-3-2-stabilization` at `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e` with 1,478 existing status entries. The Master PRD v1.6 counter requirements were available in the Phase 1 brief. The standalone PRD was unavailable. The approved Phase 2B.2A plan and founder decisions govern this change. The older `PRODUCT.md` describes a session- and PeerPoints-led, Uzbek-only product. This work retains the current chat-first, gated, Uzbek and English application. [Architecture plan](PHASE_2B2A_ACTIVITY_COUNTERS_ARCHITECTURE_PLAN.md) · [Final Phase 2B.1.2 QA](PHASE_2B12_FINAL_QA_REPORT.md) · [Baseline hashes](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/protected-before.json).

Testing used the existing Windows host, installed Google Chrome 157.0.8103.80 through Playwright, explicit disposable profiles, sandboxed Chrome processes, Node 22 and 24, and the cached Firebase CLI and Java emulator binaries. The harness checked port ownership and available memory, blocked non-loopback Node traffic, verified a deny-only Chrome proxy and WebSocket route, and validated the Auth, Firestore and Functions bindings. The app and emulators bound to `127.0.0.1`. No Windows Sandbox, virtual machine, personal Chrome profile, production resource or existing Demo Day snapshot was used. [Chrome containment](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/activity-chrome/host-browser-binding.json).

## D. Architecture and response

`getMyActivityCounts({})` returns `schemaVersion: 1`, `subjectUid`, `asOfMs`, and the three metrics. Each metric is `{ state: "ready", count }` with a non-negative safe integer, or `{ state: "unavailable" }`. The callable uses one read-only transaction. It verifies consistent snapshot read times for the actor lookup, page queries, and related document reads. A snapshot-consistency test commits a notice after the first read and verifies it appears only in the next invocation. A separate named synthetic database exercises the same read service. [Callable](../functions/src/index.ts) · [Snapshot service](../functions/src/activity-counts.ts) · [Emulator tests](../test/activity-counts.emulator.mjs).

## E. Counter semantics

- **Incoming requests.** Count canonical pending requests addressed to the subject, after eligibility, pair generation/pointer, block and consent prerequisites are checked. Superseded, outgoing and closed requests contribute zero. A report does not close a request. Missing required notice evidence or contradictory block data produces unavailable.
- **Unread conversations.** Enumerate accepted conversation parents scoped by participant. Reuse consent and read-readiness checks, including versioned inbox and ordinal validation. A positive incoming-minus-read value contributes one per eligible canonical conversation. Blocking, ineligibility, or an acknowledgement can remove that contribution without touching history from the counter service.
- **Unread chat notifications.** Count valid unacknowledged owner records including displayable legacy notices with an absent `readAt`. Count each document once. Calendar and Learning are outside scope. Ill-typed or incomplete rows that affect exactness produce unavailable.

## F. Authorization and environment

The only enabled tuple is `demo-peerswap-chat-activity`, default database, `us-central1`, loopback Auth 9197, Firestore 8187, Functions 5187 and hub 4400. Server and client gates are independent and off by default. They remain subordinate to the chat emulator restrictions. The server validates callable Auth claims and derives the subject exclusively from that identity before opening Firestore. It rejects unexpected fields. The response contains no per-peer data or moderation details.

The per-instance limiter permits up to four parallel reads and six arrivals per UID per ten seconds, with 512 bounded admission records. Callable options set two instances and an eight-second timeout. These limits are instance-local and do not substitute for a separately approved distributed abuse-control strategy for any future remote use.

## G. Queries and indexes

Queries use owner recipient and pending status, authenticated participant and accepted consent, or the fixed owner subcollection for notices. Document-ID order enables deterministic 32-row paging and detects missing legacy time fields. Related document lookups are deduplicated and sent in batches of up to 96. Queries completed on the pinned emulator. Firestore Rules and the index manifest were left unchanged. The named emulator test verifies local read behavior. Verify the `chat_requests(recipientId,status)` and `private_conversations(participantIds CONTAINS,consent)` index candidates on the approved target before any remote deployment decision. The emulator results do not establish remote index availability or billing.

## H. Client identity and refresh

The provider shares one React Query cache keyed by Firebase app name, project, database, UID and session epoch. The response is runtime-validated against the active user. Sign-out, identity change and permission loss hide values, cancel relevant queries and remove the old cache. No counter storage is persisted or hydrated. The hook uses a two-second coalescing window and a 30-second foreground freshness window. It invalidates after qualifying successful operations, confirmed page changes, reconnect and foreground return, with two jittered retries. Hidden and offline screens do not poll. Stale, unknown and denied values hide badge digits. [Provider](../src/components/ActivityCountsProvider.tsx) · [Runtime validator](../src/lib/activity-counts-state.ts).

## I. UI

Home displays independent actionable request and unread conversation totals alongside existing previews. Desktop Chats and Notifications and the existing mobile dock and notification button display their own values. The Received request control exposes its own count and Sent stays status-only. Counts are localized and compact displays use `99+` with the complete count in the accessible name.

[Mobile Home with separate badges](evidence/phase2b2b/dashboard-mobile.png) · [Mobile conversation and composer](evidence/phase2b2b/conversation-mobile.png) · [Desktop Home](evidence/phase2b2b/dashboard-desktop.png).

## J. Legacy and unavailable handling

Legacy classification uses canonical records at read time. No counter read initializes conversations, acknowledges notices, rewrites history or creates documents. Existing read initialization can assign zero cursors to formerly uninitialized history, which may expose previously untracked unread messages. A later migration would need separate review. A budget or ambiguous record returns unavailable for the affected metric. An authentication error or an invalid snapshot rejects the request.

## K. Historical fixture synchronization

The three corrected browser fixtures were synchronized from the prior temporary copies with their permanent project guards restored. Discover and requests use the actual Discover route and accessible filters. Workspace asserts the notification container, 50-row first page, specific older row, stable order, read state and terminal control. The three counter-free host Chrome baseline cases passed before the counter code changed. [Discover](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/baseline/discovery.browser.mjs.log) · [Requests](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/baseline/chat-requests.browser.mjs.log) · [Workspace](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/baseline/chat-workspace-mvp.browser.mjs.log).

## L. Performance and operation costs

The cooperative transaction deadline is 3.5 seconds, with one awaited read at a time. The subject lookup and metric budgets of 512 request, 900 conversation and 384 notice reads give a maximum of 1,797 tracked document reads or minimum query charges per invocation. The callable enforces a separate request deadline. Tracked reads include missing lookups and empty page query minima. Firestore billing, index work and retries can differ from this counter.

| Local synthetic workload | Observations | Tracked reads per invocation |
|---|---:|---:|
| Empty eligible account | 5 | 4 |
| Typical active account | 5 | 61 |
| 52 pending requests, 52 unread conversations and 104 unread notices | 5 | 1,041 |
| 140-message history with 166 notice records | 5 | 221 |

The final 20 representative read-service observations had p50 123 ms and p95 282 ms, with zero observed unavailable results or timeouts. This meets the local sample targets and does not establish a population error rate. The intentionally over-budget account returned unavailable at 384 notice reads, keeping the other metrics intact. An injected deadline also produced unavailable metrics. The timing excludes callable transport overhead, retries and browser rendering. A cost estimate for a cohort is its measured average reads multiplied by refreshes and users, plus callable requests, compute and network. At the architecture plan's three daily refreshes the typical local shape implies 183 tracked reads and three callable invocations per active user per day. No Firebase prices or live capacity were inferred. [Final measurements and budget assertions](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/activity-backend-final/activity-counts.emulator.mjs.log).

The authenticated Chrome test observed one counter request after eight synchronous focus events. It also opened a second tab under the same account and verified independent browser contexts during account switching. First-load offline, reconnect, same-owner stale data, and retry were exercised. The single burst result is a local coalescing check. Longer-running multi-device traffic was outside this test. [Final Chrome test log](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/activity-chrome-signedoff/activity-counts.browser.mjs.log).

## M. Executed verification

| Check | Result and evidence |
|---|---|
| Historical counter-free host Chrome baseline | **3 passed.** See §K. |
| New activity emulator, Rules and HTTP suite | **7 passed** on the final backend build. Includes direct write/read denial, exact counts of 52/52/104, transaction read-time proof, legacy and budget states, isolation, named DB read service, and source records unchanged by counter reads. [Log](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/activity-backend-final/activity-counts.emulator.mjs.log). |
| Existing callable HTTP regression | **1 passed.** Uses real synthetic Auth tokens and the existing consent callables on the scoped emulator. [Log](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/activity-backend-final/chat-consent.http.mjs.log). |
| Existing consent and Rules regression | **50 passed.** Includes consent, blocking, finance and Calendar containment. [Log](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/activity-backend-final/chat-consent.emulator.mjs.log). |
| Scoped application and Functions units | **48 application tests and 64 Functions tests passed.** Includes eight added counter unit cases plus relevant security, Learning, Calendar, navigation, dashboard and chat regression coverage. [Application log](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/final-application-unit.log) · [Functions log](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/final-functions-unit.log). |
| TypeScript, changed-file ESLint and Functions compilation | **PASS.** App and E2E TypeScript, scoped lint and staged Functions compile returned zero. [Exit codes](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/final-engineering-exits.json) · [Functions compiler log](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/final-functions-compile.log). |
| Default-disabled production build | **PASS.** Production environment validation, Vite/Nitro client and SSR build and distribution preparation in a fresh loopback-guarded staging copy. [Build log](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/final-production-build.log) · [Distribution log](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/final-production-dist.log). |
| Authenticated activity Chrome | **1 scenario passed.** Covers acceptance, rejection, cancellation, message and notice independence, blocking/unblocking, cold offline and reconnect, held old-owner reply during account change, a positive total alongside an empty first-page preview, widths 320/390/768/1024/1440 in both languages and themes, composer clearance, and zero scoped axe violations. [Test log](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/activity-chrome-signedoff/activity-counts.browser.mjs.log) · [SDK binding and network containment](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/activity-chrome-signedoff/host-browser-binding.json). |
| Feature-disable browser rollback | **1 scenario passed.** Preview-only display, no activity request from the rolled-back UI, direct authenticated callable denial and existing chat link available. [Log](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/activity-rollback/activity-counts.browser.mjs.log). |

## N. Regressions and corrections

The baseline repaired three historical locator/fixture mismatches. The initial new Chrome run sampled the mobile dock before geometry settled and compared it with the layout viewport. The final test polls the visual viewport for dock anchoring and independently measures composer overlap. The last pass also verified the spacing adjustment identified during screenshot review. The installed Admin SDK targets ES2021, so query paging uses indexed access for the last row. Snapshot and gate tests use the pinned runtime APIs. [First Chrome attempt](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/activity-chrome/activity-counts.browser.mjs.log) · [Final Chrome pass](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/activity-chrome-signedoff/activity-counts.browser.mjs.log).

The first engineering run found an overly broad TypeScript inference for viewport presence and an omitted shared chat-text source file in the temporary production build copy. The presence annotation leaves the browser-tested output byte-identical after transpilation. The corrected staged source copy built successfully. [Original compiler result](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/app-typecheck-before-presence-fix.log) · [Original build result](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/production-build-before-staging-fix.log).

## O. Changed-file inventory

| Area | Files |
|---|---|
| Backend | `functions/src/activity-counts.ts`, `index.ts`, `chat-access.ts`, `chat-read.ts`, `chat.ts` |
| Client contract and environment | `src/lib/activity-counts.ts`, `activity-counts-state.ts`, `firebase.ts`, `firebase-environment.ts`, `chat-requests.ts` |
| State and interface | `src/components/ActivityCountsProvider.tsx`, `useActivityCounts.ts`, `ActivityCount.tsx`, `DashboardActivity.tsx`, `AppNavigation.tsx`, `app-navigation.css`, `workspace/exchange-dashboard.css`, `chat/usePagedRows.ts`, `src/routes/__root.tsx`, `src/routes/chats.tsx`, and Uzbek and English locale JSON |
| Tests | New `functions/test/activity-counts.test.mjs`, `test/activity-counts.unit.test.mjs`, `test/activity-counts.emulator.mjs`, `e2e/activity-counts.browser.mjs`, and the three historical fixtures listed in §K |
| Deliverables | This report and three screenshots under `docs/evidence/phase2b2b/` |

## P. Repository integrity

All 1,478 pre-existing Git status entries were retained. The final inventory adds 14 intended paths. A SHA-256 check covered 388 pre-existing source, test and policy files and found 19 expected existing-file edits and no unexpected change. The Rules, index manifest, database configuration and package manifests remained unchanged. Branch and HEAD matched the baseline. Firebase CLI released all checked QA ports. [Integrity evidence](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/final-integrity.json).

## Q. Feature gates and rollback

The host harness enabled `ACTIVITY_COUNTERS_EMULATOR_ENABLED=true` and `VITE_ACTIVITY_COUNTERS=true` only in the fresh synthetic activity stack. The rollback run restarted the isolated app and services with both flags off. It observed zero activity calls from the fallback UI and confirmed an authenticated explicit probe returned `FAILED_PRECONDITION`. The feature-on account-switch case separately verifies memory isolation and sign-out purge. No counter documents require cleanup. [Rollback log](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/results/activity-rollback/activity-counts.browser.mjs.log).

## R. Remaining limits and reproduction

The eligible sample is small and synthetic. Latency, scoped accessibility and geometry were measured locally on the Windows host. Mobile viewports, offline connectivity and a hidden document were controlled in Chrome. Physical Android and iOS devices were outside this run. The legacy and incomplete data test fixtures were created only under isolated test identities. Live indexes, data coverage, aggregate privacy implications for real accounts and distributed abuse controls require separate pre-release review. No counter-triggered migrations, jobs or summary writes exist.

Reproduction uses the staged test harness referenced below. In a dedicated shell with no existing test listeners, set `QA_BROWSER_SUITES` to `e2e/activity-counts.browser.mjs` and `QA_BROWSER_EVIDENCE` to a fresh evidence directory name, then run `run-activity.ps1 browser`. Run `browser disabled` with another evidence directory for the rollback case. For the backend set the suite list to `test/activity-counts.emulator.mjs,test/chat-consent.http.mjs,test/chat-consent.emulator.mjs` and run `run-activity.ps1 backend`. The temporary HTTP test copy changes only the accepted synthetic project literal. The launcher clears credential overrides, checks memory and port ownership, uses Firebase CLI lifecycle management, and verifies containment and binding before browser assertions. [Host launcher](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/run-activity.ps1) · [Browser and emulator runner](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/host-runner-activity.cjs) · [Engineering check script](C:/Users/farho/AppData/Local/Temp/peerswap-2b2b-9d9ea8e8/run-engineering.ps1).

## S. Decisions

- **Local Phase 2B.2B completion — GO.** All mandatory local acceptance gates were exercised. The final mandatory suites recorded no failures, skipped cases or infrastructure blockers. Earlier failures and their corrections are preserved in §N.
- **Remote staging deployment — NOT AUTHORIZED.**
- **Production activation — NOT AUTHORIZED.**
