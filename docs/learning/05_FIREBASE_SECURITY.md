# 05 · Firebase security and consent

## Existing boundaries

The rules in [firestore.rules](../../firestore.rules) deny unmatched resources. Firebase Admin calls bypass client rules. Current client and server configuration bind the normal app to a named database and approved local emulators to a demo project and default database. [Firebase rules setup and server SDK boundary](https://firebase.google.com/docs/firestore/security/get-started).

Signed-in readers can read top-level profile fields, so private learning data must live in explicit subcollections. Existing chat operations enforce pair state and access in Functions and rules. Admin UI routing is a presentation check. No learning callable, learning rules or trusted account-delete routine was identified in the inspected application/Functions source. A deployed external cleanup mechanism remains unknown.

## Proposed authorization matrix

| Data or operation | Anonymous | Owner | Other learner / ordinary admin UI | Trusted authority |
| --- | --- | --- | --- | --- |
| Published lesson DTO | According to approved route/publication policy | Read approved release | Read approved release | Publisher writes after review |
| Draft content and evaluator artifacts | Denied | Denied | Denied | Scoped release/build identities |
| Enrollment and activity result | Denied | Bounded read only | Denied | Learning service writes after validation |
| Full attempt receipt, rate limits | Denied | Via sanitized API response only | Denied | Authenticated learning service |
| Execution response | Denied | Owner-specific sanitized response | Denied | Broker publishes validated state |
| Peer question draft | Local to signed-in learner | Edit locally | Only receives explicitly submitted authorized text | Existing chat service handles transport |

Add explicit rules for every owner path that is client-readable. Match authenticated UID to path and deny all direct writes. Authorize list with required limits and exact owner scope. No catch-all learning write and no profile update allowlist addition. Keep draft/private data outside public asset arrays and browser hydration. Admin SDK services derive UID from request auth and validate active account eligibility, environment, request shape, version, publication and operation policy. App Check can be evaluated as abuse defense, with auth, ownership and quotas enforced independently.

## Idempotency and privacy

Reuse the transaction pattern in [chat.ts](../../functions/src/chat.ts) and [private-message.ts](../../functions/src/private-message.ts) as a reference. A receipt binds operation kind, UID, target release/activity version and canonical input digest. Look up matching receipts before quota consumption, then apply accepted-attempt quotas and completion in one atomic transaction. Validate current access before returning an old receipt. Bound answer sizes, key lengths, history reads, time windows and contention per UID.

Partition private cache by environment, UID and release. Gate queries until auth/profile is ready. Cancel or invalidate learning requests, clear learning caches and drafts on account change, and discard late responses from a superseded auth session. Prevent private SSR hydration and shared cache, CDN or service worker caching of private results. Do not store private inputs in URLs or analytics.

Before real-user writes, specify TTL and deletion treatment for attempts, drafts, results, receipts and queued compiler work. Trusted cleanup is idempotent and checks the intended UID/project. Stop new mutations when deletion begins, cancel or disregard outstanding job results, remove descendants explicitly and verify completion. Firestore's document delete does not cascade to subcollections. [Firebase deletion behavior](https://firebase.google.com/docs/firestore/manage-data/delete-data).

## Chat integration

- Keep request creation, acceptance and messaging on the existing service. Client-side exclusions are an initial filter. Server state and rules remain authoritative for block, consent and availability checks.
- In an eligible new pair, present the question as an editable introduction. The recipient can read submitted introduction text while considering a pending request, and existing acceptance materializes that text as an intro message. Clearly state the audience before the learner sends it.
- On incoming or outgoing pending state, open the existing request flow. Do not append a question to pending data. After an accepted conversation is available, offer the still-local draft in its composer. Require explicit send in that composer or explicit request submission.
- Carry a canonical skill ID and approved public lesson reference where useful. Keep private answers, run history, grading data and hidden tests out of the draft. Scope the draft to UID, recipient and lesson. Clear it when declining, switching accounts or selecting an incompatible recipient.
- `chatWorkspaceEnabled` and the Functions chat gate currently support specific emulator environments. Preserve no-match, partial-results, service unavailable, incoming, outgoing, blocked and error states. Production partner handoff depends on the separately approved chat rollout.

Emulator verification is required before new learning rules are accepted. The matrix and exact negative assertions are in [10_TEST_AND_RELEASE_PLAN.md](10_TEST_AND_RELEASE_PLAN.md).
