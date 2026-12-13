# Phase 3A security verification

All behavioral evidence below uses disposable demo projects on loopback. The rules/transaction suite used a fresh project namespace on port 8187. HTTP used Auth 9197, Functions 5187 and Firestore 8187. No shared application emulator reset, remote credential, production account or production database was used.

## What the tests exercise

- The callable rejects unauthenticated users, outsiders, pending consent, ineligible profiles, forged fields, malformed surrogates, oversized and blank messages. HTTP verifies the Firebase callable boundary with local Auth tokens.
- Two concurrent submissions using the same actor/action ID and canonically equivalent text produce the same acknowledgment. Changed text fails. An acknowledged action can be replayed after later sends. Simultaneous opposite-direction sends receive distinct consecutive sequences. The original introduction retains sequence 1 and identical contents.
- A send racing a block either commits before the block or is rejected. After the block, neither participant can send or replay an earlier successful acknowledgment. Accepted history remains participant-readable under the Phase 2 policy. An outsider with an admin claim cannot query that history.
- Concurrent contenders for the thirtieth sender slot produce one success. Replay does not consume another slot. With an injected server clock, the slot is occupied at 59,999 ms and expires at 60,000 ms.
- Sequence underflow, fractional values, tail mismatch, unsafe increment and inconsistent receipt/message state fail closed. No repair is attempted. A deliberate failed commit tests rollback of message, conversation, inboxes, limiter and receipt.
- The actual client page helper returned 55–6, then 5–1 after a new sequence 56 arrived. The next older page was empty and a fresh head query found 56. Rules rejected a 51-row query and direct message create/update/delete.
- Existing Phase 2 tests exercise pair/control privacy, grant provenance, immutable membership, financial isolation and fail-closed gating. The client reads immutable messages under one accepted parent. Pair controls, operation receipts and rate limits remain server-only.

## Verification boundaries

These are emulator correctness tests, not deployed IAM/rules validation or production throughput benchmarks. Replaying after a committed send exercises the lost-ack recovery path without inducing an actual network outage. Historical stored data is not migrated or exhaustively scanned; the sender validates the authoritative grant, introduction, current tail and any reused receipt. Account eligibility is read from application profiles, with Firebase authentication at the callable boundary.

The offline deployment-preparation helper verified 12 compiled artifacts and the named-database target. Read-only release preflight exited 1 as intended. Its outstanding gates are the historical calendar/attendance inventory and explicit approval of the hosting target, maintenance window and rollback/roll-forward procedure. Separately, legacy channel/block compatibility, receipt retention, abuse/cost monitoring and production configuration require review. The server still has no production enable override.

## Final checks executed

| Suite | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: |
| Isolated Firestore emulator (22 Phase 2 + 7 Phase 3A) | 29 | 0 | 0 |
| Existing Functions regressions | 47 | 0 | 0 |
| Existing application unit tests | 28 | 0 | 0 |
| Total counted tests | 104 | 0 | 0 |

The separate callable HTTP smoke script exited 0, including its seven existing consent groups plus four private-send checks. Application and e2e TypeScript checks, Functions compilation, focused ESLint and the production build passed. The build emitted a chunk-size warning. In an intermediate run the rollback fixture expected an already-exists error but issued two incompatible writes to the same document. The fixture now injects a failed create on a separate existing document; the entire emulator suite was rerun and all rollback assertions passed.
