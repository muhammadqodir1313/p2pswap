# Verification

The focused Journey browser suite checks the 20 nodes and five chapters, exact map geometry before and after opening a preview, viewport fit and side switching, touch emulation, keyboard focus and dismissal, dark and light themes, English and Uzbek, scoped axe, Start/Continue/Review actions, and project access after actual formative practice. The original Interactive suite also covers account isolation, recovery, the editor and zero reward requests.

The first focused browser run found an ambiguous test locator that matched the hidden popover title in outline view. The test was corrected to verify the visible outline text beside the invoker.

| Verification | Result |
| --- | --- |
| Focused Journey browser suite | Passed in installed Chrome 158 with isolated synthetic accounts and the qualified loopback-only emulator harness. |
| Learning Interactive regression | Passed in the same emulator run after the focused suite. |
| Rollback to previous continuous layout | Passed with the polish flag disabled. Chrome reproduced node displacement after selecting a different inline card. |
| Python formative unit tests | Three passed. |
| Application and E2E TypeScript, scoped ESLint | Passed. |
| Production build and marker scan | Passed. The Journey Polish preview markers were absent from the client and server production assets. |

## Changed files

- `src/features/learning/v2/PythonJourney.tsx` and `python-journey-polish.css`
- `src/features/learning/preview.ts`
- `scripts/learning-demo/launch.mjs` and `runner.cjs`
- `e2e/journey-polish.browser.mjs` and `e2e/learning-interactive.browser.mjs`
- The reports and curated evidence in this folder

[Journey browser result](evidence/journey-polish-results.txt) · [Interactive regression result](evidence/learning-interactive-results.txt) · [Rollback result](evidence/rollback-results.txt) · [Chrome containment](evidence/chrome-containment.json) · [Performance samples](PERFORMANCE_REPORT.md)
