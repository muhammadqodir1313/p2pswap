# Phase 2B.4.3 visual QA

25 November 2026 · Authenticated Chrome on the Windows host · Synthetic accounts

## Reference and comparison

The baseline is a fresh C++ Fundamentals path capture from the approved Learning demo before the source changed. The original placed a full-width peer panel and course progress before the expanded curriculum. The after captures show the path action above the fold and turn the center of the page into a connected learning map. The contextual rail holds progress, the next check, the course outcome, and peer help. The large app sidebar and mobile dock are the existing navigation. [Before and after](evidence/phase2b4_3/compare.html) · [Original baseline](evidence/phase2b4_3/01-baseline.png) · [Desktop light](evidence/phase2b4_3/02-cpp-light.png)

The founder’s Coddy comparison screenshots were absent from the current attachment and the repository. The public C++ journey URL returned no inspectable screen in the research browser. The repository’s prior public syllabus notes and approved written specification provided the interaction reference for short connected steps, next-step prominence, and previews. The dimensional pieces, connectors, and surrounding interface are PeerSwap work. [Coddy public route](https://coddy.tech/journeys/cpp/fundamentals) · [Reference inventory](../replica/coddy-uz/screens/README.md) · [Journey design spec](research/LEARNING_JOURNEY_DESIGN_SPEC.md)

## Corrections after inspecting the first render

| Observation | Correction and follow-up |
| --- | --- |
| The dark palette left the jump action dim. | Applied the foreground token to secondary header actions and reviewed the updated dark capture. |
| The native rectangular progress bar drew attention away from the medallions. | Retained the semantic progress element and styled the track and fill with theme tokens. |
| The first pass devoted too much vertical space to the header and repeated broad margins within the map. | Reduced the path spacing and desktop row height. Added a separate mobile scroll capture to review a whole sequence of nodes above the existing dock. |
| The first medallion face looked close to a flat oval. | Used a rounded-square silhouette, perspective, a tilted top surface, and a raised side wall with an edge highlight. The milestone uses the same rendering component in a smaller silhouette. |
| The viewport test could sample during the Popover-to-Sheet mount change. | The assertion now waits for a measurable target after resize. Target size, final-node visibility, and dock clearance still have to pass. |

## Captures reviewed

| Area | Evidence |
| --- | --- |
| C++ in both themes | [Light](evidence/phase2b4_3/02-cpp-light.png) · [Dark](evidence/phase2b4_3/03-cpp-dark.png) |
| Other foundation paths | [Python](evidence/phase2b4_3/04-python.png) · [HTML and CSS](evidence/phase2b4_3/05-web.png) · [Interface Design](evidence/phase2b4_3/06-design.png) · [SQL](evidence/phase2b4_3/07-sql.png) · [Digital Marketing](evidence/phase2b4_3/08-marketing.png) |
| Lesson previews | [Anchored desktop preview](evidence/phase2b4_3/09-desktop-preview.png) · [Mobile bottom sheet](evidence/phase2b4_3/12-mobile-preview.png) |
| Mobile Journey | [Light](evidence/phase2b4_3/10-mobile-light.png) · [Dark](evidence/phase2b4_3/11-mobile-dark.png) · [Scroll and dock](evidence/phase2b4_3/23-mobile-flow.png) |
| Learning state | [Curriculum](evidence/phase2b4_3/13-curriculum.png) · [Verified out of order](evidence/phase2b4_3/14-verified-progress.png) · [Resume](evidence/phase2b4_3/15-resume.png) · [Module complete](evidence/phase2b4_3/20-complete-module.png) · [Path complete](evidence/phase2b4_3/21-complete-path.png) · [Archived review](evidence/phase2b4_3/22-archived-review.png) |
| Context and locale | [Contextual rail](evidence/phase2b4_3/16-context-sidebar.png) · [Find a Peer](evidence/phase2b4_3/17-find-peer.png) · [Uzbek](evidence/phase2b4_3/18-uzbek.png) · [English](evidence/phase2b4_3/19-english.png) |

The map’s individual steps have no visible topic names. The sidebar shows the name of the one recommended step when the service can identify it. Every lesson button has its title and state in its accessible name. A passed check uses a checkmark and a distinct surface. A solid segment appears only between verified steps. The out-of-order capture shows that passing a later lesson leaves earlier segments pending.

Chrome coverage included 320, 390, 768, 1024, 1440, and 1728 CSS px. It checked keyboard focus and Escape, reduced-motion rendering, dock clearance, horizontal overflow, and node size. DevTools emulated a 34 px bottom safe area in the mobile preview and 200% reflow using a 720 CSS px viewport at device scale 2. A 390 × 420 workspace check confirmed that the focused lesson input cleared the dock. The mobile sheet retained its selected lesson across theme changes. Axe found zero violations in four scoped scans covering light and dark Journey and the two preview surfaces. Native browser zoom controls, physical Android and iOS devices, OS virtual keyboards, and screen readers were outside the exercised Windows QA setup. [Chrome emulation protocol](https://chromedevtools.github.io/devtools-protocol/tot/Emulation/)
