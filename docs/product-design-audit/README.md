# PeerSwap product design audit

[Open the offline design review](DESIGN_REVIEW.html) · [Current product evidence](evidence/index.html) · [Final decision](FINAL_REPORT.md)

Start with Home in each direction, then compare the Journey and the mobile layouts. Use the component screen to inspect button hierarchy, icon geometry and node materials. All mockups run locally with synthetic content.

- [Screen findings](PRODUCT_AUDIT.md) and [root causes](ROOT_CAUSE_ANALYSIS.md)
- [Existing design system](DESIGN_SYSTEM_AUDIT.md), [buttons](BUTTON_AUDIT.md) and [icons](ICON_AUDIT.md)
- [Journey graphics](JOURNEY_GRAPHICS_AUDIT.md) and [asset list](GRAPHIC_ASSET_INVENTORY.md)
- [Compare the directions](DESIGN_COMPARISON.md) and [approval gates](DESIGN_ROADMAP.md)

Run `node docs/product-design-audit/verify-prototypes.mjs` from the checkout to repeat the offline concept checks. The live evidence used the existing Learning demo Verify launcher with the audit suite registered in its disposable staged copy. `node docs/product-design-audit/run-capture.mjs` reproduces that setup from the checkout with existing dependencies.
