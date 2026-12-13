# Dashboard refresh and menu transitions

**Date:** 4 December 2026
**Authorization:** in chat the founder asked to make the dashboard attractive and to animate switching between menus. The colour palette stays unchanged (an earlier founder instruction).

## Dashboard (`src/components/PersonalDashboard.tsx`, `workspace/exchange-dashboard.css`)

- **Welcome card:**
  - quick links to Chatlar, Profil and O‘rganish (O‘rganish only when Learning is enabled);
  - two markers orbiting the exchange mark.
- **Snapshot strip.** Shows real profile figures only: PeerPoints balance, skills offered, skills wanted and profile readiness (%). Nothing is invented or estimated.
- **Profile readiness.** A ring plus a 4-item checklist: name, bio, skills offered and skills wanted. Each item has a screen-reader status.
- **Partner avatars** use palette tones. Cards and tiles lift slightly on hover.
- **Entrance motion.** Sections rise in one after another (70 ms stagger), and tiles and partner cards stagger within their group.

## Menu transitions (`workspace/route-transitions.css`, `router.tsx`)

- TanStack Router `defaultViewTransition: true` uses the View Transitions API. Only the page column animates: the old page fades out in 130 ms, then the new one rises in over 320 ms. The sidebar stays still, and its active marker slides to the new item.
- Browsers without the API switch instantly.

## Accessibility

- With `prefers-reduced-motion: reduce`, all new motion is off: entrance, orbit, ring, hover lift and route transitions. This was verified (`animation-name: none`).
- New text is Uzbek; matching `en.json` keys keep the locale files in step.

## Verification

- Node 24.22.2: `typecheck` passes, `lint` shows 0 errors (the 13 warnings are pre-existing), `test:unit` passes 329/329, and `build` passes.
- Browser run on the local emulator with a synthetic learner:
  - desktop 1440 and mobile 390;
  - a dashboard → Profil → dashboard navigation captured mid-transition;
  - no page or console errors.
- Evidence is in `evidence/` (gitignored).
