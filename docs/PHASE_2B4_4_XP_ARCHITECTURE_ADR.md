# Learning XP architecture and policy

## Decision

Learning XP recognizes verified educational outcomes. It has its own collections, units and presentation. Policy 1 uses these server-owned values.

| Event or component | XP |
| --- | ---: |
| First verified assessment success | 10 |
| Correct on the first graded attempt | +5 on the assessment event |
| First completion of a lesson’s required checks | 20 |
| Released beginner, intermediate, advanced difficulty | +0, +10, +20 on the lesson event |
| First eligible module completion | 50 |
| First course completion | 100 |

The earlier strategy’s completion-only awards, caps and Asia/Tashkent competition boundary were open proposals. The latest phase brief authorizes assessment and milestone rewards, historical lifetime reconciliation and a provisional Monday UTC week. Policy 1 does not introduce a spending capability, daily XP cap or weekly competition. Existing assessment limits still apply. All ten reviewed verified releases use beginner course metadata. Intermediate and advanced rewards are covered by synthetic policy cases. Unknown difficulty adds zero. [Earlier decisions](research/LEARNING_FOUNDER_DECISIONS.md)

## Identity and authoritative writes

Hash the JSON tuple of the XP domain, reward kind, logical course and logical subject with SHA-256. The learner’s private path scopes the identity. Release, generation, policy and time are retained as metadata. Generation stays outside the hash, so it cannot silently turn a replay into another award. Explicit authorized Learning erasure deletes the data, and a fresh learning generation starts empty.

The server checks an explicit release outline against the immutable publication registry. The checked-in XP outline has a test against the authored manifest. The C++ stock count and threshold and the two Interface Design booking lessons share XP identities with their corresponding expanded checks. Old module groupings have different requirements from expanded modules, so the two archived outlines’ four ambiguous module awards are excluded. Course identity is stable across both versions. Unknown release metadata grants no XP. New releases require explicit reviewed reward metadata.

The signed verifier handles authentication, attempt validation, receipt replay, quotas, grading and authoritative completion. A correct response can produce up to four reward events. First-attempt and difficulty components are recorded within their corresponding events. Possible sibling proof is checked before live awards. The same Firestore transaction reads deterministic ledger IDs and relevant counters before it writes the receipt, result, progress, missing XP events, lifetime and weekly counters. Replay returns the original grading acknowledgement without a fresh award payload. Newly awarded responses include only safe reward components, IDs, and confirmed lifetime XP. [Firestore transactions](https://firebase.google.com/docs/firestore/manage-data/transactions)

## Private storage

| Path under the eligible owner’s profile | Purpose |
| --- | --- |
| `learning_xp_events/{hash}` | Append-only component, release and source IDs, achievement time when known, award time, policy, generation, historical flag and week ID when eligible |
| `learning_xp_summary/current` | Lifetime XP, event count, generation and timestamps |
| `learning_xp_weeks/{ISO week}` | Weekly XP and event count, inclusive start, exclusive end and policy version |
| `learning_xp_private/reconciliation` | Owner-generation cursor, completion flag, rate limit and skipped evidence count |
| `learning_xp_private/repair` | Rate limit for owner lifetime-summary reconstruction |

The Rules deny direct client access to all four XP collections. An eligible owner reads a bounded projection through the callable using only the active generation as input. XP never enters public Profile documents, Discover, PeerPoints or financial writes. The server gates on the exact existing emulator binding, explicit opt-in and trusted activation time. The frontend also requires development mode, emulators and the existing Learning preview gates. The demo launcher sets both gates together. A rollback hides the UI and stops new XP activity while retaining records.

UTC Monday 00:00 is the half-open boundary. A live event uses its trusted graded time. Historical and missing-time awards are lifetime-only. There is no destructive reset and no public ranking query. Reconciliation scans one enrollment and up to two bounded result sets per transaction. [Reconciliation](PHASE_2B4_4_XP_RECONCILIATION_REPORT.md)
