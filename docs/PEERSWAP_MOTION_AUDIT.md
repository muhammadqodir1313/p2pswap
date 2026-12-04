# PeerSwap — Complete Animation Timing & Smoothness Audit

Date: 2026-11-17 (Asia/Tashkent). **AUDIT ONLY. No implementation.**

## 1. Findings and scope

The current workspace does not need a new animation engine to address its most apparent problems. Its motion is split between CSS keyframes, CSS transitions, native Web Animations API (WAAPI), Tailwind animation utilities and Sonner. The main issues are ownership, lifecycle and consistency: retained entrance transforms compete with card hover, pages have entrances without coordinated exits, dialogs can be unmounted before their close animation, and some updates have no transition at all. Merely lengthening every duration would make the interface slower without fixing those issues.

This audit reread current application source, shared wrappers, CSS and installed dependency CSS. It did not assume the previous integration audit described a newly installed library. `package.json` still does not declare motion, framer-motion or animejs. The local `motion` export in `src/lib/motion.ts` is a timing object, not Motion for React.

Active scope: chat-first Dashboard, Discover, partner detail, Chats, Notifications, Profile, AppShell, desktop/mobile navigation, shared controls, and their loading/empty/error/success states. Onboarding and calendar preview are included as adjacent authenticated surfaces. Dormant session/financial components and public landing animation are separated below so their timing is not incorrectly attributed to the active dashboard.

Evidence status:

- **Confirmed:** a declaration, selector match, lifecycle branch or conflicting ownership is visible in source. It does not imply a measured dropped frame or a reproduced subjective complaint.
- **Expected cascade:** result inferred from CSS layers, specificity and animation precedence; computed browser styles were not captured.
- **Hypothesis:** visible severity, frame cost or timing depends on runtime conditions and requires testing.

No application/CSS/backend/configuration/flags/dependencies were changed. No installation, build, tests, emulator, deployment, commit or push was run. Only this report is created. Existing uncommitted work is preserved.

## 2. Runtime verification availability

The available Chrome DevTools browser contained only `about:blank`. Read-only listener inspection found no listeners on the checked local app/emulator ports: 3000, 3010, 4000, 4400, 4500, 5000, 5173, 8080, 8085, 9099 and 9150. This is not an exhaustive scan of all possible ports, but no already available isolated PeerSwap environment was established.

**Runtime verification is unavailable for this audit.** No navigation to live Firebase or production data occurred. No computed-style measurements, transition recordings, screenshots or performance traces were produced. No claim of 60fps, frame-drop count or measured layout shift is made. Creating a demo page or media file would violate the one-report-only scope, so the animation skills' standalone demonstration workflows were not executed.

