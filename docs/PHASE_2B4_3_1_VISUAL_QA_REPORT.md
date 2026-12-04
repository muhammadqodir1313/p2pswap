# Phase 2B.4.3.1 visual QA

26 November 2026 · Windows Chrome 158 with an isolated synthetic learner

## Baseline

The original CSS Journey placed button-like ovals inside large module cards. Its sparse dotted connectors and repeated book symbol made sections feel separate. The founder also identified weak completion emphasis, unused central space, a flag-like milestone, and a rail that repeated the main action. The current attachment supplied the written brief. The latest founder screenshot and earlier Coddy comparison image were unavailable. The review compared PeerSwap’s actual Curriculum, CSS Journey, and WebGL Journey captures. [Three-version comparison](evidence/phase2b4_3_1/compare.html) · [Fresh CSS baseline](evidence/phase2b4_3_1/01-css-baseline.png)

Duolingo’s published rationale provided a reference for a clearly guided path and smaller learning groupings. The Coddy public route had no inspectable page text in the research browser. Its role was the interaction reference described in the founder brief and earlier notes. The modeled assets, visual system, and open navigation are PeerSwap’s. [Duolingo path rationale](https://blog.duolingo.com/new-duolingo-home-screen-design/) · [Public Coddy route](https://coddy.tech/journeys/cpp/fundamentals) · [Prior reference notes](research/LEARNING_JOURNEY_DESIGN_SPEC.md)

## Inspection and correction cycles

| Cycle | What Chrome showed | Correction |
| --- | --- | --- |
| First | Genuine WebGL confirmed the asymmetric token outline and three visible surfaces. Dark and light tokens had a thick, dark rim that hid some depth. The milestone still shared the token silhouette. The dotted trail weakened between sections. | Lightened and narrowed the border treatment, raised the bevel, increased render sampling to 1.25 with a pixel cap, and used high-contrast raised symbols. Enlarged the completed check. Built an upright crest with a separate pedestal. Replaced the sparse dots with a continuous two-stroke trail. |
| Second | The pedestal and brighter materials read clearly. The transition line drew in front of the crest. On a short mobile view the first screen could only show the first node and starting label. | Moved the transition below the canvas, gave the token a localized contact shadow, tightened mobile heading and map spacing, and captured the scrolled mobile sequence. The rail retains the single header action, the next lesson title and the existing distinct peer action. |

[First iteration transition](evidence/phase2b4_3_1/iteration-1-transition.png) · [Second iteration layering defect](evidence/phase2b4_3_1/iteration-2-crest.png) · [Final transition](evidence/phase2b4_3_1/08-module-transition.png) · [Verified crest](evidence/phase2b4_3_1/26-milestone-verified.png)

## Evidence

| Area | Captures |
| --- | --- |
| Desktop | [Light](evidence/phase2b4_3_1/02-desktop-light.png) · [Dark](evidence/phase2b4_3_1/03-desktop-dark.png) · [Composition](evidence/phase2b4_3_1/09-desktop-composition.png) · [Context rail](evidence/phase2b4_3_1/10-sidebar.png) |
| Assets and motion | [Available](evidence/phase2b4_3_1/04-available.png) · [Recommended](evidence/phase2b4_3_1/05-recommended.png) · [Verified](evidence/phase2b4_3_1/06-verified.png) · [Pending crest](evidence/phase2b4_3_1/07-milestone.png) · [Verified crest](evidence/phase2b4_3_1/26-milestone-verified.png) · [Hover frame](evidence/phase2b4_3_1/24-hover.png) |
| Mobile | [Light](evidence/phase2b4_3_1/12-mobile-light.png) · [Dark](evidence/phase2b4_3_1/13-mobile-dark.png) · [Scrolling](evidence/phase2b4_3_1/25-mobile-flow.png) · [Preview and emulated safe area](evidence/phase2b4_3_1/14-mobile-preview.png) |
| Interaction and state | [Desktop preview](evidence/phase2b4_3_1/11-desktop-preview.png) · [Curriculum](evidence/phase2b4_3_1/15-curriculum.png) · [Verified out of order](evidence/phase2b4_3_1/16-out-of-order.png) · [CSS after context loss](evidence/phase2b4_3_1/17-fallback.png) |
| Languages | [Uzbek](evidence/phase2b4_3_1/18-uzbek.png) · [English](evidence/phase2b4_3_1/19-english.png) |
| Additional paths | [Python](evidence/phase2b4_3_1/path-python.png) · [HTML and CSS](evidence/phase2b4_3_1/path-web.png) · [Interface Design](evidence/phase2b4_3_1/path-design.png) · [SQL](evidence/phase2b4_3_1/path-sql.png) · [Digital Marketing](evidence/phase2b4_3_1/path-marketing.png) |

The larger medallions and curved trail give the map a consistent reading order. The check and crest differ from the available lesson symbols. A later verified step leaves earlier segments incomplete. Only the current theme and viewport determine the visual palette and layout. The DOM owns ordering, touch targets, names and focus. The 3D layer stays out of the accessibility tree. The visual map shows no persistent lesson topic titles.

Chrome exercised desktop and mobile previews, Escape, focus restoration, final-node reachability, a 34 px emulated bottom safe area, dark and light theme changes, and layouts from 320 through 1728 CSS px. Existing tests exercise a short lesson viewport and simulated 200% reflow. The 3D suite’s scoped axe inspection reported zero violations. The available and hover frames come from actual WebGL motion. There is no video recording. Physical Android and iOS devices, actual mobile keyboards, and screen readers remain untested, and founder visual approval is pending.
