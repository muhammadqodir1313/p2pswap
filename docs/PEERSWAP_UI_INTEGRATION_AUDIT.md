# PeerSwap — UI Libraries & Animation Integration Audit

Date: 2026-11-17, Asia/Tashkent. Scope: audit and planning only.

## 1. Decision

Keep PeerSwap's existing React/TanStack/shadcn-style architecture. **ADOPT Motion as the single proposed third-party animation engine for the future redesign**, subject to explicit implementation approval and a measured pilot. Continue using CSS for simple states. The current interface already has substantial CSS/Web Animations API motion, so zero new runtime dependencies remains a valid outcome if the pilot shows no meaningful benefit.

**Kokonut UI is OPTIONAL**, and is the best fit among the five requested tools as a source of selected presentation patterns. It should supplement local components, not replace the UI system. Reuse existing Radix wrappers, navigation, profile/partner cards, consent flows and chat state. Do not install Anime.js alongside Motion; do not introduce Bklit charts without a real data requirement; do not integrate Manus into the application or Codex workflow for this redesign.

This report creates no installation, implementation or release authorization. Public beta remains **NO-GO** according to current local release documents.

## 2. Evidence, method and limits

- Inspected the working tree at HEAD `f3c49b2`, including current uncommitted files. HEAD alone does not describe the application being audited. Numerous source, backend, configuration and documentation changes predate this audit and must be preserved.
- Read `AGENTS.md`, manifests, lockfile, build configuration, tokens, shared UI, active routes, shell, localization, motion, chat, calendar preview and release documents. Conclusions below distinguish active branches from legacy code.
- Researched official documentation, linked repositories, licenses and selected registry payloads. Verification means the source was accessible and its stated integration mechanism was inspected; it does not mean the dependency was installed or tested in PeerSwap.
- Used the documentation-lookup skill. No Context7 tools are available in this session; official web documentation was the fallback.
- Visually inspected the existing archived screenshot `e2e/artifacts/ui1/after/1440/discover.png`. It shows the earlier horizontal navigation and must not be treated as a fresh capture of today's sidebar workspace. Current UI conclusions primarily come from current source.
- No reference video is attached to this request. Video timing, detailed composition and visual similarity are **UNVERIFIED**. A later visual baseline and the actual reference are needed before promising fidelity.
- Did not start an app, browser session, emulator, test runner or build; did not invoke project scripts. No live accounts, Firebase documents, API credentials or production resources were accessed. Existing evidence is not fresh runtime certification.
- Only this report is created. No packages, application files, configuration, lockfiles or backend files are changed; no commit, push, migration or deployment is performed.

## 3. Current frontend architecture

### Framework and routing

PeerSwap uses React with strict TypeScript, Vite and TanStack Start, rather than Next.js. `src/router.tsx` constructs a QueryClient and TanStack Router with generated `src/routeTree.gen.ts`, scroll restoration and route context. File routes use `createFileRoute`; `src/routes/__root.tsx` supplies the HTML shell, stylesheet, metadata, QueryClientProvider, LanguageProvider, AuthProvider, Outlet and Sonner Toaster.

`vite.config.ts` delegates plugin setup to `@lovable.dev/vite-tanstack-config`; its explicit warning prohibits duplicating the already bundled React, Tailwind, Start, path and Nitro plugins. A component integration should not add Next.js, React Router or another application shell. Browser-only animation setup belongs after mount, with cleanup, to preserve SSR/hydration.

`tsconfig.json` uses ES2022, bundler resolution, `react-jsx`, strict checking, unchecked-index and exact-optional-property checks, and `@/*` mapped to `src/*`. Copied code with loose optional props may need adaptation.

### Dependency inventory

Declared ranges come from `package.json`; resolved versions come from `package-lock.json`. These are not a claim that installed node_modules or deployed assets match the lockfile.

| Package | Declared | Lockfile resolved | Role |
| --- | --- | --- | --- |
| react / react-dom | ^19.2.0 | 19.3.0 / 19.3.0 | Rendering |
| typescript | ^5.8.3 | 5.9.3 | Development type checking |
| vite | 8.1.6 | 8.1.6 | Build/dev tooling |
| tailwindcss / @tailwindcss/vite | ^4.2.1 | 4.3.3 / 4.3.3 | CSS generation/integration |
| @tanstack/react-router | 1.170.41 | 1.170.41 | Navigation |
| @tanstack/react-start | 1.168.60 | 1.168.60 | Application/SSR |
| @tanstack/router-plugin | 1.168.42 | 1.168.42 | Route generation |
| @tanstack/react-query | ^5.101.1 | 5.104.2 | Async data/cache |
| @radix-ui/react-dialog | ^1.1.15 | 1.3.1 | Dialog and Sheet foundation |
| tw-animate-css | ^1.3.4 | 1.4.0 | CSS animations |
| recharts | ^2.15.4 | 2.15.4 | Existing chart wrapper foundation |
| lucide-react | ^0.575.0 | 0.575.0 | Existing icons |
| i18next | ^26.5.11 | 26.7.1 | Translation resources |
| react-i18next | ^17.1.9 | 17.1.11 | React localization |
| firebase | ^13.0.0 | 13.0.0 | Existing auth/data integration; protected |
| @supabase/supabase-js | ^2.116.0 | 2.117.3 | Existing integration modules; not a UI migration target |
| zod | 4.6.7 | 4.6.7 | Validation |
| motion / framer-motion / animejs | Not declared | Absent at root node_modules lockfile paths | No current third-party JS animation engine among these |

