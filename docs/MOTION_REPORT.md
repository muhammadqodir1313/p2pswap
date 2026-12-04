# PeerSwap motion refinement — 5 November 2026

Implemented in the existing checkout at `D:/for_work/taqdimotlar/p2pswap`. No deployment, package changes, backend changes, authentication changes, or history rewriting.

## Direction and critique

The editorial book/orbit landing page and the dark blue/green application remain the visual authority. Independent Impeccable design and mechanical/browser assessments identified decorative hero drift, repeated 700ms text entrances, inconsistent overlay timing, incomplete shared reduced-motion support, and weak pending/control feedback. The scoped heuristic assessment scored 24/36; it was not a full product audit. Source detector scans initially returned zero findings on the landing/header/button targets; final scans of changed targets also returned zero findings after replacing the chat typing indicator's bouncing dots with steady dots.

Questions skipped: the user supplied the implementation scope, preservation requirements, timing budget, and verification requirements.

Read the actual installed `playwright-cli`, `impeccable`, `design-taste-frontend`, and `javascript-animation` SKILL.md files. Applied Playwright CLI browser workflows, Impeccable critique/animate guidance and craft floor, and Taste's restrained interaction guidance. The JavaScript animation skill is a deterministic canvas-film/video workflow, so it was not used to replace DOM UI with canvas. GSAP, kinetic typography, and external DESIGN.md references were unnecessary. No animation dependencies were added.

## Effects and behavior

- Shared CSS tokens: 140ms feedback, 220ms standard, 320ms page entrance, 140ms exit; decelerating easing. Buttons lift 1px for fine pointers and press 1px/0.985 scale. Loading controls expose `aria-busy`, disable using their existing conditions, and show a spinner in the existing button dimensions.
- Interactive match cards lift 2px; informational illustration and instructional cards stay static.
- AppShell and authentication surfaces receive one brief mount entrance, without route keys, delayed unmounts, scroll interception, or router changes. Tab panels have a 180ms/6px entrance; navigation retains normal links/history/scroll behavior.
- Radix dialogs, alert dialogs, menus, popovers, selects, tooltips, hover cards and sheets use consistent timings; exiting layers cannot receive pointer input. Sheets enter in 280ms. Dialogs retain Radix semantics/focus trapping, fit the viewport, and restore focus for controlled dialogs opened without DialogTrigger.
- Language menu now uses the already-installed Radix menu primitive with keyboard navigation and focus restoration, preserving its language actions and visual styling.
- Landing artwork no longer continuously drifts or animates a large filter. Stories start paused; the existing play control can explicitly resume their existing nine-second timer. Story headline/description changes use a short opacity transition. The signup link stays mounted, preserving its focus. Headline words and letters are not separately choreographed. Existing art, colors, copy and layout remain.
- Landing FAQ uses native details, with progressive `::details-content` expansion where supported and a simple fade fallback. Existing Radix accordion content uses measured-height expansion; height animation is limited to disclosure/accordion content so surrounding layout follows the opened content.
- Mobile chat header flex sizing was corrected after visual verification found an existing clipped action; all actions remain reachable without changing the chat structure.
- Chat logistics uses existing Radix Collapsible presence for its entry/exit. Escape closes it, returns focus to its invoking control, and preserves draft fields.
- Skill tags, dashboard skill lists, accepted/incoming/outgoing session lists and chat messages use a shared Web Animations API helper. Only newly keyed items receive a capped stagger (30ms, maximum 90ms); reflowing siblings use translation. Removed items leave an inert, aria-hidden, pointer-transparent visual snapshot for 140ms. Snapshots, animations and media-query listeners clean up. Scroll position is factored out of list geometry; unchanged keys do not replay entrances on unrelated renders.
- Sonner keeps its native toast lifecycle and swipe behavior, with 220ms transitions and shorter exits. Chat loading/error/empty states use short fades. Status badges and typing dots no longer continuously bounce or pulse.
- Global reduced-motion styling removes spatial animations and loops. The list helper cancels running animations if preference changes; chat autoscroll respects reduced motion.
- Replaced existing `transition-all` usages with property-specific transitions in the shared primitives and affected surfaces.

## Files changed in this task

New:
- `src/components/motion.css`
- `src/lib/motion.ts`
- `docs/MOTION_REPORT.md`

Application integration:
- `src/styles.css`
- `src/components/AppHeader.tsx`
- `src/components/LanguageSwitcher.tsx`
- `src/components/MatchCard.tsx`
- `src/components/SkillTags.tsx`
- `src/components/UserDashboardSwapsAndSkills.tsx`
- `src/components/RealtimeSessionChat.tsx`
- `src/components/VideoSessionModal.tsx`
- `src/components/SkillSearchFilter.tsx`
- `src/components/TestimonialsSection.tsx`
- `src/components/landing/EditorialLanding.tsx`
- `src/components/landing/landing.css`
- `src/routes/login.tsx`
- `src/routes/signup.tsx`
- `src/routes/profile.tsx`

Shared UI primitives under `src/components/ui/`:
`accordion.tsx`, `alert-dialog.tsx`, `button.tsx`, `context-menu.tsx`, `dialog.tsx`, `dropdown-menu.tsx`, `hover-card.tsx`, `input-otp.tsx`, `menubar.tsx`, `popover.tsx`, `progress.tsx`, `select.tsx`, `sheet.tsx`, `sidebar.tsx`, `tabs.tsx`, `tooltip.tsx`.

This checkout already contained substantial unrelated staged/unstaged and untracked work. Existing changes were retained; the list above identifies this task's edits rather than all differences from HEAD. No edits to SessionReviewModal or the backend were made by this task.

## Verification completed

