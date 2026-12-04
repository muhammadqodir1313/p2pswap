# Three button-family briefs

> Current status update: native initial work now exists. The appended Native checkpoint/status section supersedes earlier pre-connection creation-status statements below.

PARTIAL — three native component families now exist; C has an inspected initial render. Visible defects and missing complete comparisons remain. Do not multiply every role × state × icon into redundant masters; use label properties, icon swaps and boolean slots alongside necessary variants.

| Family | Geometry and material | State changes | Risk |
|---|---|---|---|
| A / Precision edge | 44px high, 8px corners, 1px keyline, ink label 14/20 semibold; flat Core, 2px learning edge | Hover: slight fill/border shift; pressed: inset/keyline, no excessive travel | Can feel too neutral if the glyph and spacing lack care |
| B / Tactile enamel | 48px Learning face, 16px corners, 4px lower edge and restrained top highlight; flat 44px Core sibling | Hover: face lift 1px; pressed: face descends 3px while target stays fixed; disabled: no lift | Never apply 4px depth to every navigation action |
| C / Shared instrument | 44px Core and 48px Learning, shared 12px corner/label/icon spacing; Learning 2px physical edge only | Hover: stronger edge; pressed: 1px face travel; reduced motion uses immediate color/border change | Material discipline needed across Core and Learning |

All: horizontal padding 16px, label-icon gap 8px, 20px trailing action glyph, fixed optical icon box. Icon-only 44×44 minimum (48×48 mobile preference), with name and tooltip. No shrinking the target with a shrinking icon. Minimum label container fits the actual Uzbek string; Auto Layout hugs text and permits measured wider variants.

## Required role/state specimen matrix — repeat for A, B and C

| Role | Representative label | Visual rule / semantic boundary |
|---|---|---|
| Primary | Hamkor topish / Find partner | One dominant action per group; ink on lime |
| Secondary | Kurs mazmuni / Course outline | Surface + visible keyline; same baseline |
| Tertiary | Bekor qilish / Cancel | Quiet filled hit region on hover; text alone is not the hit target |
| Icon button | Close preview | Visible bounded hit region, clear close glyph |
| Navigation | O‘rganish / Learn | Persistent selected rail/shape plus label; not an oversized CTA |
| Start | Darsni boshlash / Start lesson | Existing lesson link, not fake execution |
| Continue | Davom etish / Continue | Reuses primary geometry |
| Run Code | Kodni ishga tushirish / Run code | Unavailable in Python concept; adjacent concise explanation, no enabled play action |
| Check Answer | Javobni tekshirish / Check answer | Formative check; never “verified” success |
| Hint | Yordam / Hint | Secondary emphasis, no invented credit price |
| Retry | Qayta urinish / Retry | Clear recovery action, no lost-progress implication |
| Disabled | Python execution unavailable | Defined disabled colors, no hover/press; reason outside control |
| Loading | Tekshirilmoqda / Checking… | Keeps label/width; busy semantics; no spinner-only action |

For each role show default, hover, pressed and focus-visible side by side. Disabled/loading are separate availability states, not substitutes for pointer/focus states. Proposed property axes: Family, Role, Size, Interaction(Default/Hover/Pressed/Focus), Availability(Ready/Disabled/Loading), Theme; exact component variant plan must be checked against actual tool support and bounded to representative combinations.

Focus ring must be visible on surface AND fill; use an offset gap. Disabled states remain readable, with no automatic 40% opacity applied to text. Loading/pressed must not change outer layout width or neighboring button positions. Prototype short press only; do not implement actual Python execution.

## Native initial plates

Three native sets now exist with Primary/Secondary/Tertiary × Default/Hover/Pressed/Focus/Disabled/Loading, 18 per family. Specimen plates use nested instances with editable labels and icon swaps. See evidence/native-components.json. The C plate was actually rendered and inspected. Its Loading specimen incorrectly retains the arrow, and hover contrast needs refinement. Focus uses a stronger keyline; the specified offset ring is not yet delivered. These defects keep the concepts PARTIAL.
