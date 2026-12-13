# Skills audit

This is an honest account of which requested skills were loaded and materially applied, and which were not.

| Skill | Status | How it was applied |
| --- | --- | --- |
| figma:figma-use | **Applied** | Loaded before every `use_figma` call and logged in `skillNames`. Applied its rules: 0–1 colours, a single page switch, fonts loaded before text, IDs returned, sequential writes. The auto-layout FIXED-height collapse was diagnosed and fixed with its sizing rules. |
| figma:figma-generate-design | **Applied** | Screens were assembled from the Crafted variables, text styles, Button, icon and node components (instances, not drawn boxes). Wrapper-first, section-by-section builds. |
| figma:figma-generate-library | **Applied** | Foundations were built before components. Variable scopes and `var(--ps-…)` code syntax are set on every variable. The node and button sets were laid out after combining variants. Icons use instance swap, not per-icon variants. The state ledger was kept outside the file. |
| design:design-critique | **Applied** | Used as the framework for critique cycle 1 (first impression, usability, hierarchy, consistency, accessibility) and the findings table in VISUAL_COMPARISON. |
| design:accessibility-review | **Applied** | Applied in cycle 2. WCAG 2.1 AA contrast was computed from the token values in both modes. It found the critical Dark nav defect (1.07:1). It also covered focus visibility (node focus spec), touch targets (44 px close, back and tab targets on mobile) and keyboard order (DESIGN_SYSTEM). |
| figma:figma-use-motion | **Applied, partly** | Loaded. Its easing vocabulary (public `EASE_OUT`) and timing judgement were used for prototype Smart Animate transitions (80–300 ms). No timeline keyframes were authored: the brief asked for prototype interactions, and keyframe motion would not ship to the app. |
| superpowers:verification-before-completion | **Applied** | Loaded before the final report. Every frame link and count in FINAL_REPORT was read back from Figma (collections, modes, variable counts, reactions), and every screen was re-rendered after its last fix. |
| figma:figma-spec | Not loaded | Spec content (states, keyboard order, reduced motion, token table) was written into DESIGN_SYSTEM.md by hand instead. |
| design:design-system | Not loaded | The token and component documentation follows the figma-generate-library conventions. A formal design-system audit is a reasonable follow-up. |
| impeccable | Not loaded | Not used. Its finish-review pass is recommended before implementation. |
| design-taste-frontend | Not loaded | Not used; it targets frontend code, and no code was written. |
| superpowers:brainstorming | Not loaded in this task | Divergent exploration was done through the 3-construction node study, the graphics-first gate the brief prescribes. |

## Replica and graphics skills discovered

- `replica-*` (recon, design, build, brand and others) were found. They were **not used**, because they are built to reproduce an existing product. That conflicts with the brief's rule against copying Coddy.
- `generative-illustration`, `svg-animation` and `figma:figma-shaders` were found but not needed. The node art is hand-built vector geometry in Figma.
- The `figma:generate_vector_illustration` and `generate_image` MCP tools were available and not used, to keep the assets fully original and editable.

## Connectors

- The official Figma MCP was used throughout (Education, Full seat).
- `plugin:design:figma` still needs OAuth through `/mcp` and was not required.
