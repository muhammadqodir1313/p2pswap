# D3 — Design system foundation

The original branch was `fix/stage-3-2-stabilization` at `f3c49b2`, with 482 porcelain entries (including expanded untracked paths). All 553 tracked/untracked inventoried files were hashed before edits. Existing work is preserved.

## Ownership

- `src/design-tokens.css`: existing dark default, application-light, Calendar-dark, MVP surface and shared motion tokens; additive spacing/type/layer scale. Imported once by styles.css. Public custom-property names remain intact.
- `data-peer-theme`: public-dark, auth-dark, app-light, calendar-dark markers owned by existing route layouts. Existing class/ancestor selectors remain for backward compatibility and portaled overlays. No switch, navigation rewrite or global dark mode.
- Component CSS owns layout; the original illustration/glass colors remain scoped to their existing assets rather than being reinterpreted as a new palette.
- Existing Button/Input/Select/Dialog/Tabs/Badge/Skeleton APIs and Radix lifecycles are retained. Compact rows consume their existing semantic tokens; no new UI or animation dependency.
- Existing focus, press, reduced-motion and loading infrastructure is reused. Landing retains its serif editorial accents. Its pause control has a separate flow row; auth retains its original floating-control behavior.

## Data and functional boundaries

PersonalDashboard uses existing fetchProfile, directoryPage and ownBlockedPeers readers. Its preview is the first eligible loaded profiles, not an AI ranking. It preserves useRequireAuth/onboarding guards. ChatEntry remains the existing gated entry; real sessions are labelled unavailable and the existing Calendar preview is linked explicitly. The legacy Dashboard component remains behind the unchanged product-mode branch.

Discovery retains its original useInfiniteQuery keys, query functions, filterDirectory calls, pagination, error/retry states and ChatEntry. PersonRow only extracts presentation; profile destinations/skill IDs are unchanged. HeroSkillSearch is unchanged and remains page-local.

## Verification boundaries

The D3 browser harness bundles real frontend components against explicit synthetic auth/directory/Chat presentation adapters in an OS-temporary directory. It contains no Firebase SDK or live credentials. It verifies presentation and interactions, not authenticated Firebase authorization. Calendar/auth routes are included for layout/theme regression; no account, lesson or real conversation is created.

A canonical application-light chip foreground is now explicit: this prevents inherited white text on light row surfaces during navigation. The historical glass regression explicitly selects transparency preference branches instead of inheriting the host OS preference.

## Pre-edit color inventory

109 distinct color expressions were inventoried across source CSS before editing. This is an inventory, not permission to add brand colors. The established lime, dark, white, light surfaces and semantic statuses remain unchanged.

