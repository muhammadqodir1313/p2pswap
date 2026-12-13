# Learning stabilization: final report

Date: 4 December 2026. Nothing was committed, pushed or deployed. Only emulators and synthetic fixtures were used; production Firebase and the Demo Day data were not touched.

## Results

| Area | Result |
|---|---|
| `npm run typecheck` (Node 24.22.2) | ✅ |
| `npm run lint` | ✅ 0 errors, 13 existing warnings |
| `npm run test:unit` | ✅ 344/344 |
| `npm run build` | ✅ |
| Learning profiles (`scripts/learning-demo/verify-profiles.mjs`) | ✅ 7/7 |
| `calendar-preview` (isolated build at 390, 768 and 1440 px) | ✅ |
| `ui-redesign`, `dynamic-motion`, `interactive-motion` | ✅ 42 checks each, 0 Axe violations |

Last passing run of each Learning profile:

| Profile | Suites | Result |
|---|---|---|
| crafted | learning-v2, journey-polish, learning-interactive, learning-v2-3d, learning-v2-refinement-performance | ✅ |
| rebuild | learning-rebuild | ✅ |
| legacy-python | learning-python-study (`VITE_LEARNING_REBUILD=false`) | ✅ |
| workspace | learning-immersive, learning-workspace-feedback, learning-xp, learning-workspace-performance | ✅ |
| journey | learning-journey, learning-journey-3d | ✅ |
| expansion | learning-expansion (rollback: no Journey) | ✅ |
| mechanics | **learning-mechanics (new)**, learning-gems.emulator | ✅ |

Suites not run are listed in KNOWN_LIMITATIONS.md item 5.

## Changes

### Verification
- `scripts/learning-demo/profiles.mjs` (new) encodes the flag set for each suite group. `runner.cjs` now also accepts any suite whose profile flags match the build, so a suite built with the wrong flags is still rejected.
- `scripts/learning-demo/verify-profiles.mjs` (new) runs `launch.mjs Verify` once per profile.
  - All profiles: `node scripts/learning-demo/verify-profiles.mjs`
  - Selected profiles: `node scripts/learning-demo/verify-profiles.mjs crafted mechanics`

### Course Lab and lesson mechanics
`e2e/learning-mechanics.browser.mjs` (new) covers:
- the Course Lab DEMO self-check, including that it makes no Function call;
- lesson bites and their focus order;
- the hint ladder after a failed verified attempt;
- spending with too few gems (balance unchanged);
- a successful spend (12 → 7);
- persistence across a refresh, with no second charge;
- a duplicated request id charged once;
- three concurrent spends against 5 gems, where exactly one succeeds;
- a forged spend kind, which is rejected;
- the lesson at 390 px: 44 px touch targets and no horizontal overflow.

The balance is seeded through the emulator admin, as a synthetic fixture. No reward mechanic was added.

### Mobile Journey
`python-journey-crafted.css`: below 1100 px the course card's unit list is no longer hidden. It becomes one row of scrollable chips:
- each chip is a 44 px touch target;
- the row uses the same buttons as the desktop list, so names, focus and `aria-current` behave the same;
- it uses existing tokens only.

`learning-interactive` now jumps between modules at 390 px instead of switching to a 1440 px viewport.

### Uzbek strings

| String | Before | After | Reason |
|---|---|---|---|
| `learning.progress.submit` | "Javobni tekshirtirish" | "Javobni tekshirish" | Ordinary answer check. The tests' regex fallback was removed. |
| Conversation actions label (`redesign.copy.c24`) | "Suhbat amallari" | "Suhbat bo‘yicha amallar" | The old name failed Axe `label-content-name-mismatch` (WCAG 2.5.3): it did not contain the visible word "Amallar". |

Test strings were corrected against the canonical source strings, not the dictionary. For example:
- "Natijalar", not "Topshiriqlar", for the legacy Submissions tab;
- "Darslar rejasi", not "Yo‘ldagi kurslar", on the lesson page;
- "Davom etayotgan yo‘llar";
- "Qabul qilingan";
- "Jonli ko‘rinish";
- the SQL option glosses.

The synthetic quiz fixture now renders in Uzbek. No language switcher was added back.

### Harness repairs (test-only)
- Motion and redesign fixtures: their mocks were missing the Firebase exports that the Learning persistence API now imports, and `firebase/functions` is now aliased to the mock. Without this, real Firebase entered the bundle and the fixture's own guard stopped the run. `firstPageRows` was also added to the paged-rows mock.
- `ui-redesign`: added `nodePaths`, so its temporary mirror resolves `react`.
- `calendar-preview`: opens the collapsed demo-tools panel before using the demo clock.

## Security observations
- **Gems are backend-authoritative for the balance.** Every debit is a Firestore transaction with an idempotent `requestId` event. Gem collections are `if false` in Rules. Callables run only on the emulator (`assertLearningEnvironment`, `PEERSWAP_LEARNING_GEMS`). The new suite confirmed replay safety, concurrency safety and kind validation.
- **The hint unlock is client-side.** The unlock flag lives in `localStorage`, and hint text ships in the bundle. See KNOWN_LIMITATIONS.md item 1.
- **No links to XP or PeerPoints were added.** Gems were not connected to PeerPoints or XP beyond the existing ADR exchange. Python earns nothing.

## Evidence
`docs/learning-stabilization/evidence/` (screenshots are gitignored) and `docs/learning-stabilization/learning-stabilization.zip` contain:
- mechanics screenshots 01–05 and the mobile unit chips;
- Verify profile tables;
- harness summaries;
- unit and lint results.
