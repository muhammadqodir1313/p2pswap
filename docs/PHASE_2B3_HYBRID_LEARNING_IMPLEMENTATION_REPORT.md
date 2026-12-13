# PeerSwap Phase 2B.3 · Hybrid Learning implementation

**24 November 2026 · Local implementation GO · Hybrid Learning demonstration GO**

PeerSwap now has two bilingual beginner paths with published curricula, original written and visual guides, interactive practice, and server-verified completion. An authenticated learner can start either path, come back to the next unfinished lesson from Home or Learn, and find peers who offer the relevant skill. The two original expense-calculator courses and their versioned progress remain available.

The work began on `fix/stage-3-2-stabilization` at `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e`. The standalone Master PRD v1.6 was unavailable. The review used the Phase 1 excerpts, the current founder brief, repository instructions, the Learning architecture and Phase 4B security contract, and the Phase 2B.2B baseline. No existing status entry was removed. [Learning scope](learning/01_PRODUCT_SCOPE.md) · [Learning architecture](learning/02_UNIVERSAL_ARCHITECTURE.md) · [Phase 4A audit](learning/13_PHASE_4A_SECURITY_AUDIT.md) · [Phase 4B implementation](learning/17_PHASE_4B_IMPLEMENTATION_REPORT.md) · [Phase 2B.2B baseline](PHASE_2B2B_ACTIVITY_COUNTERS_IMPLEMENTATION_REPORT.md)

## Capabilities

| Capability | Delivered |
| --- | --- |
| Learning catalog and categories | Extended the existing catalog with path search, category, skill and level filters. Cards show published lesson counts, content languages, estimated time, and owner-scoped progress when available. |
| Learning Path detail | Added objectives, skill links, an expandable curriculum, verified status, and working start and resume actions on the existing path route. |
| Modules and lessons | Added two ordered modules per new path. Lesson navigation shows module context, links back to the curriculum, and indicates completed and next lessons. Finished lessons remain available for review. |
| Written and visual guides | Extended the universal renderer with a validated two-column comparison table for design examples. New lessons include objectives, scenarios, worked examples, common mistakes, guided tasks, and a takeaway. |
| Syntax-highlighted code | Added text-only C++ highlighting, independent horizontal scrolling, a language label, and an accessible copy action with copy status. |
| Interactive practice | Reused the Practice Engine for stock tracing and a design sketch self-check. Both give immediate feedback. |
| Quizzes and knowledge checks | Reused the verified assessment flow for numerical output, single choice, and multiple select. Wrong answers provide topic-specific guidance and allow retries within the existing limits. |
| Persistent progress | The existing Functions service stores verified passes. Path completion and displayed percentages derive from required checks for each pinned lesson, including courses that require more than one check per lesson. |
| Continue Learning | The existing owner-scoped enrollment list now powers quick resume links on Home and in the catalog. Learn retains the full history and reset flow. |
| Peer assistance | C++ and interface-design path links open Discover with the relevant skill filled in. Discovery, profile eligibility, blocks, and consent use the existing flow. |
| Uzbek and English | The two new paths, lesson content, and user-facing progress and practice controls support both languages. The original sample content still carries an Uzbek-only label. |
| Light and dark themes | Learning now follows the authenticated workspace preference, including the existing mobile More sheet. Design tables and code use shared semantic colors. |

## Published learning content

