# PeerSwap Phase 2B.4.3.1 · 3D Learning Journey

26 November 2026 · Windows local pilot · Founder visual approval pending

## Scope and baseline

The Journey now uses genuine Three.js and React Three Fiber rendering on supported browsers. The map retains its native lesson controls and derives every learning state from the established pinned-release model. The WebGL layer is decorative, with a dimensional CSS and SVG fallback over the same map.

Work began on `fix/stage-3-2-stabilization` at `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e` with 1,585 existing Git status entries. The selection of Option C authorized project-local rendering dependencies. The existing six paths, 30 modules, 105 bilingual lessons, archived versions, and separate Uzbek sample remain in the existing manifest. The founder’s latest PeerSwap and Coddy images were unavailable in the attachment search. The written feedback and a fresh capture of the Phase 2B.4.3 CSS map supplied the visual baseline. [Prior implementation](PHASE_2B4_3_LEARNING_JOURNEY_IMPLEMENTATION_REPORT.md) · [Prior visual QA](PHASE_2B4_3_VISUAL_QA_REPORT.md) · [Visual comparison](evidence/phase2b4_3_1/compare.html)

## Architecture

| Area | Implemented behavior |
| --- | --- |
| Geometry | Procedural asymmetric beveled tokens with a raised plate, embossed symbols, and a layered crest on its own pedestal. Validated practice kinds select output, ordering, text entry, choice, or project stamps. Discipline metadata supplies code, database, design, and marketing symbols. Unknown metadata uses the concept stamp. |
| Materials and camera | A stable orthographic camera keeps stamps legible. Shared themed material palettes distinguish available, recommended, verified, withdrawn, uncertain, and milestone states. Directional and hemispheric lights give beveled edges depth. |
| Shared renderer | A lazy React Three Fiber root renders to one fixed-size, pointer-transparent WebGL 2 canvas. A pool of at most 18 positions draws only on-screen assets. Geometry and materials are shared across the pool. Scroll, layout, theme, and interaction changes invalidate demand frames. The device scale is capped at 1.25 and the drawing buffer target at approximately three million pixels. |
| Motion | Hover, focus, press, and open previews influence one token. Observed recommendation and verification changes can briefly lift a visible token. Unknown-to-loaded progress and archived results on reload do not replay celebrations. Reduced motion settles state immediately. |
| Composition | Thin section boundaries, a continuous two-stroke trail, wider variation, and distinctive crests replace the large module cards. Module totals and ordering remain. The right sidebar retains progress, next step, course information, and peer help. The main Continue action appears in the header. |
| Lesson titles and access | The map displays no persistent individual lesson topic names. Native buttons preserve titles and state in accessible names. Previews, Curriculum, workspace, and the context recommendation retain lesson titles. Cursor, Escape, focus restoration, and the mobile dock still use the existing DOM components. |
| Progress and exchange | No renderer writes learning data. Existing Query caches, exact releases, callable verification, Resume, account separation, erasure, feature eligibility, and Find a Peer with consent continue to govern the workflow. |
| Fallback | CSS assets are present before the first rendered frame. On unsupported contexts or a renderer error, the page stays usable in CSS mode. A context loss clears the active 3D visuals. Re-entering the route or reloading may start one fresh renderer. There is no automatic retry loop within the failed mount. |

## Dependencies and rollout

