# Phase 2B.4.4.1C.1 installed skills audit

## Discovery

The local census found **1,319 `SKILL.md` files** and **513 distinct declared names**. The files include 125 in the user and system discovery root, 433 in Codex plugin package skill directories, and 761 cache copies, translations, or alternate-host files. The package count is a filesystem count. Availability in the current session also depends on the runtime's configured skill catalog. All eight applied skills appear in that catalog. The full inventory records each exact local path and purpose from its file metadata, along with applicability, workstream, and conflicts for evaluated candidates. [Inventory CSV](PHASE_2B4_4_1C1_SKILL_INVENTORY.csv)

| Location inspected | Finding |
| --- | --- |
| `C:\Users\farho\.codex\skills` including `.system` | 125 skill files |
| `C:\Users\farho\.codex\plugins\cache` | 1,194 skill files across installed package layouts and cached copies |
| PeerSwap and its ancestor `.agents/skills`, `.codex/skills`, `.claude/skills` and `skills` directories | No repository skill files found. The repository root `AGENTS.md` supplies the applicable UI rules |
| `C:\Users\farho\.agents\skills`, `C:\Users\farho\.claude\skills`, `C:\Users\farho\.codex\vendor_imports`, `C:\ProgramData\codex\skills` | No skill files found in these additional checked locations |
| Codex user configuration | No additional skill path override found |

The audit read the actual `SKILL.md` guidance for selected skills and relevant alternatives. It used metadata for broad discovery and opened supporting references where they affected this pass. The skill package files and credentials stayed on the host. No skill-provided script, package installer, or external project upload was used.

## Actual application

The catalog and course view previously displayed `0/2` while verified mastery was unknown. The follow-up distinguishes loading and unavailable states in both languages and shows a numeric result only when the existing owner-scoped query confirms it. The course retains its keyboard retry. The confirmed meter now uses the Learning palette and leaves the native rendering active in forced-colors mode.

| Skill | Instruction applied and affected files | Decision and evidence |
| --- | --- | --- |
| `awesome-design-md` | Use a restrained surface hierarchy and semantic accent from the bundled Linear reference. In `v2.css`, the meter uses PeerSwap's existing paper, line and focus colors | Kept PeerSwap typography, lime and existing shell. Left the reference's brand palette, logos and marketing layout out |
| `design-taste-frontend` | Apply plain, outcome-specific copy and one design system. `LearningV2.tsx` distinguishes status in words and `v2.css` gives the meter compact, aligned edges | The authenticated course already has a set shell and lesson structure. Left the starter, viewport-sized sections, continuous loops and decorative visuals out |
| `ecc:accessibility` | Preserve native name/role/value in `LearningV2.tsx`, announce status changes, and let native forced colors take effect in `v2.css` | `e2e/learning-v2.browser.mjs` checks the named meter, keyboard retry and forced-colors fallback. Manual screen-reader review remains open |
| `ecc:react-patterns` | Derive status during render from the existing query snapshot and pending flag in `LearningV2.tsx` | Shared status logic covers both surfaces. No duplicate state, extra request or effect |
| `ecc:typescript-patterns` | Use the existing `Progress` type and literal status values in `LearningV2.tsx` | No assertion that absent data is a valid snapshot. Kept compiler and dependencies as installed |
| `e2e-testing` | Assert meaningful application conditions. `e2e/learning-v2.browser.mjs` gates the first matching callable and awaits visible state transitions | Uses the repository launcher and existing single-session workflow. No fixed sleeps or replacement Playwright infrastructure |
| `ecc:browser-qa` | Verify the authentic flow, responsive dark appearance and keyboard recovery with browser evidence in `e2e/learning-v2.browser.mjs` | Uses synthetic emulator browser verification. Its staging-deployment recipe is outside scope |
| `ecc:security-review` | Limit failure simulation in `e2e/learning-v2.browser.mjs` to the existing loopback Learning callable and assert enrollment stays disabled without the verified response | The actual retry uses the original callable and owner scope. No broader intercept, alternate data channel or Firebase configuration change |

