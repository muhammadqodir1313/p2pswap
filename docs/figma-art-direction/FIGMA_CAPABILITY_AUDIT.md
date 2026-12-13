# Figma capability audit — updated after connection

3 December 2026. The earlier missing integration was resolved in this chat. Official authentication succeeded; one visible plan reports Starter with a Full seat. Education approval is UNKNOWN; the authenticated plan is not labeled Education. No account identifiers or sign-in details are retained.

**Native file CREATED:** [PeerSwap — Product Design V2](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT). Creation returned this actual key and URL. Subsequent reads and writes to that key succeeded. This is a new V2 file authorized by the current brief; the historical file remains unchanged.

| Capability | Actual evidence / status |
|---|---|
| Connection and authentication | AVAILABLE; whoami succeeded |
| Native read | Succeeded for fonts, pages and target properties; NOW BLOCKED by Starter MCP tool-call limit |
| File creation | AVAILABLE; V2 created in the sole returned plan's drafts |
| Editable text, frames, Auto Layout | AVAILABLE; cover and screen trees created |
| Native vectors and reusable instances | AVAILABLE; layered vector material components and nested Lucide instances |
| Components and variants | AVAILABLE; three button sets ×18 and three node sets ×20, plus shared navigation |
| Variables / scopes / aliases / code syntax | AVAILABLE; 25 variables, four text styles |
| Light/dark variable modes | BLOCKED for a second mode; addMode returned “Limited to 1 modes only” |
| Image/vector import | Native SVG vector import succeeded; raster upload not tested |
| Font availability | Manrope, IBM Plex Sans and Mono exact styles returned; candidate font use succeeded |
| Uzbek glyph rendering | Text authored; complete in-context glyph/fallback review pending |
| Screenshots | Two component previews retrieved; subsequent screen-preview requests hit Starter MCP limit |
| Native prototype wiring | Not authored or verified before visual-validation blocker |
| Remaining allowance/reset time | UNKNOWN; tool explicitly reports limit reached |
| Education status | UNKNOWN |

The second-mode failure was not retried. The builder initially accepted a two-mode request but produced Light only; a targeted read caught it. A brief sanitized tool-feedback report was sent as directed by the Figma skill. No code, account data or source content was included. Automatic dark-mode switching is NOT delivered.

The screenshot limit was diagnosed with whoami and one bounded confirmation; there is no polling loop. No alternate account, hidden endpoint, browser automation, use_figma screenshot workaround or paid upgrade was used. Native authoring is paused because unseen visual mutations cannot satisfy the brief's review gate. [Official limits](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/).

Current bottleneck is quota/mode entitlement, not an uninstalled plugin. Do not repeat the earlier install blocker.
