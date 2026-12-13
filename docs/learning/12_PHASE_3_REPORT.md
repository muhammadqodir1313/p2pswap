# 12 · Phase 3 implementation report

Date: 2026-11-21. Branch `fix/stage-3-2-stabilization` at `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e`, including the existing working changes. The preview uses the same routes, Firebase emulator gate, authentication and onboarding as Phase 2.

## Implementation and architecture

The two existing course URLs now select published v2 releases. Version 2 of the optional path pins both releases. Version 1 course and path records are archived, and their original lesson modules still load. Version 2 retains the explanations, code example and read-only task from each original lesson and adds six Uzbek activities.

| Existing lesson                     | New activities                                                                                                                           |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| C++ expense calculation             | Predict two values printed by sample code, calculate a total with an integer answer, and select a response to invalid input from an enum |
| Primary action in calculator design | Choose a clear label, select the exact set of effective design decisions, and compare a sketch to criteria with an optional reflection   |

An activity reference links a lesson block to a stable activity ID and version. The lazy lesson module exports public definitions and separate, intentionally distributable practice rules. Zod validates activity kinds, compatible answer contracts, version identity, option IDs, Uzbek text, hint and feedback content, and links between blocks, activities and rules. The publication validator requires rules for deterministic practice and rejects rules attached to self-reported activities. Unknown activity versions and malformed content use the existing lesson error and reload path.

The answer renderer uses native radio buttons, checkboxes and select controls plus the existing Input, Textarea and Button primitives. It reuses PeerSwap's light workspace and dark navigation. Radio and checkbox grouping, instructions, and live feedback follow the documented HTML patterns. [W3C form grouping](https://www.w3.org/WAI/tutorials/forms/grouping/) · [W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). Component research included the five AGENTS.md sources and the [Animate UI checkbox reference](https://animate-ui.com/docs/primitives/radix-ui/checkbox). The project uses built-in controls and its existing dependencies.

## Scoring and activity state

- Single choice and enum answers use exact option IDs. Multiple select accepts a bounded set with unique known IDs and scores only the exact set, regardless of order.
- Integer answers allow an optional minus for nonzero values, with up to nine digits and no leading zeros, exponent, separators or units. Fixed text currently supports a pair of canonical integers separated by exactly one ASCII space. Both formats trim only surrounding whitespace. The code prediction variant accepts either this format or a single-choice contract.
- The local adapter consumes validated inputs and returns authored feedback. Practice results are labeled as practice. An optional reflection has a 300-character bound in the sample. Explicitly marking it creates a separate self-reported state with an authored acknowledgment.
- The attempt runner prevents concurrent attempts for a mounted activity. Invalid inputs and adapter errors have separate states. Malformed adapter responses and unsupported evaluation modes produce an unavailable state. Editing or choosing Retry makes another attempt possible and preserves the answer and revealed hints. The hints appear one at a time and do not affect submission.
- The only executable modes are `practice` and `selfReported`. The type vocabulary includes `verified` and `peerReviewed` for future phases. Phase 3 publication and adapter response schemas reject them. A trusted evaluator can be integrated at the adapter interface after its ownership, authorization and response contracts are defined.
- Drafts and results stay in component memory. A change of UID or lesson revision remounts the activity subtree. Cancellation discards late results. Lesson query caching contains authored content only. The practice adapter has no network or storage integration.

## Files

Created:

- `src/features/learning/activities/schema.ts`, `attempt.ts`, `AnswerFields.tsx`, `LessonActivity.tsx` and `activity.css`.
- `src/features/learning/content/lessons/calculate-expense-v2.ts` and `primary-action-v2.ts`.
- `test/learning-activities.unit.test.mjs` and this report.

Modified:

- `src/features/learning/LearningLesson.tsx` and `src/features/learning/content/{catalog,manifest,schema}.ts`.
- `src/lib/i18n/locales/uz.json`, `test/learning-content.unit.test.mjs`, and `e2e/learning-foundation.browser.mjs`.

Initial Git status was recorded before edits. A comparison of 364 pre-existing file hashes found changes only in the seven files listed above. The pinned runtimes were Node 24.22.2 for the app and Node 22.23.4 for Functions under local emulation. No dependency or Firebase configuration was edited.

