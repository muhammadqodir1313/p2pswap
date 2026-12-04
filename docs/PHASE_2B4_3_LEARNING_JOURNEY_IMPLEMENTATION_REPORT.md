# PeerSwap Phase 2B.4.3 Learning Journey

25 November 2026 · Windows local pilot

## Implementation

The optional Learning Journey turns the six foundation paths into connected visual sequences. Dimensional lesson buttons communicate state through geometry, icons, and verified connectors. The map keeps individual lesson titles out of visible step labels. A lesson title appears in its accessible name, preview, and Curriculum, and can appear in the contextual next-step recommendation. The app retains the existing lesson workspace, peer discovery, and message consent. [Visual QA](PHASE_2B4_3_VISUAL_QA_REPORT.md) · [Founder review](PHASE_2B4_3_FOUNDER_REVIEW_GUIDE.md)

The repository baseline was `fix/stage-3-2-stabilization` at `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e`, with 1,552 individual modified, deleted, and untracked status entries. Scope came from the latest founder instructions, including the technology update. Phase 1 excerpts and the current Learning architecture supplemented the earlier implementation and research reports. The standalone Master PRD v1.6 was unavailable. The branch and HEAD stayed in place. [Learning scope](learning/01_PRODUCT_SCOPE.md) · [Architecture](learning/02_UNIVERSAL_ARCHITECTURE.md) · [Research decision report](research/PHASE_2B4_2_FINAL_REPORT.md) · [Expansion baseline](PHASE_2B4_LEARNING_EXPANSION_IMPLEMENTATION_REPORT.md)

| Area | Implementation |
| --- | --- |
| Curriculum | The validated path selects exact course releases in order. Journey derives ordered sections and lessons, including nested chapters, consecutive ungrouped lessons, multiple courses, and archived releases. The six foundation paths retain 30 modules and 105 bilingual lessons. The separate Uzbek calculator sample remains available. |
| Map | A deterministic S-curve connects native buttons. Each button names its lesson, sequence, and status for assistive technology. A completed milestone requires all required lessons in its module. Pending and verified segments differ in line pattern. A later verified lesson does not fill an earlier gap. |
| Preview and interaction | The existing Popover and Sheet primitives provide anchored desktop and modal mobile previews. Their content loads when opened and uses actual lesson objectives, descriptions, durations where authored, and present activity types. Escape restores focus. The header opens the next pinned lesson or jumps to its map button. |
| Progress | Shared enrollment query keys include the exact app binding, account, auth epoch, generation, and course release. The model uses `lessonProgress` and `nextRequired`. Account changes and erasure are handled by the existing session provider. Error states suppress recommendation and unknown totals, while public content remains available under the existing application policy. |
| Resume and historical review | The primary action selects an active course’s remaining required check in curriculum order. It retains the release and check anchor. The lesson return link can mark the just-opened lesson on the same published or archived map. The return marker affects presentation only. |
| Alternative view | The existing Curriculum can be opened in place. It retains the course information, verification panel, full titles, accordions, and direct links. Switching views is local UI state. |
| Peer help | The context rail uses the existing skill presets and path-scoped return contract. Discover retains its eligibility, blocking, filters, and editable consent workflow. |
| Accessibility and locale | Desktop and mobile layouts use the existing app theme tokens and Uzbek and English localization system. The native controls have visible focus, a stable reading sequence, and reduced-motion behavior. |

### Rendering decision

