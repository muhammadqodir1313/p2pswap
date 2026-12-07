# Screen motion: final report

Date: 7 December 2026 · Task: `screen-motion` · Status: implemented and verified.

## Request

After the dashboard commit, the founder said "keyingi qadamga o't" (move to the next step). The
morning brief listed two motion items:

- **Step 2:** apply the dashboard's entrance lessons to Discover, Chats and Profile.
- **Step 4:** move the theme toggle icon's settle animation to the compositor.

No new visuals were added and the shipped palette is unchanged.

## Findings (measured on the live Learning demo stack)

Setup:

- Vite dev mode, local emulators and a synthetic learner from `test/learning-emulator-fixture.mjs`.
- Each page was reached by in-app navigation from the dashboard sidebar, twice.
- Frame gaps, long tasks and layout shifts were recorded with in-page observers.

Findings:

1. **The route transition compounded with the page's own motion.** `route-transitions.css`
   (`defaultViewTransition: true` in `router.tsx`) slid the whole new page up 12 px. At the same
   time, `usePageEntrance` raised each region 18 px, and the dashboard ran its own entrance. This
   broke the dashboard's rule that one element moves at a time.
2. **The other screens already follow the shipped `DESIGN.md` curve.** `usePageEntrance` uses
   `workspaceMotion.ease`, `cubic-bezier(0.2, 0.75, 0.2, 1)`. It animates regions independently
   and only through transform and opacity.
3. **Holding the entrance until two frames had painted gave no measurable gain.** This is the
   dashboard's release technique. It was tried and measured against a baseline with the hold
   disabled, two runs each, and the frame gaps were the same.
   - The remaining 80–130 ms main-thread gaps come from the development-build render of the
     route and its data.
   - Page entrances are Web Animations of transform and opacity, so the compositor keeps
     running them while the main thread is busy.
   - The change was reverted rather than shipped without evidence.
4. **The theme toggle's settle was the last dashboard-route animation not on the compositor.**
   Its target was an SVG with independent transform properties.

## Changes

| File | Change |
| --- | --- |
| `src/components/workspace/route-transitions.css` | The incoming page only fades (`peer-page-in` lost its 12 px translate). Regions bring their own rise. |
| `src/components/workspace/WorkspaceToolbar.tsx` | The Sun or Moon icon sits in `span.workspace-theme-icon`. Its `key` remounts it on each toggle, so the settle still replays. |
| `src/components/workspace/interactive-motion.css` | `workspace-control-settle` targets the wrapper span (rotate, scale, opacity), which is laid out as a centred grid. |

`route-transitions.css`, its import in `AppHeader.tsx` and `defaultViewTransition` in `router.tsx`
come from the dashboard-refresh task. They were missing from commit `0d1f1e6` and are included
now.

## Verification

- **Theme icon compositing.** A Chrome trace of one theme toggle on the live demo shows
  `workspace-control-settle` on `SPAN.workspace-theme-icon`, running then finished, with no
  `compositeFailed`.
- **Other compositing failures.** The only ones left during a toggle are the theme's own colour
  transitions (`color`, `border-*-color`, `box-shadow`). Colour cannot be composited, and those
  transitions are intended.
- **Checks.** typecheck and lint pass, and Prettier is clean on the changed files. The unit and
  e2e results are in the table below.

| Check | Result |
| --- | --- |
| `npm run test:unit` | 363 / 363 pass |
| `phase2-motion` | pass: 41 screenshots, 0 errors, 0 external requests |
| `dynamic-motion` | 42 checks, 0 errors, 0 axe violations |
| `interactive-motion` | 42 checks, 0 errors, 0 axe violations |

## Known limitations

- The measurements were taken in Vite development mode. Main-thread gaps on route change come
  from development React renders, and a production build will be lighter. They were not
  re-measured on a production build.
- Main-thread frame gaps do not show compositor smoothness directly. Compositor frame drops were
  not traced.
