# MVP-1C implementation plan

Reuse ChatDirectory, ChatEntry, Consent, request callables, canonical request snapshots and existing notifications. Add pair-specific entry resolution independent of bounded sidebar history, fail-closed state presentation, discovery card actions and pending counts. Show the canonical request in incoming notifications. Preserve introduction validation and in-memory idempotency IDs; no localStorage request state. Verify two-account emulator journey, terminal transitions, block/duplicates and unchanged synthetic finance snapshots. Production gates and financial code stay intact. No MVP-1D work.

## Implemented journey

Discovery cards and partner details reuse ChatEntry. It resolves the pair through existing owner inbox, owner block projection and role-scoped pending-request queries. It presents eligible, unavailable, loading, retry/error, blocked, incoming, outgoing or existing-conversation states. An old conversation omitted from the 50-row sidebar is resolved by the peer-specific query. Existing conversation takes priority over another create action. Blocked owner-side state disables contact; reverse block remains private and the backend denies it without disclosing that private projection.

Introduction and ChatEntry share the resolver. Introduction retains the existing shared server normalizer, Unicode/trim/length policy and useAction in-memory retry IDs. The form now explicitly disables the submit button while busy and associates validation/help with the textarea. No request state is copied into localStorage. Existing useAction synchronous locking prevents repeated submission before React updates the button.

Existing createChatRequest, acceptChatRequest, rejectChatRequest and cancelChatRequest remain the only lifecycle mutation paths. Canonical states are pending, accepted, rejected and cancelled. A repeated create can return the existing request/conversation rather than throw a duplicate error; this preserves the established idempotent contract. Only recipient acceptance/rejection and sender cancellation are permitted. Existing block/rate/eligibility checks are unchanged. Acceptance creates one conversation and introduction. No frontend introduction message is independently inserted.

Chats and Notifications use existing Firestore sources. The incoming notification renders SelectedRequest, which subscribes to the canonical request document. Action buttons therefore update when the request becomes terminal. Sender selected-request snapshots and existing acceptance/decline notifications supply feedback. Incoming counts on the workspace Requests/Notifications tabs deduplicate loaded pending IDs. They describe loaded results, not a global count. Notification acknowledgement continues through the existing callable.

## Source and test inventory

- src/lib/chat-entry.ts — pure entry-state and pending-count decisions.
- src/components/chat/entry-data.ts — shared peer-specific existing-state resolver.
- src/components/chat/directory.tsx — honest gated entry and direct conversation/request navigation.
- src/components/chat/Consent.tsx — shared resolver, progress, validation association and duplicate-submit feedback.
- src/components/PartnerDiscovery.tsx — existing ChatEntry on discovery cards.
- src/routes/chats.tsx — pending counts and canonical incoming request rendering in Notifications.
- src/lib/i18n/locales/uz.json — new Uzbek request labels and hints.
- test/chat-entry.unit.test.mjs — four added unit cases.
- e2e/chat-requests.browser.mjs — isolated browser integration scenario.
- e2e/artifacts/mvp1c/conversation.png — synthetic conversation screenshot.
- docs/MVP_1C_IMPLEMENTATION.md — plan, report and handoff.

Generated build output and local Playwright inspection artifacts are verification outputs. No Functions, Rules, financial, account-provisioning or backend-gate source was changed in MVP-1C.

## Executed verification

Node 24 frontend and Node 22 emulator service runner used installed dependencies. Firestore was 127.0.0.1:8187, Auth 9197 and Functions 5187. Test process credentials pointed to a nonexistent local file, metadata host to loopback, and remote HTTP proxies to an unused loopback port. The dedicated service runner chooses a new demo-peerswap-chat-* project. Browser uses demo-peerswap-chat-ui, fresh synthetic identities, no emulator reset and current local Rules loaded only into that emulator. Browser requests are restricted to loopback/data URLs; the login helper verifies the frontend emulator project before entering credentials.

| Command | Actual result |
|---|---|
| Node24 node --experimental-strip-types --test test/weekly-points.test.mjs test/*.unit.test.mjs | 46 passed, zero failed/skipped |
| Node22 node scripts/test-chat-consent.mjs | 53 passed, zero failed/skipped; 99.82 seconds |
| Node24 node --test e2e/chat-requests.browser.mjs | Final guarded run passed 1/1, zero failed/skipped; 37.51 seconds |
| npm run typecheck | Passed |
| npm run build | Passed; local output only |

Focused lint passed with `node node_modules/eslint/bin/eslint.js src/lib/chat-entry.ts src/components/chat/entry-data.ts src/components/chat/directory.tsx src/components/chat/Consent.tsx src/components/PartnerDiscovery.tsx src/routes/chats.tsx test/chat-entry.unit.test.mjs e2e/chat-requests.browser.mjs --fix`. Formatting changes were scoped to those files. Later harness-only formatting also passed.

The browser scenario uses two independent accounts for discovery → partner profile → introduction → outgoing pending → incoming Notifications → Requests → accept → conversation. It asserts one request, one persisted introduction, both clients opening/refeshing the conversation and the entry changing to Chatga o‘tish. Three additional synthetic peers cover decline, cancel and block. It verifies a cancelled request has no accept action, blocked contact is denied, the blocking user's directory excludes the peer, and recipient actions work at 390px. Empty introduction produces visible validation; rapid repeated submission produces one canonical request. Existing emulator suites cover unauthorized accept, self requests, concurrent transitions, idempotency, stale lifecycle, rate/block checks and production-gate denial. No new emulator test count is claimed for the unchanged suite.

Early browser attempts failed because an unscoped locator matched discovery buttons during route transition. The harness now waits for the partner heading before selecting the profile action. Assertions were retained. Successful runs checked zero page errors. Repeated runs are not counted as extra scenarios.

Final counted total is 100 passing cases (46 unit + 53 emulator + 1 browser), zero failed/skipped. This is local evidence only. Lint, typecheck and production build each exited zero.

## Financial isolation

For every browser synthetic user, peercoins, weekly_lessons_used, weekly_points_used and plan match their before-flow values. Learner/teacher ledger queries and requester swap-session queries return no records for those users. The frontend request path imports only the existing chat request API. It does not call swap creation, quota, subscription, settlement or payment functions. Fixtures establish synthetic initial profiles, then lifecycle actions leave financial fields unchanged. Provisioning and all existing real balances/financial history remain untouched.

## Remaining boundaries and handoff

No local functional blocker was found in the verified flow. Public chat remains unavailable outside the approved emulator environment. Deployed indexes/policies, IAM and production configuration are unverified and require separate authorization. Reverse-block directory/entry presentation cannot inspect another user's private blocks; server authorization continues to deny that contact. No private projection permissions were expanded.

The peer resolver adds bounded reads per visible entry (owner block, inbox and two pending queries when no conversation exists). Directory changes refresh entry state. The existing sidebar/request/notification feeds remain capped at 50. MVP-1D should optimize pair-state cache invalidation, add complete list pagination/search/previews, and verify physical keyboard/screen-reader behavior. It should preserve this consent workflow and existing message/read APIs. No media, attachments, lessons, video or payments were added.

No staging/production access, remote deployment/policy update, migration, destructive reset, historical deletion, real finance mutation or Git commit/push occurred. Stop after MVP-1C.