| Existing expression                                            | Original files                                                                                 |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `#000`                                                         | `src/components/landing/landing.css`                                                           |
| `#0b0b0c`                                                      | `src/styles.css`, `src/components/app-theme.css`, `src/components/calendar-v2/calendar-v2.css` |
| `#111310`                                                      | `src/components/landing/skill-interactions.css`                                                |
| `#141415`                                                      | `src/styles.css`                                                                               |
| `#146044`                                                      | `src/components/app-theme.css`                                                                 |
| `#151713`                                                      | `src/components/landing/skill-interactions.css`                                                |
| `#171718`                                                      | `src/styles.css`, `src/components/calendar-v2/calendar-v2.css`                                 |
| `#202021`                                                      | `src/styles.css`                                                                               |
| `#214f91`                                                      | `src/components/app-theme.css`                                                                 |
| `#222225`                                                      | `src/components/calendar-v2/calendar-v2.css`                                                   |
| `#242426`                                                      | `src/styles.css`, `src/components/app-theme.css`                                               |
| `#29292b`                                                      | `src/styles.css`, `src/components/app-theme.css`                                               |
| `#29292d`                                                      | `src/components/calendar-v2/calendar-v2.css`                                                   |
| `#343437`                                                      | `src/styles.css`, `src/components/app-theme.css`                                               |
| `#343438`                                                      | `src/components/calendar-v2/calendar-v2.css`                                                   |
| `#354608`                                                      | `src/components/app-theme.css`                                                                 |
| `#3d3d40`                                                      | `src/styles.css`, `src/components/app-theme.css`                                               |
| `#46570b`                                                      | `src/components/app-theme.css`                                                                 |
| `#51640f`                                                      | `src/components/app-theme.css`                                                                 |
| `#5d5d65`                                                      | `src/components/app-theme.css`                                                                 |
| `#6ee7b7`                                                      | `src/styles.css`                                                                               |
| `#707075`                                                      | `src/styles.css`                                                                               |
| `#75757d`                                                      | `src/components/calendar-v2/calendar-v2.css`                                                   |
| `#758f2d`                                                      | `src/components/app-theme.css`                                                                 |
| `#77777c`                                                      | `src/styles.css`                                                                               |
| `#785000`                                                      | `src/components/app-theme.css`                                                                 |
| `#85858b`                                                      | `src/styles.css`                                                                               |
| `#85858d`                                                      | `src/components/app-theme.css`                                                                 |
| `#93c5fd`                                                      | `src/styles.css`                                                                               |
| `#ae2039`                                                      | `src/components/app-theme.css`                                                                 |
| `#b5b5bc`                                                      | `src/components/calendar-v2/calendar-v2.css`                                                   |
| `#b8b8bc`                                                      | `src/styles.css`                                                                               |
| `#c1c1c5`                                                      | `src/components/app-theme.css`                                                                 |
| `#c6f432`                                                      | `src/styles.css`, `src/components/app-theme.css`, `src/components/calendar-v2/calendar-v2.css` |
| `#ccd5b6`                                                      | `src/components/app-theme.css`                                                                 |
| `#d9d9dd`                                                      | `src/components/app-theme.css`                                                                 |
| `#e5e5e7`                                                      | `src/components/app-theme.css`                                                                 |
| `#ededee`                                                      | `src/components/app-theme.css`                                                                 |
| `#eef3df`                                                      | `src/components/app-theme.css`                                                                 |
| `#f0f3e9`                                                      | `src/components/app-theme.css`                                                                 |
| `#f5f5f5`                                                      | `src/components/app-theme.css`                                                                 |
| `#fafafa`                                                      | `src/components/calendar-v2/calendar-v2.css`                                                   |
| `#fb7185`                                                      | `src/styles.css`                                                                               |
| `#fbbf24`                                                      | `src/styles.css`                                                                               |
| `#ffffff`                                                      | `src/styles.css`, `src/components/app-theme.css`                                               |
| `color-mix(in srgb, var(--foreground) 18%, var(--card))`       | `src/components/app-theme.css`                                                                 |
| `color-mix(in srgb, var(--peer-bg) 12%, var(--peer-white))`    | `src/components/chat/chat.css`                                                                 |
| `color-mix(in srgb, var(--peer-bg) 2%, var(--peer-white))`     | `src/components/chat/chat.css`                                                                 |
| `color-mix(in srgb, var(--peer-bg) 25%, var(--peer-white))`    | `src/components/ui-refinement.css`                                                             |
| `color-mix(in srgb, var(--peer-bg) 3%, var(--peer-white))`     | `src/components/ui-refinement.css`                                                             |
| `color-mix(in srgb, var(--peer-bg) 48%, var(--peer-white))`    | `src/components/ui-refinement.css`                                                             |
| `color-mix(in srgb, var(--peer-bg) 96%, transparent)`          | `src/components/auth/auth.css`                                                                 |
| `color-mix(in srgb, var(--peer-lime) 15%, var(--peer-white))`  | `src/components/chat/chat.css`                                                                 |
| `color-mix(in srgb, var(--peer-lime) 26%, transparent)`        | `src/components/landing/skill-interactions.css`                                                |
| `color-mix(in srgb, var(--peer-lime) 5%, var(--card))`         | `src/components/landing/skill-interactions.css`                                                |
| `color-mix(in srgb, var(--peer-lime) 88%, var(--peer-white))`  | `src/components/landing/landing.css`                                                           |
| `color-mix(in srgb, var(--peer-lime) 9%, var(--peer-white))`   | `src/components/ui-refinement.css`                                                             |
| `color-mix(in srgb, var(--peer-white) 4%, var(--peer-bg))`     | `src/components/landing/landing.css`                                                           |
| `color-mix(in srgb, var(--peer-white) 5%, var(--peer-bg))`     | `src/components/auth/auth.css`                                                                 |
| `color-mix(in srgb, var(--primary) 11%, var(--card))`          | `src/components/chat/chat.css`                                                                 |
| `color-mix(in srgb, var(--primary) 18%, var(--card))`          | `src/components/chat/chat.css`                                                                 |
| `color-mix(in srgb, var(--secondary) 35%, var(--card))`        | `src/components/chat/chat.css`                                                                 |
| `color-mix(in srgb, var(--secondary) 45%, var(--card))`        | `src/components/ui-refinement.css`                                                             |
| `rgb(0 0 0 / 12%)`                                             | `src/components/landing/skill-interactions.css`                                                |
| `rgb(0 0 0 / 12%),`                                            | `src/components/landing/skill-interactions.css`                                                |
| `rgb(0 0 0 / 28%),`                                            | `src/components/landing/skill-interactions.css`                                                |
| `rgb(0 0 0 / 35%)`                                             | `src/components/landing/landing.css`                                                           |
| `rgb(0 0 0 / 50%)`                                             | `src/components/auth/auth.css`                                                                 |
| `rgb(0 0 0 / 70%)`                                             | `src/styles.css`                                                                               |
| `rgb(11 11 12 / 10%)`                                          | `src/components/app-theme.css`                                                                 |
| `rgb(11 11 12 / 14%)`                                          | `src/components/ui-refinement.css`                                                             |
| `rgb(11 11 12 / 18%)`                                          | `src/components/app-theme.css`                                                                 |
| `rgb(11 11 12 / 20%)`                                          | `src/components/landing/landing.css`                                                           |
| `rgb(11 11 12 / 25%)`                                          | `src/components/app-theme.css`                                                                 |
| `rgb(11 11 12 / 28%)`                                          | `src/components/landing/landing.css`                                                           |
| `rgb(11 11 12 / 30%)`                                          | `src/components/ui-refinement.css`                                                             |
| `rgb(11 11 12 / 40%)`                                          | `src/components/landing/landing.css`                                                           |
| `rgb(11 11 12 / 62%)`                                          | `src/components/landing/landing.css`                                                           |
| `rgb(11 11 12 / 86%)`                                          | `src/components/auth/auth.css`                                                                 |
| `rgb(11 11 12 / 92%)`                                          | `src/components/landing/landing.css`, `src/components/landing/stream.css`                      |
| `rgb(198 244 50 / 11%)`                                        | `src/components/ui-refinement.css`                                                             |
| `rgb(198 244 50 / 16%)`                                        | `src/components/landing/landing.css`                                                           |
| `rgb(198 244 50 / 30%)`                                        | `src/components/landing/landing.css`                                                           |
| `rgb(198 244 50 / 35%)`                                        | `src/components/landing/landing.css`                                                           |
| `rgb(198 244 50 / 65%)`                                        | `src/components/landing/landing.css`                                                           |
| `rgb(198 244 50 / 7%) 50%, transparent 58%)`                   | `src/components/landing/skill-interactions.css`                                                |
| `rgb(198 244 50 / 80%)`                                        | `src/components/landing/landing.css`                                                           |
| `rgb(21 23 19 / 96%)`                                          | `src/components/landing/skill-interactions.css`                                                |
| `rgb(255 255 255 / 14%)`                                       | `src/components/landing/landing.css`                                                           |
| `rgb(255 255 255 / 15%)`                                       | `src/components/landing/skill-interactions.css`                                                |
| `rgb(255 255 255 / 17%)`                                       | `src/components/landing/skill-interactions.css`                                                |
| `rgb(255 255 255 / 18%)`                                       | `src/components/landing/landing.css`                                                           |
| `rgb(255 255 255 / 19%)`                                       | `src/components/auth/auth.css`                                                                 |
| `rgb(255 255 255 / 20%)`                                       | `src/components/auth/auth.css`, `src/components/landing/landing.css`                           |
| `rgb(255 255 255 / 24%) 0.65px, transparent 0.7px)`            | `src/components/landing/landing.css`                                                           |
| `rgb(255 255 255 / 25%)`                                       | `src/components/landing/skill-interactions.css`, `src/components/landing/stream.css`           |
| `rgb(255 255 255 / 26%)`                                       | `src/components/landing/skill-interactions.css`                                                |
| `rgb(255 255 255 / 3%)`                                        | `src/components/landing/landing.css`                                                           |
| `rgb(255 255 255 / 30%)`                                       | `src/components/landing/skill-interactions.css`                                                |
| `rgb(255 255 255 / 38%)`                                       | `src/components/auth/auth.css`                                                                 |
| `rgb(255 255 255 / 4%)`                                        | `src/components/landing/skill-interactions.css`                                                |
| `rgb(255 255 255 / 4%), transparent 58%), rgb(16 18 14 / 96%)` | `src/components/landing/skill-interactions.css`                                                |
| `rgb(255 255 255 / 4%), transparent 65%), rgb(11 13 10 / 84%)` | `src/components/landing/skill-interactions.css`                                                |
| `rgb(255 255 255 / 45%)`                                       | `src/components/landing/landing.css`                                                           |
| `rgb(255 255 255 / 5%)`                                        | `src/components/landing/landing.css`                                                           |
| `rgb(255 255 255 / 65%)`                                       | `src/components/landing/landing.css`                                                           |
| `rgb(255 255 255 / 7%)`                                        | `src/components/landing/skill-interactions.css`                                                |
| `rgb(255 255 255 / 75%)`                                       | `src/components/landing/stream.css`                                                            |
| `rgb(255 255 255 / 9%)`                                        | `src/components/landing/skill-interactions.css`                                                |
