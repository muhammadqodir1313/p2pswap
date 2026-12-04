# PeerSwap design audit — Stage 4.1

2026-11-06. **Research and proposal only; no redesign implemented.** This replaces
the interrupted Phase A/B draft. The unfinished AppWorkspace/AppNavigation/StatCard
drafts were removed and the incumbent AppHeader/AppShell restored from the source
read before that draft. Existing unrelated working-tree changes remain untouched.

## Evidence and scope

Read AGENTS.md, PRODUCT.md, DESIGN.md, QA_AUDIT_REPORT.md, SCROLL_ANIMATION_FIX.md,
PASSWORD_RECOVERY.md, the route inventory, shared primitives, dashboard/agenda,
profile/discovery/session/calendar/subscription components and chat rendering source.
Existing React19/TypeScript/TanStack architecture and Firebase policies remain the authority.

Actual `playwright-cli` review: six authenticated routes at **1440, 768 and 390px**
(18 screenshots), using a newly registered local demo-emulator account. Signup and
onboarding skip were exercised to reach those screens. No production data changed.
No document overflow or page exceptions appeared in those samples. The account's
empty skills/sessions are a real fixture state; these are not populated-flow tests.

Routes reviewed live: `/dashboard`, `/profile`, `/matches`, `/sessions`, `/calendar`,
`/subscription`. `/admin` was inventoried in source, not opened as an administrator.
Chat is source-reviewed and informed by prior QA evidence; a new live conversation,
populated peer result and settlement were not exercised during Stage 4.1.

Evidence: `e2e/artifacts/modernization/stage41-browser.log` and
`before-<route>-<width>.png`. The emulator warning is development infrastructure,
not product UI. No after screenshots exist because this stage is intentionally pre-implementation.

## Prioritized findings

| Priority | Finding and evidence | Design response |
|---|---|---|
| High | Dashboard has eight bordered surfaces in the empty fixture, including a dominant empty exchange panel before agenda and peer suggestions. Rendered desktop/mobile. | Lead with next action and a compact agenda; use an editorial two-column composition rather than four new KPI cards. |
| High | Agenda balance uses `profileQuery.data?.peercoins ?? 10`; slots default to `[]` without a distinct query-error presentation. Source finding, not a reproduced production balance error. | Require pending/error/empty distinctions; never display an invented balance. Keep existing queries/policies. |
| High | Dashboard profile/session query failures can resemble missing skills or zero activity. Source risk; not induced during this research. | Inline labeled retry state before deriving recommendations/totals. |
| Medium | Mobile header occupies about 170px at 390px, keeping all six destinations visible but consuming task space. Rendered. | A named compact menu with an accessible Sheet; desktop navigation remains persistent. |
| Medium | Dashboard repeats peer-finding actions across welcome, exchange management and recommendations. Rendered. | One contextual primary action; secondary links live with their relevant content. |
| Medium | Discovery's large recommendation prompt precedes direct search/filter controls. Rendered mobile. | Put fast lookup first; make guided matching a deliberate secondary path, preserving the current scorer. |
| Medium | PeerPoint balance, weekly allocation and remaining usage use several surfaces and similar wording. Source/render review. | One account ledger with explicitly different labels and an optional actual-data usage bar. |
| Medium | Profile identity and the full editing form form a long page, though the recent mobile header correction is readable. Rendered. | Separate identity presentation from task groups, keeping drafts mounted and existing save recovery. |
| Medium | Mobile calendar shows a narrow portion of the week inside a tall grid. Internal overflow is intentional, so it is not a document-overflow bug. | Offer a client-side agenda view of the same authorized records; retain full-week controls and timezone helpers. |
| Low | Shared primitives exist, but local cards/headings/empty states vary in padding and elevation. Source/render review. | Consolidate a small semantic system instead of importing several visual kits. |

## Preserve and do not infer

- Preserve black/white/lime branding, light app surfaces, dark public pages and all
  approved landing motion. Do not bring ambient streams into working pages.
- Existing profile skills, sessions, authorized calendar slots and PeerPoints are
  usable data. No achievements, ratings, online presence, activity feed endpoint,
  notifications API or checkout is inferred from a component catalog.
- Matching currently includes local rule-based ranking. Do not change its algorithm
  or imply that a newly selected visual component adds model capabilities.
- Keep privacy, request/chat deduplication, server settlement, entitlement boundaries,
  auth/provisioning/onboarding and recovery protections from earlier QA.

## Stage gates

4.1: review direction and registry. 4.2: tokens/navigation prototype and focus tests.
4.3: dashboard using existing data; compare empty/loading/error/populated states.
4.4: profile/discovery, including draft/selection persistence. 4.5: matching/chat/
sessions/calendar, including live-list and authorization regressions. 4.6: real
PeerPoint/subscription presentation. 4.7: visual/accessibility/performance regression.
Each stage gets before/after evidence; none is silently bundled into this research.

## Checks and limitations

The live inspection and restoration checks are recorded separately from earlier
passing QA runs. No redesigned screen is claimed validated. Production OAuth/email,
physical devices, screen readers, billing, WebRTC and full backend flows are not
newly tested here. Type checking/build are restoration integrity checks only.

Completed restoration checks: frontend TypeScript, focused ESLint on AppHeader,
production environment guard/Vite build/dist preparation and `git diff --check`
passed. Existing build and CRLF-conversion warnings remain. Logs are
`restoration-typecheck.log` and `restoration-build.log` in the evidence directory.
The official shadcn Sheet demo was also opened in a real CLI browser, dismissed
with Escape and restored focus to its trigger (`reference-sheet.log`). This verifies
the inspected reference demo, not an unimplemented PeerSwap mobile drawer.
