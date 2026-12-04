# Phase 4B secure learning progress

**Complete and verified for the authorized emulator-only pilot.**

## Executive summary

PeerSwap's emulator preview now supports enrollment, private server grading, release-pinned resume, verified completion and learning-only reset. The original Uzbek practice and reflection still run locally. The new Rules and callables restrict persistence to the isolated demo project and an explicit capability on eligible synthetic accounts.

The work used branch `fix/stage-3-2-stabilization` at `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e`. The full pre-change Git status was captured in a temporary workspace with 1,438 entries. Verification used a disposable source copy with installed packages shared through junctions. App Node was 24.22.2, Functions Node was 22.23.4, Java was 21.0.13 and Firebase CLI was 15.34.2. Root npm was 11.20.0. Generated deployment and app build artifacts stayed in that copy.

## Files

| Change | Files |
| --- | --- |
| Added server implementation | `functions/src/learning/environment.ts`, `publication.ts`, `attempt-token.ts`, `service.ts`, `erase.ts`, `callables.ts` |
| Added Learning UI and client contracts | `src/features/learning/persistence/api.ts`, `binding.ts`, `publication.ts`, `scope.ts`, `session.tsx`, `ProgressPanels.tsx` |
| Added verification and local fixtures | `functions/test/learning.test.mjs`, `test/learning-persistence.unit.test.mjs`, `test/learning-emulator-fixture.mjs`, `test/learning-persistence.http.mjs`, `test/learning-rules.test.mjs`, `e2e/learning-persistence.browser.mjs`, `scripts/seed-learning-emulator.mjs`, `scripts/check-learning-private-artifacts.mjs` |
| Extended existing Learning views | `LearningShell.tsx`, `LearningCatalog.tsx`, `LearningCourse.tsx`, `LearningLesson.tsx`, `learning.css` under `src/features/learning/`, and the existing lesson route in `src/routes/` |
| Extended existing infrastructure | `functions/src/index.ts` exports five callables. `firestore.rules` adds Learning-only matches and helpers. `src/lib/firebase.ts` now records when its existing Firestore emulator attachment succeeds, which Learning checks independently. |
| Added implementation record | This report. |

