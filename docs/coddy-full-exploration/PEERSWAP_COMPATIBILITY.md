# PeerSwap compatibility

| Capability | Current authority | Change type | Priority |
| --- | --- | --- | --- |
| Course routes and continuously browsable Journey | Curriculum manifests. Existing Python marks are local, signed HTML/CSS uses owner-scoped V2 state | Presentation adapter and frontend | P0 |
| Practice, hints and feedback | Public authored formative checks | Frontend | P0 |
| Signed attempts and results | v2-callables.ts and v2-service.ts already enforce context, expiry, ticket and idempotency constraints | Preserve existing architecture | P0 |
| Progress and XP awards | xp-v2.ts writes epoch/generation-bound receipts and projections under Policy 2 | Preserve backend, render verified balances explicitly | P0 |
| Editing | Existing Monaco and scope-aware draft persistence | Presentation and QA | P0 |
| Python run and grading | No qualified secure runner. Existing assessor is for structured evidence | Separately authorized trusted runtime and receipt integration | Separate |
| Daily tasks, streak and achievements | Weekly/lifetime XP projection is a foundation, not mission/streak storage | New eligible events, explicit clock and idempotency. No imported XP rules | P1–P2 |
| Leaderboards and leagues | Weekly verified score available as a building block | Separate privacy, eligibility, tiers and scoring decisions | P2–P3 |

Repository anchors: `src/features/learning/v2/PythonStudy.tsx`, `PythonJourney.tsx`, `PythonEditor.tsx`, `functions/src/learning/v2-service.ts`, `xp-v2.ts`, `xp-policy.ts`. Existing C.1, C.2 and rebuild reports are mapped in the index. No backend rewrite identified.
