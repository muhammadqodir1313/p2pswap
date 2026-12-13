# Button affordance audit

Home already has a strong lime primary action. Flat text links on activity panels are much quieter. Discover stacks a bordered profile action and a lime chat action at the foot of each tall card. Profile adds a solid save beside subtle editing controls. Learning's 44 px raised control is materially different from the shared CVA button, whose default, small and large sizes are 36, 32 and 40 px before local overrides. The issue is an inconsistent relationship between priority and appearance.

| State | Proposed specification |
| --- | --- |
| Primary | One dominant action per decision group, with explicit verb, filled surface, 44 px touch target and consistent action glyph on the trailing edge. A short press translation may be used where depth has meaning. |
| Secondary and tertiary | Secondary uses a quieter border. Tertiary is for disclosure and reversals, with enough hit area and an underline when acting as an inline link. |
| Destructive | Use a dedicated semantic danger pair and confirm meaningful irreversible actions. Leave neutral Cancel visible. |
| Focus and hover | Reserve a visible contrast-tested focus ring. Hover can strengthen edge or fill. Active displacement remains subtle and reduced-motion aware. |
| Disabled and loading | Disabled action stays readable with a reason nearby when necessary. Loading keeps width, visible verb and busy semantics. A muted color alone cannot explain a permission gate. |

[Live component concepts](DESIGN_REVIEW.html) · [Chrome button and icon plate](evidence/concepts/c-desktop-components.png) · [Current Discover buttons](evidence/current/discover-results.png) · [Current Learning feedback](evidence/current/feedback.png)
