# Proposed design system — Stage 4.1

**Specification for review, not runtime tokens or shipped components.** Incumbent
runtime tokens remain in `src/styles.css` and `src/components/app-theme.css`.

## Palette and semantic roles

| Role | Proposed value / use |
|---|---|
| Brand midnight | #0B0B0C — navigation, principal ink |
| Brand white | #FFFFFF — working surface |
| Brand lime | #C6F432 — primary actions and selected controls, black text |
| Canvas | #F5F5F5 — existing neutral foundation |
| Muted ink | #5D5D65 — existing accessible secondary text |
| Border / input | #D9D9DD / #85858D — decorative separators vs control boundaries |
| Link / light-surface focus | #46570B / #51640F — existing dark olive roles |
| Status | Preserve existing success #146044, warning #785000, error #AE2039 and information #214F91 with labels/icons |

These values come from the actual project. Semantic colors are not decorative new
brand hues. Verify AA contrast for each new pairing; token names alone are not proof.
Supported app mode remains light with dark navigation. Public dark/auth pages stay
unchanged; a new dark-mode switch is not part of the research recommendation.

## Typography proposal

Newsreader at 36/40 desktop and 30/34 mobile for a short personal opening only.
Manrope for interface text: 28/34 page title, 20/28 section, 16/24 body, 14/20 controls
and 12/18 metadata. Weights 400/500/600; 700 only where hierarchy needs it. No broad
negative tracking, no all-caps monospace labels. Real account numerals are tabular.

Both families have verified OFL1.1 licenses linked in VISUAL_DIRECTION. Before use:
self-host the necessary Latin/Uzbek glyphs and weights with license notices, use
font-display:swap, test O‘/G‘/apostrophe variants and long names, measure layout shift
and font transfer. This is a proposed pairing, not a claim that fonts are installed.

## Geometry and density

- Spacing: 4, 8, 12, 16, 24, 32, 48px. Tight related controls; generous separation
  between tasks. Content edge/grid alignment is shared across screens.
- Radius: controls 8px; ordinary cards 12px; identity 14px; chips/avatars can be round.
- Borders: 1px neutral. Selected states use a restrained filled surface and text,
  not a neon outline on every card. Shadow only when elevation explains hierarchy.
- Density: one primary action per context; 44px mobile targets. Short paragraphs
  around 60–70ch; flexible wrapping for Uzbek and unbroken user text.
- Desktop ≥1024px: proposed 224px labeled navigation, optional 72px icon state;
  1280px content cap. Tablet/mobile: named Sheet menu, no hidden destinations.
  Breakpoints are proposals to validate against actual content, not device promises.

## Component contract

Use the registry as provenance. AppShell/PageHeader/EmptyState/AccountLedger are
proposed PeerSwap compositions of existing primitives, not invented library exports.
No “StatCard” grid is selected. Avoid generic libraries implying notification feeds,
achievements or activity endpoints that the product does not have.

Every data surface distinguishes pending, failure, genuine empty and populated
states. Preserve useful stale data during refetch; errors need labeled retry.
Disabled controls explain relevant constraints. No default balance/usage numbers
may masquerade as fetched values. Account values and session transitions stay server-controlled.

## Interaction and motion

One primary implementation approach: existing WAAPI/CSS; no Motion/GSAP package
planned. Proposed app timing: 150–200ms hover/press; 180–240ms tab/drawer; 200–280ms
page arrival. Use native focus behavior, interrupted-effect cleanup and immediately
visible reduced-motion fallback. Do not apply public 1400/1600ms choreography to
forms/chat/calendar. No continuous ambient app rendering or animated fake counters.

## Acceptance gates for implementation stages

At 360/390/768/1024/1440px: no document overflow; no clipped controls; readable
long names; clear selected/focus states. Verify drawer focus trap/Escape/return,
keyboard tabs, native input validation, reduced motion and API-failure fallbacks.
Verify query errors/loading, real quota/balance, live message list stability, draft
persistence and navigation history with controlled emulator fixtures.

Run applicable TypeScript/lint/unit/E2E/emulator/build gates and compare before/
after screenshots per stage. Measure bundle/font deltas rather than promise byte
counts. Production email/action domains and undeployed security fixes keep the
existing release restrictions; no design approval bypasses them.
