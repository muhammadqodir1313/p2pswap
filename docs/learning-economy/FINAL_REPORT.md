# Learning economy: gem backend (step 1)

**Date:** 4 December 2026. The decision record is [ADR.md](ADR.md).

## Built

- `functions/src/learning/gems.ts` holds the policy, the pure checks and the transactional service:
  - **`get`:** balance, this month's exchanged points and the cap.
  - **`claim`:** +10 gems once per lesson whose mastery the server has already recorded on the verified V2 pilot. It reads the existing enrollment and leaves the XP Policy 2 code path untouched.
  - **`spend`:** hint 5, retry 10, streak freeze 30, idempotent per `requestId`.
  - **`exchange`:** 100 gems = 1 PeerPoint, one way. The monthly cap is 2 points on Free and 5 on Pro, by Asia/Tashkent calendar month, idempotent per `requestId`. The gem debit, the month counter and the `peercoins` credit happen in one transaction.
- `functions/src/learning/gem-callables.ts` defines the callables `getLearningGems`, `claimLearningGems`, `spendLearningGems` and `exchangeLearningGems`. They are emulator-only (`assertLearningEnvironment`) and need `PEERSWAP_LEARNING_GEMS=true`.
- **Ledger:** `profiles/{uid}/learning_gem_events` is append-only and holds every earn, spend and exchange. `learning_gem_summary/current` holds the balance and sequence. `learning_gem_exchange/{yyyy-mm}` counts the points exchanged that month.
- `firestore.rules` closes the three new collections explicitly (`if false`).
- `scripts/learning-demo/launch.mjs` passes `VITE_LEARNING_GEMS` and `PEERSWAP_LEARNING_GEMS` through. Both are off by default.

## Not changed

- XP Policy 2, Mastery, the V2 submit flow and the session or finance callables (`MVP1_FINANCIAL_SESSION_DISABLED` stays).
- Python awards no gems; only the verified pilot's lessons qualify.

## Verification

- **Node 22.23.4:**
  - `npm --prefix functions run build` passes.
  - `npm --prefix functions test` passes 109/109. That includes 6 new tests: ADR values, Tashkent month boundaries, the plan cap, the exchange rate, balance and cap, lesson eligibility, and ledger keys.
- **Node 24:** ESLint passes on `launch.mjs`.
- `functions/lib` was rebuilt by `tsc` and now includes `learning/gems.js` and `learning/gem-callables.js`.

## Step 2: integration and UI

- **`e2e/learning-gems.emulator.mjs` passes on the live Learning emulator stack** (`VITE_LEARNING_GEMS=true`). It runs with two synthetic learners, one Free and one Pro, and checks:
  - **Claim:** each verified pilot lesson earns +10 once; Python and unknown lessons earn nothing.
  - **Spend:** a hint costs 5; a replayed request is ignored; an unknown spend kind is rejected.
  - **Exchange:** works only with enough gems; replays are ignored; the Free cap of 2 and the Pro cap of 5 hold.
  - **Ledger:** one entry is written per change.
  - **Rules:** direct client reads and writes on all three gem collections return 403.
  - The test seeds mastery and balances with the admin SDK in place of verified submits.
- **Gem wallet in the Journey course card** (`src/features/learning/v2/GemWallet.tsx`, flag `learningGemsEnabled`):
  - The wallet claims gems for verified lessons, then shows the balance and the month's exchanged/cap count.
  - The "100 gem → 1 PeerPoint" button is disabled when the balance is too low or the cap is reached.
  - The card states that Python earns no gems.
  - Evidence: `evidence/gem-wallet-desktop.png`.
- **Node 24:** `typecheck` passes, `lint` shows 0 errors, `test:unit` passes 329/329, and `build` passes.

## Known limitations

1. **The 7-day streak is unreachable on today's content.** The verified pilot has only 2 lessons, so there can be at most 2 practice days. The rule is unit-tested only. The streak freeze (spend 30) is debited, but it does not protect a missed day yet.
2. **`spend` debits gems but delivers nothing yet.** Hint and retry content does not exist.
3. **`premium` plan.** It is treated as Free for the cap until the pricing-tier task defines it.
4. **The exchange button was not clicked in the browser.** The exchange path is covered by the integration test only.
5. **The profile does not show the new PeerPoints balance yet.** It updates on the next profile load.

## Step 3: daily goal and streak (option 1)

- `gems.ts` adds:
  - `tashkentDay`, `practiceDays`, `streakMilestones` and `currentStreak`;
  - daily-goal (+5) and 7-day (+20) awards inside `claim`, as day-keyed, append-only ledger entries;
  - `streak` and `dailyGoalMet` on `get`.
- **`GemWallet`** shows the current streak and today's goal. It states that only server-verified lessons count, that the day ends at 00:00 Tashkent, and that Python practice is not counted.
- **Verification:**
  - Functions on Node 22: build passes, and `npm --prefix functions test` passes 112/112. The 3 new tests cover the Tashkent day boundary, practice days counting only verified pilot lessons, 7/14-day milestones with a reset after a gap, and the current streak surviving until the day ends.
  - `e2e/learning-gems.emulator.mjs` passes on the live stack. Two verified lessons on two different days earn 2 × 10 + 2 × 5. Python earns nothing, and a replayed claim pays 0.
  - Node 24: `typecheck` passes, `lint` shows 0 errors, `test:unit` passes 329/329, and `build` passes.
  - Evidence: `evidence/gem-wallet-streak-desktop.png`, a synthetic learner with 30 gems, a 2-day streak and today's goal met.