Other relevant declared dependencies: class-variance-authority ^0.7.1, clsx ^2.1.1, tailwind-merge ^3.5.0, react-hook-form ^7.71.2, @hookform/resolvers ^5.2.2, sonner ^2.0.7, cmdk ^1.1.1, vaul ^1.1.2, embla-carousel-react ^8.6.0, react-resizable-panels ^4.6.5, react-day-picker ^9.14.0 and date-fns ^4.1.0. AI SDK packages also exist; their presence is not a reason to activate an AI or chat feature.

The manifest contains 27 individual Radix packages: accordion, alert-dialog, aspect-ratio, avatar, checkbox, collapsible, context-menu, dialog, dropdown-menu, hover-card, label, menubar, navigation-menu, popover, progress, radio-group, scroll-area, select, separator, slider, slot, switch, tabs, toggle, toggle-group and tooltip. This is an established component foundation, not a blank canvas. Their declared ranges are mostly the 1.x line, with context-menu/dropdown-menu at 2.2.x/2.1.x respectively; verify each resolved version before an eventual wrapper replacement.

The package requires Node >=24.12.0. Existing testing dependencies include Playwright and axe; no testing dependency addition is presently justified. Preserve existing overrides for rolldown and Firebase's grpc dependency.

### Tailwind, design system and themes

- Tailwind v4 uses CSS-first configuration in `src/styles.css`: `@import "tailwindcss" source(none)`, `@source "../src"`, `tw-animate-css`, `design-tokens.css`, and semantic `@theme inline` mappings. Do not introduce a v3-style configuration as a migration prerequisite.
- `components.json` already exists: new-york style, TSX, `rsc: false`, CSS variables, Lucide, existing aliases and an empty `registries` object. Reinitializing shadcn is unnecessary.
- Brand anchors in `src/design-tokens.css`: black #0b0b0c, white #ffffff and lime #c6f432; Arial/Helvetica/sans-serif. Controls/panels/cards have 12/16/24px token radii, with additional legacy utility radii. Spacing is based on 4/8px increments.
- Existing stylesheet layers include `app-theme.css`, `app-navigation.css`, `ui-refinement.css`, `discovery-layout.css`, `workspace/workspace.css`, chat CSS and calendar CSS. Their overlap is a maintenance risk: imported global resets or a second token palette would increase cascade ambiguity.
- `AppShell` owns `peerswap:ui-theme` persistence and `data-peer-theme`. Normal app views select `app-light` or `app-dark`; calendar preview uses `calendar-dark`. Landing/auth retain dark token conventions. Workspace dark overrides live in `workspace.css`; base light/calendar scopes live in `design-tokens.css`.
- Tailwind's `dark:` variant matches `.dark`, while the shell switches data attributes. An imported component relying only on `dark:` will not automatically track the app theme. Prefer semantic variables or explicit existing theme selectors.
- Radix overlays portal outside the shell. Dialog/Sheet/Popover styling must retain the existing root token inheritance and scoped theme treatment. The mobile More Sheet currently receives calendar-dark when dark is true, whereas regular workspace dark uses app-dark: verify visual consistency rather than assuming both palettes are identical.
- `ui/sonner.tsx` currently fixes `theme="dark"` and Uzbek ARIA labels. The root Toaster sits outside AppShell. Theme/language parity of notifications deserves attention without replacing Sonner.
- Theme is read after mount; check initial paint and route transitions for flashes before changing persistence architecture.

### Navigation, pages and business boundaries

| Surface | Actual current owner | Important behavior to preserve |
| --- | --- | --- |
| Shell | `src/components/AppHeader.tsx` AppShell | Auth/onboarding gates, skip link, theme, toolbar, directory provider |
| Desktop/mobile navigation | `AppNavigation.tsx`, `lib/app-navigation.ts` | Sidebar, active indicator, mobile bottom nav and More Sheet; exact search cleanup and aria-current |
| Dashboard | `routes/dashboard.tsx` -> `PersonalDashboard.tsx` when chatFirst | Welcome, own skills, three partner suggestions, chat request summary/profile prompts |
| Discover | `routes/matches.tsx` -> `PartnerDiscovery.tsx` | Paged directory; local filtering of loaded rows; blocks and consent-based contact |
| Partner detail | `routes/partner.tsx` | Existing partner/profile entry path; retain destination/search values |
| Chats | `routes/chats.tsx`, `components/chat/*` | Validated conversation/request/peer search, consent, blocking, paging and text messaging |
| Notifications | `/chats?tab=notifications` | Shared workspace; acknowledgement and request destinations; not a new route |
| Profile | `routes/profile.tsx` | Existing profile/skill/language edits, draft state, save handlers and feedback |
| Calendar | `routes/calendar.tsx` -> `CalendarMockPage` | Preview only in chat-first mode; mock provider, including its clock mode called real |
| Sessions / subscription | Existing routes -> `MvpUnavailable` in chat-first mode | Must remain unavailable |

