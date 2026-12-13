# PeerSwap authenticated workspace redesign

Mode: operate. Frontend only. Existing data, queries, writes, permissions, product flags and Calendar mock are immutable boundaries.

## Reference evidence and audit

The supplied MP4 is 720×1280, 5.802 seconds. Twelve decoded frames are retained in `docs/evidence/ui-redesign/reference/contact.png`. Visible: black framing, Dashboard V35 title, a navy canvas/glow and a code excerpt describing a hoverable stats card. A fully rendered sidebar, healthcare dashboard, card grid, counter sequence or responsive transition is not visible. Exact sidebar dimensions/timing cannot be inferred. All layouts below are PeerSwap proposals, not claimed replicas.

Existing UI inspected before implementation: `AppHeader/AppShell`, `AppNavigation`, `PersonalDashboard`, `PartnerDiscovery/PersonRow`, Chats/Conversation/Notifications, Profile, route tokens, motion helpers and i18n. The shared shell already owns navigation and auth/provider boundaries; extend it. Weaknesses: long single-column dashboard notes, low hierarchy between sections, oversized discovery rows, repetitive chat borders, route-specific headings with no consistent context, no user theme control. No real analytics or aggregate query exists: omit fabricated charts/counters. Dashboard retains its existing profile/directory/block data only; chat shortcuts point to the existing workspace rather than adding subscriptions.

Compatibility finding: i18n currently pins Uzbek and has no English bundle, despite the brief's bilingual requirement. Restore a frontend English option and localize touched workspace copy; preserve all original Uzbek strings and persisted skill/language values. Authentication/data modules are not changed.

Instagram follow-up: the user supplied https://www.instagram.com/reel/DfzdHj5T56D/. The existing browser session rendered the higher-resolution 1440×2560/5.687s reel. Visible additional evidence: narrow dark capsule rail with icon hover/selection, pale tinted canvas and compact top controls. Main cards/charts still do not appear in observed frames. No social action or source-code request was performed; the page caption is descriptive third-party content, not task instructions. The design adopts a floating rail/panel rhythm in PeerSwap tokens, without importing the purple palette or analytics.

## Layout and components

- Extend `AppShell` with one contextual topbar, route-keyed visual entrance wrapper (never key/remount the chat provider), existing sidebar/bottom navigation, theme/language controls. Desktop 216px floating rail within a 240px region, content up to 1440px; 24–40px gutters. Tablet uses existing mobile header/bottom nav; conversation mode retains its current full-height mobile behavior.
- Keep PeerSwap logo, Arial/Helvetica stack, lime `--peer-lime`, existing light/dark semantic tokens. Surfaces use card/background/secondary/border; no navy palette transplant, paid assets, new font or heavy glass.
- Panel radii 16/24px, controls 12px, spacing 8/12/16/24/32px. Heading hierarchy: 12px context, 28–40px page heading, 18–22px section heading, readable 14–16px body.
- Shared presentation primitives: `PageHeading`, bounded `RevealGroup`, visual route entrance hook and active-rail FLIP motion. Reuse Button/Input/Sheet/Skeleton, existing cards, filters, conversation and consent components.
- Dashboard: welcome/editorial lime card, existing profile's teach/learn skill panel, directory previews as honest loaded profiles, profile/chat shortcuts and gated chat availability explanation. No new backend reads for analytics/recent activity.
- Discover: spacious heading, integrated search/filter panel, responsive partner-card grid; existing skill/language/proficiency fields and unchanged profile/contact actions.
- Chats: quiet split workspace, refined conversation rows, chronological message bubbles and composer. Existing thread functions/actions retained. Entrance motion only for newly appended messages, never older pagination or repeated snapshots.
- Notifications: existing notification tab becomes a full-width center with one clear heading, readable cards, existing unread states and request actions; no new types/writes.
- Profile: cover/header, two-column information/editor cards, clearer skills/languages hierarchy; preserve every field and save handler.

## Motion

Existing CSS/WAAPI infrastructure is suitable; no Motion/Framer dependency is installed. Motion for React remains a possible future option, unnecessary for this scope. Route entrance 240ms/8px, panels 260ms/8px, stagger 45ms capped at six items/225ms; first frame remains usable without JS. Nav indicator moves via transform/opacity (FLIP), 220ms; no navigation delay. Cards lift 2px with pseudo-element shadow fade, press 1px. New chat message opacity/4px entrance only after initial load; preserve order/scroll anchor. No continuous decorative loop. Reduced-motion skips all enhancements and cancels active WAAPI animations; content remains visible.

## Verified component sources

Reviewed all five requested sites. [Uiverse button](https://uiverse.io/iZOXVL/wise-goat-75) documents CSS interaction and MIT licensing; use the quiet hover/press principle with existing Radix Button, not its unrelated visual styling. [ForgeUI Animated Tabs](https://forgeui.in/components/animated-tabs) documents moving active highlights; implement that interaction independently using existing WAAPI, avoiding its Motion dependency. [Notification Center](https://forgeui.in/components/notification-center) informs hierarchy only; no demo payment content copied. ForgeUI's [license](https://github.com/AmanShakya0018/forgeui) restricts redistribution; no source code is copied. Animate UI and Vengeance UI were reviewed; their replacements/dependencies are unnecessary. Uilora is premium-oriented; no premium asset used. No installation commands are executed or invented.

## Verification plan

Capture existing and redesigned views using local isolated React fixtures with synthetic auth/data adapters, all Firebase modules excluded and external HTTP/WebSocket requests blocked. Exercise real UI components, route links, filters, profile form and message presentation at 390/768/1024/1440px, both themes/languages, keyboard/reduced motion and accessibility checks. Build frontend in an owned temporary source mirror to keep generated artifacts and existing work intact; no environment/credentials copied, no deploy. Run no-emit TypeScript, scoped lint and relevant existing unit tests. Report fixture coverage separately from real authenticated chat/backend verification.