## Verification

Baseline commands ran before source edits. `npm run typecheck`, `npm run build` and `npm run test:unit` passed, with 240 unit tests. The learning browser baseline passed two of three tests and timed out waiting for the dashboard learning link in the catalog scenario while running with the legacy browser suites. The final learning run was isolated from the legacy browser run.

| Check                                | Command and result                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript                           | `npm run typecheck` passed.                                                                                                                                                                                                                                                                                                                                                                                          |
| Scoped ESLint                        | `node node_modules/eslint/bin/eslint.js src/features/learning/activities src/features/learning/LearningLesson.tsx src/features/learning/content/catalog.ts src/features/learning/content/manifest.ts src/features/learning/content/schema.ts "src/features/learning/content/lessons/*-v2.ts" e2e/learning-foundation.browser.mjs test/learning-content.unit.test.mjs test/learning-activities.unit.test.mjs` passed. |
| Unit, publication and evaluation     | `npm run test:unit` passed 249 tests. Nine new cases cover publication, unsupported inputs and modes, exact scoring, fixed formats, reflection, duplicate submissions, cancellation, retry, hints and failed adapters.                                                                                                                                                                                               |
| Learning routes and activities       | `node --test e2e/learning-foundation.browser.mjs` passed all five Chromium scenarios on the real app with isolated Firebase emulators and the enabled/disabled loopback previews. Verified signed-out and onboarding gates, both lessons, hint sequencing, feedback and retry, native radio and checkbox keyboard operation, and reflection removal after switching accounts.                                        |
| Accessibility and layout             | The same browser suite passed scoped axe WCAG A/AA scans, reduced-motion and document overflow checks at 390, 768 and 1440 px. The tests also verified feedback live regions, validation associations, focus after retry and keyboard access to code and quiz controls.                                                                                                                                              |
| Local data boundary                  | The reflection test observed no marker in outgoing URLs or request bodies, no copy in browser local/session storage, and an empty reflection and result in the second account. The signed-out HTML check and incompatible-revision fixture also passed.                                                                                                                                                              |
| Existing consent HTTP                | `node --test test/chat-consent.http.mjs` passed on the same isolated Auth, Firestore and Functions emulators.                                                                                                                                                                                                                                                                                                        |
| Existing discovery and chat browsers | The same three files were run before and after Phase 3 with `node --test --test-concurrency=3 e2e/discovery.browser.mjs e2e/chat-requests.browser.mjs e2e/chat-workspace-mvp.browser.mjs`. Both runs failed all three suites. Details below.                                                                                                                                                                         |
| Production build and exposure check  | `npm run build` passed with the learning opt-in set. An `rg -l` scan for the private test sentinels, `answerKey` and `hiddenTests` in generated client and server scripts and maps found no matches. Public practice rules are intentionally included.                                                                                                                                                               |
| Diff hygiene                         | `git diff --check -- src/lib/i18n/locales/uz.json` passed. Scoped formatting and ESLint covered the other changed files.                                                                                                                                                                                                                                                                                             |

## Legacy browser fixtures under separate approval

The discovery check timed out looking for a proficiency filter after sign-in in both runs. The chat requests check timed out in its discovery prerequisites at the load-more action before implementation and at the discovery textbox afterward. The chat workspace check reached notification pagination in both runs, then counted zero elements for `.dm-scroll > article` where it expected more than 50. These suites leave a browser regression coverage gap even though the consent HTTP checks passed.

A separate fixture correction would explicitly navigate to `/matches` after sign-in in both discovery scenarios, wait for the named search controls and case-specific partner, and scope the notification row count to the current notification list while keeping the threshold and pagination assertion. This proposal requires separate approval. Discovery, chat, and those three test files were left untouched in this phase.

## Remaining risks and Phase 4 readiness

Independent Uzbek editorial review, physical device checks and manual screen-reader testing remain outstanding. Automated axe checks and live-region assertions cover shipped semantics. Practice scores are untrusted client data. Phase 4 requires a private evaluator, trusted identity and write checks, owner-scoped progress, idempotency and deletion policy under separate approval. Existing browser fixture failures remain a regression coverage gap.