The dependency inventory contained no Three.js, React Three Fiber, or Drei. The shipped medallion uses CSS perspective, preserved depth, a tilted face, and a separate side layer inside the semantic DOM button. It has no WebGL dependency, canvas contexts, render loop, or new dependency license. The same visual component renders the milestone. Geometry and interaction stay separate so a future trophy or emblem can reuse the medallion where it fits. Future designs that need models, material lighting, or complex camera motion can be evaluated separately with an equivalent DOM fallback. [CSS 3D transforms](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform-style) · [Animate UI Sheet reference](https://animate-ui.com/docs/primitives/radix-ui/sheet)

## Changed files

| Files | Purpose |
| --- | --- |
| `src/features/learning/{LearningJourney.tsx,JourneyLesson.tsx,journey-model.ts,journey.css}` | Path header, map, contextual rail, previews, reusable dimensional renderer, and derived state. |
| `src/features/learning/{LearningCatalog.tsx,LearningLesson.tsx,preview.ts,persistence/scope.ts}` and `src/routes/learn.paths.$pathId.tsx` | Gate, fallback and shared enrollment query, pinned workspace return, and validated display marker. |
| `src/features/learning/content/{catalog.ts,expanded/load.ts}` | Expose the existing authored duration in the lazy lesson payload. |
| `src/lib/i18n/locales/{en,uz}.json` | Journey, progress, preview, and access labels. |
| `scripts/learning-demo/{launch.mjs,runner.cjs}` | Forward only the explicit boolean opt-in and select its verification suite. |
| `test/learning-expansion.unit.test.mjs`, `e2e/learning-journey.browser.mjs` | Metadata and progress checks and authenticated Windows Chrome suite. |
| `docs/LEARNING_DEMO_RUNBOOK.md`, the three Phase 2B.4.3 reports, and `docs/evidence/phase2b4_3/` | Demo and rollback instructions, before and after comparison, screenshots, and timings. |

## Security and rollback

The flag `VITE_LEARNING_JOURNEY=true` is effective only in Vite development with the existing emulator, preview and persistence flags. The route retains authenticated Learning access and the persistence scope requires exact SDK binding. The authorized local session permits the Journey. An explicit authorization denial renders the original Curriculum. A temporary service failure cannot show verified badges or an authoritative recommendation. The existing Rules, callable security, signed attempts, quotas, rubrics, publication digests, release IDs, and erasure behavior remain in force. There were no new assessment writes, rewards, economy changes, data migrations, or deployments.

The Windows launcher verified its deny proxy, loopback ownership, Rules readback, browser Auth and Firestore emulator binding, and exact project, database and Functions region. The browser used a temporary profile with synthetic accounts. The launcher closed its owned processes. The tests used the existing demo project `demo-peerswap-chat-ui` on a fresh local store. No Windows Sandbox, VM, personal profile, remote Firebase, or Demo Day snapshot was used.

To roll back, close the owned demo, remove `VITE_LEARNING_JOURNEY`, and launch again. The default-off path shows the previous heading, peer panel, and Curriculum. Existing Learning progress still uses the same storage contract. A new demo run starts a fresh disposable emulator store as usual. [Commands](PHASE_2B4_3_FOUNDER_REVIEW_GUIDE.md)

## Verification

| Command or scope | Result |
| --- | --- |
| `npm.cmd run demo:preflight` | Passed. Windows host had 7,118 MiB available and 60.6% committed at baseline. The gated suite used isolated Chrome 157 and the existing staged Node and Java runtimes. |
| `npm.cmd run typecheck` | Passed application and E2E TypeScript. |
| Scoped `node_modules/.bin/eslint.cmd` | Passed for the ten changed TypeScript source files. |
| `node --test --test-concurrency=1 test/learning-expansion.unit.test.mjs` | Six passed. Inventory, historical publication, nested and multi-course order, node positions, pending states, and pass aggregation were covered. |
| Gate-off `npm.cmd run demo:verify` | Fourteen passing leaf cases across six files. Learning HTTP callables 6, Learning Rules 2, Learning expansion browser 1, Learning persistence browser 3, Discover browser 1, and chat requests browser 1. The HTTP runner additionally reports its parent container. |
| Gated `npm.cmd run demo:verify` with `LEARNING_DEMO_TESTS=e2e/learning-journey.browser.mjs` | One passing browser scenario covering six paths, read-only previews, verified enrollment and module/path completion, pinned Resume, erasure, account isolation and eligibility denial. Four scoped axe scans reported zero violations. |
| `npm.cmd run build` | Passed in a fresh stage with synthetic unbound Firebase build settings. The production environment guard independently rejected an attempted emulator-enabled build. |
| `npm.cmd --prefix functions run build` and `node --test --test-concurrency=1 functions/test/learning.test.mjs functions/test/learning-expansion.test.mjs` | Compiled in the temporary production stage and passed seven focused Functions tests. |
| `node scripts/check-learning-private-artifacts.mjs` | The private marker was present in the Functions output and absent from all 781 scanned application assets. |

The first Journey browser attempt found a responsive assertion race while the preview switched primitives. The second reached the real 12-ticket per-minute quota during completion. The final suite waits for a measurable control after resize and waits across the existing limit window when necessary. The production or emulator attempt policy was preserved. [Early responsive run](<C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-yvaxFv/evidence/learning-journey.browser.mjs.log>) · [Quota run](<C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-HnSNkP/evidence/learning-journey.browser.mjs.log>)

[Journey suite output](<C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-f0uct2/evidence/learning-journey.browser.mjs.log>) · [Gate-off suite directory](<C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-CFG1jL/evidence>) · [Production build](<C:/Users/farho/AppData/Local/Temp/peerswap-journey-build-c2216086/results/production-build.log>) · [Private artifact scan](<C:/Users/farho/AppData/Local/Temp/peerswap-journey-build-c2216086/results/private-artifacts.log>)

Run the two browser modes separately to keep one owned local stack and one browser suite active at a time.

```powershell
Remove-Item Env:VITE_LEARNING_JOURNEY -ErrorAction SilentlyContinue
Remove-Item Env:LEARNING_DEMO_TESTS -ErrorAction SilentlyContinue
npm.cmd run demo:verify
$env:VITE_LEARNING_JOURNEY = 'true'
$env:LEARNING_DEMO_TESTS = 'e2e/learning-journey.browser.mjs'
npm.cmd run demo:verify
```

## Local performance

Measured elapsed time from `page.goto` to all 20 C++ lesson controls in disposable Vite sessions on the same Windows Chrome setup. A C++ revisit after opening the six paths took 971 ms for Curriculum and 973 ms for Journey. Another gate-off baseline was 1,083 ms. Across the final gated run, first-visit map DOM measurements ranged from 877 to 2,017 ms. The first C++ visit reached its authoritative action at 2,024 ms. The browser requested zero discipline-body modules across all six maps, then requested the C++ body when a preview opened. Journey shares the course query cache and has no per-node reads. These are local single-run samples with development module and emulator costs. [Journey timings](evidence/phase2b4_3/journey-local-timings.json) · [Gate-off timings](<C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-CFG1jL/evidence/learning-local-timings.json>)

## Limits and verdict

The verified scope supports a local GO for Phase 2B.4.3. Remote activation and production deployment require separate authorization. The approved workflow verifies Chrome on Windows. Responsive viewport, safe-area, short-keyboard-view and 200% reflow checks use emulation. Native browser zoom controls, a real mobile keyboard, physical devices and assistive technology were outside the exercised setup. The public Coddy route supplied no inspectable interface and the founder comparison images were unavailable. The reviewed screenshot comparison uses actual PeerSwap before and after states.

Final Git status retained all 1,552 original entries. The 33 new entries are the Journey files, test, reports and evidence. Thirteen already-modified or untracked source, script, test, localization, and runbook files were updated in place as listed above. No Git write operation was used.

After founder review, Phase 2B.4.4 can consider private completion XP under a separate approval and design gate. This phase adds no progress rewards or competition surfaces.
