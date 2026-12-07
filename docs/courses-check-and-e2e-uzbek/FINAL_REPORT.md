# Course Lab check and Uzbek e2e migration: final report

Status: **in progress**. Nothing is committed.

## Part 1: Course Lab and lesson mechanics (done)

These were checked by hand in the Learning demo (emulators, synthetic learner):
- The Course Lab DEMO self-check works.
- Lessons split into bites.
- The hint ladder works.
- With 0 gems, the gem-shortage message appears.

Fixes:
- `route-transitions.css`: a duplicate `view-transition-name` aborted route transitions on Learning routes. Only the outermost page column now takes the name.
- `python-journey-crafted.css`: on screens 600 px and narrower, the Journey preview covered its node. Side placement now applies only above 600 px.
- `lesson-mechanics.css`: three small layout fixes (Course Lab heading, summary cursor, hint-ladder buttons).

## Part 2: e2e suites moved from English to Uzbek

The UI is Uzbek only, so the suites no longer switch the language to English. Their strings were converted to Uzbek, and `journey-polish` was rewritten for the crafted Journey layout.

### Pass (Learning launcher, Verify mode)

Suite | Result
---|---
learning-v2 | ✅
learning-v2-3d | ✅
learning-v2-refinement-performance | ✅
journey-polish | ✅
learning-interactive | ✅
learning-python-study (`VITE_LEARNING_REBUILD=false`) | ✅
learning-journey-3d | ✅
learning-rebuild | ✅
learning-xp | ✅
learning-workspace-performance | ✅

### Fixed after their last run, not yet rerun

- `learning-expansion`: "Correct" replaced with "To‘g‘ri javob".
- `learning-immersive`: the incorrect-answer text now accepts either Uzbek variant.
- `learning-journey`: the retry button is now "Qayta urinib ko‘rish".
- `learning-workspace-feedback`: the SQL checkbox labels now include their Uzbek glosses.

### Other checks (Node 24.22.2)

Check | Result
---|---
`npm run typecheck` | ✅
`npm run lint` | ✅ 0 errors, 13 warnings
`npm run test:unit` | ✅ 344/344
`npm run build` | not run yet

See KNOWN_LIMITATIONS.md for the suites that run on other harnesses and were not run.
