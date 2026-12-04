# PeerSwap Phase 2B.4 · Learning expansion

24 November 2026

## Executive summary

PeerSwap’s local Learning pilot now contains six bilingual beginner paths, 30 modules, and 105 published lessons. Each lesson teaches a specific concept through an original explanation, a worked example, a guided task, and one server-verified check. My Learning shows actual progress and preserves historical completion. The permanent Windows launcher provides a reproducible synthetic demo.

The work began on `fix/stage-3-2-stabilization` at `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e` with 1,502 individual working-tree entries. The standalone Master PRD v1.6 was unavailable. The review used the verified PRD excerpts, current founder scope, Phase 2B.3 and Phase 2B.2B evidence, and the Phase 4A and 4B Learning contracts. [Phase 2B.3](PHASE_2B3_HYBRID_LEARNING_IMPLEMENTATION_REPORT.md) · [Phase 2B.2B](PHASE_2B2B_ACTIVITY_COUNTERS_IMPLEMENTATION_REPORT.md) · [Learning architecture](learning/02_UNIVERSAL_ARCHITECTURE.md) · [Security audit](learning/13_PHASE_4A_SECURITY_AUDIT.md) · [Persistence contract](learning/17_PHASE_4B_IMPLEMENTATION_REPORT.md)

## Six workstreams

| Workstream | Delivered capability | Decision |
| --- | --- | --- |
| Learning UI/UX | Progress-aware catalog, module curriculum, responsive lesson workspace, two themes and two interface languages. | GO |
| Content expansion | Six locally published paths, 30 modules, 105 substantive bilingual lessons, and full required check coverage. | GO |
| Advanced Practice Engine | Bounded short text, keyboard sequencing, output prediction, multi-select, and review checklists through the existing engine. | GO |
| Learning Dashboard | My Learning, accurate path-level completion, last activity, resume, history, and separate versioned records. | GO |
| Hybrid Learning integration | Six offered-skill mappings, Discover filtering, safe return links, and an optional editable introduction in the existing consent form. | GO |
| Permanent demo launcher | Repository-owned preflight, interactive and smoke modes, synthetic fixtures, verified loopback binding, and owned shutdown. | GO |

## Content inventory

All six releases below are published in the authorized local pilot. Each has one required server-verified check per lesson and full Uzbek and English instructional copy. Code fixtures use shared language syntax and identifiers. Estimated minutes sum authored metadata.

| Learning path | Course release | Modules | Lessons | Minutes | Representative practice | Discover skill |
| --- | --- | ---: | ---: | ---: | --- | --- |
| C++ Fundamentals | `cpp-fundamentals-v2` | 5 | 20 | 239 | Output prediction, stock tracing, decision boundaries, beginner inventory project | C++ |
| Python Fundamentals | `python-fundamentals-v1` | 5 | 20 | 234 | Return-keyword completion, Python 3 tracing, guided collection and function tasks | Python |
| HTML & CSS Fundamentals | `web-fundamentals-v1` | 5 | 20 | 172 | Keyboard document ordering, fixed markup and layout examples, landing page project | HTML & CSS |
| Interface Design Fundamentals | `interface-fundamentals-v2` | 5 | 15 | 172 | Visual cases, booking hierarchy, recovery decisions, and redesign checklist | UI/UX Design |
| SQL Fundamentals | `sql-fundamentals-v1` | 5 | 15 | 150 | SELECT interpretation, WHERE completion, grouping and join scenarios on fictional rows | SQL |
| Digital Marketing Fundamentals | `marketing-fundamentals-v1` | 5 | 15 | 178 | Conversion-rate calculation, campaign interpretation, and strategy checklist | Digital Marketing |
| **Total** | | **30** | **105** | **1,145** | **105 required verified checks** | |

The two original Uzbek-only expense-calculator courses remain available separately. Earlier C++ and Interface Design releases have pinned archive links and keep their original evaluator requirements. Their enrollments do not migrate automatically.

### Content quality evidence

