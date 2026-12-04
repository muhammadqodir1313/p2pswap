# MVP-1D implementation plan

Reuse the current two-column workspace, message viewport/composer, read-state pipeline and consent UI. Add loaded-name search, server-written owner-inbox previews, bounded realtime list pages and stable pair cache keys. Keep sequence-based message history/scroll anchoring. Test preview authorization, two-account realtime/read/unread behavior, older-list navigation, lifecycle regression and account isolation locally. No production gate, financial, provisioning or Rules changes.

## Workspace and data flow

The /chats workspace retains Conversation, Peer, Consent, useDisplayRead, the server messaging API and request/notification documents. ConversationSidebar composes the existing Peer/avatar with name search, plaintext preview, activity time, unread badge and selected state. Search is explicitly across loaded conversations. Profile names use the existing UID-scoped chat-peer Query cache, with 60-second stale time, shared with Peer rendering. No message listener is added per row.

Messages remain server-created in private_conversations/<id>/messages, read with accepted-member Rules. The existing latest-50 sequence listener, older-message bounded query, deduplication, chronological rendering and scroll anchoring remain. The composer retains shared text validation, IME protection, Enter/Shift+Enter, synchronous submission lock and operation-receipt retries. Persisted messages display sent/read, not an invented delivery acknowledgement. Existing screen-reader announcements remain alongside a log region with live reading disabled to avoid replaying older history.

Draft text and an uncertain-send operation ID are kept in memory under chat-draft/UID/conversation. Normal sidebar switching restores composition and preserves the retry identity. Successful send clears them. Workspace cleanup removes chat peer/entry/draft caches for that UID; logout/account-switch cannot reuse another identity's keys. Drafts are not durable across full reloads or workspace exit. Canonical messages never use localStorage.

Existing mobile list-first/full-screen-selected layout, viewport resizing, back action and safe-area composer remain. Workspace controls have minimum 44px mobile sizing and 16px text inputs. Physical keyboards, VoiceOver and TalkBack were not tested.

## Preview projection and authorization

The consent acceptance transaction and ordinary private-message transaction now write optional lastMessagePreview into both existing owner inbox documents. It contains at most 160 Unicode code points, stored atomically with the existing activity/read projection. UI formatting normalizes whitespace and truncates at 120 code points. React renders it as text. No separate collection, message listener, extra transaction or additional document write is introduced.

Owner-only chat_inbox Rules are unchanged. The new emulator case rejects outsider reads and forged client preview writes. Historical inboxes without the optional field display an explicit unavailable-preview fallback until a subsequent legitimate send updates them. No historical backfill or migration was run.

## Pagination and costs

usePagedRows keeps one server-synchronized listener per explicitly loaded 50-row page. DocumentSnapshot cursors anchor older queries. Inbox order is lastMessageAt descending; requests/notifications use createdAt descending, with Firestore's implicit document-ID tie-break. The local archive deduplicates IDs, merges live updates and retains observed records when activity moves a boundary. Each added page starts one listener, without restarting earlier pages. Retry resets loaded pages; source/UID/unmount invalidates callbacks and stops every page listener.

Initial cost is up to 50 documents per mounted feed; each Load More adds up to 50 initial reads plus subsequent changed-document deliveries. Older loaded pages remain live, so listener count grows with explicit pagination. Memory grows with loaded/observed records and is released on cleanup. Existing message history has its separate 50-message live head and bounded older-page reads. Long-running memory/capacity is unverified.

Profile-name search adds at most one cached profile read per loaded peer per cache interval. The pair resolver retains the existing four bounded lookups when no inbox exists. Its cache now has a stable UID/peer key and a 15-second stale interval, always revalidates on mount, and refreshes on that pair's request-status/relationship changes. Unrelated messages/read counters no longer create new cache entries. Request/block action completion or failure invalidates entry caches for the actor. Existing backend checks remain the final authority.

firestore.indexes.json prepares recipientId/createdAt and senderId/createdAt request indexes and is referenced by the existing named-database firebase.json entry. Inbox and notification subcollections use their existing single-field activity indexes. No index or Rules was deployed. Emulator success does not verify remote index availability.

## Verification and limitations

Executed against installed runtimes only, with Node 24 frontend and Node 22 Functions. Emulator host was loopback, project demo-peerswap-chat-ui for the browser; service tests allocated fresh demo-peerswap-chat-* namespaces. Tests used synthetic actors and profile/list fixtures. No emulator reset was performed. Remote HTTP proxy was disabled through an unused loopback proxy with loopback exemptions; browser requests were restricted to local origins. Browser login verifies the application's actual emulator project before submitting credentials.

Commands executed:

