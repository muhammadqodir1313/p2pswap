# Visual QA

The original Chrome capture showed the objective panel inserted between lesson nodes 1 and 2. Moving selection changed the layout. [Before and after](evidence/compare.html)

| Cycle | Observed issue | Correction and example |
| --- | --- | --- |
| 1 | The inline preview expanded the path and shifted subsequent nodes. | Used a top-layer preview with only title, type and one action. [First compact preview](evidence/cycle-1.png) |
| 2 | Chapter accents rendered alike, and the mobile preview covered the next node. | Fixed inherited chapter colors, softened the dot field, strengthened the project shell and put the mobile preview above the node when space permits. [Early mobile treatment](evidence/cycle-2.png) |
| 3 | At narrow widths the card still used space near the module controls. | Reduced mobile card spacing while retaining a 44px action. Verified tapping the next node and flipping below at the upper viewport edge. [Final mobile](evidence/mobile-preview.png) · [Edge fallback](evidence/mobile-edge.png) |

Installed Chrome exercised 320, 390, 768, 1024, 1440 and 1920 px. The evidence includes light, dark, mobile, English, Uzbek, current, locked, available project and reduced-motion states. Founder acceptance remains pending.