Automated tests load all 105 lessons through the real validated loader, check educational sections and meaningful bilingual fields, and compare publication references with the exact server answer maps. They check unique identifiers and explanations, three distinct options per language, module counts, supported skills, no placeholder copy, and accurate duration sums. The metadata generator checks that the catalog matches the authored files. Functions tests exercise every new evaluator with its correct and incorrect answer, disallow malformed answers, and exercise final completion for all six releases.

Editorial review went beyond schema checks. The authoring review ran 20 fixed Python 3 examples and three boundary variants. It parsed 10 fixed HTML examples and 10 CSS examples, and ran 11 fixed SELECT examples with expected results in an in-memory SQLite fixture. C++ examples received structure checks and manual tracing. Design and marketing examples used fictional scenarios, reviewed contrast and conversion arithmetic, and distinguish choices supported by evidence from judgments made during a review. [WHATWG HTML semantics](https://html.spec.whatwg.org/multipage/semantics.html) · [W3C CSS Display](https://www.w3.org/TR/css-display-3/) · [SQLite SELECT](https://www.sqlite.org/lang_select.html) · [WCAG text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

## Architecture and experience

- The existing TanStack routes, universal renderer, Practice Engine, authoring schema, and Learning pilot session stay in place. A generated metadata inventory contains titles, order and time estimates. Lesson bodies load by discipline on demand. The existing Accordions and Sheet support desktop expand/collapse and mobile curriculum access. [Accordion reference](https://animate-ui.com/docs/primitives/radix-ui/accordion) · [Dialog reference](https://animate-ui.com/docs/primitives/radix-ui/dialog)
- Text-only syntax formatting covers C++, Python, HTML, CSS and SQL. Design and marketing cases use semantic comparison tables. The workspace has a current lesson marker, per-module and per-lesson completion, progress, and previous/next links. Learning stays in the authenticated workspace with Learn under More on mobile.
- Formative practice supports choices, bounded numeric and text inputs, output prediction, fill-in and code completion, keyboard sequencing, and criteria-based self-assessment. It provides immediate feedback, retries, reset, and optional hints. Verified checks use the existing signed-attempt API. Subjective projects show what the learner reviewed and keep objective verification separate.
- My Learning reads the owner-scoped enrollment list, combines constituent courses into their pinned path, distinguishes active and completed paths, shows verified lesson counts and the last update, and returns the learner to the next required check. Course enrollment remains the storage unit. The Skill Exchange Home retains its compact Learning resume link.
- Find a Peer passes a stable skill preset to Discover. Existing eligibility, blocks and profile navigation stay in effect. Language and proficiency remain available on the same filter surface. A validated path identifier supports return navigation. A learner can insert a skill-only suggestion into an empty introduction, edit it, and manually send through the existing consent form. Learning neither writes chat requests nor changes financial state.

## Release compatibility and security

The Functions registry adds six immutable publications. The four earlier release digests match the verified Phase 2B.3 registry. New release IDs and activity IDs are tied to the existing generation and evaluator boundaries. The Firestore source of truth remains `profiles/{uid}/learning_enrollments/{courseReleaseId}`, with results below each enrollment and the same attempt, receipt, eligibility, quota and erasure controls. Loading a lesson, performing a formative exercise, or checking a project list cannot create a verified pass. No migration rewrites enrolled users’ earlier progress.

Private expected options remain in Functions source. Verified explanations appear after a successful check. HTML, CSS, C++, Python and SQL examples render as text or structured comparisons. No untrusted code, learner SQL, page preview scripts, remote assets, new privileged services, or external AI calls are executed. Firestore Rules, indexes, activity counter architecture, and production gates were preserved. Local showcase release controls and synthetic historical fixtures exist only in newly created emulators.

## Permanent Windows demo

The repository-owned PowerShell launcher and its helper scripts use installed Node 22 and 24, working Java 21+, cached Firestore binaries, and installed Google Chrome. A new stage and exact `demo-peerswap-chat-ui` binding isolate CLI, browser profiles, synthetic credentials, and data. The runner checks memory, ports and ownership, denies external HTTP and WebSocket traffic, verifies Rules readback and the browser SDK binding, and shuts down its own Vite and emulator children. No lookup or runtime reference to the Phase 2B.3 temporary harness is needed. [Runbook](LEARNING_DEMO_RUNBOOK.md)

## Verification

Verification ran directly on Windows 11 Pro build 26300, with Chrome 157.0.8103.80 in isolated Playwright profiles, Node 22.23.4 for Functions, Node 24.22.2 for Chrome and builds, and the host’s Node 26.13.0 for focused app unit tests. Java 25.0.4 and the cached Firestore emulator were reused. The passing browser run started with 6,242 MiB available and 72% committed. Services bound only to the approved loopback ports, and the emulator’s Rules readback matched the staged source. Chrome denied synthetic external IPv4 HTTP, IPv6 HTTPS, and WebSocket connections. The authenticated scenario observed actual SDK responses from Auth 9197, Firestore 8187, and Functions 5187 in the exact isolated Learning project. [Containment and binding](C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-1220eaa77d55/evidence/chrome-containment.json) · [Loopback ownership](C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-1220eaa77d55/evidence/loopback-ownership.json)

| Check | Final result |
| --- | --- |
| Application TypeScript, E2E TypeScript, scoped ESLint and launcher syntax | Passed. |
| Curriculum, Practice Engine, release DTO, navigation, chat entry and dashboard unit tests | 35 passed. Includes exhaustive curriculum validation. |
| Functions compilation and focused tests | Compiled, 7 passed. Includes the four pinned digests and all 105 new evaluators. [Functions unit results](C:/Users/farho/AppData/Local/Temp/peerswap-2b4-build-e10b7fab/results/functions-learning-unit-final.log) |
| Learning callable integration | 6 behavioral subtests passed. Node also reports the passing parent, for 7 entries. Covered pilot restrictions, version fencing, dropped responses, concurrent attempts, quotas, withdrawal and erasure. [Callable integration](C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-f7d458cc5a23/evidence/learning-persistence.http.mjs.log) |
| Firestore Rules | 2 passed in the default and named emulator databases. [Rules integration](C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-f7d458cc5a23/evidence/learning-rules.test.mjs.log) |
| Authenticated Chrome Learning expansion | 1 passed. Opened all six paths, tested metadata and filters, practice and required checks across representative disciplines, 100% old completion and 5% new progress, resume after reload, account isolation, peer filtering and consent, both locales, light and dark across representative Learning surfaces, keyboard-accessible curriculum controls, and viewport checks at 320, 390, 768, 1024 and 1440 px. A shortened mobile viewport kept the focused practice input visible above the dock. Scoped axe scan passed. [Browser journey](C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-1220eaa77d55/evidence/learning-expansion.browser.mjs.log) |
| Existing authenticated Learning and Skill Exchange regressions | 3 Learning persistence, 1 discovery, and 1 consent suite passed. Covered dropped response retry, account switching, unavailable Functions, erasure, request acceptance and cancellation, blocked peers, and financial isolation. [Learning regression](C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-44d70df41d34/evidence/learning-persistence.browser.mjs.log) · [Discover](C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-44d70df41d34/evidence/discovery.browser.mjs.log) · [Consent](C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-44d70df41d34/evidence/chat-requests.browser.mjs.log) |
| Permanent launcher | Preflight and both headless and visible Chrome smoke runs passed. Synthetic seeding, authenticated catalog and history, and owned shutdown verified. [Visible smoke](C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-3f671363fe71/evidence/emulators.log) |
| Production-default gates, build, dist and private artifact scan | Passed. The scan inspected 739 app assets. [Build](C:/Users/farho/AppData/Local/Temp/peerswap-2b4-build-e10b7fab/results/production-build.log) · [Private artifact scan](C:/Users/farho/AppData/Local/Temp/peerswap-2b4-build-e10b7fab/results/private-artifacts.log) |

One measured local Chrome run took 218 ms to the catalog assertions, 924 ms to the curriculum, 959 ms to the code lesson, 64 ms to practice feedback, and 301 ms from verified submission to completed-state feedback. These measurements include local browser and test waits. [Local timings](evidence/phase2b4/learning-local-timings.json)

Earlier attempts exposed a missing runtime DLL in the first cached JRE, a cold Vite optimization reload during binding, outdated or ambiguous test selectors, and a copied digest typo in a unit expectation. The verified existing Java runtime, Vite prebundling, scoped selectors and corrected digest resolved them. No final required test was skipped or classified as blocked. The complete historical PeerSwap suite was outside this targeted run. Development Chrome emitted hydration warnings during some full-page language-restoration navigations. The bilingual assertions succeeded.

### Reproduce

```powershell
node scripts/generate-learning-inventory.mjs --check
node --test --test-concurrency=1 test/learning-expansion.unit.test.mjs test/learning-content.unit.test.mjs test/learning-activities.unit.test.mjs test/learning-persistence.unit.test.mjs
node node_modules/typescript/bin/tsc --noEmit
node node_modules/typescript/bin/tsc -p e2e/tsconfig.json
& ./scripts/learning-demo.ps1 -Mode Preflight
& ./scripts/learning-demo.ps1 -Mode Smoke
& ./scripts/learning-demo.ps1 -Mode Verify
```

Supply the installed Java runtime with `-JavaHome` if the default runtime fails preflight. The production build was run in a separate disposable stage with default gates and a deliberately unbound synthetic Firebase app config.

## Changed files

- Curriculum and metadata under `src/features/learning/content/expanded/`, with the existing manifest, schema and loader.
- Learning catalog, workspace, code, curriculum, practice components and CSS under `src/features/learning/`, plus Learning routes and locale files.
- Verified release and scope logic under `src/features/learning/persistence/`, with private answer maps and registry under `functions/src/learning/` and the existing local seeder.
- Discover and consent handoff in `src/lib/{discovery,learning-peer-skill}.ts`, PartnerDiscovery, PersonRow, chat entry/consent, and the matches, partner, and chats routes.
- Permanent launcher `scripts/learning-demo.ps1`, guards, runner and session under `scripts/learning-demo/`, and the generated metadata tool.
- Focused content, browser, historical persistence and evaluator tests, this report, the runbook, and actual Chrome evidence under `docs/evidence/phase2b4/`.

## Screenshots

[My Learning](evidence/phase2b4/01-my-learning.png) · [Expanded catalog](evidence/phase2b4/02-expanded-catalog.png) · [C++ curriculum](evidence/phase2b4/03-curriculum.png) · [Programming workspace](evidence/phase2b4/04-programming-workspace.png)

[Incorrect-answer feedback](evidence/phase2b4/05-incorrect-feedback.png) · [Interface Design lesson](evidence/phase2b4/06-interface-design.png) · [Dark mobile workspace](evidence/phase2b4/07-mobile-workspace.png) · [Hybrid assistance](evidence/phase2b4/08-hybrid-assistance.png)

## Limitations and release decisions

The C++ examples were traced manually because no existing compiler was available for this verification. Developer-side Python and SQLite checks used fixed, trusted fixtures outside the learner runtime. Browse and Discover operate on their authorized published or loaded views. Physical mobile devices, real keyboards on those devices, and assistive technology certification were outside this verification. Video, AI features, unrestricted code or SQL execution, and remote content publishing remain deferred.

- **Overall local Phase 2B.4: GO.**
- **Local demonstration readiness: GO.**
- **Remote staging deployment: NOT AUTHORIZED.**
- **Production activation: NOT AUTHORIZED.**

No Windows Sandbox, VM, personal Chrome profile, Demo Day snapshot, production project, remote staging, dependency installation, deployment, commit, merge, push, or branch switch was used.
