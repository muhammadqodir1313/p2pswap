# Art direction — Crafted Learning

## Concept

**Crafted Learning: a workshop bench, not a game board.** Learning is shown as physical, well-made objects: carved keystones laid along a path. Around them is a calm, editorial interface of warm paper surfaces, ink-black type and a single electric-lime signal. The keystone metaphor fits the product: each lesson is a stone you set, and the capstone (mini-project) locks the arch.

Why it is new, and not A/B/C reworked:
- A/B/C put flat UI tiles and cards on a path. Crafted Learning makes the **node itself the hero graphic**: a lit, extruded, faceted object with real material shading.
- The surface language is quieter: warm paper (`#F4F2EC`), ink (`#14150F`) and one accent. The rejected concepts spread colour across many surfaces.
- The typographic voice pairs **Onest** (UI, Cyrillic and Latin coverage including ‘ and ’) with an **Instrument Serif Italic** accent line. It is used once per screen, for the course subtitle only.

## Node construction study (graphics-first gate)

3 constructions were drawn in 4 states (Available, Current, Practiced, Locked) and judged at 72 px and 2× ([18:2](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=18-2), evidence `01-node-construction-study.png`).

| Study | Small-size reading | Verdict |
| --- | --- | --- |
| A Slab: a rounded slab with a lower lip | Reads as a generic app tile or keyboard key, and is indistinguishable from a button | Rejected |
| B Pebble: an organic rounded stone | Toy-like, and the state badge is ambiguous at small size | Rejected |
| C Keystone: an octagonal prism with lit facets | Distinct silhouette at 56–72 px; states read through glaze, halo and badge | **Selected** |

Refinements to C after selection:
- True directional facet lighting with the light at (-0.5, -0.86).
- A 7 px extrusion, an inset face and a contact shadow.
- A larger glyph.
- Check and lock badges.
- A wide 84 px body for Project, so the capstone reads as bigger.

No flat hexagons, generic rounded rectangles, emoji or decorative gradients are used. The only gradient is the directional facet shading.

## Lime accent decision

**Kept, but rationed.** Lime `#C6F432` means *your next step* and nothing else: the current node, the primary CTA, the current progress pip, the active step and the active bottom-nav tab.
- It is never used as text on light surfaces. The olive `accent/lime-text` `#4B5E0A` (7.2:1 on white) carries lime meaning in text.
- Ink on lime is 14:1, so primary buttons are highly legible.
- Lime against the paper canvas is only 1.14:1. Lime shapes therefore always carry a darker edge (the lime-edge extrusion, or the olive outline on the current pip), and their meaning is repeated in text ("Navbatdagi").

## Semantics that must not blur

- **Practiced** (jade) means the learner practised it on this device. It is **not** mastery.
- **Verified mastery** has its own gold seal component ([20:488](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=20-488)). It is never shown for Python, because Python mastery is not awarded today.
- All progress figures on screens are labelled **DEMO MA’LUMOT** or "Dizayn namunasi".
