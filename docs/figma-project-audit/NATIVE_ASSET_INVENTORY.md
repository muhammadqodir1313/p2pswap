# Native components, variables, styles and prototypes

| Inventory | Historical original | Experimental V2 |
|---|---:|---:|
| Pages | 3 | 3 |
| Component sets | 0 | 7 |
| Component masters including variant children | 0 | 149 |
| Variant children | 0 | 118 |
| Standalone masters | 0 | 31 |
| Variable collections | 0 | 2 |
| Variables | 0 | 25 |
| Text styles | 0 | 4 |
| Paint / effect / grid styles | 0 / 0 / 0 | 0 / 0 / 0 |
| Prototype reactions / flow starts | 0 / 0 | 0 / 0 |
| Raster image fills found | 0 | 0 |

V2 masters: 54 button variants (3 families × 18), 60 Journey node variants (3 × 20), 4 shared navigation variants, 19 functional Lucide icons and 12 material-state carriers. 118 variant children plus 31 standalone masters = 149. These are masters, not 149 unique approved product components. Instance descendants expand when queried; aggregate layer/instance counts are not stable revision indicators or new design writes. Exact inventories are stored separately in evidence/*.json.

## Component sets

| Set | Native ID | Variants |
|---|---|---:|
| Explore / Shared navigation | [4:2](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=4-2) | 4 |
| Explore / A / Button | [3:100](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=3-100) | 18 |
| Explore / B / Button | [3:191](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=3-191) | 18 |
| Explore / C / Button | [3:282](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=3-282) | 18 |
| Explore / A / Journey node | [3:405](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=3-405) | 20 |
| Explore / B / Journey node | [3:683](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=3-683) | 20 |
| Explore / C / Journey node | [3:949](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=3-949) | 20 |

Button axes: Role = Primary/Secondary/Tertiary; State = Default/Hover/Pressed/Focus/Disabled/Loading. Node axes: Activity = Theory/Quiz/Coding/Practice/Project; Progress = Available/Current/Practiced/Locked. Navigation axes: Theme = Light/Dark; Selected = Yes/No. C's component property definitions were read directly: Label text, Show label boolean, Icon instance swap, Show icon boolean and variant axes. The default swapped icon is ArrowRight, consistent with the loading-plate defect.

## Variables

| Collection | Existing mode | Variables |
|---|---|---:|
| Explore / Primitives | Value | 17 |
| Explore / Semantic | Light | 8 |

| Variable | Native ID | Type |
|---|---|---|
| base/lime | VariableID:2:3 | COLOR |
| base/ink | VariableID:2:4 | COLOR |
| base/white | VariableID:2:5 | COLOR |
| base/paper | VariableID:2:6 | COLOR |
| base/forest | VariableID:2:7 | COLOR |
| base/text | VariableID:2:8 | COLOR |
| base/muted | VariableID:2:9 | COLOR |
| base/darkText | VariableID:2:10 | COLOR |
| base/darkMuted | VariableID:2:11 | COLOR |
| base/line | VariableID:2:12 | COLOR |
| base/darkLine | VariableID:2:13 | COLOR |
| space/8 | VariableID:2:14 | FLOAT |
| space/16 | VariableID:2:15 | FLOAT |
| space/24 | VariableID:2:16 | FLOAT |
| radius/core | VariableID:2:17 | FLOAT |
| color/surface | VariableID:2:19 | COLOR |
| color/background | VariableID:2:20 | COLOR |
| color/text | VariableID:2:21 | COLOR |
| color/muted | VariableID:2:22 | COLOR |
| color/brand | VariableID:2:23 | COLOR |
| color/on-brand | VariableID:2:24 | COLOR |
| color/control-edge | VariableID:2:25 | COLOR |
| color/focus | VariableID:2:26 | COLOR |
| radius/A | VariableID:3:2 | FLOAT |
| radius/B | VariableID:3:3 | FLOAT |

Selected read-back: color/surface and color/brand use native aliases to primitives with explicit fill scopes and WEB code syntax; radius/core is 12 with CORNER_RADIUS scope. This verifies examples, not every binding. The current semantic collection still has only Light. The previous Starter mode error is not proof that Education cannot add Dark. We did not add a mode to test entitlement.

## Styles and fonts

- Explore / Body (S:4aec5ae46962bfe13152cdd2b94680cbb5a871b9,)
- Explore / Heading (S:8cf9bf88ce1d6bd9bd5a727b4f51f87cc9eda320,)
- Explore / Control (S:faebb95e7ce798c1f66f799db782f9d40213d543,)
- Explore / Plate title (S:a71b2dcebf76b0efc5e5d59a9fec75ccd99e1eeb,)

Selected Body is Manrope Regular 16/24; Control is Manrope SemiBold 14/20. Original native text uses Arimo, Lora, Cousine and Inter; V2 uses Manrope, IBM Plex Sans and IBM Plex Mono. Both files contain native text/vector geometry, not full-screen image fills. Original styling is inline with no shared styles/variables; V2 also retains substantial inline styling. SVG/layer editability does not establish responsive constraints or complete accessibility.

## Prototype and asset coverage

Every accessible page was queried for reactions, flow starts and image fills. Both files returned no prototype connections. V2's Prototype destination frame is a static target only. Node and navigation states are native variants, not validated interactive behavior. No raster/photo asset extraction was needed. The historical lime wave is vector artwork; preserve its source and provenance rather than regenerating or flattening it.
