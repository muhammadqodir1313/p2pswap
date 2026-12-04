# Tests

## Executed checks

| Check | Result |
| --- | --- |
| Python integrity and existing V2 content, validation, visualization | 41 unit tests passed |
| Signed V2 Learning HTTP | 3 tests passed |
| Policy 2 HTTP | 3 tests passed |
| Learning Firestore Rules | 2 tests passed |
| Existing authenticated HTML/CSS V2 | 1 browser scenario passed with the rebuilt catalog |
| Existing HTML/CSS WebGL before presentation changes | 1 browser scenario passed |
| Discovery and chat request flows after the rebuild | 2 browser scenarios passed |
| Application and E2E TypeScript, scoped ESLint | Passed after correcting the strict optional type of the next-lesson link |
| Rebuilt Python, early iterations | First two authenticated browser scenarios passed. The third iteration added a second explicit continue action and exposed an ambiguous test locator; subsequent verification uses exact control names. |

All application browser checks used installed Chrome, sandboxing, synthetic users and the owned launcher. Functions compiled in the local launcher. Home, Calendar, Notifications, Profile and PeerPoints did not each receive a dedicated visual suite in this pass. Discovery and chat request tests included signed-in route transitions and existing financial isolation assertions. No physical device or stand-alone screen reader was exercised.

## Rollback rehearsal

A fresh synthetic stage with `VITE_LEARNING_REBUILD=false`, with V2 still enabled, passed the existing C.2 Python Chrome scenario. That scenario checks the original course, both answer outcomes, project access, reload, owner isolation and zero XP. Production and persistent data were not needed. The test does not replay a single retained browser profile across separate launcher processes.

## Final reconstructed Python

The final scenario passed. It captured pressed styling, actual Monaco typing and draft restore, keyboard activation, mobile Journey with no horizontal overflow, both themes and languages, 320–1920 px workspace check including 460 px short heights, scoped axe and forced-colors focus. An exact continue locator now verifies the project opening after its real prerequisite. The new challenge never makes reward or verification requests. Measured evidence includes ten warm and five fresh contexts.

[Selected suite exits](evidence/test-results/suite-results.json) · [Chrome containment](evidence/test-results/chrome-containment.json) · [Owned loopback ports](evidence/test-results/loopback-ownership.json) · [Visual evidence](REVIEWER.html)

## Production artifact gate

The isolated production build passed. Its negative guard rejected emulator mode, while the positive build used emulator mode disabled with V2 and rebuild requested. The private marker scanner checked 775 app assets. No Python rebuild route, Journey style or illustrative output marker appeared in public output. Functions compilation passed through the guarded demo launcher. No deployment occurred.
