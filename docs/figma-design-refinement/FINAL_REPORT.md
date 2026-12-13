# PeerSwap — Figma design refinement (Crafted Learning)

4 December 2026 · Task `figma-design-refinement` · **Founder decision: direction ACCEPTED (4 December 2026).** Implementation is not yet approved.

The native Figma file is the primary deliverable. All work is on one new page in the existing V2 file. No new Figma file was created, the historical file was not opened for writing, and A/B/C are untouched.

- File: PeerSwap — Product Design V2 (`hQIoVYIPSwqrimz9NJIqDT`)
- Page: [03 — Crafted Learning](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=17-2)

## Verdicts

| Area | Verdict |
| --- | --- |
| Native write access | **VERIFIED.** All pages, variables, styles, components and frames below were created through the official Figma MCP. |
| Education variable modes | **VERIFIED.** `Crafted / Color` has Light and Dark modes; a 3rd test mode was also accepted and removed. The old Starter "1 mode" limit no longer applies. |
| Graphics-first gate | **PASSED.** 3 node constructions were studied and rendered small; **C Keystone** was selected. A Slab and B Pebble were rejected. See [ART_DIRECTION.md](ART_DIRECTION.md). |
| Foundation | **DONE.** 28 colour tokens (Light/Dark), 15 dimension tokens and 12 text styles. One button family (18 variants), one functional icon family (18 icons) and one original Learning glyph family (5 glyphs). |
| Golden desktop Journey | **DONE**, 1440×900, open and closed preview states. |
| Supporting screens | **DONE.** Mobile Journey 390×844 (open, closed and Dark specimen), Python Workspace with execution clearly unavailable, and Discover. |
| Native prototype | **DONE.** Wired: node select → preview opens, close dismisses, Continue → Workspace, Workspace back → Journey, nav Hamkorlar ↔ O‘rganish, and button hover and pressed states. Two flow starting points. |
| Critique | **2 cycles completed** with rendered screenshots: cycle 1 on the desktop Journey, cycle 2 across all screens plus WCAG contrast. |
| Repository | **Only docs changed.** New root `CLAUDE.md`, a decisions section in `docs/claude-exploration/PROJECT_CONTEXT.md`, and this folder. No app source, Firebase, Rules, runtime or git-history change. No commit, push or deploy. |

## Verified frame links

| Deliverable | Link |
| --- | --- |
| Node construction study (A/B/C) | [18:2](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=18-2) |
| Journey node kit (20 variants) | [20:487](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=20-487) |
| Mastery seal (verified), kept separate | [20:488](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=20-488) |
| Node keyboard focus spec | [29:795](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=29-795) |
| Button family | [21:271](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=21-271) |
| Golden Journey — Desktop 1440 (preview open) | [22:149](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=22-149) |
| Golden Journey — Desktop 1440 (preview closed, flow start) | [28:539](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=28-539) |
| Golden Journey — Mobile 390 (preview open) | [25:339](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=25-339) |
| Golden Journey — Mobile 390 (closed, flow start) | [28:889](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=28-889) |
| Mobile Dark specimen | [29:868](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=29-868) |
| Python Workspace — Desktop 1440 | [26:428](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=26-428) |
| Discover — Desktop 1440 | [27:477](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=27-477) |

Every link was resolved to an existing node by `use_figma` read-back or `get_screenshot` in this task.

## Scope budget

| Item | Allowed | Used |
| --- | ---: | ---: |
| Node construction studies | 3 | 3 |
| Art directions | 1 | 1 |
| Foundations | 1 | 1 |
| Button families | 1 | 1 |
| Functional icon families | 1 | 1 |
| Node kits | 1 | 1 |
| Screens | 4 | 4 (Journey desktop, Journey mobile, Workspace, Discover) |
| Refinement cycles | 2 | 2 |

State variants (preview closed, Dark specimen) are states of the same screens, not additional screens.

## Documents

- [ART_DIRECTION.md](ART_DIRECTION.md): the concept, node study and lime decision.
- [GRAPHIC_ASSETS.md](GRAPHIC_ASSETS.md): node kit, glyphs, seal and icons.
- [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md): tokens, type, button, states and prototype.
- [VISUAL_COMPARISON.md](VISUAL_COMPARISON.md): against Coddy measurements and the rejected A/B/C, plus both critique cycles.
- [SKILLS_AUDIT.md](SKILLS_AUDIT.md): which skills were applied and which were not.
- [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md)
- [FOUNDER_REVIEW.md](FOUNDER_REVIEW.md): what to look at and the decisions needed.
- `evidence/`: 16 rendered PNGs (gitignored by `docs/**/evidence/**/*.png`; included in the zip).

**Stop point.** The direction is accepted. No full-product design or frontend implementation was started.