`src/lib/product-mode.ts` currently sets chatFirst=true, financialUI=false, sessions=false. Its older MVP navigation differs from the active adaptive model in `lib/app-navigation.ts`; plan against AppShell's active branch. The dormant dashboard/matches code still imports financial/session components: do not accidentally select that branch during redesign.

`chatWorkspaceEnabled` in `src/lib/firebase.ts` is restricted to development and approved emulator identities. A polished UI must retain the unavailable-chat state in other environments. Frontend availability flags do not constitute backend authorization or server-side financial disablement.

Calendar notifications are currently appended to the notifications view via `CalendarNotificationItems`; their preview controls and local language state are distinct from live chat notifications. Keep that boundary and do not style mock events as confirmed production activity.

### Localization

`src/lib/i18n/i18n.ts` loads Uzbek and English JSON resources, defaults/falls back to Uzbek and supports both at runtime. `LanguageProvider` restores `i18nextLng` and updates the document language. `WorkspaceToolbar` exposes the Uzbek/English selector through `interfaceLanguage`.

There is a deliberate split: `SupportedLanguage` and the hook's `language` field remain Uzbek-only, while `interfaceLanguage` reflects English or Uzbek. The language detector dependency is declared but is not registered in the inspected initialization, despite a stale detector comment. Preserve the current contract and use translation keys rather than broadening language types casually. Some root errors/loading/metadata and toast accessibility strings remain Uzbek. Full English parity is a QA target, not an established fact.

### Existing animation architecture

- `src/lib/motion.ts` exports an object named motion (timings, not the Motion package), a reduced-motion check and `useListMotion`, which uses native WAAPI, keyed geometry and inert aria-hidden exit snapshots. Consumers include SkillTags and legacy session/chat surfaces.
- `workspace/WorkspaceMotion.tsx` supplies a 240ms page entrance and append-only 180ms message entrance, with cleanup and reduced-motion listeners. It does not remount routes or delay navigation.
- `WorkspaceReveal.tsx` is a CSS grouping wrapper. `workspace.css` staggers only the first six children (45ms steps), has profile entrances and reduced-motion rules. Existing shell CSS disables the older main motion-page animation in the adaptive workspace.
- Radix wrappers already use `data-state` plus tw-animate-css, and `components/motion.css` contains shared animation/reduction rules.
- JS timings/easing differ from CSS tokens: for example feedback 140ms versus 160ms and different entrance/easing definitions. A shared source of design decisions is needed before adding another layer.

## 4. UX findings and priorities

These are source-supported observations or explicit planning risks, not claims from a fresh browser audit.

| Finding | Evidence / implication | Proposed response |
| --- | --- | --- |
| Multiple presentation layers and motion owners | Tokens, workspace, refinement, component CSS and WAAPI all coexist | Consolidate ownership for touched surfaces; do not add a competing theme or animate the same property twice |
| Dashboard already matches the chat-first goal | PersonalDashboard uses skills, people and requests rather than finance | Improve hierarchy around find-partner and continue-conversation actions; retain honest availability |
| Error/empty/loading behavior already exists | Dashboard and Discover distinguish failures, skeletons, no rows and retries | Reuse these branches; standardize spacing, headings and announcements |
| Directory filtering is scoped to loaded pages | PartnerDiscovery filters flattened loaded rows | Preserve the explanatory copy and paging; never imply a complete global search |
| Profile has two h1 elements | PageHeading renders h1, followed by profile-name h1 | Plan a consistent page/title hierarchy without changing edit behavior |
| Profile query needs explicit state review | Visible profile falls back to user/empty data; dedicated query-error rendering is not evident in inspected route | Specify loading/error/retry separately from a genuinely incomplete profile |
| Theme and localization are not universally uniform | data-theme versus dark class; hardcoded Toaster theme/ARIA; local calendar language | Test the actual portals and language switch, not only the main surface |
| Current page and child entrances can compound | Shell WAAPI plus CSS RevealGroup/profile entrances | Choose one entrance owner per region; avoid replay on cache refresh |
| Message motion already respects history | useMessageEntrance animates new sequences, excludes initial/historical loads | Preserve this behavior; avoid list-wide stagger in chat |
| Archived screenshot is older than the shell source | Historical visual shows horizontal header; current source has sidebar | Capture a fresh approved local baseline before implementation comparisons |

No decorative analytics, ratings, online presence, progress scores or financial balances should be fabricated to fill a dashboard. Current request counts may be shown with loading/error states. Use charts only when supported, meaningful time-series data already exists through approved data paths.

## 5. External tool evaluation

### Motion — ADOPT as the proposed single engine

