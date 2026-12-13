# PeerSwap — Phase 2B.1 Mobile Navigation Refinement Report

24 November 2026

## Implementation

The mobile dock stays fixed to the bottom of the visible viewport on authenticated application screens, including open conversations. It retains Home, Discover, Chats, and More. The active icon sits on a lime pill with the destination name below it. The compact dock has 52 px minimum targets, theme-aware surfaces, visible keyboard focus and reduced-motion behavior.

The pre-Phase 2B.1 and start-of-refinement source both hid the mobile header and dock on valid conversation deep links. The refined conversation uses a compact header with the existing notification button. The message list and composer fit in the space above the dock. The shell uses the unzoomed VisualViewport to follow keyboard-related resize and pan, and shares the safe-area calculation between the dock and the space it occupies. Regular pages reserve space under their content while the dock stays fixed.

The 1,024 px desktop breakpoint and sidebar behavior are preserved. More still contains the existing gated Learn and Profile destinations, the Calendar mock utility and sign-out. Routes, request direction controls, locale resources, feature gates and chat operations continue through their existing paths. The implementation uses the installed Radix Sheet and existing icons and tokens. [Bottom navigation reference](https://animate-ui.com/docs/primitives/animate-ui/bottom-navigation) · [Sheet reference](https://animate-ui.com/docs/primitives/radix-ui/sheet).

## Mobile screenshots

Paired captures use the same synthetic account, 390 × 844 px viewport, Uzbek labels and light theme.

| Screen | Before | After |
|---|---|---|
| Home | [Before](evidence/phase2b1-mobile-nav/home-before.png) | [After](evidence/phase2b1-mobile-nav/home-after.png) |
| Open conversation | [Before](evidence/phase2b1-mobile-nav/conversation-before.png) | [After](evidence/phase2b1-mobile-nav/conversation-after.png) |

[Conversation with simulated keyboard geometry](evidence/phase2b1-mobile-nav/conversation-keyboard-geometry.png)

## Verification

| Check | Result |
|---|---|
| Baseline Chromium capture | **PASS.** Confirmed that Home had a dock and the open conversation hid it. |
| Responsive Chromium matrix | **28 passed.** Checked 320, 360, 390, 430, 768, 1,024, and 1,440 px in Uzbek and English, light and dark. Covered fixed placement while scrolling, active destinations, touch targets and horizontal overflow. |
| Conversation and keyboard | **5 passed.** At each of the five mobile widths, simulated a reduced and panned visual viewport. The dock stayed at the visible bottom and the composer remained above it with its draft and focus preserved. |
| More, notifications and accessibility | **PASS.** Keyboard activation, focus within the sheet, Escape focus restoration, Learn/Profile/Calendar links, header notifications, reduced motion and a scoped axe scan with zero violations. |
| Safe area | **PASS.** Chromium’s safe-area override set 34 px bottom, 24 px left and 20 px right. The dock respected the injected insets and the composer did not overlap it. The dock did not reserve the bottom inset twice while the simulated keyboard occluded it. |
| TypeScript and lint | **PASS.** Application and e2e typechecks and scoped ESLint. |
| Relevant unit tests | **16 passed.** Navigation, dashboard preview, chat workspace and chat entry helpers. |
| Production build | **PASS.** Production environment check, Vite client and SSR builds, and distribution preparation in a disposable, local-only copy. |

The final synthetic Chromium run passed **35 checks** with zero external requests, WebSockets or browser errors. It used inert service adapters and a loopback server. [Browser results](C:/Users/farho/AppData/Local/Temp/peerswap-mobile-nav-efcd24cb/work/fixture-mobile-navigation/after/checks.json) · [Unit log](C:/Users/farho/AppData/Local/Temp/peerswap-mobile-nav-efcd24cb/units.log) · [Production build log](C:/Users/farho/AppData/Local/Temp/peerswap-mobile-nav-efcd24cb/production-build-final.log).

## Changed files

- [AppNavigation.tsx](D:/for_work/taqdimotlar/p2pswap/src/components/AppNavigation.tsx) shares viewport and dock measurements and renders the active mobile glyph treatment.
- [app-navigation.css](D:/for_work/taqdimotlar/p2pswap/src/components/app-navigation.css) styles the fixed dock, safe areas and active and focus states.
- [workspace.css](D:/for_work/taqdimotlar/p2pswap/src/components/workspace/workspace.css) reserves space for the dock and fits the conversation within the visible shell.
- [chat.css](D:/for_work/taqdimotlar/p2pswap/src/components/chat/chat.css) fits the composer to the conversation container and lets the dock own the bottom inset.
- [chats.tsx](D:/for_work/taqdimotlar/p2pswap/src/routes/chats.tsx) removes the redundant conversation-only viewport listener.
- This report and the five linked images contain the refinement evidence.

## Remaining limitations

Keyboard resize and pan were simulated in Chromium. Physical iOS and Android keyboards, rotation during typing and manual screen-reader use were outside this run. The emulator-backed Phase 2A.2 baseline remains separate. The historical `d41-navigation.browser.mjs` fixture still encodes the superseded hidden-dock behavior and was left intact. The new presentation checks cover the revised behavior with the actual chat composer.

Exact totals remain deferred. Firebase Rules, indexes, Functions, database configuration, Learning and financial and session gates were preserved. No dependency installation, production access, deployment, commit, push or branch switch.

