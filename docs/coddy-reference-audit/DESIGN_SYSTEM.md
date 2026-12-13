# Design system

**OBSERVED.** The Journey layers base, shadow and top state assets. Continue is a filled high-emphasis control with a pronounced lower edge. The public source toolbar is compact and uses a distinct file name and icon-with-text Run. Exact base and shadow colors were measured on the blue Continue control but are reference-only.

**PROPOSED.** Use PeerSwap paper, ink, lime and scoped surfaces. Use a 4/8 px spacing basis, readable existing typography, original artwork, 44 px control targets where practical, and 12 px standard action corners. Node depth can use a low-cost CSS treatment distinct from Coddy’s stacked hexagons. Use the proposed tokens as a starting point and test legibility in light, dark and forced colors. Keep loading count distinct from confirmed zero, emit meaningful status text for async results, and support reduced motion.

| Role | Proposed behavior |
| --- | --- |
| Primary | Start, Continue, Check or locally supported actions. Distinct surface and pressed state |
| Secondary | Outline, review, mode toggle, retry. Outline and hover feedback remain visible |
| Icon utilities | Existing Lucide family, consistent size and stroke, accessible names, optional tooltips |
| Status | Text and icon for complete, practiced, available, locked, unavailable or retry |
| Workspace | Readable instruction column, bounded code surface, visible run boundary |
