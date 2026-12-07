# Known limitations

| # | Limitation | Impact | Suggested action |
| ---: | --- | --- | --- |
| 1 | Journey node and glyph art is SVG-based with **hard-coded material colours**, not bound to variables | Dark mode keeps light-stone nodes and dark glyphs (see `05c` Dark specimen: the Available node glares, and the sheet glyph is low-contrast) | Before implementation, define node material tokens (glaze, facet light and dark, edge) per mode, or build nodes in CSS/SVG with token-driven colours |
| 2 | Available node face vs canvas is 1.06:1; Locked glaze is 1.6:1 | The shape is read through its extruded facets and label, but WCAG 1.4.11 is not formally demonstrated | Measure the darkest facet in implementation. If below 3:1, add a `border/control` hairline to the Available face. |
| 3 | **The founder's Coddy screenshot is not in the repository** | Comparison uses the recorded measurements only, not a side-by-side | Add the screenshot to `docs/` (gitignored evidence) for the next review |
| 4 | The button family has a trailing icon only | Back actions need a custom link (Workspace) or must hide the icon (Discover) | Add an `Icon position = Leading | Trailing` property in a follow-up foundation task |
| 5 | The Map fade gradient on mobile is a hard-coded light colour | Hidden in the Dark specimen | Rebuild with a canvas-bound fill when implementing |
| 6 | The Workspace trace table is a **proposed** interaction | It does not exist in the app today; the real lesson activity is text only | Founder decision; implement only after approval and without awarding XP or mastery |
| 7 | Python execution is not available | The Workspace shows Run disabled and an explicit unavailable panel | This is current status, not permanent; the runner qualification task decides when it changes |
| 8 | No error-state screen was designed | `semantic/danger` is reserved but unused | Cover in a full-product design task |
| 9 | Reduced motion cannot be represented in a Figma prototype | Documented as an implementation rule in DESIGN_SYSTEM | Verify in code with `prefers-reduced-motion` |
| 10 | Not verified on devices or with screen readers | Figma only | Device, VoiceOver/NVDA and 200% zoom checks in implementation |
| 11 | Onest, Instrument Serif and JetBrains Mono are not the app font (Arial today) | Font adoption changes bundle and licensing (all three are SIL OFL) | Founder decision |
| 12 | The `plugin:design:figma` connector still needs OAuth | Unused; the official Figma MCP was used throughout | None needed |
| 13 | Evidence PNGs are 1440 px or 1100 px renders from `get_screenshot` | Fine detail is best reviewed in Figma itself | Open the frame links in FINAL_REPORT |
| 14 | Screens beyond the four in scope (chats, calendar, profile, onboarding, admin) were not redesigned | — | A later full-product design task, after approval |