- Node24 `node --experimental-strip-types --test test/weekly-points.test.mjs test/*.unit.test.mjs` — 45 passed, zero failed/skipped.
- Node22 `node scripts/verify-deploy-preparation.mjs` — passed, 18 offline generated artifacts verified and local predeploy hook executed.
- Node22 `node scripts/test-chat-consent.mjs` — 54 passed, zero failed/skipped, including preview owner-isolation and unchanged financial fields.
- Node22 `node --test functions/test/*.test.mjs` — 48 passed, zero failed/skipped.
- Node24 `node --test e2e/chat-requests.browser.mjs` — 1 passed, covering the MVP-1C lifecycle regression with preview-aware message locators.
- Node24 `node --test e2e/chat-workspace-mvp.browser.mjs` — final extended scenario passed 1/1, zero failed/skipped, 34.58 seconds. This includes in-memory draft retention, IME dispatch, actual offline/reconnect, failed-send retry and explicit access-denied UI after account switching.
- `npm run typecheck` — passed.
- `npm run build` — passed after draft/retry cache changes. Output was generated locally; suggested deploy commands printed by tools were not executed.

Focused lint command was `node node_modules/eslint/bin/eslint.js src/lib/chat-workspace.ts src/components/chat/usePagedRows.ts src/components/chat/ConversationSidebar.tsx src/components/chat/data.ts src/components/chat/directory.tsx src/components/chat/actions.ts src/components/chat/Conversation.tsx src/routes/chats.tsx functions/src/chat.ts functions/src/private-message.ts test/chat-workspace.unit.test.mjs test/chat-consent.emulator.mjs e2e/chat-workspace-mvp.browser.mjs e2e/chat-requests.browser.mjs --fix`. Hook warnings found initially were corrected; the final source lint had no output.

The browser verifies real authorized sends/replies, two unread messages (introduction plus first send), visible read receipts, refreshed history, loaded-name search, previews, more than 50 conversations, requests and notifications, mobile back/overflow, reduced motion, inactive-room isolation and account-switch denial. Financial fields and plans stay unchanged and no ledger is created for the synthetic learners. No financial endpoint is called by the workspace.

Earlier failures are recorded as failed attempts: the harness first expected one unread while the unread introduction made two; the old lifecycle test matched both a new sidebar preview and message body and was scoped to the message log; the draft check used full-page navigation and was corrected to actual sidebar switching. No assertion was removed to hide a functional failure. Repeat runs count as the same browser scenario.

A later harness edit accidentally tried to select the previous account's conversation from the new account's sidebar. Its absence was correct. That check was restored to direct unauthorized URL navigation and now waits for the access-denied alert before asserting no old messages. Final executed total is 149 passing cases (45 frontend/unit + 48 Functions + 54 emulator + 2 browser), with zero failed/skipped in the final counted runs. Physical IME, native keyboard and multi-hour capacity remain unverified. This report distinguishes those gaps from runner skip counts.

## Exact phase file inventory

- src/lib/chat-workspace.ts
- src/components/chat/ConversationSidebar.tsx
- src/components/chat/usePagedRows.ts
- src/components/chat/data.ts
- src/components/chat/directory.tsx
- src/components/chat/actions.ts
- src/components/chat/Conversation.tsx
- src/components/chat/chat.css
- src/routes/chats.tsx
- src/lib/i18n/locales/uz.json
- functions/src/chat.ts
- functions/src/private-message.ts
- functions/lib/chat.js and functions/lib/chat.js.map
- functions/lib/private-message.js and functions/lib/private-message.js.map
- functions/lib/build-manifest.json
- firestore.indexes.json
- firebase.json (local index reference only)
- test/chat-workspace.unit.test.mjs
- test/chat-consent.emulator.mjs
- e2e/chat-workspace-mvp.browser.mjs
- e2e/chat-requests.browser.mjs (preview-aware assertions)
- e2e/artifacts/mvp1d/desktop.png
- e2e/artifacts/mvp1d/mobile.png
- docs/MVP_1D_IMPLEMENTATION.md

Build outputs are generated verification artifacts. Financial/provisioning functions, subscriptions, security Rules and emulator gates were preserved. No dependencies were installed.

## MVP-1E handoff

Keep production chat gated. Future authorized release needs actual named-database/index/Functions verification and prior release approvals. UX follow-up should consider viewport virtualization, a user-visible upper bound for retained pages, historical preview reconciliation with explicit authorization, and physical-device keyboard/accessibility checks. Retain loaded-scope labels until server-backed global search is separately approved. Existing financial backend remains reachable only under its previous authorization, while MVP navigation/legacy route guards remain in place. Do not treat financial UI hiding as endpoint shutdown. No MVP-1E, lessons, video or payments were implemented.

No staging/production access, real account/data/finance mutation, remote policy change, deployment, migration, destructive reset, historical deletion, commit or push occurred.