The progress pattern was also checked against the approved component sources. The native element meets the use case with the existing test and theme stack. The animated primitive would add a package and motion without improving the verification state. [Animate UI progress documentation](https://animate-ui.com/docs/primitives/radix-ui/progress)

## Workstream coverage

| Workstream | Assigned guidance | Decision in this pass |
| --- | --- | --- |
| Learning Catalog and Course Overview | `awesome-design-md`, `design-taste-frontend`, `ecc:react-patterns`, `ecc:typescript-patterns` | Applied to status accuracy, type hierarchy and progress meter |
| Premium 3D Journey | `threejs-animation`, `accessible-animation` | Reviewed demand rendering, shared resources and semantic fallback. Prior renderer verification remains the evidence |
| Adaptive Workspace | `frontend-patterns`, `ecc:react-patterns` | Reuse the existing activity-specific component flow. No Workspace code change |
| Interactive educational visualizations | `frontend-patterns`, `ecc:accessibility` | Keep deterministic controls and existing text results. No visualization change |
| Mini-project | `context-and-decisions`, `ecc:security-review` | Preserve formative-only status, sandbox and existing zero-XP rule |
| Visual Reviewer Preview | `ecc:security-review`, `ecc:accessibility` | Preserve the proven offline reviewer, CSP and keyboard workflow |
| Performance | `ecc:react-performance` | Reviewed query reuse and separation of rendering from loading. Existing benchmark and its limits stand |
| Accessibility | `ecc:accessibility`, `accessible-animation` | Applied semantic progress, status text and native forced colors. Retained the prior Journey fallback |
| Security | `ecc:security-review` | Applied fail-closed UI verification to the real local callable. Existing backend and Rules remain intact |
| End-to-end QA | `e2e-testing`, `ecc:browser-qa` | Extended the existing learner test with pending, failure, keyboard retry and completion assertions |

## Exclusions and boundaries

- `frontend-patterns` and `coding-standards` overlap React and TypeScript instructions for this narrow change. `inherit-legacy-style` would add a separate style policy when root `AGENTS.md` and the existing tokens already apply.
- `skill-stocktake` addresses Claude skill quality rather than Codex workstream fit. Its optional batch review workflow was unnecessary. `benchmark-methodology` scores competitive positioning and does not benchmark local render performance.
- Competitive research, broader educational authoring, design handoff integrations, deployment, finance, outreach and media tooling sit outside this follow-up. The existing bilingual lessons, project, release locks and established glossary remain the educational sources. No dedicated instructional design or Firebase Rules skill was identified in the configured discovery sources.
- The inventory retains duplicate and alternate-host cache entries for traceability without counting them as additional applied skills. Skills cannot override exact emulator routing, immutable releases, account isolation, XP Policy 2, or production restrictions.

## Verification

The first browser launch stopped in the unmodified memory preflight at 2,202 MiB available and 76.8% committed. It started no browser or emulators. A later run passed the new loading, error and keyboard retry assertions, then timed out waiting for an existing assessment feedback heading while the UI showed `Verifying…`. The test now waits for the exact emulator submit response before checking that same heading. No assessment assertion was removed.

The final contained Chrome run passed from 3,937 MiB available and 73.7% committed. It verified loading, unavailable, disabled enrollment, keyboard retry, progress `0/2` and `2/2`, the forced-colors fallback, both verified competencies and same-browser account isolation. Application and E2E TypeScript and scoped ESLint passed. [Desktop course after successful retry](evidence/skills-course-confirmed-zero.png) · [390 px dark course after mastery](evidence/skills-course-mobile-mastered.png) · [Final phase report](PHASE_2B4_4_1C1_FINAL_REPORT.md)

The isolated production build passed. The private artifact scan checked 775 public build assets. The private evaluator markers remained confined to Functions, and neither the local reviewer nor the study edition marker appeared in the public scan. Inventory validation found 1,319 unique paths, all present on the host. The phase reports had zero broken local links.
