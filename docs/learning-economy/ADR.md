# ADR: Learning gems and the one-way exchange to PeerPoints

**Status:** Accepted by the founder, 4 December 2026. The emulator build is authorized. Production is not authorized.

## Context

The founder wants Coddy-level engagement mechanics in Learning and a link to PeerPoints. After that, the pricing tiers change. Before this ADR, Learning rewards (XP) and PeerPoints were strictly separate, and every finance callable was disabled under MVP-1.

PeerPoints is a closed, human economy. Each account starts with 10 points, and 1 lesson moves 1 point from the learner to the teacher. Points the app mints itself would dilute the value of teaching, so any minting must be small, server-verified and capped.

## Decision

1. **Gems** are a new Learning-only currency. They are **not** XP. XP Policy 2 is unchanged.
2. **Earning.** The server writes every gem award:

   | Event | Gems |
   | ---: | --- |
   | Server-verified lesson completion | +10 |
   | Daily goal reached | +5 |
   | 7-day practice streak | +20 |

   **Python earns no gems** until code execution is qualified (CLAUDE.md Python rule).
3. **Spending:** hint 5, retry 10, streak freeze 30.
4. **Exchange.** The exchange runs **one way only**, from gems to PeerPoints:

   | Item | Value |
   | --- | --- |
   | Rate | 100 gems = 1 PeerPoint |
   | Monthly cap, Free tariff | 2 PeerPoints |
   | Monthly cap, Pro tariff | 5 PeerPoints |
   | Month boundary | Asia/Tashkent calendar month |

   There is no conversion from PeerPoints to gems.
5. **No energy system** for now. Revisit once the user base grows.
6. **Integrity:**
   - Balances live in backend-owned collections; Rules stay `if false`.
   - All writes go through callables with a transaction and an idempotency key.
   - Every change is an append-only ledger entry: source, amount and a reference to the verified attempt.
7. **Rollout:**
   - The feature sits behind the flags `VITE_LEARNING_GEMS` and `PEERSWAP_LEARNING_GEMS`, off by default.
   - It runs on the local emulators only, with synthetic accounts.
   - Session and finance callables stay disabled (`MVP1_FINANCIAL_SESSION_DISABLED`). The exchange callable is new and gated separately.
   - Production needs a separate founder decision.

## Consequences

- CLAUDE.md invariants are updated: gems may reach PeerPoints only through the capped exchange. XP still never does.
- The pricing-tier work (Free and Pro caps and benefits) is a follow-up task, `pricing-tiers`.
- The terms of service and offer text must change before any production launch.

## Open items

- Streak freeze: what a freeze protects and how many a learner may hold.
- Hint and retry content per activity type.
- Ledger retention.

## Addendum: daily goal and streak rules (founder decision, 4 December 2026, option 1)

- **Only server-verified lessons count.** A practice day is an Asia/Tashkent calendar day on which the server recorded mastery (`masteryAt`) for at least one verified pilot lesson. Device-only practice, including all Python practice, never counts.
- **The day ends at 00:00 Tashkent time** (UTC+05:00).
- **Daily goal:** at least 1 verified lesson in a day pays +5 gems, once per day.
- **Streak:** consecutive practice days. Every 7th consecutive day (days 7, 14, ...) pays +20 gems, once per milestone. A gap resets the run. The displayed streak survives until the end of the day after the last practice day.
- Awards are derived from server-recorded mastery during `claimLearningGems` and keyed by day, so replays and late claims never pay twice.

## Addendum: hint and retry content (founder decision, 4 December 2026)

- **`hint` (5 gems)** opens the targeted hint for an activity: a nudge toward the method that never states an answer.
- **`retry` (10 gems)** opens the solving-method walkthrough, followed by a new attempt. It is offered on knowledge checks only, after two failed attempts, so independent and transfer evidence stays the learner's own work.
- **Plain retries are always free**, and so is the first help tier (the lesson's common mistakes).
- Implementation: `src/features/learning/v2/LessonMechanics.tsx` behind `VITE_LEARNING_LESSON_MECHANICS` and `VITE_LEARNING_GEMS`. See `docs/learning-courses-and-mechanics/`.