**Verification/classification:** verified open-source React/JavaScript runtime library, not a registry or external agent. [Official install documentation](https://motion.dev/docs/react-installation), [repository](https://github.com/motiondivision/motion), [package metadata](https://raw.githubusercontent.com/motiondivision/motion/main/packages/motion/package.json).

**Compatibility/integration:** official React guide requires React >=18.2; PeerSwap's locked React 19.3 fits. Use package motion and imports from motion/react; no router replacement or Next.js dependency is required. Proposed wrapper ownership remains under components/workspace. Complexity: medium, chiefly migration/regression work rather than installation.

**Recommended use:** bounded panel presence, selected navigation indicator and keyed card transitions where CSS/native hooks become difficult to maintain. Advantages: React-oriented state transitions and coordinated exits. Disadvantages: added runtime and the possibility of duplicating already working native/CSS behavior. It is not required for basic hover, focus or loading states.

**Dependencies/bundle:** inspected upstream main reports motion 14.14.0, depending on matching framer-motion and tslib. This is repository metadata, not a verified npm release recommendation. A transitive framer-motion entry is expected; do not separately add a competing direct version. [Bundle guidance](https://motion.dev/docs/react-reduce-bundle-size) describes full motion at about 43kB and LazyMotion/m initial rendering just over 5kB, with feature code added/deferred. These are upstream examples, not measured PeerSwap deltas. A synchronous feature import does not defer its bytes; a full motion import in copied components can defeat the intended saving.

**Security/licensing/maintenance:** core is MIT; preserve notices. Premium Motion+ resources have separate access terms and are unnecessary. Inspect eventual pinned release, transitive versions and advisories. Use [reducedMotion="user" and useReducedMotion](https://motion.dev/docs/react-accessibility); explicitly suppress custom movement/loops as well. Do not assume the library supplies all application accessibility. Preserve Radix focus behavior and business event timing. Current source verification is not a vulnerability clearance.

**Conflict controls:** alias the existing local timing object to avoid confusing it with an imported motion object. Remove only the migrated element's old WAAPI/CSS transform owner. Do not wrap Outlet in a keyed presence layer that remounts chat or auth state. Select lightweight features first; layout animation requiring a larger feature set needs a measured justification.

### Anime.js — REJECT for this integration

**Verification/classification:** verified general-purpose JavaScript animation engine. [Documentation](https://animejs.com/documentation/getting-started/installation), [repository](https://github.com/juliangarnier/anime), [metadata](https://raw.githubusercontent.com/juliangarnier/anime/master/package.json). Upstream master reports 4.5.0, not an audited npm selection.

**Compatibility/integration:** works with Vite and React through scoped effects; official [React guidance](https://animejs.com/documentation/getting-started/using-with-react) uses createScope and cleanup via revert. Complexity: medium for isolated artwork, high if applied broadly to reactive chat/navigation.

**Use cases/advantages:** useful for a dedicated SVG illustration, timeline or unusual non-React animation. There is no demonstrated requirement of that kind in this dashboard. Disadvantages: imperative ownership and cleanup alongside React, extra motion policy and duplicated state-transition logic.

**Dependencies/bundle:** modular exports and bundled types; inspected manifest lists optional Three.js peers for adapters, not a requirement for dashboard animations. No PeerSwap byte delta was measured. Importing broad bundles/adapters would add avoidable code. Do not install Three.js for this audit's use cases.

**Security/license/maintenance:** MIT; preserve notices, review the eventual release and avoid global selectors that affect unrelated routes. Reduced motion, teardown and SSR guards remain application responsibilities. Official repo/docs verify provenance, not absence of vulnerabilities.

**Duplication with Motion:** both cover transforms, opacity, springs, sequences, staggering and SVG. Running both increases bundle, cleanup and debugging costs and can race over the same element. Motion better fits React card/panel state. Reconsider Anime.js only under a separately scoped illustration requirement; not as a second general engine.

### Kokonut UI — OPTIONAL, best requested supplementary component source

**Verification/classification:** verified source-copy shadcn registry with optional agent tooling, rather than one required runtime package. [Installation](https://kokonutui.com/docs) and [repository](https://github.com/kokonut-labs/kokonutui) establish its React/Tailwind/Motion foundation. The [free repository license](https://raw.githubusercontent.com/kokonut-labs/kokonutui/main/LICENSE) is MIT; retain notices. Pro templates/components have separate terms and are excluded.

**Compatibility/integration:** strong structural fit with React 19, Tailwind 4, existing cn, Lucide, shadcn aliases and Radix wrappers. Add individual reviewed source files and adapt them to PeerSwap. No full UI replacement, shadcn reinitialization or MCP configuration is needed. Complexity: low for static visual patterns; medium when adapting behavior/themes.

**Candidates actually inspected:** [Empty State](https://kokonutui.com/docs/feedback/empty-state) and [Save Status](https://kokonutui.com/docs/feedback/save-status), with their official registry JSON fetched read-only. Both payloads list lucide-react and motion. The docs show React 19/Tailwind 4 and older Motion ^12.23.25 examples; reconcile these with the chosen release rather than letting copied code silently introduce another major version.

- Empty State is a project-creation demo with onCreate behavior. Only its presentation is relevant to no-partners/no-requests states. PeerSwap should normally extend ExchangeEmptyMark and existing CTAs; do not import project creation, GitHub actions or inline renaming.
- Save Status demonstrates autosave and offline synchronization. PeerSwap profile has explicit handlers: reuse only the status presentation if valuable. Do not add timers, autosave, queued writes or fake success. Derive feedback from the existing pending/success/error result.
- [Metric Card](https://kokonutui.com/docs/cards/metric-card) was inspected but is not selected: its revenue data/segmentation and demo defaults do not match current MVP data. It must not become a financial dashboard.

**Advantages:** editable local source and focused visual references. **Disadvantages:** application owns updates, hardcoded copy/tokens need adaptation and demo behavior may imply unsupported features. **Bundle impact:** only imported source plus actual dependencies, not the website's entire dependency graph. Existing Lucide/utilities should be reused; motion may be the only new runtime. Avoid copying full motion imports if the shared architecture uses LazyMotion.

**Security/maintenance:** treat registry source as third-party code: review nested registry dependencies, network calls, storage access and accessibility before copying. Preserve controlled behavior and TanStack links. Do not execute setup.md agent instructions automatically; they propose configuration/rules/MCP changes beyond component needs. Verification of docs does not certify every component.

### Bklit UI — OPTIONAL for a future justified chart; defer now

**Verified identity:** the official [bklit/bklit-ui repository](https://github.com/bklit/bklit-ui) links the UI product; [installation](https://bklit.com/docs/installation) documents its shadcn registry. ui.bklit.com/docs redirects to bklit.com/docs; the documented registry remains https://ui.bklit.com/r/{name}.json. This is not the archived bklit/bklit analytics SaaS. Do not install its discontinued analytics SDK or infrastructure.

**Compatibility/method:** source-copy React chart/utility components. Existing shadcn setup is suitable in principle. Official internal [UI package metadata](https://raw.githubusercontent.com/bklit/bklit-ui/main/packages/ui/package.json) supports React 18/19, but is private; it is not a public package installation recommendation. Complexity: medium/high relative to reusing Recharts.

**Use/advantages:** specialized future data visualization with customizable source. **Disadvantages:** no present dashboard time-series requirement; duplicates existing ui/chart.tsx/Recharts and adds another chart maintenance surface. Mobile hover-only tooltips, animated values and accessible data alternatives need review.

**Dependency impact:** the live area-chart registry payload was fetched read-only. Direct dependencies are motion and d3-shape, plus ten nested registry entries including chart context, animation, series, grid, axes, tooltip, sizing, gradients and utilities. Recursive dependency closure and actual production bytes are not fully verified. The repository-wide manifest also contains Base UI, Number Flow and D3 modules: these are potential dependencies of particular components, not proof every chart installs them. Historical descriptions using visx should not be assumed to describe today's payload.

**License/security/maintenance:** [chart source MIT license](https://github.com/bklit/bklit-ui/blob/main/LICENSE) permits commercial use subject to notices; [Studio is separately proprietary](https://github.com/bklit/bklit-ui/blob/main/LICENSE-STUDIO.md). Do not copy Studio source. Review changing registry snapshots, nested source and release advisories before future adoption. Existing Recharts remains the default chart source if an approved data need appears; do not add both chart engines for styling alone.

### Manus — REJECT for this project integration

**Verification/classification:** [official product site](https://manus.im/) identifies an external AI service. The [official API v2 docs](https://open.manus.im/docs/v2/introduction) describe agent tasks, projects, file uploads and webhooks, and guidance for Codex-compatible agents. It is not a React UI/animation library or component registry.

**Compatibility/integration:** optional external workflow service through authenticated REST, not a peer dependency. A separate server integration would require credentials, remote tasks, result review and operational ownership. Complexity: high compared with any value in this audit. No frontend package, browser API key or MCP endpoint is recommended. An official Manus-to-Codex MCP server suitable for this task is **UNVERIFIED**; do not substitute an arbitrary community endpoint.

**Potential role/advantages:** independently delegated research or asset production could be useful for a future explicit requirement. Current Codex already has repository inspection, web research and implementation tools, so there is no demonstrated missing capability here. Disadvantages: duplicate agent workflow, remote data transfer, service cost, credential handling and review overhead.

**Dependencies/bundle:** none if kept out of PeerSwap. Adding a service is an operational/privacy expansion even if no browser bytes are added. API v1 is deprecated in the current official docs; old examples should not be copied.

**License/security/maintenance:** proprietary service terms apply; do not treat it as MIT because some unrelated SDK is open source. Official Terms and Privacy links were reached but returned no readable text in this audit, so commercial permissions, data retention and detailed processing terms remain **UNVERIFIED**. No uploads, connectors, purchases, service account or secret sharing were performed. This uncertainty and lack of need support rejection for the current workflow.

### Other AGENTS.md component sources

All five requested repository sources were opened; no fallback required because a homepage was inaccessible. Homepage access alone is not approval of an individual component's API or license.

| Official source | Verified scope | Decision for PeerSwap |
| --- | --- | --- |
| [Uiverse](https://uiverse.io/) | Copyable CSS/Tailwind/React elements; homepage permits personal/commercial use | Optional simple loading/empty-state inspiration; inspect individual source/license before copying; existing controls first |
| [Animate UI](https://animate-ui.com/) | Animated primitives around Radix/Base UI/React Aria; official docs linked | Closest extra source for primitive motion, but defer replacing working Radix wrappers; component/license review still required |
| [Vengeance UI](https://www.vengenceui.com/) | React interactions and registry aimed at marketing surfaces | Reference only; no cursor/scroll spectacle needed in chat workspace |
| [Uilora](https://www.uilora.com/) | React/Next.js/Native component resource with mixed free/premium messaging | No component selected; commercial license/access not verified; use existing free local primitives |
| [Forge UI](https://forgeui.in/) | React/Tailwind/shadcn blocks | Optional layout reference; individual dependencies/license not verified, so no installation proposed |

No source above is a reason to install all its dependencies. If a later chosen component is unavailable or premium, document that and select a verified free alternative.

## 6. Feature-by-feature plan

| Feature | Reuse | Proposed improvement / suitable tool | Avoid |
| --- | --- | --- | --- |
| Dashboard | PersonalDashboard, PersonRow, RevealGroup, Skeleton, Button, request summary | Clear welcome/skills/people/activity hierarchy, balanced grid and modest keyed motion; Motion only where it improves maintainability | Revenue/PeerPoints widgets, invented progress or fabricated charts |
| Sidebar | AppNavigation, app-navigation model, Radix Sheet | Retain selected state, group hierarchy and mobile More; one indicator animation owner | Decorative dock replacing navigation semantics, altered routes or hidden-feature links |
| Discover | PartnerDiscovery, PersonRow, ChatEntry, native selects/Input | Compact filter hierarchy, visible result scope and paging; bounded card entrance; optional Empty State presentation | Automatic request sending, hidden blocked peers, global-search claims |
| Chats | ConversationSidebar, Conversation, Consent, usePagedRows/useDisplayRead, actions/data | Smooth presentation-only panel changes; append-only message feedback; stable composer and scroll | Remounting conversation, replaying history, typing/presence/media/reactions/edit/delete features not supported by current flow |
| Notifications | RequestCard, SelectedRequest, existing notice handling and routing | Consistent request-card hierarchy, pending/disabled/error/success transitions; Motion optional for noninteractive exit visuals | Fake read receipts, removing requests before confirmed action, merging preview calendar records into live data |
| Profile | Existing form, OfferedLevels, SkillTags, local inputs/labels and toast feedback | Improve section hierarchy, query states, persistent feedback and skill wrapping; optional status styling only | Autosave/offline queues or new profile writes triggered by animation |
| Themes | Tokens, AppShell, WorkspaceToolbar | Adapt all copied colors, chart labels, overlays and focus rings to actual theme scopes | New font/palette or next-themes provider |
| Mobile | Existing bottom navigation/More Sheet, chat visualViewport handling | Keep 44px interaction targets, touch-safe cards, safe areas and visible composer; responsive grids | Drag-only navigation, hover-only actions, card tilt as required interaction |

### Reuse and replacement decisions

**Keep:** all shared Button/Input/Textarea/Label/Badge/Skeleton controls, Dialog/AlertDialog/Sheet/Popover/Select/Tabs, local form/chart wrappers, cn/CVA utilities, Lucide icons, Sonner, PageHeading, PersonRow, OfferedLevels, SkillTags and ExchangeEmptyMark. Keep business components and data hooks in place.

**Worth changing selectively:** duplicated timing/easing definitions, overlapping entrances, profile heading structure, inconsistent status/empty-state presentation and shell theme propagation to overlays/toasts. Replace presentation inside a component when needed; do not replace its security/data owner. No complete UI library replacement is justified. Dormant legacy modules should not be deleted or reactivated as incidental cleanup.

## 7. Proposed presentation architecture

Existing providers and TanStack routes -> existing AppShell/navigation/toolbar -> existing feature/data components -> existing local UI primitives. A small workspace motion adapter supplies presentation-only transitions beside those primitives.

Suggested future files (proposals, not created): `src/components/workspace/MotionProvider.tsx`, `src/components/workspace/motion-features.ts`, and a local shared state/empty presentation component only if two or more active surfaces need it. Keep existing WorkspaceMotion/WorkspaceReveal public contracts where practical.

Principles:

1. Keep root auth/query/language providers and Outlet unchanged. Place any Motion provider inside the workspace presentation boundary, not around backend integrations.
2. Choose one owner of transform/opacity per element. CSS remains appropriate for focus/hover and Radix data-state animation; migrate a WAAPI region only when replacing its ownership deliberately.
3. Keep content usable before JS and when motion is disabled. Reduced motion means immediate readable state, no spatial springs/loops; do not wait for animation completion to navigate, authorize, write, acknowledge or clear pending state.
4. Preserve stable keys and React instances for composer, conversation, paginated history and profile drafts. Do not use exit retention for actionable blocked/removed content.
5. Adapt copied source locally; retain license notices and provenance in the future change description. Reuse semantic colors, font, radii, spacing and existing localization keys.
6. Prefer the minimal LazyMotion feature set where justified. If a selected component uses a full motion import or layout features, either adapt it or accept and measure its actual cost; do not claim lazy savings without inspecting output.
7. Reference-video inspiration can guide spacing, hierarchy and restrained transitions. PeerSwap's brand, data truth, routes, theme and supported behaviors remain the design constraints.

## 8. Phased roadmap — all implementation pending approval

Effort is a planning estimate for one engineer familiar with the code, excluding backend/security remediation and waiting for the video. Budget roughly 7–13 engineering days if the full UI plan is approved; a small zero-dependency refinement could be substantially smaller.

### Phase 1 — Foundation (medium, 1–2 days)

- **Scope:** capture an approved isolated baseline; reconcile touched motion tokens; pilot Motion on one noncritical card/indicator; establish reduced-motion and cleanup policy. Decide whether the pilot earns a new dependency.
- **Affected files:** proposed MotionProvider/motion-features files; existing `src/lib/motion.ts`, `components/workspace/WorkspaceMotion.tsx`, `WorkspaceReveal.tsx`, `workspace.css`, `src/design-tokens.css`, `AppHeader.tsx`; package.json/package-lock.json only after approval if Motion proceeds.
- **Benefits:** one shared motion policy, fewer overlapping animations and an evidence-based byte decision.
- **Risks:** CSS/WAAPI races, SSR flash, major-version mismatch and loss of keyboard/focus behavior.
- **Dependencies:** explicit implementation authorization, baseline environment and agreed pilot; no Firebase/backend change.
- **Acceptance:** same routes and availability; no hydration errors or remounts; motion reduction works during active animation; no added network calls; record production route bytes before/after and reject unjustified growth. Existing native implementation remains acceptable if pilot benefit is weak.

### Phase 2 — UI Components (low/medium, 1–2 days)

- **Scope:** standardize loading/empty/error/success/disabled presentation using existing controls; consider only the reviewed Kokonut visual ideas. Preserve Radix primitives.
- **Affected files:** `src/components/ui/*` only where necessary, `ExchangeEmptyMark.tsx`, workspace presentation files; optional future `components/kokonutui/*` and components.json only for individually approved source imports.
- **Benefits:** consistent states and fewer duplicated layouts.
- **Risks:** imported demo writes, hardcoded text/colors, CLI overwrite of customized controls, provider/portal regressions.
- **Dependencies:** Phase 1 motion decision, selected-component source/license/dependency review; existing translations and controls.
- **Acceptance:** each adopted component has explicit source/license and dependency diff; no shadcn init or blanket animate-all conversion; all strings localized and both theme scopes verified; actions use existing handlers; loading/error cannot masquerade as success or empty data.

### Phase 3 — Dashboard Redesign (medium, 1–2 days)

- **Scope:** improve the active welcome, skills summary, suggested people and request activity layout; keep primary find-partner action prominent; use only actual approved data and bounded entrances.
- **Affected files:** `PersonalDashboard.tsx`, `PersonRow.tsx`, `discovery-layout.css`, `workspace/workspace.css`, translations. Route wrapper changes only if presentation requires them; retain chatFirst selection.
- **Benefits:** clearer next steps and balanced information density without unrelated product visuals.
- **Risks:** accidentally modifying dormant financial dashboard, global CSS leaking into calendar/auth, noisy repeated animations or misleading metrics.
- **Dependencies:** Phases 1–2; reference video for any fidelity-specific decision; existing query data and chat availability.
- **Acceptance:** all pending/error/no-skills/no-people/chat-unavailable cases render truthfully; no new queries or writes; no PeerPoints/subscription/session activation; mobile hierarchy and light/dark match the existing brand.

### Phase 4 — Other Pages (medium/high, 2–4 days)

- **Scope:** refine Discover filters/cards, chat/notification presentation and Profile hierarchy/states. Improve navigation transitions without changing search routing or auth gates.
- **Affected files:** `PartnerDiscovery.tsx`, `PersonRow.tsx`, `AppNavigation.tsx`, `app-navigation.css`, `routes/chats.tsx`, `chat/ConversationSidebar.tsx`, `Conversation.tsx`, `Consent.tsx`, `chat.css`, `routes/profile.tsx`, workspace CSS and en/uz locale JSON. Keep data/action modules read-only unless a separate request authorizes behavior work.
- **Benefits:** consistent surfaces and stable, clear feedback across the supported user journey.
- **Risks:** double submission, focus loss, history scrolling, stale drafts, request acknowledgement timing and mobile keyboard occlusion.
- **Dependencies:** accepted dashboard patterns and approved isolated chat fixtures; state-machine behavior must remain authoritative.
- **Acceptance:** discovery -> partner -> request/consent -> conversation works identically; notification deep links clear conflicting search correctly; blocked/unavailable/offline states retain restrictions; no unsupported chat controls; draft/history scroll and profile explicit-save semantics remain intact; no real calendar booking/video lifecycle becomes accessible.

### Phase 5 — Quality Assurance (medium, 2–3 days)

- **Scope:** run targeted checks and then required production build in an explicitly approved isolated environment; compare behavior, screenshots and bytes to the baseline. This phase is a future plan; nothing below was run during this audit.
- **Affected files:** relevant existing e2e suites and approved evidence outputs; tests only for changed behavior/risks. Candidates include `ui-accessibility.browser.mjs`, `ui-existing-regressions.mjs`, `ui-interactions.browser.mjs`, `ui-profile.browser.mjs`, `natural-motion.regression.ts`, chat workspace suites and navigation suites. Inspect their launch/seed/output behavior before executing.
- **Benefits:** measurable preservation of functionality and accessibility.
- **Risks:** existing runners can start services, seed data or write evidence; backend preconditions may fail independently; a UI test pass cannot certify production security.
- **Dependencies:** approved environment/fixtures, completed UI phases and existing release restrictions. Existing `build` runs production-env validation, Vite and prepare-dist; it has side effects and was deliberately not executed here.
- **Acceptance:** typecheck/lint and production build results documented; keyboard Tab/Shift-Tab/Escape, skip link, modal focus trap/return and screen-reader announcements checked; no serious/critical axe issues in changed surfaces, with manual review as well; 360/390/768/1024/1440 widths, 200% zoom, long Uzbek/English text and mobile keyboard covered; both themes including portals/toasts; reduced motion enabled before load and toggled while active; no clipping, hidden focused controls, stale interactive exits or unnecessary entrance replay; no unexpected backend/network behavior. Measure initial and deferred JS separately. Record outstanding device/screen-reader limitations honestly.

## 9. Installation proposals — NOT EXECUTED

No command in this section was run. These are documented patterns for a later approved implementation, not instructions to execute this audit.

**Primary candidate**, exactly as documented by Motion:

```sh
# NOT EXECUTED — only after approval and release review
npm install motion
```

For implementation, select and lock a reviewed published version; upstream main's version is not sufficient evidence of npm availability. Do not separately install framer-motion, Anime.js or another animation runtime.

**Optional source import examples**, verified in the respective official component documentation:

```sh
# NOT EXECUTED — choose only if adaptation beats reusing local presentation
npx shadcn@latest add https://kokonutui.com/r/empty-state.json
npx shadcn@latest add https://kokonutui.com/r/save-status.json
```

These two examples are alternatives to selective manual source adaptation, not a recommendation to import their demo workflows. Lucide and cn already exist. Review CLI and payload snapshots before any future run; avoid overwriting customized local controls. Existing components.json means no init command is needed. The verified optional Kokonut namespace is `@kokonutui` -> `https://kokonutui.com/r/{name}.json`; no registry configuration was changed.

**Documented but not recommended for current adoption:** Anime.js documents `npm install animejs`. Bklit documents `npx shadcn@latest add @bklit/area-chart` with `@bklit` -> `https://ui.bklit.com/r/{name}.json`. These commands are **NOT EXECUTED** and intentionally outside the recommended minimum. No Manus package, MCP endpoint, Next.js migration, chart installation or Animate UI blanket CLI command is proposed.

## 10. Security and release risks

1. Preserve `product-mode.ts`, chat emulator gating, consent, block visibility and all supported-message limits. Visual controls must never bypass them. Existing frontend guards are not evidence that backend financial capabilities are disabled.
2. Preserve Firebase Authentication, Firestore, Cloud Functions, Rules, named-database routing, IAM and production configuration. No redesign phase includes those changes.
3. `docs/PUBLIC_BETA_RELEASE_GATES.md` retains NO-GO gates for chat activation/authorization, server-side financial policy, calendar provenance/settlement, legacy chat/media retirement and operational ownership.
4. The newer `docs/D4_3G_RELEASE_PREPARATION_SECURITY_REVIEW.md`, dated today, reports PARTIAL and preserves calendar/session trust-boundary concerns, privileged ledger writes, legacy-chat bypass paths, missing private-chat read policy, unverified deployed Functions parity and local backend build-manifest failure. This audit read that report; it did not independently repeat its remote verification. UI work must not close or dilute these blockers.
5. Registry CLI execution can mutate dependency versions, utilities and component files. Review an isolated diff and preserve all pre-existing work. Do not use broad auto-setup or auto-conversion workflows for a small visual change.
6. Motion can accidentally retain actionable removed content, replay private message history, disturb draft inputs or change timing of writes. Preserve data/control ownership and test these exact behaviors.
7. Licensing is component-specific: retain MIT notices; exclude Kokonut Pro and Bklit Studio source without suitable rights. Manus commercial/data terms were not readable and remain unverified.

## 11. Open questions and blockers

| Item | Status / effect |
| --- | --- |
| Actual dashboard reference video | Missing; blocks fidelity commitments, not this architectural audit |
| Fresh visual baseline of current workspace | Not captured; archived screenshot predates current shell |
| Approval for installation/implementation | Not granted by this audit request; stop after report |
| Motion exact published version and transitive security review | Pending the implementation pilot; upstream metadata is not a package audit |
| Kokonut docs/registry version alignment | Resolve before copying; examples mention Motion 12 while upstream Motion main is 14 |
| Full recursive Bklit registry closure and real byte delta | Not measured; unnecessary until a chart is justified |
| Current production/light-dark/localization runtime parity | Not tested; static findings define future checks |
| Manus Terms/Privacy and official Codex MCP bridge | UNVERIFIED details; service not needed |
| Security/release readiness | Existing NO-GO remains; requires separately scoped work |
| Dirty working tree | Extensive pre-existing changes; future implementation must preserve and clearly isolate them |

## 12. Final minimum set

**Now:** retain the existing stack and create this report only.

**After explicit implementation approval:** reuse the local shadcn/Radix components and CSS first; adopt at most one new runtime package, **motion**, if its focused pilot justifies the additional code. Kokonut is an optional source of reviewed presentation patterns, not a required package or redesign foundation. Keep Recharts for any later justified chart need. Exclude Anime.js, Bklit chart dependencies, Manus integration and premium resources from the current plan.

Recommended sequence: foundation and baseline -> reusable UI states -> active dashboard -> Discover/Chats/Notifications/Profile -> accessibility, responsive/theme/localization/regression and production-build verification. No installation or implementation follows automatically from this report.