- `npm run typecheck`: passed, frontend and E2E TypeScript.
- `npm run lint`: passed with 13 existing warnings (React Refresh exports and an existing matches useMemo dependency warning); zero errors.
- `npm run test:unit`: 24/24 passed.
- `npm run build`: passed, including production-environment guard, Vite client/server output, Nitro/Cloudflare packaging and SSR dist preparation. Existing large-chunk and tsconfig-path plugin warnings remain.
- Impeccable mechanical scans of changed landing, auth, language, card, tag, button, dialog, tab, dashboard and chat targets: final results `[]`. No detector overlay was injected and no auxiliary overlay server was started.
- Playwright CLI against the running app: desktop 1440 and mobile 390, plus landing widths 1024 and 768; four stories across Uzbek/English/Russian. No horizontal overflow in these samples. Screenshots were visually inspected.
- Keyboard Tab/arrow-key navigation, FAQ Enter activation, menu Escape/focus restoration, dialog focus containment, repeated opening/dismissal, outside dismissal, and controlled-dialog focus restoration passed.
- Ten rapid tab switches, six rapid disclosure toggles, repeated story changes and repeated FAQ toggles settled into the correct final state.
- Reduced-motion checks passed for the landing, dialogs and chat disclosure: essential text remains visible and no running animation remains after settling. Global CSS and JS cancellation cover other shared primitives.
- Actual skill addition/removal through the demo Firestore emulator verified new-item entry, unchanged-sibling continuity, inert/click-through exiting snapshots, and cleanup. Draft skill input survived unrelated menu interactions.
- Two actual messages sent through demo Firestore verified only the appended message receives a new opacity entrance. Chat disclosure draft survived close/reopen; Escape restored focus. Match-card hover was measured at 2px.
- Browser back/forward between profile and subscription worked; no router or history replacement was introduced. Draft state was checked during same-page interactions. Cross-route unsaved-form restoration was not added or claimed.
- Failed login against the demo Auth emulator verified busy feedback, stable button width/height, retained email, and a visible error toast using 220ms transitions. This deliberate negative test generated the expected HTTP 400 and logged auth/user-not-found error.
- Fresh interaction runs reported no uncaught page errors. During editing, Vite optimized newly imported existing Radix modules and temporarily produced stale React-module HMR errors; full reload resolved them. Initial missing-emulator console errors resolved after starting local demo services.
- Idle landing observation after hydration reported CLS 0 and zero running animations. This is a sampled browser check, not a performance certification.

## Artifacts

Screenshots and the short WebM recording are under the existing Git-ignored `e2e/artifacts/motion/` directory:
- `landing-desktop.png`, `landing-mobile.png`
- `faq-desktop.png`
- `dialog-1440.png`, `dialog-390.png`
- `dashboard-mobile.png`, `card-desktop.png`
- `login-error-mobile.png`
- `motion-demo.webm`
- `before-desktop.png`, `before-mobile.png`

Browser verification function sources are saved there as `verify-auth.txt`, `verify-profile.txt`, `verify-public.txt`, `verify-chat.txt`, and `record.txt`; they can be passed to `playwright-cli run-code --filename=<path>` with a matching local test session. They are browser-tool function expressions, not Node modules. The authenticated scripts require the demo fixture user/session; the fixtures are ephemeral emulator data. Build/lint logs are also retained there.

## Limits

- The full existing backend/two-user settlement and payment E2E suite was not run. Functions were not started; local verification used only demo Auth/Firestore, one ephemeral user, and a synthetic accepted chat session. No production data or services were used for fixtures.
- Dormant sheet/drawer/tooltip/alert-dialog variants receive shared styling and type/build validation but were not all opened in live user flows; active dialogs, language menu, tabs, FAQs and chat disclosure were exercised.
- Chromium was tested; Safari and Firefox, GPU frame profiling, CPU-throttled devices and real mobile hardware were not tested. Native FAQ size interpolation progressively falls back in older browsers.
- Firebase's development emulator banner remains visible in screenshots and can cover the bottom of the viewport; it is not production product UI. It was not hidden or restyled to improve test images.
- Test-only browser sessions and demo emulator processes started for verification are cleaned up after evidence capture; the user's existing development server is left running.


## Follow-up: make homepage motion easier to see

After the user reported that the motion was not visible, browser inspection confirmed that the original homepage effect was a working but easy-to-miss 220ms opacity fade. This follow-up supersedes the earlier description of headline motion:

- Read and applied the installed kinetic-typography skill's line-based approach using existing line spans and CSS, preserving native accessible headline text and the established typography.
- Added 320ms, 16px headline line entrances, staggered by 0/40/80ms. They run after hydration and on explicit story changes, with no animation gate or hidden initial content.
- Added one 400ms artwork settle on initial hydration (scale 1.015 to 1), with no continuous drift. Removed an obsolete paused-art rule that would otherwise freeze the new finite entrance.
- Added one-time, 360ms/12px entrances to the introductory explanation and PeerPoint explanation when they enter view. Content remains visible without JavaScript; observers and animations clean up and respect reduced motion. They do not replay on each scroll.
- Increased landing CTA hover movement slightly, retaining the original timing budget and fine-pointer restrictions.
- Changed only `src/components/landing/EditorialLanding.tsx` and `src/components/landing/landing.css`, plus this report.
- Playwright CLI verified actual animation-start events, 0/40/80ms line delays, one-time section behavior, 390px mobile fit, visible reduced-motion text, zero running reduced-motion animations, and no uncaught page errors.
- Typecheck, lint and production build passed again. Recording: `e2e/artifacts/motion/visible-motion.webm`. Browser check source: `verify-visible-motion.txt` in the same directory. Existing dev server remains running on port 3000.
