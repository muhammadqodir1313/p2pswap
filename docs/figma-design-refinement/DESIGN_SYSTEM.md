# Design system — Crafted Learning foundation

All values live in Figma as variables and styles on page `03 — Crafted Learning`. The Figma file is the source of truth; this document is a readable index. Every variable has explicit scopes (never `ALL_SCOPES`) and WEB code syntax `var(--ps-…)`.

## Colour: `Crafted / Color` (modes Light, Dark; 28 variables)

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| bg/canvas | #F4F2EC | #0F100D | page |
| bg/surface | #FFFFFF | #1A1B17 | cards, panels |
| bg/sunken | #EAE7DF | #131410 | chips, table head, hint |
| bg/nav | #14150F | #0A0B08 | top nav, bottom nav, code editor (always dark) |
| border/subtle | #E1DDD3 | (Figma) | card outlines, dividers |
| border/control | #8C887E | #77756C | input and option outlines (3.5:1 on white) |
| border/edge | #C9C4B8 | #050604 | Secondary/Ghost tactile edge |
| text/primary | #14150F | #F2F1EC | body text |
| text/secondary | #55534C | #B5B2A8 | meta text (6.9:1 / 9:1) |
| text/inverse | (Figma) | #14150F | text on `bg/inverse` only |
| **text/on-nav** | #F2F1EC | #F2F1EC | text and icons on `bg/nav` (**added in critique cycle 2**) |
| text/on-accent | #14180A | #14180A | ink on lime |
| accent/lime | #C6F432 | #C6F432 | next-step signal only |
| accent/lime-edge | #86A80C | #86A80C | lime tactile edge |
| accent/lime-hover / -pressed | #D6FA62 / #B5E021 | — | button states |
| accent/lime-text | #4B5E0A | #D4F75E | lime meaning in text |
| state/practiced | #2E8A6B | #3FAF88 | practiced path and pips |
| state/practiced-text | #1E6B51 | #7DDBB8 | "Mashq qilingan" |
| state/locked | #BDBAB2 | #4A4943 | locked fills |
| semantic/success, warning, danger, info | (Figma) | (Figma) | reserved for status messaging |
| focus/ring | #51640F | #C6F432 | focus outline (6.6:1 / 13.5:1) |
| bg/raised, bg/inverse, bg/pressed | (Figma) | (Figma) | elevation and pressed Ghost |

## Dimension: `Crafted / Dimension` (15 variables)

- Space: 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 56 · 72 (`space/1` … `space/18`)
- Radius: sm 8 · md 12 · lg 16 · xl 24 · full 999

## Typography (12 text styles, `Crafted/…`)

Display (Onest Bold 40/46), Title, Heading, Subheading, Body, Body strong, Label, Caption, Overline, Accent serif (Instrument Serif Italic 30), Code and Code strong (JetBrains Mono).
- Onest covers the Uzbek Latin ‘ and ’ glyphs.
- The app ships Arial today (`--ui-font`). Adopting Onest is an implementation decision that needs approval (see FOUNDER_REVIEW).

## Button family: [21:271](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=21-271)

`Style = Primary | Secondary | Ghost` × `State = Default | Hover | Pressed | Focus | Loading | Disabled` (18 variants). The properties are Label (text), Icon (instance swap) and Show icon (boolean).

| Old defect (V2 audit) | Fix |
| --- | --- |
| Misaligned label and icon | Auto layout, centred, 8 gap, padding tokens |
| Weak hover and pressed | Hover lifts the tactile edge to 4 px with a lighter lime. Pressed drops the edge to 1 px and shifts content down 2 px. |
| Loading showed an arrow | Loading swaps to the loader icon with "Yuklanmoqda…" |
| Dark contrast | Secondary/Ghost use `border/edge`. Focus is a 2.5 px outside `focus/ring` stroke. |
| Weak affordance | A hard drop-shadow "edge" bound to `lime-edge` or `border/edge` makes buttons read as pressable objects (Coddy-class tactility). |

## States covered

| State | Where |
| --- | --- |
| Loading | Button Loading variant |
| Disabled | Button Disabled (the Workspace "Ishga tushirish" uses it) |
| Empty / unavailable | Workspace "Python ijrosi hozircha mavjud emas" panel (dashed outline, info icon, explanatory copy) |
| Locked | Node Locked plus the lock reason in the capstone teaser |
| Focus | Button Focus variant, node focus spec 29:795 |
| Success / practiced | Node Practiced, jade pips |
| Error | Not designed in this task's 4 screens; `semantic/danger` is reserved |

## Prototype and motion

- **Flows:** "Journey — desktop" (28:539) and "Journey — mobile" (28:889).
- **Interactions:**
  - Current node click opens the preview with Smart Animate, ease-out 220 ms.
  - The close X returns with 180 ms.
  - "Darsni davom ettirish" goes to the Workspace (300 ms).
  - "Xarita" goes back to the Journey.
  - Nav Hamkorlar goes to Discover; O‘rganish and "O‘rganishga qaytish" go back to the Journey.
  - Every non-disabled button has Hover (120 ms) and Pressed (while pressing, 80 ms) change-to-variant reactions.
- **Reduced motion** (implementation rule; Figma prototypes cannot express it): under `prefers-reduced-motion: reduce`, make the preview open and close and the variant swaps instant, keep the pressed state as a colour/edge change only, and turn off the current-node halo pulse if one is added.
- **Keyboard order for implementation:**
  1. Desktop Journey: nav → breadcrumb → Next-up "Xaritada ko‘rish" → map nodes in curriculum order (Enter/Space opens the preview) → preview (focus moves to the preview title, Esc closes and returns focus to the node) → primary button.
  2. Mobile Journey: the sheet is a non-modal region placed after the map in DOM order.