The `60fps-animation` and `accessible-animation` skills informed the performance/accessibility checklist. General technical behavior was cross-checked against [WAAPI animate()](https://developer.mozilla.org/en-US/docs/Web/API/Element/animate), [animation fill modes](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/animation-fill-mode) and [Motion bundle guidance](https://motion.dev/docs/react-reduce-bundle-size). Transform/opacity are generally preferable to layout animation, but compositor execution and smoothness still require a browser trace; neither CSS nor WAAPI guarantees GPU-only frames.

## 3. Current timing definitions

| Owner | Values (milliseconds unless noted) | Where actually used |
| --- | --- | --- |
| `src/design-tokens.css:118` | feedback 160; press 100; focus 180; standard 220; enter 260; exit 140; ease `cubic-bezier(0.22,1,0.36,1)` | Shared CSS controls, status, Radix wrappers |
| `src/lib/motion.ts:3` | feedback 140; standard 220; entrance 320; exit 140; ease `cubic-bezier(0.2,0.8,0.2,1)` | useListMotion uses standard/exit/ease; feedback/entrance are not the active page timings |
| `workspace/WorkspaceMotion.tsx:5` | page 240, `cubic-bezier(.2,.8,.2,1)` | AppShell page wrapper |
| `workspace/WorkspaceMotion.tsx:31` | message 180, `ease-out` | New chat bubbles, up to six at once |
| `AppNavigation.tsx:65` | indicator 220, `cubic-bezier(.2,.8,.2,1)` | Desktop selection movement |
| `workspace/workspace.css:715` | reveal/profile 260, delays 0/45/90/135/180/225 | First six direct children / profile sections |
| `workspace/workspace.css:585` | thread 220, CSS token ease | Chat-thread mount |
| `components/motion.css:83` | Sheet open 280; closed override 140 | Mobile More and other Sheet users |
| Installed `tailwindcss/theme.css:492` | default transition 150, `cubic-bezier(0.4,0,0.2,1)` | Unoverridden transition-* utilities |
| Installed `tailwindcss/theme.css:440` | pulse 2000, `cubic-bezier(0.4,0,0.6,1)`, infinite | Skeleton |
| Installed `tw-animate-css/dist/tw-animate.css` | enter/exit fallback 150, ease; variables allow overrides | Radix utility keyframes; local unlayered motion rules override timing |

Short timings are not inherently defects. A 100ms press is appropriate; a 180ms message can be appropriate. The question is whether distance, contrast, easing, completion and surrounding animations make the state change legible.

## 4. Complete active animation inventory

Notation: `0` delay means no authored delay; `—` means the property is unchanged/not animated. `E` = entry; `X` = exit; `↔` = reversible transition. CSS ease abbreviations: **C** = `cubic-bezier(.22,1,.36,1)`; **J** = `cubic-bezier(.2,.8,.2,1)`; **T** = `cubic-bezier(.4,0,.2,1)`. Times below are authored/expected normal-motion values, not runtime measurements. Paths beginning `components/` or `routes/` are relative to `src/`; dependency paths are repository-relative.

### Page, content, state and list motion

| ID / component and source | Selector / function | Trigger; mechanism; direction | Duration / delay / easing | Transform or scale; opacity | Coverage / lifecycle |
| --- | --- | --- | --- | --- | --- |
| A01 AppShell — `components/workspace/WorkspaceMotion.tsx:5`, `components/AppHeader.tsx:132` | usePageEntrance, `.workspace-page` | Mount or pathname+tab string change; WAAPI; E only | 240 / 0 / J | Y 8px→0; .5→1 | All six requested surfaces; cancel on dependency change/unmount/reduction; no fill specified |
| A02 legacy main fallback — `components/motion.css:40`, `app-theme.css:32`, `ui-refinement.css:9`, `workspace/workspace.css:35` | `.motion-page`, motion-page-in | Main mount; CSS; E only | base 260; app 180; MVP 260 / 0 / C | individual translate Y 8px→0; .8→1 | **Animation name disabled** on adaptive `[data-workspace] > main`; fallback remains on nonadaptive states |
| A03 dashboard partners — `components/PersonalDashboard.tsx:164`, `workspace/WorkspaceReveal.tsx`, `workspace/workspace.css:715` | `.workspace-reveal > :nth-child(-n+6)`, workspace-enter | Card mount/data branch arrival; CSS; E only | 260 / first three 0,45,90 / C | Y 8px→0; .5→1 | Current dashboard limits suggestions to three; fill both |
| A04 dashboard lower panels — `PersonalDashboard.tsx:171`, same CSS | same reveal selector/keyframe | Mount; CSS; E only | 260 / 0,45 / C | Y 8px→0; .5→1 | Request summary + profile nudge; intro welcome/skills have no separate reveal |
| A05 Discover cards — `components/PartnerDiscovery.tsx:142`, same CSS | same reveal selector/keyframe | New keyed card mount; CSS; E only | 260 / 0,45,90,135,180,225 / C | Y 8px→0; .5→1 | Seventh+ direct child has no entrance; filtering/reordering retained keys has no FLIP or exit |
| A06 notification cards — `routes/chats.tsx:264`, same CSS | `.workspace-notifications.workspace-reveal > ...` | Notice mount, tab content remount; CSS; E only | 260 / first six as A05 / C | Y 8px→0; .5→1 | Read/status text and action removal are immediate, not animated state transitions |
| A07 Profile sections — `routes/profile.tsx:201`, `workspace/workspace.css:715` | `.workspace-profile > section`, `.workspace-profile > .grid > div > section` | Section mount; CSS; E only | 260 / 0 each / C | Y 8px→0; .5→1 | All matching sections start together; fill both; PageHeading itself is outside these selectors |
| A08 chat thread — `components/chat/Conversation.tsx` Thread, `workspace/workspace.css:585` | `.peer-app[data-workspace] .chat-thread`, workspace-enter | Accepted/loaded Thread mount or conversation replacement; CSS; E only | 220 / 0 / C | Y 8px→0; .5→1 | No fill, no corresponding outgoing-thread presence |
| A09 new messages — `components/workspace/WorkspaceMotion.tsx:31`, `chat/Conversation.tsx:256,424` | useMessageEntrance, `[data-message-sequence]` | Increased last sequence after previous nonzero value; WAAPI; E only | 180 / 0 all / ease-out | Y 4px→0; .5→1 | Last six new bubbles animate simultaneously; initial/history loads deliberately skipped; cancellation on next sequence update |
| A10 profile skill addition — `components/SkillTags.tsx:15`, `src/lib/motion.ts:63` | useListMotion, `[data-motion-key]` | Changed skill keys after initialization; WAAPI; E | 220 / min(new-index×30,90) / J | individual translate Y 6px→0; .4→1 | Initial list skipped; no fill, including delayed additions |
| A11 skill reorder/reflow after key change — `lib/motion.ts:78` | useListMotion move branch | Existing item coordinates differ >1px AND key signature changed; WAAPI; ↔ | 220 / 0 / J | old-new X/Y offset→0; — | Cancels all animations returned by node.getAnimations(); not a resize-only animation |
| A12 removed skill snapshot — `lib/motion.ts:86` | useListMotion exit clone | Skill key removed; WAAPI; X | 140 / 0 / J | individual translate Y 0→-6px; .7→0 | Inert, aria-hidden fixed clone appended to body; actual item removed immediately; surrounding reflow A11 |
| A13 errors/status — `components/motion.css:43` | `[role="alert"]`, `.motion-status`, motion-fade | Element mount / class attach; CSS; E only | 220 / 0 / C | —; .65→1 | Dashboard, Discover, chat/request/profile errors when role is alert; role=status alone does **not** match |
| A14 skeletons — `components/ui/skeleton.tsx:4`, installed `tailwindcss/theme.css:440` | animate-pulse, pulse | Loading placeholder mounted; CSS; loop | 2000 / 0 / cubic-bezier(.4,0,.6,1) | —; 1→.5→1 | AppLoading, dashboard skills/people, Discover; removed instantly when branch switches |
| A15 busy Button — `components/ui/button.tsx:62`, `components/motion.css:18` | `.motion-spinner`, motion-spin | loading=true; CSS; loop | 900 / 0 / linear | rotation 0→360deg; — | Discover load more and explicitly loading Buttons; disabled=true alone does not add a spinner |
| A16 onboarding — `routes/onboarding.tsx:208`, `components/app-theme.css:217` | keyed `.peer-questionnaire`, peer-question-in | Step key changes; CSS; E only | 200 / 0 / ease-out | Y 6px→0; .7→1 | Adjacent authenticated flow; old step unmounts without exit |

### Navigation, cards, controls and overlays

| ID / component and source | Selector / function | Trigger; mechanism; direction | Duration / delay / easing | Transform or scale; opacity | Coverage / lifecycle |
| --- | --- | --- | --- | --- | --- |
| B01 sidebar — `components/AppNavigation.tsx:65` | selected `.workspace-nav-indicator`; useLayoutEffect | Active destination changes and previous Y differs; WAAPI; ↔ | 220 / 0 / J | translateY(previous measured Y→new Y); — | Height set immediately from active link; first mount positions immediately; state stored at module level |
| B02 nav links — `components/app-navigation.css:85` | `.peer-nav-link` | Hover/current change; CSS; ↔ | 160 / 0 / ease | —; — | Color/background only; selected font-weight and pseudo-marker geometry are immediate |
| B03 theme control — `workspace/workspace.css:145` | `.workspace-theme:hover/:active` | Hover/press; CSS; ↔ | 160 / 0 / ease | Y 0↔-2px hover, +1px press; — | Raw button, not shared Button; Sun/Moon swap and page theme change have no crossfade |
| B04 text-link icon — `workspace/workspace.css:326` | `.workspace-text-link:hover svg` | Hover; CSS; ↔ | 180 / 0 / ease | (0,0)↔(2px,-2px); — | Dashboard links and matching workspace links |
| B05 partner cards — `components/PersonRow.tsx`, `workspace/workspace.css:357,374` | `.workspace-partner-card`, scoped :hover | Fine layout hover via `(hover:hover)`; CSS; ↔ | transform 220 C; border 160 ease / 0 | Y 0↔-2px; — | Overrides base `.peer-person-row` border-only 160 C transition; **retained A03/A05 animation can mask transform** |
| B06 partner shadow — `workspace/workspace.css:361` | `.workspace-partner-card::after` | Hover; CSS; ↔ | 220 / 0 / ease | —; 0↔1 | Static shadow layer crossfade; independent from card transform; hover selector not pointer-gated |
| B07 all shared Buttons — `ui/button.tsx:9`, `components/motion.css:3`, `workspace/workspace.css:517` | `.motion-button`, hover/active | Hover/press/release/disabled; CSS; ↔ | 160 feedback, 100 while active / 0 / C | hover Y -2px; active Y +1px, scale .985; disabled opacity typically 1↔.5 | Applies to asChild links too; workspace drops box-shadow from transitioned properties; center scale origin default |
| B08 inputs/textareas/native selects — `components/ui-refinement.css:62` | MVP input/textarea/select selectors | Focus, validity, hover color changes; CSS; ↔ | 180 / 0 / ease | —; — | Border/background/outline-color; focus outline/ring existence still appears immediately; native popup timing is browser-owned |
| B09 skill tags — `components/app-theme.css:341` | `.peer-app .peer-skill-tag:has(button):hover` | Hover; CSS; ↔ | 180 / 0 / ease | —; — | Border/background; can coexist with A10–A12 on individual translate |
| B10 removal icons/profile language buttons — `SkillTags.tsx:47`, `routes/profile.tsx:331,354,415` | transition-opacity / transition-colors utilities | Hover/select; CSS; ↔ | 150 / 0 / T absent local overrides | —; skill remove .7↔1; language controls — | Not all buttons carry motion-button; raw controls have a different feel |
| B11 chat tabs — `components/chat/chat.css:293` | `.peer-app--mvp .chat-tabs button` | Hover/active tab; CSS; ↔ | 160 / 0 / ease | —; — | Color/background only; active underline box-shadow is immediate; these are raw buttons, not Radix Tabs |
| B12 conversation rows — `components/chat/chat.css:304` | `.peer-app--mvp .chat-row` | Hover/selected; CSS; ↔ | 160 / 0 / ease | —; — | Background only; font, count and selection shadow change immediately |
| B13 dialog overlay — `ui/dialog.tsx:24`, `components/motion.css:62` | `.motion-overlay[data-state]`; tw enter/exit | Open/close; CSS via Radix Presence; E/X if mounted through closure | 220 E / 140 X; delay 0; C | —; 0→1 / 1→0 | Chat consent, introduction and peer dialogs; closed pointer events disabled |
| B14 dialog content — `ui/dialog.tsx:63`, `components/motion.css:76` | `.motion-dialog[data-state]`; tw enter/exit | Open/close; CSS; E/X subject to caller lifecycle | 220 E / 140 X; 0; C | Expected scale .985↔1; opacity 0↔1; individual -50% centering retained | Unlayered local variables override utility zoom .95; duration-200 does not supersede local animation-duration; verify computed output |
| B15 dialog/Sheet close icon — `ui/dialog.tsx:69`, `ui/sheet.tsx:64` | transition-opacity | Hover; CSS; ↔ | 150 / 0 / T | —; .7↔1 | Portaled shared controls; not inside workspace reduction subtree |
| B16 mobile More Sheet — `AppNavigation.tsx`, `ui/sheet.tsx:33`, `components/motion.css:83` | `.peer-more-sheet.motion-sheet[data-state]` | More open/close; CSS via Radix; E/X | 280 E / 140 X; 0; C | bottom Y +100%↔0; opacity unchanged | Shared overlay B13 fades; non-bottom Sheet sides use signed 100% X/Y; More state persists through close |
| B17 onboarding chips — `components/app-theme.css:160` | `.peer-skill-option`, `.peer-selected-skill` | Hover/selection; CSS; ↔ | 160 / 0 / ease | hover Y -1px; — | Background/border and transform; adjacent flow, not Profile's raw language chips |

### Toast motion inherited from Sonner

`src/components/ui/sonner.tsx` supplies `.toaster` to the root Toaster in `routes/__root.tsx`. Installed dependency source was inspected at `node_modules/sonner/dist/styles.css`; source presence is not proof each optional toast variant is currently invoked. Profile success/error toasts use this system.

| ID / source | Selector / trigger / mechanism / direction | Duration / delay / easing | Transform; opacity |
| --- | --- | --- | --- |
| C01 `components/motion.css:96`, dependency styles:81 | `.toaster [data-sonner-toast]` mount/stack/height state; CSS; E/↔ | Local 220 / 0 / C; library base 400 transform/opacity/height and 200 shadow is superseded by local specificity | Library variable `--y`: initial translateY(100%) to mounted/stack offset; 0→1; stack scale/offset depend on toast count |
| C02 `components/motion.css:101` | removed toast normal front; CSS; X | Local 140 / 0 / C | translateY toward ±100% per position; 1→0 |
| C03 dependency styles:338 | removed nonfront, collapsed, non-swipe branch; CSS; X | Explicit library 500 transform / 200 opacity; 0; ease (higher attribute specificity than local general removal rule) | translateY(40%); →0 |
| C04 dependency styles:349,358,382 | dragging / swipe-out; CSS+gesture-controlled values; X | During drag transition none; swipe keyframes 200 / 0 / ease-out, forwards | current drag offset→additional ±100% X/Y; 1→0 |
| C05 dependency styles:51 | `[data-sonner-toaster]` position/lift; CSS; ↔ | 400 / 0 / ease | transform variable, state-dependent; — |
| C06 dependency styles:159,677 | promise result icon, sonner-fade-in; CSS; E, optional variant | 300 / 0 / ease, forwards | scale .8→1; 0→1 |
| C07 dependency styles:589,688,723 | loading wrapper hide / loader visibility; CSS; X/↔, optional variant | wrapper 200 ease animation; loader 200 ease transition / 0 | wrapper scale 1→.8; loader centered transform→scale(.8) translate(-50%,-50%); opacity 1→0 |
| C08 dependency styles:606,699 | `.sonner-loading-bar`, sonner-spin; CSS; loop, optional variant | 1200 linear; 12 phases -1200,-1100,...,-100ms | bars have fixed 30deg rotation increments; opacity 1→.15 |
| C09 dependency styles:202,241,304 | toast icon/action/dismiss/pseudo-state transitions; CSS; ↔ | icon opacity 400/shadow200; action opacity100/background200/border200; stack pseudo opacity400 / 0 / ease | —; state-dependent fades |

C01's height and shadow transitions can incur layout/paint. Their cost and whether optional spinner/promise variants actually render must be profiled. C03 means a single local exit token does not govern every toast exit. The library's own reduced-motion rule removes toast/child/loading-bar animation with !important.

### Explicit absence of animation is part of the inventory

| Surface | Current behavior |
| --- | --- |
| Dashboard welcome/skill panel | Only parent A01 entrance; skills arrival changes markup without a dedicated crossfade |
| Request lists/SelectedRequest | Conditional branches and stable keyed cards, but no list reorder/exit engine; alerts animate via A13 and actions via B07 |
| Notification read/status change | Text, unread state and acknowledgement button change immediately; `.chat-item:hover` background changes without a transition on notification items |
| Empty states | ExchangeEmptyMark is intentionally static; no separate generic empty entrance/exit. A parent entrance may cover initial mount only |
| Plain role=status loading/error recovery | No automatic `.motion-status` match; text replacement is immediate |
| Native conversation details menu | HTML details/summary opens/closes without a motion-disclosure class or tween |
| Chat paging/auto-pin/jump-to-latest | Direct scrollTop/scrollTo calls with no authored duration/easing. Scroll anchoring is intentionally handled in useLayoutEffect; not a smooth-scroll animation |
| Profile success state | Existing explicit save logic + Sonner; no status morph or auto-save animation |
| Calendar notifications/preview | No custom animation/transition declarations in calendar-v2.css; inherits shell, alerts and shared controls. It is a mock provider, not live booking |
| Theme/language/breakpoint changes | Mostly immediate color, copy, icon and layout changes; controls with color transitions may interpolate. No global theme transition or layout interpolation |

## 5. Shared components that are present but not active owners of these flows

Checked imports and usages rather than assuming every file in ui/ is rendered. Profile uses native selects; Chats uses raw tab buttons and a native details menu; active desktop navigation is AppNavigation, not ui/sidebar. Below is the residual shared inventory, relevant only if such a component is rendered by an adjacent/legacy route. Do not blame these timings for current Discover/Chats without a matching DOM node.

| Files/selectors | Timing, geometry and state | Reachability |
| --- | --- | --- |
| `ui/alert-dialog.tsx` motion-overlay/dialog | Same 220 E /140 X, scale .985↔1 and opacity0↔1 as B13/B14 | Shared optional wrapper; no direct use found in the six principal surfaces |
| `ui/popover.tsx`, `select.tsx`, `tooltip.tsx`, `hover-card.tsx`, `dropdown-menu.tsx`, `context-menu.tsx`, `menubar.tsx`; `.motion-popover` | 220 E/140 X, 0 delay, C; expected scale .985↔1, opacity0↔1, side offset ±2 spacing units (8px with 4px spacing); Radix origin variables supplied. Tooltip/hover open delays can be provider defaults, not explicitly set here | Available wrappers; no use found in principal active page/component imports; native selects are not these wrappers |
| `ui/tabs.tsx`; motion-tab / motion-tab-panel | Trigger color160/background220/shadow220, CSS ease, 0; panel 180 E only C, translateY6→0, opacity.65→1 | Not current raw chat tabs |
| `ui/accordion.tsx`; motion-accordion / chevron | Open220/close140 C, height0↔Radix measured height, opacity.5→1 /1→0; chevron 200 T rotation0↔180deg, 0 delay | Primarily public/other consumers, not current active dashboard |
| `components/motion.css:191`; motion-disclosure | Open220/close140 C, measured collapsible height, opacity.5→1 /1→0, 0 delay | Used by RealtimeSessionChat legacy surface; ui/collapsible.tsx itself merely reexports Radix and adds no animation |
| `components/MatchCard.tsx`, `.motion-card` | Hover Y-2 at220 C; border160 ease; 0; no opacity | Dormant dashboard/matches branch in chat-first mode; active PersonRow uses B05 |
| `ui/sidebar.tsx` | Width/left/right200 linear; label margin/opacity200 linear; other transition utilities default150 T or linear; geometry depends on sidebar mode | Not AppNavigation; not the current sidebar motion |
| `ui/switch.tsx`, `slider.tsx`, `progress.tsx` | Switch color150 T and thumb X0↔16px150 T; slider thumb color150 T; progress X-(100-value)%→new value220 ease-out; 0 delay, opacity unchanged | No principal-flow use found |
| `ui/badge.tsx`, `breadcrumb.tsx`, `toggle.tsx`, `table.tsx`, `scroll-area.tsx` | Color/opacity utilities default150 T, 0, no geometry unless separately styled | Only applies when rendered; static native skill chips do not inherit Badge animations |
| `ui/input-otp.tsx` | Border/shadow150 T; caret opacity blink declared1250 ease-out infinite by plugin (duration-1000 utility may set transition variable rather than replacing keyframe duration); runtime computation required | Not a current workspace control |
| `ui/navigation-menu.tsx` | Trigger color150 T; chevron300 T rotate180; directional enter/exit ±52 spacing units (208px) with plugin fallback150 ease, opacity; viewport scale .9→1/.95 exit and indicator fade | Not AppNavigation |
| `ui/drawer.tsx` | Vaul owns drag/overlay/background scaling and lifecycle; wrapper adds no duration; motion.css reduction targets data-vaul attrs | Mobile More uses Sheet instead. No active Vaul animation asserted; full dependency timing not audited as current workspace behavior |
| `RealtimeSessionChat`, `SessionReviewModal`, `UserDashboardSwapsAndSkills`, video/session/finance branches | Existing legacy native/list/CSS motion, smooth-scroll call and rating hover scale1.15 | Excluded from active chat-first execution. Product flags are unchanged |
| `components/landing/*`, auth background | Public scroll reveals, SVG flow, hero/pointer effects | Not authenticated workspace elements; global inherited resets still considered |

## 6. Confirmed conflicts, gaps and code defects

### F01 — Retained entrance transform competes with card hover (P1)

`workspace.css:715–742` applies `animation: workspace-enter ... both` directly to PersonRow cards in RevealGroup. Its final transform is none and its final opacity is1. The same card has a normal hover transform translateY(-2px) at lines374–377. A forward-filled CSS animation remains a property owner after its visible duration; selector specificity alone does not let a normal hover rule displace that animation value. Expected result: filled cards can retain the animated transform and fail to lift, while the independent shadow still fades. Seventh+ Discover cards do not have the entrance and can behave differently.

This is confirmed conflicting property ownership with a deterministic cascade concern, not a measured reproduction. Verify computed getAnimations/transform after entry and while hovering. Prefer an outer reveal wrapper or clear the entry effect after completion; do not solve with increasingly specific hover rules or a perpetual !important transform.

### F02 — Current page transition is a new-page entrance only (P1)

AppShell is rendered inside individual route components. The root Outlet has no persistent exit/presence boundary. Outgoing route content unmounts; A01 cannot animate its departure. Its cleanup cancels immediately on route change/unmount. This is a confirmed lifecycle gap, not a claim that every page needs an outgoing animation. Independent per-route shells also mean the sidebar can be recreated across route navigation; its module-level previousIndicatorY preserves a coordinate, not the currently painted animation progress.

Inside /chats, A01 depends on pathname+tab only, so switching conversation/request/peer search does not itself retrigger page entrance. A keyed Conversation/SelectedRequest is replaced immediately; A08 covers a loaded Thread entrance but there is no outgoing counterpart. Preserve per-conversation identity resets; do not remove keys merely to disguise a transition.

### F03 — Forced unmount bypasses Introduction close animation (P1)

`routes/chats.tsx:208` conditionally renders Introduction only while s.peer exists. `chat/Consent.tsx:110` renders Dialog with `open` always true; closing calls route close(), removing the component. Radix cannot finish a closed-state animation for an entire root removed by its parent. Other consent dialogs with persistent open state and More Sheet do have a mounted close lifecycle; do not classify every dialog exit as broken.

### F04 — Nested entrances multiply displacement/opacity (P1)

A01 animates the page wrapper at the same time A03/A04/A05/A06/A07 animate children, or A08 animates the thread. With aligned initial frames a card can begin around16px below final position and around.25 effective opacity (.5×.5), not the apparent single-owner8px/.5. Separate easing curves and async arrival prevent a single coherent timeline. This is **ancestor/descendant composition**, not CSS and WAAPI writing the same property on the same element. Exact simultaneity/visible contrast requires runtime evidence.

### F05 — First six versus later children; no Discover/list exits (P1)

The first-six selector leaves seventh+ newly mounted cards/notices instant. Stagger is based on DOM position, not a bounded batch of newly added keys. A newly inserted first card is immediate, but an existing card's nth-child delay may change on reorder. Plain keyed React filtering removes items and reflows remaining cards immediately; A10–A12 are attached to SkillTags, not Discover, notification or request lists. Larger stagger alone cannot fix this inconsistency.

### F06 — useListMotion delayed addition lacks backwards fill (P1)

`lib/motion.ts:49` does not set fill. Added skills with delay30–90ms can display their ordinary full-opacity/final-position state during the delay, then begin at opacity.4/Y6 when the effect starts. The missing delay-fill policy is confirmed; a visible flash depends on mount/layout/paint timing. Measure before changing. Avoid forwards fill on hoverable transform owners as a fix for the delay issue.

### F07 — Message interruption and empty-thread suppression (P1)

Each lastSequence change cleans up A09 and cancels all currently animated bubbles before scheduling the next batch. A message arriving within180ms can cause a prior bubble to jump to its base end state. Actual frequency is a runtime question. The guard `if (!old ...) return` also skips the first live message after an initialized empty thread because previous remains0, not only the initial fetched history. Ordinary React rerenders with unchanged lastSequence do **not** retrigger the hook; history prepend does not increase the maximum and correctly remains still.

### F08 — Reduction overrides erase intended soft transitions (P1)

`motion.css:163` globally forces animation/transition duration to.01ms!important and disables selected animations. `workspace.css:863` disables animations/transitions for workspace descendants and theme/indicator. `ui-refinement.css:445` tries to retain120ms color/border/opacity transitions with ordinary declarations, which cannot override the important duration/reset. This is a confirmed cascade mismatch. It explains near-instant behavior **when reduced motion is active**, not for every user.

The workspace reset does not itself neutralize all transformed hover endpoints: theme:hover and text-link:hover svg still change transform with no transition, producing instant small jumps. Shared motion-button/card and partner-card hover have explicit transform neutralization. Page/message/indicator WAAPI hooks already check reduction and listen for live changes; CSS alone would not cancel WAAPI.

### F09 — Timing tokens do not form one system (P2)

CSS and JS timing objects, hardcoded hooks, ease/ease-out/T defaults and wrapper-specific overrides differ. The JS entrance320 token is not the page240 or CSS260 entrance. Changing one token cannot predictably change the experience. More opens280 and closes140, which is legitimate asymmetry but an aggressive speed contrast for full-panel travel. The user feeling that everything is too short is not independently proven.

### F10 — Some state changes have no transition owner (P2)

Skeleton removal, empty-to-result, read acknowledgement, request status text, raw menu open, most profile query updates and theme icon changes swap immediately. Generic role=alert fades only on element mount; updating text within an existing alert does not automatically restart it. Missing state transitions are confirmed, but not all need animation. Prefer layout reservation and clear feedback over animating every update.

### F11 — Exit snapshots start dimmer; remove/update coordinate assumptions (P2)

Skill exit clone starts at.7 rather than the actual item's current opacity, so removal has a confirmed discontinuous start value. The clone is appended outside inherited app styles and any transformed ancestor; scoped theme/typography can change. Coordinate storage uses positions relative to the prior root and recombines them with the current root on exit; unrelated root movement can misplace the snapshot. These are code-level assumptions; actual color/position discrepancy is a runtime hypothesis. Inert/aria-hidden/pointer-events protections must be retained.

### F12 — Indicator interruption uses old target, not current position (P2)

previousIndicatorY is updated immediately to the new target. A second selection before220ms uses that old target as its next start after canceling, rather than the current interpolated transform. Active label translation/height changes and resize can also change the measured target; the effect depends on active and t, not viewport geometry. Rapid-navigation jumps and resize misalignment require browser confirmation, but interruption/measurement policy is visible in code.

## 7. Suspected runtime problems — not confirmed performance findings

| Hypothesis | Source basis | Required isolated browser check |
| --- | --- | --- |
| Post-paint page fade/jump | A01 uses useEffect; no prepaint initial state or WAAPI fill | Capture route at first paint/next frames; SSR content may be visible before effect starts |
| Light→dark flash on route mount | AppShell initializes dark=false and reads storage in effect | With saved dark preference, navigate repeatedly and inspect early frames; not necessarily a hydration mismatch |
| Loading→ready remount replay | AppLoading renders its own AppShell; ready branch can replace component ancestry | Log mount/animation count with warm/cold cache; distinguish remount from normal query rerender |
| Layout shifts | Dashboard placeholders h-72, Discover h-36 versus variable real card content; counts/labels change; root scroll restoration; mobile detail hides chrome | Measure bounding rects/CLS and scroll at route/data boundaries, long names/skills and both locales |
| Early deceleration makes 260ms feel shorter | C has strong ease-out shape, combined with only8px/.5 start | Scrub entry timeline and compare against a unified 300ms curve; perception is not source-provable |
| Many simultaneous profile sections/cards | Parent + child entrances, all profile sections have zero delay, skeleton pulse and controls | Count active animations and inspect frame trace on CPU-throttled/mobile-size viewport |
| Main-thread work during skill updates | useListMotion queries geometry/clones every listed node when effect runs; getAnimations/cancel and animation writes interleave with reads | Trace forced layout/paint for add/remove of a realistic skill set; no claim of per-frame layout thrash from source alone |
| Toast repaint/layout | C01 transitions height/shadow; plugin enter keyframes include a constant blur(0) filter | Check style/composite/paint events; do not assume these necessarily cause dropped frames |
| Message/paging scroll looks abrupt | useLayoutEffect pins scroll or preserves anchor; direct scrollTo on actions | Observe first load, incoming message at bottom, scrolled-up state and history prepend; preserve anchor correctness |
| Incorrect transform origin | Cards/buttons use center by default; dialogs centered; popovers supply Radix origins; Sheet translates | No confirmed origin defect in active flows. Inspect actual scale pivot and portal position before changing |
| Theme unexpectedly disables motion | No normal-theme selector sets animation:none; reductions/data-workspace selectors do | Check prefers-reduced-motion and matched rules before attributing to dark/light theme |
| Exception on unavailable WAAPI | usePageEntrance/useMessageEntrance/indicator do not feature-check animate, unlike useListMotion | Only relevant to unsupported browser/test environments; modern supported browsers need no assumed polyfill |

No React-render animation loop was found: A01 depends on route string, A09 on sequence/ref, and CSS animations normally continue rather than restarting on rerender. Remount, animation-name replacement and changing delay must be investigated separately. useListMotion effect depends on array identity, but its key signature prevents ordinary unchanged-key entry replay; it can still perform measurement/cloning work.

## 8. Recommended motion values and before/after comparison

These are concrete pilot values, not implemented changes or universal perception thresholds. Coordinate ownership and fill/lifecycle fixes take priority over duration increases. Use a small vocabulary:

- **Entrance/deceleration E:** cubic-bezier(.2,.7,.2,1), slightly less front-loaded than current C.
- **Interactive/reversible I:** cubic-bezier(.4,0,.2,1), symmetric enough for hover/selection.
- **Exit/acceleration X:** cubic-bezier(.4,0,1,1), to leave decisively without a long slow tail.
- Linear remains appropriate for an indeterminate spinner. Reduced-motion mode uses no spatial movement and optional100–120ms fade/color, with zero stagger; essential busy text remains readable.

| Category / IDs | Before | Proposed normal-motion values (duration; delay; easing; geometry/opacity) | Why / reduced behavior |
| --- | --- | --- | --- |
| Page A01/A02 | 240 J + nested260 C; no exit | One region entry300ms; delay0; E; Y10→0, opacity.65→1. Optional noninteractive outgoing visual120ms X, Y0→-4, opacity1→0, overlapping incoming, never gating navigation | One owner gives visible deceleration without doubled displacement; reduced100ms opacity only. Do not retain actionable outgoing DOM |
| Dashboard welcome/skills | Parent-only entrance | Participate in page timeline without another transform; if parent is static, section300ms E, Y8→0/.65→1, delays0/60 | Deliberate hierarchy; do not apply both alternatives |
| Cards A03–A06 | 260,45ms steps through225; seventh+instant | 300ms E, Y8→0/.6→1; new-batch stagger min(index×60,180), at most four visible leading items per batch; remaining items visible immediately/static | More legible leading rhythm and capped completion480ms; stable wrapper, clear fill after entry. Reduced100ms fade,0 delay |
| Profile A07 | All sections260/0 | Static page parent; sections300 E, Y6→0/.7→1; group delays0/60/120 maximum | Limits simultaneous panel motion; do not delay editing or animate every form rerender; reduced no movement/delay |
| Thread/panel A08 | 220 C, no exit | 240 E, Y6→0/.7→1; delay0. Optional old inert panel fade100 X, no translation | Faster than page, avoids huge animated scroll region; reduced100ms fade. No delay to subscribe/block checks |
| New message A09 | 180 ease-out; cancellation on next batch; first empty-thread message skipped | 200 E, Y4→0/.65→1;0 delay; per-key animation completion/cleanup | Small/local feedback, no stagger/read-history replay; reduced80–100ms fade or immediate. Do not animate live scroll position as a side effect |
| Skill add/move A10/A11 | 220 J; add30ms steps cap90; no delay fill | Add240 E, Y6→0/.6→1; min(index×45,90), backwards fill only as needed. Move240 I, measured delta→0, no opacity | Fix flash and interruption first; reduced immediate reflow or100ms fade only |
| Skill exit A12 | 140 J; opacity starts.7 | 160 X;0 delay; Y0→-4, actual opacity→0; snapshot correct theme/rect | No initial dimming step; keep actual DOM removal immediate; reduced immediate removal |
| Sidebar B01 | 220 J from prior target | 260 I;0; current painted Y→measured target; no scale/opacity | Retarget smoothly, remeasure on relevant geometry changes; reduced immediate placement |
| Nav/tab/row B02/B11/B12 | 160 ease; marker immediate | Color/background160 I; optional indicator200 I if independent layer;0; no content displacement | Responsive, consistent; do not slow navigation; reduced100ms color/no indicator travel |
| Card hover/shadow B05/B06 | 220 C transform,160 ease border,220 ease shadow; fill conflict | Lift180 I Y-2; border160 I; pseudo-shadow200 I opacity0↔1;0; normal base after entry | Clear hover owner and preserve cheap shadow opacity; reduced no lift,100ms border |
| Button B07 | hover160 C Y-2, press100 scale.985/+1 | Hover160 I Y-1; press80 I scale.985/Y+1; release160 I;0; color160 I | Press stays prompt; release settles; reserve spinner/icon space. Reduced no scale/translate,100ms color/opacity |
| Theme/link icon B03/B04 | 160/180 ease small translates | Theme hover160 I Y-1,press80; arrow160 I (2,-2);0; optional icon crossfade120 | Cohesive controls; reduced remove transforms, optional100ms icon fade |
| Input/chip/raw controls B08–B10/B17 | 150–180 mixed curves | Border/background160 I; focus color120 I; remove opacity120 I;0; existing geometry | Fast feedback; focus outline must remain immediate and unambiguous; reduced100ms color |
| Modal B13/B14 | 220/140 C, scale.985; some root exits lost | Overlay180 E open/140 X close; content240 E open/160 X close;0; scale.985→1, opacity0→1 (reverse exit) | Establish close lifecycle before retiming. Reduced120/100ms opacity, no scale |
| More Sheet B16 | 280/140 C,full-height travel | 300 E open/220 X close;0; preserve100% panel travel; overlay180/140 | Close speed less jarring relative to distance; reduced120/100ms fade, no slide |
| Error/empty/result A13 + gaps | Alert220 C .65→1; other swapsinstant | Region feedback160 E;0; opacity.75→1; no translate. Reserve layout, optional old visual100 X | Immediate legible text rather than deep fading an error; reduced100ms fade. Do not animate live-region announcements twice |
| Skeleton A14 | 2000 pulse, instant replacement | Keep2000 pulse; optional120ms non-layout crossfade on replacement;0, I, no geometry | Loading need not become more conspicuous; reserve final space; reduced static skeleton with loading label |
| Spinner A15 | 900linear | Keep900linear,0, 360deg loop; static busy icon+text under reduction | Existing speed is reasonable; do not solve smoothness by slowing completion feedback |
| Toast C01–C09 | Local220/140; exceptions500/200; library variants | Main toast240 E entry/180 X exit; stack position200 I; optional swipe200 ease-out retained;0; preserve library drag offset; no height tween unless needed | Audit all specificity branches so exits agree; preserve library removal timing/gesture semantics. Reduced100ms fade or library's immediate behavior |
| Onboarding A16 | 200ease-out Y6/.7 | 260 E Y6/.7;0; optional old noninteractive visual100 X | Calm step change; focus new heading promptly; reduced100ms fade |

Do not impose 60ms stagger on messages or request actions. Do not animate every card on every query update. Do not scale whole chat panels, stretch text with scaleX or animate sidebar width on route changes. Avoid persistent will-change on every card: promote selectively only if profiling shows a benefit.

## 9. Prioritized fixes and implementation plan — NOT EXECUTED

### P0 — Blocking failures

No confirmed P0 motion defect was established by this static audit. Preserve all auth, consent, block, unavailable-feature and release gates. If future testing reveals that an exit layer remains focusable/clickable, hides a focused control, delays authorization or leaks stale private content, treat that as P0 before visual tuning. Existing project security NO-GO is not resolved by this report.

### P1 — Ownership and lifecycle first

1. **Inventory-to-DOM baseline:** in a separately approved existing emulator-only environment, capture computed durations/delays/easings, getAnimations timelines and screenshots at start/mid/end for page, card hover, More close, introduction close and two-message burst. No request creation/acknowledgement/profile save is needed merely to inspect presentation; use already seeded approved fixtures. Inspect runner side effects before any execution.
2. **Separate entry from hover:** proposed files `workspace/workspace.css`, `WorkspaceReveal.tsx`, `PersonRow.tsx`. Remove retained transform ownership or use a dedicated reveal layer; preserve keys/handlers. Acceptance: first/sixth/seventh cards show consistent hover after entry and no property owner remains unnecessarily active.
3. **Choose one page/content timeline:** proposed files `AppHeader.tsx`, `WorkspaceMotion.tsx`, `workspace.css`; route presentation only as necessary. Keep shell stable where practical, avoid animating entire page plus children, never introduce a keyed Outlet that remounts auth/chat/drafts. Acceptance: rapid route/tab changes do not flash, stack entrances or expose stale actions; no transition waits on backend state.
4. **Repair overlay lifecycle:** proposed files `routes/chats.tsx`, `chat/Consent.tsx`, shared Dialog presentation if needed. Keep root mounted through normal close, then update route/finish disposal without delaying security state changes. Acceptance: mouse/Escape/back navigation behave correctly, focus returns correctly, no stale actionable dialog after close.
5. **Repair list/message timing:** proposed files `lib/motion.ts`, `WorkspaceMotion.tsx`; retain SkillTags and conversation contracts. Define backwards-fill, interruption and empty-thread policies; avoid canceling unrelated node animations. Acceptance: no delayed skill flash, no first-live-message omission, no prior-bubble snap on a burst; history prepend stays still and scroll anchored.
6. **Make reduction coherent:** proposed files `motion.css`, `workspace.css`, `ui-refinement.css`, `AppNavigation.tsx`. Spatial motion off; explicit small color/fade exceptions only if desired, with matching specificity. Acceptance: both initial OS reduction and a live toggle cancel movement; raw icon/theme hover does not jump; loading remains understandable.

### P2 — Tune and verify

7. Unify relevant CSS/JS token names and apply the values in section8; revise active selectors instead of accumulating overrides. Retarget indicator from current position and check resize/locale geometry.
8. Reserve skeleton/card/count space, make notification hover/read-state feedback consistent, and improve modest empty/error transitions where they clarify meaning. Do not add product behavior, fake data, live presence or unsupported chat actions.
9. Audit Sonner's specialized state selectors and configured dismiss/unmount timings together; do not modify dependency files. Compare light/dark, portaled content and inherited CSS on skill snapshots.
10. Run scoped interaction/accessibility checks and required type/lint/production-build verification only in the approved implementation phase. Build/test scripts write output or can start services and were not run here. Check 360/390/768/1024/1440 widths, keyboard/Escape/focus return, long Uzbek/English labels, theme persistence, reduced motion and mobile keyboard. Test slow/fast cached data and rapid navigation.

Suggested implementation increments: (a) ownership/lifecycle fixes, (b) unified timing pilot, (c) state/layout refinements, (d) validation. Keep each diff small and compare against the original presentation; changes to backend/configuration/flags remain outside this plan.

Performance acceptance for later execution: record real device/frame interval and traces; on a60Hz test target examine frames exceeding16.7ms, forced layout, paint and long tasks. Report hardware/throttling and exceptions rather than promising60fps from source. Test with multiple cards but avoid synthetic huge lists unrelated to the MVP. Motion should not delay clicks, message sending, consent, read-state checks or focus. Record initial/deferred JavaScript bytes if any dependency proposal is eventually considered.

## 10. Is Motion for React justified?

**Not justified as the first fix. Existing CSS and WAAPI are sufficient for the observed problems.** They already cover modest transforms/fades, keyed skill changes, reduced-motion cancellation and append-only messages. The confirmed shortcomings are fill ownership, conditional unmounts, incomplete update transitions and inconsistent timing. A library does not automatically correct those decisions.

Motion could become worthwhile if the approved design genuinely needs coordinated presence across many persistent panels, interruption-aware shared layout or complex keyed-list choreography that the team would otherwise maintain manually. Evaluate that after the CSS/WAAPI fixes in one isolated panel/list pilot, keeping business state and route/auth providers unchanged. Measure code complexity, focus/scroll correctness and production bundle impact. Motion's [official bundle guide](https://motion.dev/docs/react-reduce-bundle-size) explains that lazy feature loading can reduce initial cost, but full imports elsewhere can remove that benefit; no PeerSwap bundle delta was measured here.

Current recommendation: **do not install Motion, Anime.js or another engine for this audit.** Implement the smallest approved CSS/WAAPI corrections first, validate perceived smoothness, and reconsider an engine only if a concrete remaining choreography requirement warrants it. This refines the earlier general integration proposal using the more specific timing/lifecycle evidence in this report.

## 11. Audit completion

The requested inventory, current/proposed values, confirmed issues, runtime hypotheses, priorities and implementation plan are documented above. Runtime verification remains explicitly outstanding. Stop here; installation and implementation require a new explicit approval.
