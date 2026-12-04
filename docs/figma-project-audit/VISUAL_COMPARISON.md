# Side-by-side visual review

All 17 source PNGs are fresh official Remote MCP exports from the two existing files. The six comparison sheets are local static review artifacts made from those PNGs; they are not new Figma designs or flattened substitutes for native editable UI. Native source links remain authoritative. No HTML viewer or Design Studio was created. Source geometry is scaled proportionally for comparison; inspect the original PNGs at 100% for text defects.

| Comparison | Purpose / limitation |
|---|---|
| [Both files: brand/system](evidence/comparisons/files-brand-system.png) | Original Login vs V2 Journey C; different tasks, no parity score |
| [A/B/C desktop](evidence/comparisons/journey-desktop-ABC.png) | Same 1440×900 viewport and synthetic Python content |
| [A/B/C mobile](evidence/comparisons/journey-mobile-ABC.png) | Same 390×844; highlights preview/dock and dark icon issues |
| [Button families](evidence/comparisons/button-families.png) | Actual native state specimens, not approved controls |
| [Node materials](evidence/comparisons/node-materials.png) | Original carrier studies with generic functional glyphs |
| [Historical auth defects](evidence/comparisons/auth-import-defects.png) | Headline overlap and CTA wrapping in current Figma imports |

![Historical original vs experimental V2](evidence/comparisons/files-brand-system.png)

![Three desktop directions](evidence/comparisons/journey-desktop-ABC.png)

![Three mobile directions](evidence/comparisons/journey-mobile-ABC.png)

## Source exports

| Export | Native source | Pixel size |
|---|---|---|
| [original-landing](evidence/renders/original-landing.png) | [8:2](https://www.figma.com/design/khx9TrLSUaulF7A70LVTeU?node-id=8-2) | 1440×4339 |
| [original-login](evidence/renders/original-login.png) | [14:2](https://www.figma.com/design/khx9TrLSUaulF7A70LVTeU?node-id=14-2) | 1440×900 |
| [original-signup](evidence/renders/original-signup.png) | [11:2](https://www.figma.com/design/khx9TrLSUaulF7A70LVTeU?node-id=11-2) | 1440×900 |
| [original-recovery](evidence/renders/original-recovery.png) | [13:2](https://www.figma.com/design/khx9TrLSUaulF7A70LVTeU?node-id=13-2) | 1440×900 |
| [v2-A-desktop](evidence/renders/v2-A-desktop.png) | [4:23](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=4-23) | 1440×900 |
| [v2-A-mobile](evidence/renders/v2-A-mobile.png) | [4:243](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=4-243) | 390×844 |
| [v2-B-desktop](evidence/renders/v2-B-desktop.png) | [4:390](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=4-390) | 1440×900 |
| [v2-B-mobile](evidence/renders/v2-B-mobile.png) | [4:602](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=4-602) | 390×844 |
| [v2-C-desktop](evidence/renders/v2-C-desktop.png) | [4:745](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=4-745) | 1440×900 |
| [v2-C-mobile](evidence/renders/v2-C-mobile.png) | [4:973](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=4-973) | 390×844 |
| [v2-discover](evidence/renders/v2-discover.png) | [4:1124](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=4-1124) | 1440×900 |
| [v2-buttons-A](evidence/renders/v2-buttons-A.png) | [3:1237](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=3-1237) | 1680×528 |
| [v2-buttons-B](evidence/renders/v2-buttons-B.png) | [3:1452](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=3-1452) | 1680×548 |
| [v2-buttons-C](evidence/renders/v2-buttons-C.png) | [3:1662](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=3-1662) | 1680×548 |
| [v2-nodes-A](evidence/renders/v2-nodes-A.png) | [3:1377](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=3-1377) | 1120×316 |
| [v2-nodes-B](evidence/renders/v2-nodes-B.png) | [3:1592](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=3-1592) | 1120×316 |
| [v2-nodes-C](evidence/renders/v2-nodes-C.png) | [3:1802](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=3-1802) | 1120×316 |

Full landing export retains its full scroll height (1440×4339); auth and desktop exports are 1440×900. Button plates are 1680px wide. No same-route pair exists across the original and V2, so replica-diff numeric layout scoring would be misleading and was not run. See DESIGN_FINDINGS.md for observed defects and REUSE_AND_REDESIGN.md for actions.
