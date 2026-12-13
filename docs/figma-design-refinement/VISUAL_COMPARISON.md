# Visual comparison and critique cycles

## Against the Coddy benchmark (measurements, not assets)

The founder's Coddy screenshot is **not in the repository** (see KNOWN_LIMITATIONS #3). The comparison uses the measurements recorded in the product-design audit's reference research.

| Craft attribute | Coddy (recorded) | Crafted Learning (measured in Figma) | Reading |
| --- | --- | --- | --- |
| Node face | 56×41 px | 88 px component frame; the visible keystone body is about 66 px on desktop and 64 px frame on mobile | Larger, because labels sit beside nodes rather than under a dense column |
| Row step | 100 px | 104 px (desktop and mobile) | Equivalent rhythm |
| Lateral step | 60 px | 34–70 px desktop, 86–96 px mobile | A gentler S-curve on desktop and a wider zigzag on mobile, so labels never collide with the path |
| Continue button | 244×43, radius 12, 4 px lower edge | 258×42, radius 12, 3 px edge (4 px on hover, 1 px pressed) | Same tactile class; the edge now animates through the states |
| Node material | Lit, extruded | Lit facets, 7 px extrusion, contact shadow | Comparable craft, with an original silhouette |
| Preview | Compact popover tied to the node | Popover with a notch on desktop; a docked sheet above the nav on mobile | Holds only title, type, duration and one action, as the brief requires |
| Rewards chrome | Streaks, gems, XP | **None.** PeerSwap shows only DEMO practice progress | Deliberate: no invented metrics or rewards |

## Against the rejected A/B/C (V2 page `01 — Concepts & Golden Screens`, untouched)

| Problem in A/B/C (from the figma-project-audit) | Crafted Learning |
| --- | --- |
| Flat tiles and generic rounded rectangles as nodes | A sculpted keystone object, judged at small size first |
| Direction B dark-icon contrast | Tokenized text; nav content on the new `text/on-nav` token passes in Light and Dark (16:1) |
| Mobile preview occluding the path, practice caption and dock clipping | The mobile sheet docks *above* the bottom nav (8 px gap). The current node sits at y≈404, fully clear of the sheet (y≥600), and the nav is never covered. |
| Weak busy/hover button states; loading showed an arrow | A rebuilt 18-variant button family (see DESIGN_SYSTEM) |
| Preview and chapter-card collision | The preview anchors to the right of the current node with a notch. Chapter bands sit on their own rows with rules. |
| Missing checkpoint and verified-mastery specimens | Checkpoint kind in the kit, plus a separate gold mastery seal |
| Light-only variables | Light and Dark modes, proven with the mobile Dark specimen |
| No wired prototype | Native prototype with 2 flows |

## Critique cycle 1: desktop Golden Journey (design-critique framework)

Evidence: `04a` before, `04b` after.

| Finding | Severity | Fix applied |
| --- | --- | --- |
| Serif subtitle clipped on one line | Moderate | Fixed width with wrapping |
| Facts line too long and wrapping | Minor | Shortened to "5 bo‘lim · 20 dars · taxminan 3 soat 54 daqiqa" (the real 234 min) |
| Preview kind glyph collided with its text | Moderate | 8 px gap; glyph set to secondary ink |
| The capstone (a key motivator) was invisible above the fold | Moderate | Added a locked "Kitob qarzlari hisoboti" teaser with the real lock reason |
| Context column and preview collapsed to 10 px (auto-layout FIXED bug) | Critical | Height switched to hug |

## Critique cycle 2: all four screens, plus WCAG 2.1 AA

Evidence: `04c`, `04d`, `05a`→`05b`, `05c`, `06a`→`06b`→`06c`, `07a`→`07b`.

| Finding | Severity | Fix applied |
| --- | --- | --- |
| **Dark mode: nav, bottom-nav and editor text at 1.07:1.** `text/inverse` flips in Dark while `bg/nav` stays dark. | Critical | New token `text/on-nav`; 34 bindings moved; home indicators rebound |
| Capstone teaser node rendered at the wrong scale and overlapped the text | Major | Instance rescaled properly (64 px), gap 16 |
| Chapter 2 showed "46 daqiqa" (the real total is 45) | Major (accuracy) | Corrected to 45 |
| Mobile segmented progress overflowed the card | Major | Pips set to fill width |
| Workspace spacers collapsed, so the actions, Run button and lesson meta were not pinned | Major | Spacers set to fill |
| Back actions showed the arrow *after* the label | Moderate | Workspace uses a leading-arrow back link; Discover's return button hides the icon (the button family lacks a leading-icon slot, see limitations) |
| Workspace claimed "answers are saved on this device" (unverified behaviour) | Major (truthfulness) | Replaced with a true statement: no XP or mastery, Python not auto-verified. The trace table is labelled "taklif etilgan format". |
| Code line numbers at 3.5:1 | Minor | Raised to about 5.5:1 |
| The lime current pip is near-invisible on white (1.1:1) | Minor (1.4.11) | Olive 1.5 px outline |
| Select chevrons pointed right | Minor | Rotated down |
| Node keyboard focus not specified | Major (2.4.7) | Focus spec 29:795 |

## Contrast results (computed from token values)

Text passes AA everywhere checked:

| Pair | Ratio |
| --- | ---: |
| primary on canvas | 16.4 |
| secondary on canvas, surface, sunken | 6.9 / 7.7 / 6.2 |
| olive lime-text on white | 7.2 |
| ink on lime | 14.1 |
| practiced-text | 5.7 |
| on-nav | 16.2 |
| focus ring | 6.6 |
| border/control on white (input outline, 1.4.11) | 3.5 |

The Available node's face is 1.06:1 against the canvas. The node remains identifiable through its darker extruded side facets, contact shadow and adjacent text label, but this should be measured again in implementation (KNOWN_LIMITATIONS #2).