`three@0.186.0`, `@react-three/fiber@9.8.2`, and dev-only `@types/three@0.186.0` were pinned exactly with the repo’s npm lockfile. Installed React and React DOM are 19.3.0. R3F accepts React and React DOM `>=19 <19.4` and Three.js `>=0.156`. Three, Fiber and the type package use MIT licenses. Published package metadata shows continuing maintenance. The dependency-closure audit showed zero known npm advisories at review time. The checkout lockfile gained 15 related entries and retained all prior package versions. The installed Firebase stack emitted its existing `superstatic` engine warning under shell Node 26. The demo uses its qualified Node 22/24 runtimes. Drei was considered and omitted because the scene needs no external models, view helpers, or orbit controls. [React Three Fiber compatibility](https://r3f.docs.pmnd.rs/getting-started/introduction) · [R3F releases](https://github.com/pmndrs/react-three-fiber/releases) · [Three.js releases](https://github.com/mrdoob/three.js/releases)

The renderer remains subordinate to the default-off Journey, authenticated pilot scope, emulator binding, and Vite development checks. `VITE_LEARNING_JOURNEY_3D=false` selects CSS on the same map. Removing `VITE_LEARNING_JOURNEY` restores the original path detail. Both switches require a fresh demo launch and have no storage migration. The scene uses bundled procedural assets with no remote textures, models, shaders, or telemetry. Firebase Rules, Functions, authored content, grading and all other product boundaries were preserved. [Founder review and rollback](PHASE_2B4_3_1_FOUNDER_REVIEW_GUIDE.md)

## Files changed

| Files | Purpose |
| --- | --- |
| `package.json`, `package-lock.json` | Pinned and locked the three approved packages. |
| `src/features/learning/JourneyScene.tsx`, `journey-assets.ts`, `journey-symbols.ts` | Shared scene, procedural assets, symbols, visibility, context and motion. |
| `src/features/learning/LearningJourney.tsx`, `JourneyLesson.tsx`, `journey.css`, `preview.ts` | Integrate the scene and fallback, refine the map and rail, keep DOM interactions, and scope activation. |
| `scripts/learning-demo/launch.mjs`, `scripts/learning-demo/runner.cjs` | Explicit renderer preference and verification allowlist. |
| `e2e/learning-journey-3d.browser.mjs`, `test/learning-journey-3d.unit.test.mjs` | Actual WebGL lifecycle and visual evidence, asset reuse, disposal, and mapping tests. |
| `docs/LEARNING_DEMO_RUNBOOK.md`, four Phase 2B.4.3.1 documents and `docs/evidence/phase2b4_3_1/` | Reproduction, visual comparison, performance and acceptance evidence. |

## Verification

| Command | Result |
| --- | --- |
| `npm.cmd run demo:preflight` | Passed on the Windows host. The final gated run started with 6,967 MiB available and 51.4% host commit. |
| `npm.cmd run typecheck` and scoped `node_modules/.bin/eslint.cmd` | Passed TypeScript for the app and E2E and ESLint for the six implementation and gate TypeScript files. |
| `node --test --test-concurrency=1 test/learning-expansion.unit.test.mjs test/learning-journey-3d.unit.test.mjs` | 9 passing tests covering metadata, progress, symbols, geometry and material reuse, shared-resource disposal, and related Learning behavior. |
| `npm.cmd run demo:verify` with `VITE_LEARNING_JOURNEY=true` | 15 passing independent cases over seven files. Genuine WebGL browser 1, Journey browser 1, Learning persistence browser 3, Discover browser 1, chat requests browser 1, Learning callable leaves 6, and Firestore Rules 2. The HTTP parent test container is excluded from the count. |
| `npm.cmd run demo:verify` with Journey disabled and `LEARNING_DEMO_TESTS=e2e/learning-expansion.browser.mjs` | 1 passing Chromium scenario. It checks the original accordion detail and verified Learning, historical releases, practice, and consent under the existing gate. |
| New renderer browser assertions | Actual WebGL 2 on six paths, one canvas, idle demand behavior, hover, responsive hit areas, actual staged verification, context loss, unsupported context, three remounts and disposal, restored rendering, and keyboard interaction while using CSS. |
| Focused renderer rerun with `LEARNING_DEMO_TESTS=e2e/learning-journey-3d.browser.mjs` | The same independent scenario passed again with an additional aborted renderer-module request. CSS kept four verified steps available, and genuine WebGL returned after reloading with the request restored. |
| Axe and visual QA | Five scoped axe scans passed during the gated browser runs. The two documented visual cycles produced 29 reviewed evidence images, including the previous CSS baseline and separate fallback evidence. |
| `npm.cmd run build` and `node scripts/check-production-env.mjs` | Build and dist preparation passed in a synthetic staging directory. The separate negative check rejected emulator activation. The final build omitted the WebGL client chunk even with the preview, persistence, Journey, and 3D flags set. |
| `npm.cmd --prefix functions run build` and `node scripts/check-learning-private-artifacts.mjs` | Functions compiled and the private grader marker appeared only in Functions across 778 inspected app assets. |

The contained harness verified owned loopback listener and Rules readback, Auth and Firestore SDK binding, exact project/database/Functions region, and browser network denial. It used the existing synthetic accounts, deny proxy, isolated Chrome profiles, and owned-process shutdown. Windows Sandbox, VMs, personal browsing data, and remote Firebase were outside the execution path. [Gated suite logs](<C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-iAfZ0r/evidence>) · [Visual QA](PHASE_2B4_3_1_VISUAL_QA_REPORT.md) · [Rendering performance](PHASE_2B4_3_1_RENDERING_PERFORMANCE_REPORT.md)

The previous CSS map was rerun before installation and passed its existing browser suite. During refinement, a unit assertion addressed the wrong child in the scene hierarchy and the trim mesh inference constrained its material type. The corrected asset test and application typecheck passed. The first production build emitted an unreachable lazy chunk. Placing an explicit Vite development check at the dynamic import removed that chunk from final output. [Baseline run](<C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-kVhjkB/evidence/learning-journey.browser.mjs.log>) · [Final production build](<C:/Users/farho/AppData/Local/Temp/peerswap-journey3d-build-32a80018/results/production-build-final.log>) · [Private asset scan](<C:/Users/farho/AppData/Local/Temp/peerswap-journey3d-build-32a80018/results/private-artifacts.log>)

The before/after Git status comparison retained all 1,585 original entries and recorded 41 new files in this phase. The branch and HEAD were preserved. Local execution used staged synthetic data and launched no remote operation. [Gate-off rollback log](<C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-Qg0IVO/evidence/learning-expansion.browser.mjs.log>)

Reproduce the gated run in PowerShell from the checkout.

```powershell
$env:VITE_LEARNING_JOURNEY = 'true'
Remove-Item Env:VITE_LEARNING_JOURNEY_3D -ErrorAction SilentlyContinue
$env:LEARNING_DEMO_TESTS = 'e2e/learning-journey-3d.browser.mjs,e2e/learning-journey.browser.mjs,test/learning-persistence.http.mjs,test/learning-rules.test.mjs,e2e/learning-persistence.browser.mjs,e2e/discovery.browser.mjs,e2e/chat-requests.browser.mjs'
npm.cmd run demo:verify
```

[Final renderer recovery rerun](<C:/Users/farho/AppData/Local/Temp/peerswap-learning-demo-NqI2Zx/evidence/learning-journey-3d.browser.mjs.log>)

## Acceptance

The local implementation meets the Phase 2B.4.3.1 verification bar on the tested Windows host. The founder’s visual approval is pending. Remote activation and production deployment require separate authorization. The verification did not include a physical mobile device, screen-reader session, software WebGL benchmark, or live GPU memory profiler. The enabled renderer's bundle and first draw add an observable cost on a cold local visit. CSS controls are available during that time. [Performance and limits](PHASE_2B4_3_1_RENDERING_PERFORMANCE_REPORT.md)

After founder visual approval, review the private Learning XP Foundation as Phase 2B.4.4 under a separate brief. The current scope uses verifiable completion only as a visual state.