| Path | Modules and lessons | Practice and verified checks | Languages |
| --- | --- | --- | --- |
| [C++ Fundamentals](http://127.0.0.1:3000/learn/paths/cpp-foundations) | Values and expressions → Count the remaining stock. Conditions and boundaries → Decide when to restock. | Stock tracing with immediate feedback and a hint. Required numerical output and boundary-condition checks. | Uzbek and English · 20 min |
| [Interface Design Fundamentals](http://127.0.0.1:3000/learn/paths/design-foundations) | Visual hierarchy → Make the booking action clear. States and recovery → Help users recover from an error. | Guided sketch self-check and comparison tables. Required action-label and error-recovery checks. | Uzbek and English · 24 min |
| [Simple expense calculator](http://127.0.0.1:3000/learn/paths/expense-calculator) | Existing C++ expense course and calculator design course, one lesson each on the published v2 releases. | Existing practice and verified checks. Earlier pinned content remains readable through its versioned links. | Uzbek · 28 min |

The two new paths each use two substantive lessons to teach one practical beginner unit. This is a small demonstration curriculum. The existing expense calculator remains a separate cross-discipline sample.

## Architecture and security

- The existing manifest, validated lesson loader, universal block renderer, TanStack routes, React Query, formative practice, and verified assessment service remain in use. Lesson blocks render as React text and structured elements. Code samples are static.
- The new releases `cpp-fundamentals-v1` and `interface-fundamentals-v1` have distinct lesson, activity, and evaluator versions. The existing server-only publication registry supplies the private rubrics. The fixture seeder validates release digests before use. The production artifact scan checked 706 app assets for the private rubric marker.
- Firestore remains authoritative at `profiles/{uid}/learning_enrollments/{courseReleaseId}`, with results nested below. Owner, Auth epoch, and generation fences protect private queries. Publishing, eligibility, attempt limits, idempotent receipts, and deletion semantics retain the Phase 4B behavior. A lesson counts only after every required check passes. Opening a lesson, taking formative practice, and self-assessing a sketch leave verified progress unchanged.
- Pilot access still requires development mode, explicit flags, exact loopback SDK binding, an eligible profile, and the synthetic `learningPilot` claim. Firestore Rules, indexes, chat authorization, and backend deployment configuration were preserved.
- `cpp` maps to `C++`. `interface-design` maps to `UI/UX Design`. Discover applies the existing offered-skill match to loaded eligible profiles and respects the caller’s block list. Chrome verified an eligible profile, an excluded blocked profile, an honest empty result, and the manual introduction form. The synthetic Firestore request count and PeerPoint balances stayed unchanged.

## Local verification

Tests ran directly on Windows 11 Pro build 26300, with cached Java and Firebase Emulator binaries, Node 22.23.4 for Functions, Node 24.22.2 for browser and application tooling, and installed Google Chrome via Playwright with separate temporary profiles and Chrome sandboxing enabled. The final browser launch had 5,322 MiB available and 71% committed at its preflight. Reserved ports were checked before launch. Each browser suite ran sequentially. The Firebase process had a fresh synthetic `demo-peerswap-chat-ui` namespace using its own temporary CLI profile and in-memory state, with no Demo Day import or export. The dev app, emulator listeners, and deny-only proxy used loopback. No Windows Sandbox, VM, production Firebase, remote staging, or package installation was used.

| Check | Result |
| --- | --- |
| Scoped ESLint, application TypeScript, E2E TypeScript | Passed. |
| Focused Learning, navigation and dashboard unit tests | 27 passed. |
| Functions compilation and Learning unit tests | Compiled, 6 passed. |
| Authenticated Learning callable and persistence integration | 7 passed as counted by Node, including the parent test. Covered version fences, retries, concurrency, limits, and erasure. |
| Learning Rules in the default and explicit named emulator databases | 2 passed. Covered owner access, bounded reads, direct write denial, and pilot restrictions. |
| Chrome containment and SDK binding | Passed. Synthetic IPv4 HTTP received proxy 403, IPv6 HTTPS was denied, and external WebSocket closed. SDK used Auth 9197, Firestore 8187 `(default)`, and Functions 5187 in `us-central1` with the exact demo project. The emulator’s Rules readback matched the staged source. |
| Authenticated Hybrid Learning Chrome journey | 1 passed. Covered catalog search, both path completions, incorrect feedback and retry, both practice modes, saved progress after reload, Home resume, peer filters and consent, account switch, both languages and themes, desktop and mobile navigation, and gated session/subscription routes. Also confirmed successful SDK responses from all three emulator services. |
| Existing authenticated Learning persistence Chrome regressions | 3 passed. Covered dropped response retry, archived and withdrawn releases, multi-viewport overflow and scoped accessibility scans at 390/768/1440 px, erase, late responses during account switching, and offline/unavailable Functions behavior. |
| Production environment check, build, dist preparation, private artifact scan | Passed with default gates. Build output was generated outside the checkout. |
| Local demo launcher smoke | Passed in headless Chrome. The launcher seeded accounts, signed in, opened the catalog, and shut down its owned services. |

The initial Rules check was missing the config file in the disposable stage. Restaging it enabled the existing named-database regression. The first browser launch set an incompatible Demo Day override for the Learning namespace. Removing the override selected the app’s existing approved mapping. The first authenticated pass exposed a mobile code-caption overflow and an ambiguous heading selector. The shared code caption now wraps, and the test identifies the page’s level-one heading. Final affected checks passed. The full historical Phase 2B.2B baseline and physical-device testing were outside this verification run. [Engineering results](C:/Users/farho/AppData/Local/Temp/peerswap-phase-2b3-1c2dbab9/results/final-engineering-exits.json) · [Browser binding](C:/Users/farho/AppData/Local/Temp/peerswap-phase-2b3-1c2dbab9/results/browser-final/host-browser-binding.json) · [Hybrid browser results](C:/Users/farho/AppData/Local/Temp/peerswap-phase-2b3-1c2dbab9/results/browser-final/hybrid-learning.browser.mjs.log) · [Persistence browser results](C:/Users/farho/AppData/Local/Temp/peerswap-phase-2b3-1c2dbab9/results/browser-final/learning-persistence.browser.mjs.log) · [Callable results](C:/Users/farho/AppData/Local/Temp/peerswap-phase-2b3-1c2dbab9/results/backend/learning-persistence.http.mjs.log) · [Rules results](C:/Users/farho/AppData/Local/Temp/peerswap-phase-2b3-1c2dbab9/results/browser-retry/learning-rules.test.mjs.log)

## Local demonstration

The retained Windows host harness uses the existing installed toolchain. Leave TCP ports 3000, 8187, 9197, 5187, 4197, 4400, 4500 and 9150 available. The launcher checks those ports and available memory, starts fresh loopback emulators with `emulators:exec`, performs containment and SDK checks, and seeds disposable accounts and published release controls. It signs the learner into a separate Chrome profile and opens the catalog. Close the demo Chrome tab or window to end the demonstration. The launcher stores no account passwords in the checkout. The automated smoke check used the same launcher in headless mode.

```powershell
$phaseLearningQa = 'C:/Users/farho/AppData/Local/Temp/peerswap-phase-2b3-1c2dbab9'
$env:QA_BROWSER_EVIDENCE = 'demo-' + [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss')
& "$phaseLearningQa/run-demo.ps1" browser
```

Required frontend flags are `VITE_FIREBASE_EMULATORS=true`, `VITE_CHAT_WORKSPACE=true`, `VITE_LEARNING_PREVIEW=true` and `VITE_LEARNING_PERSISTENCE=true`. The Learning namespace is selected by the existing loopback binding. The backend launcher sets `PEERSWAP_LEARNING_EMULATOR=true`, `FIRESTORE_DATABASE_ID=(default)`, `PEERSWAP_LEARNING_FUNCTIONS_HOST=127.0.0.1:5187` and `PEERSWAP_LEARNING_REGION=us-central1`, and generates a transient local signing key. The fixture uses the emulator Admin API to mint the learner capability and synthetic mentors. [Host demo launcher](C:/Users/farho/AppData/Local/Temp/peerswap-phase-2b3-1c2dbab9/run-demo.ps1)

1. Open C++ Fundamentals from the catalog. In the curriculum, start learning and continue to Count the remaining stock.
2. Try the formative exercise, then enter `34` in the required check to see the corrective hint. Enter `16` to complete the lesson.
3. Open Home and use Continue Learning. The next lesson asks when to restock. Choose `remaining <= 4`, then return to the curriculum to see 100%.
4. Open Interface Design Fundamentals. Compare the two layouts, mark the sketch reviewed, and complete both checks. Open Find a peer to see the matching mentor and the existing introduction form. Sending an introduction is a separate action.
5. Use the existing workspace controls to change language or theme. Resize to a mobile viewport to see the persistent dock and Learn under More.

To reproduce the authenticated scenarios from the retained stage, use:

```powershell
$env:QA_BROWSER_EVIDENCE = 'verify-' + [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss')
$env:QA_BROWSER_SUITES = 'e2e/hybrid-learning.browser.mjs,e2e/learning-persistence.browser.mjs'
& "$phaseLearningQa/run-activity.ps1" browser
```

From a fresh PowerShell session at the checkout root, use the same retained harness for the backend checks and the installed Node binary for focused unit checks.

```powershell
$phaseLearningQa = 'C:/Users/farho/AppData/Local/Temp/peerswap-phase-2b3-1c2dbab9'
$phaseNode = "$phaseLearningQa/runtime/node24/node.exe"
& $phaseNode --experimental-strip-types --test --test-concurrency=1 test/learning-content.unit.test.mjs test/learning-activities.unit.test.mjs test/learning-persistence.unit.test.mjs test/app-navigation.unit.test.mjs test/dashboard-preview.unit.test.mjs
& $phaseNode node_modules/typescript/bin/tsc --noEmit
& $phaseNode node_modules/typescript/bin/tsc -p e2e/tsconfig.json

$env:QA_BROWSER_EVIDENCE = 'backend-' + [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss')
$env:QA_BROWSER_SUITES = 'test/learning-persistence.http.mjs,test/learning-rules.test.mjs'
& "$phaseLearningQa/run-activity.ps1" backend
```

[Demo smoke log](C:/Users/farho/AppData/Local/Temp/peerswap-phase-2b3-1c2dbab9/results/demo-smoke/host-emulators-browser.log).

## Changed files

- **Content and validation:** `src/features/learning/content/{catalog,manifest,schema,foundation-paths}.ts`, `src/features/learning/content/lessons/foundation-lessons.ts`.
- **Learning UI and practice:** `src/features/learning/{LearningCatalog,LearningCode,LearningCourse,LearningLesson,LearningPrimitives,LearningShell}.tsx`, `src/features/learning/learning.css`, `src/features/learning/activities/{AnswerFields,LessonActivity}.tsx`, `src/features/learning/activities/{attempt.ts,activity.css}`.
- **Verified releases and progress:** `functions/src/learning/publication.ts`, `src/features/learning/persistence/{api,publication,scope}.ts`, `src/features/learning/persistence/ProgressPanels.tsx`.
- **Platform and translations:** `src/components/{AppNavigation,PersonalDashboard,PartnerDiscovery}.tsx`, `src/routes/matches.tsx`, `src/lib/learning-peer-skill.ts`, `src/lib/i18n/locales/{en,uz}.json`.
- **Verification and evidence:** `test/learning-content.unit.test.mjs`, `test/learning-persistence.unit.test.mjs`, `e2e/hybrid-learning.browser.mjs`, this report and the four screenshots below.

## Screenshots

[Learning catalog, English and light](evidence/phase2b3/01-catalog.png) · [C++ curriculum](evidence/phase2b3/02-curriculum.png) · [C++ lesson and practice feedback](evidence/phase2b3/03-lesson-practice.png) · [Mobile Discover with the interface-design filter, dark](evidence/phase2b3/04-peer-assistance.png)

## Limitations and decisions

- **Local Phase 2B.3 implementation: GO.**
- **Hybrid Learning demonstration: GO** on the qualified Windows host with the local pilot and synthetic accounts.
- **Remote staging deployment: NOT AUTHORIZED.**
- **Production activation: NOT AUTHORIZED.**

The catalog is an initial bilingual offering. The earlier calculator sample is Uzbek-only. Discovery filters the loaded directory page set as its existing interface indicates. Browser viewport tests and scoped accessibility checks establish desktop browser evidence. Physical Android and iOS devices and assistive technologies were outside this run. Video lessons, AI-generated video, and AI personalization remain deferred. No arbitrary code execution was introduced. No deployment, commit, push, merge or branch switch occurred.