Existing chat, discovery, messaging, finance and session logic, their fixtures, schema/index configuration and product-mode flags were preserved. No dependency was installed. The UI uses the existing PeerSwap buttons and Radix-based progress primitive, with reduced-motion styling. [Animate UI Radix progress reference](https://animate-ui.com/docs/primitives/radix-ui/progress).

## Exact local environment

The binding is `demo-peerswap-chat-ui`, Firestore `(default)`, loopback Auth 9197, Firestore 8187, Functions 5187 and Functions region `us-central1`. Keep the Firebase CLI profile and ADC search isolated from normal workstation credentials. The backend requires explicit Learning enablement and the Functions emulator marker, rejects a conflicting Firebase project or credential environment, and validates the verified Auth token's demo issuer, audience, UID, supported provider and `learningPilot: true` claim. The browser also verifies its Auth/Firestore pairing and Firebase app identity before constructing the Functions endpoint. Production-mode builds cannot activate the UI, and the Rules require the demo Auth audience and issuer.

The Functions binding creates its own named Firebase app identity. The Firestore class is explicitly constructed with the exact project, database, insecure loopback transport and no service account. The Admin SDK Firestore convenience initializer rejected the emulator-only credential, so the implementation uses the Firestore constructor re-exported by that SDK. The pre-existing app and its selectors are separate.

Use pinned Node 22 to compile Functions in a disposable checkout. In the isolated emulator launcher process, set:

```powershell
$env:PEERSWAP_LEARNING_EMULATOR = 'true'
$env:FIRESTORE_DATABASE_ID = '(default)'
$env:PEERSWAP_LEARNING_FUNCTIONS_HOST = '127.0.0.1:5187'
$env:PEERSWAP_LEARNING_REGION = 'us-central1'
$env:PEERSWAP_LEARNING_ACTIVE_KEY = 'local-v1'
$env:PEERSWAP_LEARNING_KEYS = 'local-v1:' + (node -e 'process.stdout.write(require("node:crypto").randomBytes(32).toString("hex"))')
$env:CHAT_REQUESTS_EMULATOR_ENABLED = 'true' # only for existing chat regression checks
node node_modules/firebase-tools/lib/bin/firebase.js emulators:start --only auth,firestore,functions --project demo-peerswap-chat-ui --config firebase.chat-test.json
```

Use the local emulator binary/cache and an empty CLI config/ADC location. From a separate shell, set `GCLOUD_PROJECT=demo-peerswap-chat-ui`, `FIRESTORE_EMULATOR_HOST=127.0.0.1:8187` and `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9197` before running `node scripts/seed-learning-emulator.mjs` or the tests. The release seeder creates controls only when absent and checks existing digests. Run Vite on port 3000 with Node 24 and `VITE_FIREBASE_EMULATORS`, `VITE_CHAT_WORKSPACE`, `VITE_LEARNING_PREVIEW` and `VITE_LEARNING_PERSISTENCE` set to `true`. The Phase 3 browser suite also uses port 3001 with preview disabled. Browser and HTTP test fixtures mint synthetic accounts and set the local capability through emulator Admin. Keep the test signing keys out of source, output and artifacts.

## Data and authorization

The owner may read its enrollment documents at `profiles/{uid}/learning_enrollments/{courseReleaseId}` and results nested under them. The Rules require a matching eligible profile, an active generation and the demo capability. Result queries additionally require an existing parent enrollment. Direct client writes, cross-owner reads, collection groups, unbounded lists and private path access are denied. The owner list limit is 20 with stable timestamp/document ID ordering and explicit cursors. No composite index was added. Normal admin UI has no Learning override.

`learning_attempts` and `learning_limits` under the profile are private. Root `learning_lifecycle` owns the generation and cleanup job. Root `learning_releases` owns publication status and the immutable manifest digest. The enrollment stores required passes and completion. Each activity has at most one current result with an attempt count and first-pass timestamp. Path progress is derived from its pinned course enrollments. The signed-in-readable profile contains no private Learning fields. [Firestore query authorization](https://firebase.google.com/docs/firestore/security/rules-query).

## Callable and evaluator behavior

| Callable | Implemented behavior |
| --- | --- |
| `getLearningSession` | Authorizes a synthetic pilot user and their eligible profile, bootstraps a missing active generation transactionally, returns release capabilities, and performs bounded expiry cleanup on active sessions. Erasing generations return status for resuming the reset. |
| `enrollLearningCourse` | Creates one enrollment per exact published release. A currently authorized same-generation retry returns its prior identity and timestamp. |
| `beginVerifiedLearningAttempt` | Checks the learner's enrollment and exact activity version and lesson revision, rate-limits issuance and signs a 15-minute token for the UID, environment, generation and evaluator version. |
| `submitVerifiedLearningAttempt` | Validates signed input, canonicalizes answers and grades privately. It checks the fence, exact publication, receipt and quota in one transaction and returns only the allowed acknowledgement fields. |
| `requestLearningErase` | Requires a Firebase Auth sign-in within five minutes. It fences the generation, invokes bounded cleanup, and returns a durable job state for an owner retry if work remains. |

Four original Uzbek activities span single choice, exact-set multi-select and numeric C++ output prediction. Rubrics are Functions-only and separate from Phase 3 content. Course, lesson and activity references are checked against an exact private manifest digest and evaluator version. No compiler is involved. Only coarse pass/retry and two safe feedback keys are returned. The local policy permits at most five graded attempts per activity, 20 per UTC day and 12 token issuances per minute. No raw answers, answer histories or emails are persisted in the Learning records.

One transaction creates the receipt and writes quota, result and enrollment state. The receipt ID uses the generation and signed nonce. A separately scoped HMAC binds the canonical answer. Concurrent retries return the first acknowledgement without a charge. A new answer under the same nonce is rejected. Old HMAC keys may be kept in the in-memory ring for their valid token windows. Receipts expire at least 24 hours after creation and after token expiry plus a one-hour cleanup grace. Submission quota records expire one hour after the UTC day. Successful first-pass and completion timestamps persist across later submissions. Optional activity passes do not satisfy requirements. An archived release supports existing enrollments, and withdrawn releases block new grading while permitting authorized replay of an existing receipt within the attempt window. [Firestore transactions](https://firebase.google.com/docs/firestore/manage-data/transactions).

## Learner experience and privacy boundary

The Uzbek Learning flow adds enrollment, saved progress, completion and a link to the first unmet requirement's exact release and lesson revision. Published, archived and withdrawn states come from the authenticated session response. A learned result enters the UI only after a server acknowledgement or an authorized server read. When a response is lost, the browser can retry the same signed attempt and frozen answer in memory. Local practice remains available if verified services fail.

Private TanStack Query keys include the binding, UID, auth epoch and generation where a generation exists. Sign-out and identity transitions invalidate the old scope and discard its queries, pending work and activity state. Each guarded promise checks current identity before and after the network operation. Learning remains a client-only route. There is no Learning browser persistence or SSR hydration of private state.

## Learning-only reset

Erasure first commits an `erasing` fence and durable job. Subsequent transactions check that exact job and generation, delete results before parents in bounded batches, remove receipts and limits, check for remaining records, and then issue a fresh active generation. The worker checks known release result collections even if their parent is missing. Resume uses the same authenticated callable and job after a worker interruption. The browser can request continuation when a bounded call leaves more work. A cleanup failure leaves the fence closed. Every graded write reads the same fence, so any commit before closure is included in cleanup and any later old-generation operation is rejected.

For a future full-account coordinator, accept a verified account UID and an idempotent job ID from trusted account-deletion authority. Compare and close the current generation transactionally before changing Auth. A separately approved maintenance path should verify that same closed UID and job on every batch, purge the same Learning namespaces, verify completion and retain an appropriate tombstone. Keep `accountClosed` terminal throughout. Auth identity deletion, profile cleanup and other product records are outside this implementation. [Firestore data deletion](https://firebase.google.com/docs/firestore/manage-data/delete-data).

## Verification

All emulator runs used loopback endpoints and synthetic profiles. The first enabled run failed closed under the workstation CLI credential context. The rerun used an isolated CLI and ADC location and an explicitly bound Firestore transport. The HTTP consent smoke passed on the unchanged baseline after the Functions emulator finished loading.

| Command or check | Result |
| --- | --- |
| `npm run test:unit` | 251 passed after adding two missing pre-existing fixture resources to the disposable copy. |
| Functions compilation with Node 22 and `node --test functions/test/*.test.mjs` from the repository root | Compilation passed. 99 tests passed. The prefixed npm invocation initially exposed an existing test-helper assumption that its current directory is the repository root. Running from the root exercised the entire suite. |
| `npm run typecheck` and scoped ESLint | Passed. |
| `node --test test/learning-persistence.http.mjs test/chat-consent.http.mjs` | 8 reported tests passed, covering six Learning subcases, their enclosing suite and existing chat consent. |
| `node --test test/learning-rules.test.mjs` | Both default and explicit named demo database tests passed. |
| `firebase emulators:exec` with `firebase.test.json` and the existing Firestore Rules and onboarding specs | 17 passed under the independent `demo-peerswap` Firestore emulator. |
| `npm run build` with the attempted persistence opt-in and `node scripts/check-learning-private-artifacts.mjs` | Built locally. The scan confirmed the private marker in Functions and its absence from 673 generated browser and SSR assets. A loopback request to the pinned lesson also returned no learner DTO or evaluator marker in its SSR response. |
| `node --test --test-concurrency=2 e2e/learning-persistence.browser.mjs e2e/learning-foundation.browser.mjs` | 8 Chromium tests passed. The persistence scenarios cover enrollment, practice separation, lost-response replay, pinned resume, completion, archived and withdrawn display, reset, account switching, same-UID re-login and unavailable Functions. They also verify keyboard input, accessible determinate progress, reduced motion, layout at 390, 768 and 1440 px and scoped axe checks. |
| Workspace hygiene | Git branch and HEAD matched the preflight snapshot. Existing status entries remained present, the new entries match the Phase 4B file list, and `git diff --check` passed. |

### Historical browser comparison

`node --test --test-concurrency=3 e2e/discovery.browser.mjs e2e/chat-requests.browser.mjs e2e/chat-workspace-mvp.browser.mjs` reached the same three failures before and after Phase 4B. Discovery could not find the proficiency selector at line 70. Chat requests could not find the generic discovery textbox at line 102. Chat workspace reached the notification load-more step and counted zero rows using the old selector at line 307. The three assertions and fixtures are unchanged. The [separate fixture proposal](15_PHASE_4B_TEST_PLAN.md#historical-browser-fixture-repair-proposal) remains open.

## Security limits and remaining decisions

The Firebase emulators provide a synthetic test boundary. This phase does not establish live IAM, production Auth/App Check behavior, cloud Rules deployment, backup restoration or operational erasure guarantees. Expired receipts and quota documents are pruned on active Learning session checks and during explicit erase. Cleanup of dormant records still needs an approved production policy and mechanism. Reset uses a resumable authenticated request, so an abandoned job remains fenced until resumed. The original assessment set has only synthetic/editorial prototype coverage.

Public rollout still requires the privacy, backup/restore, account deletion, approved Uzbek content, operational credential, and target decisions described in [the Phase 4 decision register](16_PHASE_4_DECISION_REGISTER.md). The three historical browser cases stay within the separate fixture-repair proposal. Phase 5 is outside this authorization.

## Completion and Phase 5 readiness

The local Phase 4B persistence and isolation gates passed. The local implementation can serve as the basis for a separately authorized Phase 5 scope review. Public release certification remains blocked by the unresolved policy, operational and historical browser gates. All implementation and test activity stayed local, with no staging or production deployment, commit or push.
