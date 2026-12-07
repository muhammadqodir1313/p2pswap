# Graphic assets

All of the artwork below is original to PeerSwap and was drawn in Figma for this task. No Coddy or third-party illustration was copied.

## Journey node kit: component set [20:487](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=20-487)

20 variants: `Kind = Theory | Quiz | Coding | Project | Checkpoint` × `State = Available | Current | Practiced | Locked`. The frame is 88×88. Project uses an 84 px wide body.

| State | Glaze | Signal |
| --- | --- | --- |
| Available | warm stone `#EEEBE3` | none |
| Current | lime `#C6F432` with a lime-edge extrusion | blurred lime halo |
| Practiced | jade `#2E8A6B` | check badge |
| Locked | grey stone `#C4C1B9`, glyph dimmed | lock badge |

How kinds are used, matching the real curriculum (`src/features/learning/content/expanded/python.ts`):
- **Coding** is used for every lesson node, because every lesson includes a practice activity. This matches today's `Code2` icon.
- **Project** is used for the capstone "Mini-loyiha: kitob qarzlari hisoboti", which is locked until "Funksiyalarni ro‘yxatlar bilan ishlatish" is practised.
- **Theory** and **Quiz** are used in the Workspace step rail (Tushuntirish, Misol, Mashq, Savol), which mirrors the real lesson fields: explanation, example, activity and question.
- **Checkpoint** exists in the kit only. The current curriculum has no checkpoint, so none is shown on screens.

Keyboard focus spec: [29:795](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=29-795). It shows a 2.5 px `focus/ring` outline 4 px outside the node, for the Available, Current and Locked states.

## Mastery seal (verified): [20:488](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=20-488)

A gold seal, semantically separate from Practiced. It is used only where backend-verified mastery exists, which today means the 2 emulator pilot competencies and never Python.

## Learning glyph family (original)

5 glyphs on a 28 px grid with a 2.4 px stroke, two-tone: Theory `20:2`, Quiz `20:8`, Coding `20:14`, Project `20:19`, Checkpoint `20:25`.

## Functional icon family

18 icons on a 20 px grid, with the stroke bound to `text/primary`:
- arrow-right, arrow-left, check, x, chevron-right, lock, search, play, home, message, calendar, compass, book, user, bell, loader, info, sliders.
- The geometry comes from **Lucide**, used under the ISC license (permissive, attribution in source). This matches the app's existing `lucide-react` dependency, so implementation needs no new icon library.

## Chapter emblems

The chapter band tiles on the desktop map re-use the existing chapter art mapping (`chapterArt` in `PythonJourney.tsx`), so no new illustration is invented for chapters.

## Asset rules for implementation

- Export nodes as SVG per Kind×State, or rebuild them as CSS/SVG with the same facet geometry.
- The node material colours are currently **hard-coded** in the vectors and not bound to variables; see KNOWN_LIMITATIONS #1.
- Do not use the node as a button lookalike elsewhere. The keystone silhouette is reserved for learning steps.
