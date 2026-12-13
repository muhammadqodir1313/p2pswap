# Phase 3B security verification

All results below were executed during Phase 3B. Behavioral checks used disposable demo namespaces, Firebase Auth/Functions/Firestore emulators and synthetic users. The Firestore runner pins loopback port 8187 and allocates a new namespace per run. No database clear/reset or production backfill was executed.

## Reproducing the checks

Use Node 22 for Functions, the installed Node 24 frontend runtime for application checks, and Java for the Firestore emulator. Run from the project root.

1. `node scripts/verify-deploy-preparation.mjs` under Node 22. This builds and verifies the Functions output and resolves the CLI database target offline.
2. `node node_modules/firebase-tools/lib/bin/firebase.js emulators:start --only firestore --project demo-peerswap-chat-local --config firebase.chat-test.json`. With that dedicated process running, execute `node scripts/test-chat-consent.mjs` under Node 22.
3. For real callable HTTP protocol checks, use project `demo-peerswap-chat-http`, FIRESTORE_EMULATOR_HOST=127.0.0.1:8187, FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9197 and CHAT_REQUESTS_EMULATOR_ENABLED=true. Under Node 22 run `node node_modules/firebase-tools/lib/bin/firebase.js emulators:exec --only auth,functions --config firebase.chat-test.json --project demo-peerswap-chat-http "node test/chat-consent.http.mjs"`. The script validates its environment before creating disposable users. Functions port is 5187.
4. `node --test functions/test/*.test.mjs`, `npm run test:unit`, `npm run typecheck`, and `npm run build`. Focused ESLint ran on the read service, shared conversation authorization, send/consent integration, client contracts and emulator test files.
5. `node scripts/release-preflight.mjs`. This is a read-only local check.

## Observations

- Concurrent initialization calls on a 68-message historical fixture committed prefixes 32, 64 and 68. An interrupted caller resumed from the saved checkpoint. Concurrent send/read attempts during the first batch failed with initialization-required. The completed projections counted all historical incoming messages once, created zero historical notifications and preserved the original intro document. A malformed continuation and an inconsistent checkpoint both left the partial state unpublished.
- Two devices sharing an identity acknowledged through incoming sequences 10 and 6 concurrently. Their authoritative cursor converged at 10; replaying 6 did not move it. Both device contexts subsequently read one new unread message. In a separate test, a genuinely advancing acknowledgment raced an incoming send. The acknowledgment covered the intended prefix and the new message remained unread.
- Read versus canonical block and read versus profile disable were started concurrently. A successful read had to precede the restriction; after restriction, new attempts and retries failed. A lost acknowledgment was modeled by replaying a committed action after newer progress. Different payloads under the same key were denied.
- Owner-only inboxes, participant-only parent receipts, server-only ordinal rows and explicit write denials held under client SDK access. An admin-claim outsider, forged ordinal, cross-conversation message ID, future boundary, own outgoing boundary and unauthenticated call were rejected. The HTTP smoke independently verified token handling, outsider denial, accepted acknowledgment, replay and the ready initializer response.
- The send rollback probe injected a failed Firestore commit precondition after staging writes. It checked the parent, inboxes, quotas, receipt count, messages, unread count, ordinal count and notification count. Replayed sends produced one recipient notification and one increment. Dismissing a notification left unread unchanged; marking a message read left independent notification state alone.
- Counter overflow, invalid cursor ranges, null state, and a mismatched inbox projection failed closed. The initial frontend typecheck caught a missing guard for an absent peer cursor. The corrected helper returns sent when that cursor is missing; the final application/e2e typecheck, focused lint and production build passed.

## Limits and release gates

No browser/UI, push delivery, production integration, historical production inventory, destructive reset suites or load benchmark was executed. There is no new UI. Tests cover concurrent server operations and authoritative Firestore observations on two client contexts; they do not simulate two physical devices or prove human attention. Production contention, notification volume, initialization cost and receipt/ordinal/notification retention need operational review.

Offline preparation verified 16 compiled artifacts. Release preflight exited 1 with its existing BLOCKED result for historical calendar/attendance provenance and explicit hosting, maintenance and rollback approval. Legacy messaging channels still require a separate consent/block compatibility plan. No production-enable override exists.

## Final counts

| Counted suite | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: |
| Phase 2 consent emulator | 22 | 0 | 0 |
| Phase 3A message emulator | 7 | 0 | 0 |
| Phase 3B read/notification emulator | 8 | 0 | 0 |
| Existing Functions regression | 47 | 0 | 0 |
| Existing application unit | 28 | 0 | 0 |
| Total | 112 | 0 | 0 |

In addition, one standalone callable HTTP smoke script passed (0 failed, 0 skipped). Its assertions are excluded from the 112 unit/emulator tests. The production build retained its bundle-size warning. All fourteen requested verification categories were exercised; the intentional exclusions are listed above.
