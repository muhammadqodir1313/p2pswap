import fs from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const docs={};
docs['README.md']=`# PeerSwap — Figma Art Direction

Research and native-authoring preparation · 3 December 2026 · Founder approval PENDING.

**NATIVE FIGMA DESIGN: BLOCKED.** The active session exposes no Figma tools. Official integration discovery returned Figma as available but not installed for this session. Cached skill files do not establish an authenticated connection. No native file, frame, component, variable or prototype was created. This folder is a planning deliverable, not an alternative Design Studio.

The requested name remains **PeerSwap — Product Design V2**. There is no verified URL for that file. The historical file khx9TrLSUaulF7A70LVTeU is not evidence that V2 exists or is currently accessible.

Start with [FIGMA_SETUP.md](FIGMA_SETUP.md), then [FINAL_REPORT.md](FINAL_REPORT.md). The three ART_DIRECTION documents are construction briefs for unapproved concepts. VISUAL_FOUNDATIONS, BUTTON_CONCEPTS, ICON_CONCEPTS and JOURNEY_GRAPHICS specify the first bounded authoring batch. No rendered concepts are included because the native-design gate is closed.

Research uses current official documentation plus explicitly dated local historical evidence. No competitor artwork, font binaries, cookies, credentials or private account data is included. Application source, Firebase and old design files are preserved. Only this documentation directory and the root review archive are authorized outputs.

Review archive: ../../figma-art-direction.zip. It supplements the future native deliverable; this version contains research/specifications only. See evidence/archive-manifest.json for the exact contents and exclusions.
`;
docs['FIGMA_CAPABILITY_AUDIT.md']=`# Figma capability audit

Audit date: 3 December 2026. Scope: this Codex session, local configuration headings and the official integration catalog. No credentials, browser sessions or tokens were inspected.

| Capability | Observed result | Meaning |
|---|---|---|
| Official Figma integration | Discoverable; installed=false | User must install/connect it in Codex |
| Active Figma tools | Zero tools with Figma names in current tool inventory | Native actions cannot be invoked |
| Local MCP configuration | No Figma server heading or endpoint found | No locally configured Figma connection was demonstrated |
| Cached plugin package | figma/25.0.0 exists | Cached files are not connection/authentication evidence |
| Authentication / whoami | Unavailable | Account identity, teams and seats not verified |
| Existing file read | BLOCKED in this session | No metadata or content inspection performed |
| Native file creation | BLOCKED | V2 was not created |
| Native nodes / text / vectors | BLOCKED | No edits or native asset imports |
| Components / variants | BLOCKED | No component inventory exists yet |
| Variables / styles / Auto Layout | BLOCKED | Specifications only |
| Screenshot / preview retrieval | BLOCKED | No native rendered output to assess |
| Prototype connections | BLOCKED | No native prototype |
| Education approval | UNKNOWN | An application does not prove approval |
| Remaining usage / AI credit balance | UNKNOWN | No authenticated usage response available |

Official documentation describes use_figma as creating/editing pages, frames, components, variants, variables and styles, and upload_assets as the image/SVG import tool. Those advertised capabilities do not establish this account's permission. [Official tools](https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/).

Required post-connection proof: authenticated identity/plan summary without storing personal identifiers; actual schemas for creation, read, write, asset import and screenshots; correct team/draft destination; permission to edit V2; successful small native frame/text/component/variable/Auto Layout test and screenshot. Verify prototype support separately from canvas editing. Do not infer writing from metadata access.

No Figma requests were attempted; this is a missing-connection blocker, not a demonstrated quota exhaustion. The November quota story must not be reused as a diagnosis of the December session.
`;
docs['FIGMA_SETUP.md']=`# Approved Figma setup

**Required user action:** In Codex, open Plugins, find Figma, choose Install Figma, then complete Figma sign-in and Allow access. Return to this chat after the connection is confirmed. If it is installed elsewhere, enable/connect it for this Codex session rather than adding duplicate unofficial servers. [Official Codex setup](https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/#codex).

Figma's documented CLI alternative is codex mcp add figma --url https://mcp.figma.com/mcp followed by its authorization flow. Prefer the app plugin here. Neither alternative was executed or configured by this task. No personal access token is requested.

Once connected:

1. Discover actual tools and current skill package; inspect identity/plan/seat. Keep account details out of reports.
2. Verify Education status and current read allowance. Do not buy a plan, activate credits or change permissions.
3. Inspect permitted team/project choices. Resolve any required destination choice before file creation.
4. Check whether PeerSwap — Product Design V2 already exists in that destination to avoid duplication; otherwise create exactly that name using the official file tool.
5. Inspect minimal metadata, then test native text, vector, Auto Layout, component variants, variables and screenshot retrieval within the new file. Check prototype setters separately.
6. If only read tools appear, inspect accessible references and stop native creation. If a write returns permission/quota failure, record it and stop the affected stream; do not bypass it.

Page organization is conditional on the verified plan. If a three-page limit applies, use **00 — Brief & References**, **01 — Concepts & Golden Screens**, **02 — Foundations & Founder Review**, with clearly named sections covering all eleven requested topics. If more pages are confirmed, the brief's suggested separate pages may be used. Do not assume Education approval lifts a page limit.

The historical design file remains unchanged. Its URL is historical context only: https://www.figma.com/design/khx9TrLSUaulF7A70LVTeU . Do not reuse it as the URL of V2.
`;
docs['EXISTING_DESIGN_REVIEW.md']=`# Existing design review

## Evidence inspected

| Source | What was verified / reused |
|---|---|
| PeerSwap-Design-Studio/reports/FINAL_REPORT.md, external Nov 18 workspace | Static 30-document studio; explicitly not native Figma; historical QA is not V2 acceptance |
| docs/product-design-audit/FINAL_REPORT.md, ROOT_CAUSE_ANALYSIS.md, BUTTON_AUDIT.md, ICON_AUDIT.md | Cross-feature styling inconsistency, repeated shallow lesson plates, unresolved founder approval |
| docs/product-design-audit/evidence/current/journey-detail.png | Actual saved current screenshot visually inspected: large header/setup area, rectangular lesson face, weak depth separation |
| docs/product-design-audit/evidence/concepts/c-desktop-journey.png | Prior hybrid screenshot visually inspected; simple polygon tokens still lack differentiated materials; not accepted or newly created |
| docs/learning-rebuild/PYTHON_COURSE_REPORT.md | 20 lessons, five modules; formative examples do not execute draft code |
| docs/learning-interactive/FINAL_REPORT.md | Local practice/recovery; runner, trusted grading and Python mastery remain blocked in the historical report |
| docs/journey-polish/FINAL_REPORT.md, POPOVER_REPORT.md | Compact anchored preview, no map displacement, founder visual acceptance pending |
| docs/coddy-reference-audit/JOURNEY_SPEC.md | Stagger, chapter breaks and contextual preview observed; some historical interactions unverified |
| docs/coddy-full-exploration/LEARNING_JOURNEY.md | Later authorized flow observations; not proof of current Coddy UI |
| src/design-tokens.css, PythonJourney.tsx, expanded/python.ts | Current source confirms brand colors, five module identities, 20 lesson identities and py-combine project prerequisite |

No journey-visual-replica report or separately attached founder Coddy screenshot was found in the searched checkout/attachment image inventory. The supplied brief describes the desired reference, but the actual image could not be directly measured. Older reports also disclose that missing screenshot. No fresh authenticated competitor or PeerSwap account inspection occurred.

## Keep, change, retire

Keep: PeerSwap identity; teach/learn pairing; black/lime/white; consent; unavailable states; Python curriculum IDs; separate current and selected nodes; compact preview; outline alternative; local-practice wording. Preserve the old files as historical evidence.

Change: repeated generic book glyphs; one node silhouette for every activity; hard-to-scan header controls; inconsistent button size/depth; oversized introductory text before the next activity; feature-specific competing token layers. The prior hybrid direction is a hypothesis, not an approved template.

Retire from the new exploration: static screenshots used as whole editable screens, generic raised rounded rectangles as the final graphic language, invented metrics/rewards, a large permanently open lesson-description panel, and more route reconstruction before approval.

The observed artifact is historical; the source was read for semantic compatibility, not executed against live progress. No current visual/functional regression verdict is asserted.
`;
docs['SKILLS_AUDIT.md']=`# Installed skills audit

Paths were checked on disk, not inferred from the stale catalog. The former figma/20.0.0 path is missing; the cached package is now 25.0.0. Cache presence does not mean the official integration is installed in this session.

| Skill / canonical path | Relevant instruction | Use and artifact | Verification |
|---|---|---|---|
| replica-design — C:/Users/farho/.codex/skills/replica-design/SKILL.md | Role tokens; original assets; state specs; contrast pairs | Materially applied to VISUAL_FOUNDATIONS, BUTTON_CONCEPTS, ICON_CONCEPTS and token candidate JSON | Bundled contrast.py read before execution; reports in evidence |
| ecc:accessibility — C:/Users/farho/.codex/plugins/cache/ecc/ecc/2.2.3/skills/accessibility/SKILL.md | Contrast, target size, focus, non-color semantics | Materially applied to preview/focus/mobile specifications and VISUAL_QA | Static pair calculations only; native/browser validation blocked |
| figma:figma-use — C:/Users/farho/.codex/plugins/cache/openai-curated-remote/figma/25.0.0/skills/figma-use/SKILL.md | Native API/Auto Layout; verified fonts; no unsupported bypass | Inspected for capability/setup plan; not executed | No use_figma tool exposed |
| figma:figma-create-new-file — same package /figma-create-new-file/SKILL.md | Resolve plan and editor type before creation | Inspected for destination gate; not executed | No whoami/create_new_file tool exposed |
| ecc:frontend-design-direction — C:/Users/farho/.codex/plugins/cache/ecc/ecc/2.2.3/skills/frontend-design-direction/SKILL.md | Product purpose, audience, evidence and rendered finish gate | Inspected; not claimed as completed workflow | Rendered finish gate cannot pass without designs |
| ecc:design-system — same ECC package /design-system/SKILL.md | Role/consistency audit and restrained effects | Inspected; no complete design-system generation | HTML output and post-approval system work excluded |
| replica-recon — C:/Users/farho/.codex/skills/replica-recon/SKILL.md | Public/authorized sources; do not copy assets | Inspected; existing research reused, no new recon project | Source table separates observations and inference |
| replica-brand — same user skill root /replica-brand/SKILL.md | Original identity instead of competitor trade dress | Inspected; renaming workflow not applicable | PeerSwap identity retained |
| replica-design, awesome-design-md, design-taste-frontend | Actual SKILL.md files read | Last two not applied: generic reference snapshots / HTML asset workflow conflict with native-first scope | No HTML studio or skill asset scripts created/executed |

replica-diff and replica-architect paths were discovered but not applied: this is neither implementation parity nor architecture work. Dedicated typography/icon/game-UI/3D skill names were not found in the user skill-name scan. kinetic-typography and color-motion are animation skills, not substitutes for type licensing or static graphical craft. Figma 3D skill files exist in the cached package but no 3D tool capability was established. No additional skills, libraries or software were installed.

Scope overrides implementation steps in replica-design: no Tailwind mapping, primitives, React, /design route or deployment. Only token and component planning portions apply. No subagents or unreviewed scripts were run. Utilization is PARTIAL overall because native design and rendered validation are blocked, even though the scoped planning guidance was applied.
`;
docs['REFERENCE_RESEARCH.md']=`# Reference research

3 December 2026. Public official pages were read; historical authenticated research was reused with its caveats. No new competitor login or progress change. No proprietary asset was copied into this deliverable.

| Reference / source | Observation | PeerSwap decision (inference) | Do not adopt |
|---|---|---|---|
| [Coddy Python](https://coddy.tech/landing/python), local coddy-reference-audit/JOURNEY_SPEC.md and coddy-full-exploration/LEARNING_JOURNEY.md | Public coding-course context; historical staggered lesson map and contextual continuation. Earlier measurements: 56×41 faces, ~60 lateral offset, ~100 cadence, not current universal rules | Original layered objects and an obvious next step. Need founder image for direct geometry comparison | Their hexagon contour, exact palette, illustrations, syllabus, rewards or unlock behavior |
| [Duolingo design explanation](https://blog.duolingo.com/new-duolingo-home-screen-design/) | Guided path addresses learner uncertainty; practice integrated into progression | One recommended next activity, separate selection cursor | Mascot, currency, streak pressure, fabricated rewards or its curriculum logic |
| [Brilliant](https://brilliant.org/) | Current public page centers a shared visual interactive learning canvas | Clear concept/action relation; graphics support comprehension | Assuming previous Brilliant layouts remain current; introducing a tutor or runner into PeerSwap |
| [Linear redesign](https://linear.app/now/how-we-redesigned-the-linear-ui) | Team describes reducing noise and improving hierarchy across sidebar, tabs, headers and panels | One disciplined shell; tighten setup before the Journey | Copying Linear's brand, tiny low-contrast text, issue-tracker density |
| [Notion Calendar](https://www.notion.com/product/calendar) | Public time-management presentation emphasizes at-a-glance scheduling | Time/context hierarchy for later Core consistency | Implying PeerSwap has integrations or booking capabilities not verified |
| [Discord message requests](https://support.discord.com/hc/en-us/articles/7924992471191-Message-Requests) | Separate request review before main messaging | Preserve explicit consent state and withheld composer | Importing voice/server features, presence or social notification density |
| [GitHub profile](https://docs.github.com/en/account-and-profile/concepts/personal-profile) | Identity and shared work organized into profile elements | Real teach/learn identity and existing evidence before decorative metrics | Contributions/achievements fabricated for visual interest |

Strategic hypothesis: borrow orientation from educational paths and discipline from professional tools. PeerSwap owns its exchange motif, typographic rhythm, original node silhouette and restrained lime use. This is selective design research, not hands-on certification of every product. No broad visual score was assigned from marketing pages.

Missing reference: the original founder-supplied Coddy Journey screenshot. Locate or obtain it before native visual comparison; do not silently substitute a historical HTML concept as that image.
`;
docs['ART_DIRECTION_A.md']=`# A — Precision

**PARTIAL: construction brief, not rendered design.**

Audience: an adult learner alternating between Python practice and skill exchange. Job: identify the next meaningful activity with minimum setup. Memorable detail: precision-cut technical modules whose face engravings show the activity, with a thin continuous route rather than a decorative game board.

Desktop 1440×900: 216px restrained sidebar, 64px header, 32px content gutters. Compact Python/course breadcrumb above a 32/40 chapter heading. Segmented five-chapter progress occupies one row. Main route occupies a 600px-wide central column with shallow left/right offsets (±56px); a 240px course-outline rail on the right is factual navigation rather than metrics. Node preview anchors on the open side of the selected module, not in a permanent card wall. First meaningful current node and its primary action must be visible at initial zoom.

Geometry: asymmetric chamfered technical module, 80×64 artwork on a 96×88 hit area; 4px visible side plane, recessed 52×36 face, one upper-left highlight. No pseudo-random circuitry. Core buttons 44px high, 8px radius, 1px clear border, no persistent raised edge; learning CTA 48px and 2px physical edge maximum. IBM Plex Sans candidate for UI, Plex Mono for code. Dense metadata 13/18, never illegible micro labels.

Light: cool paper and white, ink text, dark green text accents; lime only primary/current fill. Dark: near-black neutral shell, elevated graphite content and lime current face. Blue information is semantic, not a second brand.

Mobile 390×844: replace rail with a compact outline trigger; chapter/header stack height ≤170px; path offsets ±36px; 72×60 art and ≥88px vertical cadence; 64px bottom dock plus safe area. One-line compact preview title may become two lines; anchored panel max 358px wide and 184px high. Preserve closed state and current-node visibility.

Strength: high scanning clarity and cross-product credibility. Weakness: can underdeliver the founder's desired educational richness. Reject if the learning surface still reads as an operations timeline. No founder decision yet.
`;
docs['ART_DIRECTION_B.md']=`# B — Playful Mastery

**PARTIAL: construction brief. The name describes ambition, not awarded mastery.**

Job: make deliberate practice inviting without inventing economic incentives. Memorable detail: original soft tokens with an inset enamel face and integrated subject symbols, as physical learning instruments rather than cartoon prizes.

Desktop: 200px quiet sidebar, 64px header; 1040px content max. A 180px chapter introduction sits beside the start of the map, then gives way to a broad open stage. The curved route uses wider offsets (±108px), 128px cadence and larger 96×76 tokens. One real chapter landmark at a module boundary; no confetti, treasure or fake branching. Five progress segments are compact and explicitly count locally practiced lessons. Compact preview opens near the token, never replaces the map with explanation text.

Material: soft octagonal/capsule-like superellipse, broad 6px edge, inset ceramic face, directional contact shadow. Off-center notch links the drawing to an original exchange motif. Theory uses paired page planes; quiz a question tile; code an inset terminal; practice a loop; project an assembled folio. Restrained cyan/amber are activity accents, not completion claims. No shiny reflections on every surface.

Buttons: 48px tactile Learning CTA, 16px radius, 4px lower edge; 44px professional Core secondary, 12px radius, flat edge. Manrope candidate with medium labels and slightly generous 16/24 body. Avoid oversized rounded display text throughout the app.

Light: warm paper, cream-white token faces, dark ink and original lime. Dark: deep neutral green-black, graphite faces and controlled pale accents; no lime haze. Completed practice uses a small check plus text, never a trophy. Verified mastery is a separate future authenticated state, absent from this Python example.

Mobile: independent single-column composition with 80×66 art and ±48px offsets; no right rail or scrolling horizontal desktop canvas. One factual chapter line; selected preview is anchored and can flip above/below, with bottom-dock clearance. Touch target ≥48px. Prohibit looping bobbing and reduced-motion state ambiguity.

Strength: strongest engagement/craft exploration. Weakness: highest original-asset effort; risks an overly juvenile Core or visual noise. Founder should judge at actual node size, not only enlarged art. No approval or verified mastery inferred.
`;
docs['ART_DIRECTION_C.md']=`# C — PeerSwap Hybrid

**PARTIAL: recommended hypothesis; founder approval PENDING.**

One professional exchange shell, with richer physical vocabulary only where Learning benefits. Memorable detail: a pair of offset bevels evokes giving and receiving, repeated in original polygonal node construction and understated selection marks.

Desktop: 224px shell, 64px header, 32px gutters; main content max 1120px. Header: Python, chapter title, local practice count and five segmented chapter markers. One existing outline affordance, no extra mode controls. An open paper/graphite map takes the main 760px region; factual course context sits in a narrow supporting area, without permanent selected-lesson prose. Route bends ±80px around nodes at ~112px cadence; anchors are generated from real lesson identity order, not arbitrary art positions.

Nodes: sculpted asymmetric polygon, 88×68 artwork on a 96×88 interaction region. Two independently colored side faces (6px total depth), 1.5px bevel and an inset face keep the current/available/practiced states in one material family. Project silhouette uses a broader folio profile, not a treasure chest. Main path 4px, completed-practice segment 4px with state labels; dotted branches only if a real optional activity relationship exists. With current linear Python data, no educational branch is invented.

Shared Manrope UI candidate, Plex Mono code; 32/40 heading, 20/28 section, 16/24 body, 14/20 labels, 12/18 metadata. Core button 44px/12px radius/border; Learning primary 48px/12px/2px lower edge. Icon placement and label weight shared. Lime #C6F432 remains the filled primary; dark green ink makes light-theme accent text readable.

Mobile: 390×844, 16px horizontal padding, 56px topbar and 64px bottom navigation plus safe area. Compress supporting context into factual text, not carousel cards. 76×60 artwork; curve offsets ±40px and 100–112px cadence. Preview max 358px, flips/clamps rather than moving nodes, and never sits underneath navigation.

Recommended Core consistency check: **Discover**, because the audit found that slogans, setup and filter panels delay real results. Use shared shell, compact filter row and teach/learn profile facts, with no fake match score or live presence. Same buttons and typography; remove Learning bevels and materials from ordinary profile cards. Demonstrate sample data as such in review annotations, not fake production proof.

Strength: credible bridge between the founder's graphical expectations and professional collaboration. Weakness: maintaining consistent tokens across two material densities requires strict limits. Selection remains the founder's explicit subsequent decision, after native renders and refinements.
`;
docs['VISUAL_FOUNDATIONS.md']=`# Candidate visual foundations

Status PARTIAL. Values are proposed specifications and contrast-tested pairs, not Figma variables or approved design tokens. Production tokens remain unchanged.

| Role | A Precision | B Playful Mastery | C Hybrid |
|---|---|---|---|
| Brand | #C6F432 | #C6F432 | #C6F432 |
| Ink | #0B0B0C | #0B0B0C | #0B0B0C |
| Light background | #F4F5F7 | #F7F5EF | #F5F6F0 |
| Light surface / raised | #FFFFFF / #FFFFFF | #FFFEFA / #FFFFFF | #FFFFFF / #FFFFFF |
| Dark background | #0B0B0C | #111410 | #0B0F0D |
| Dark surface / raised | #191B1E / #25282C | #1C211B / #293028 | #18201B / #26312A |
| Light text / muted | #17201B / #526057 | same | same |
| Dark text / muted | #F4F7F2 / #B8C3BB | same | same |
| Light border / control | #D8DDD7 / #727C74 | same | same |
| Dark border / control | #3D4A41 / #87988A | same | same |
| Light accent text / focus | #34520D / #34520D | same | same |
| Dark accent text / focus | #C6F432 / #C6F432 | same | same |
| Success light / dark | #17603B / #6EE7B7 | same | same |
| Warning light / dark | #854D0E / #FBBF24 | same | same |
| Error light / dark | #B42318 / #FDA4AF | same | same |
| Information light / dark | #175CD3 / #93C5FD | same | same |
| Secondary art accents | steel blue; neutral side faces | pale cyan, muted apricot | forest and warm pale stone |

Lime is retained, but never used as small text on white or as the only control boundary on a pale surface. Put ink labels on lime and give its edge a dark keyline where needed. Quiet divider borders are not relied upon to identify controls. Candidate JSON includes every tested text/control/focus pair; asset highlights still need native contrast inspection after composition.

## Typography

A: IBM Plex Sans 400/500/600; B and C: Manrope 400/500/600/700. All use IBM Plex Mono 400/500 for code and stable numeric specimens. [IBM Plex license](https://github.com/IBM/plex/blob/master/LICENSE.txt), [Manrope OFL](https://github.com/google/fonts/blob/main/ofl/manrope/OFL.txt), [Manrope metadata](https://github.com/google/fonts/blob/main/ofl/manrope/METADATA.pb). These official sources identify open font licensing; Manrope metadata includes Latin/Latin-ext. No font files were downloaded or bundled.

Exact Uzbek glyph coverage and available Figma styles remain UNVERIFIED. Before selection, list actual fonts in Figma, inspect glyph/fallback behavior and licensing for the exact installed binary. Test Oʻ, Gʻ (U+02BB), O‘, G‘ (U+2018), oʻ, gʻ, apostrophe U+02BC/U+2019, q, h, sh, ch, ng, English punctuation, 0123456789 and code ligature ambiguity. Subset declarations alone do not prove every codepoint. Do not substitute emoji or silently fall back for missing glyphs.

Candidate scale: page 32/40 600; chapter 24/32 600; section 20/28 600; body 16/24 400; control 14/20 600; metadata 12/18 500; code 14/22 400. Desktop-only selected titles may reach 36/44; no generic 64px authenticated-page headings. Uzbek specimen: “O‘zgaruvchilar va qayta tayinlash”; EN: “Variables and reassignment”. Navigation: “Ko‘nikma almashish / Skill exchange”. Controls: “Davom etish / Continue”, “Javobni tekshirish / Check answer”, “Qayta urinish / Retry”. Measure those in context; reserve expansion width rather than squeezing text.

Spacing: 4,8,12,16,24,32,48. Core radii A 8/12, B 12/20, C 12/16; token illustration shape is not a UI border-radius token. Elevation: level 0 flush; level 1 subtle 0,2,8 shadow; overlay 0,8,24 with ≤16% neutral opacity. Learning side planes are geometry, not a giant UI shadow. Focus: 2px solid contrasting ring with 2px offset; current-node halo distinct from keyboard focus. Motion plan: 120ms hover/press, 180ms preview opacity; no layout displacement. Reduced motion removes translation and animated route progress, while state text and focus remain.
`;
docs['BUTTON_CONCEPTS.md']=`# Three button-family briefs

PARTIAL — no native components or rendered button comparisons exist. Each family must be constructed as an editable component set after connection. Do not multiply every role × state × icon into redundant masters; use label properties, icon swaps and boolean slots alongside necessary variants.

| Family | Geometry and material | State changes | Risk |
|---|---|---|---|
| A / Precision edge | 44px high, 8px corners, 1px keyline, ink label 14/20 semibold; flat Core, 2px learning edge | Hover: slight fill/border shift; pressed: inset/keyline, no excessive travel | Can feel too neutral if the glyph and spacing lack care |
| B / Tactile enamel | 48px Learning face, 16px corners, 4px lower edge and restrained top highlight; flat 44px Core sibling | Hover: face lift 1px; pressed: face descends 3px while target stays fixed; disabled: no lift | Never apply 4px depth to every navigation action |
| C / Shared instrument | 44px Core and 48px Learning, shared 12px corner/label/icon spacing; Learning 2px physical edge only | Hover: stronger edge; pressed: 1px face travel; reduced motion uses immediate color/border change | Material discipline needed across Core and Learning |

All: horizontal padding 16px, label-icon gap 8px, 20px trailing action glyph, fixed optical icon box. Icon-only 44×44 minimum (48×48 mobile preference), with name and tooltip. No shrinking the target with a shrinking icon. Minimum label container fits the actual Uzbek string; Auto Layout hugs text and permits measured wider variants.

## Required role/state specimen matrix — repeat for A, B and C

| Role | Representative label | Visual rule / semantic boundary |
|---|---|---|
| Primary | Hamkor topish / Find partner | One dominant action per group; ink on lime |
| Secondary | Kurs mazmuni / Course outline | Surface + visible keyline; same baseline |
| Tertiary | Bekor qilish / Cancel | Quiet filled hit region on hover; text alone is not the hit target |
| Icon button | Close preview | Visible bounded hit region, clear close glyph |
| Navigation | O‘rganish / Learn | Persistent selected rail/shape plus label; not an oversized CTA |
| Start | Darsni boshlash / Start lesson | Existing lesson link, not fake execution |
| Continue | Davom etish / Continue | Reuses primary geometry |
| Run Code | Kodni ishga tushirish / Run code | Unavailable in Python concept; adjacent concise explanation, no enabled play action |
| Check Answer | Javobni tekshirish / Check answer | Formative check; never “verified” success |
| Hint | Yordam / Hint | Secondary emphasis, no invented credit price |
| Retry | Qayta urinish / Retry | Clear recovery action, no lost-progress implication |
| Disabled | Python execution unavailable | Defined disabled colors, no hover/press; reason outside control |
| Loading | Tekshirilmoqda / Checking… | Keeps label/width; busy semantics; no spinner-only action |

For each role show default, hover, pressed and focus-visible side by side. Disabled/loading are separate availability states, not substitutes for pointer/focus states. Proposed property axes: Family, Role, Size, Interaction(Default/Hover/Pressed/Focus), Availability(Ready/Disabled/Loading), Theme; exact component variant plan must be checked against actual tool support and bounded to representative combinations.

Focus ring must be visible on surface AND fill; use an offset gap. Disabled states remain readable, with no automatic 40% opacity applied to text. Loading/pressed must not change outer layout width or neighboring button positions. Prototype short press only; do not implement actual Python execution.
`;
docs['ICON_CONCEPTS.md']=`# Icon strategy and representative studies

PARTIAL — construction specification, no newly drawn or imported native icons yet.

Functional family: retain the existing Lucide source where a matching semantic icon exists, with its actual license verified at import time. Use a 24-unit grid, 2px reference stroke, round caps/joins and tested optical 16/20/24 sizes. Normalize weight rather than mixing unrelated library styles. A familiar magnifier/close/calendar should not become a novelty shape. Native instances must retain accessible labels in the eventual implementation.

| Expressive study | Theory / code / project representative set | Recognition test |
|---|---|---|
| A / Engraved modules | Paired text planes; inset terminal prompt; interlocked source tiles | 24,48,80px; engraving must survive without highlights |
| B / Soft educational objects | Folded enamel page; rounded terminal insert; assembled folio | Distinct silhouette at 32 and 80px; avoid emoji appearance |
| C / Sculpted exchange facets | Opposed page bevels; angled code face; broader folio profile | Consistent light and depth at 24,48,88px; distinguish from state badge |

Each study expands only after review to quiz, practice, checkpoint, course, achievement and empty-state assets. Initial native plate needs representative three activity graphics × three art directions, not dozens of repetitive icons. Then verify all required Journey type/state specimens in JOURNEY_GRAPHICS.

No ordinary check becomes an authoritative award. Completed practice uses a small check + “Mashq qilingan / Practiced”; mastery would require separate verified evidence, label and distinct seal treatment, but is not applied to this Python preview. Lock is supplementary to a written prerequisite. Course imagery must be PeerSwap-original, not a traced Python logo or Coddy illustration. Achievement graphics remain out of the production concept until a real feature contract exists.

Build expressive artwork as named vector groups: Base, SideLeft, SideRight, Bevel, Inset, ActivityMark, StateMark. Functional controls should not inherit unnecessary isometric depth. Optical review must compare actual-size export and zoomed construction, light/dark, grayscale and defocused silhouette. Recognition and crafted quality remain untested until native output is available.
`;
docs['JOURNEY_GRAPHICS.md']=`# Original Journey graphic brief

Highest graphical priority. PARTIAL: no original artwork has yet been authored in native Figma. The founder's specific Coddy reference image is missing, so the brief's description and historical measurements are separated from directly observed evidence.

## Geometry studies

| Study | Construction target | Light/material | Not acceptable |
|---|---|---|---|
| A technical module | 80×64, asymmetrical chamfer, 4px depth, inset face and separate engraving | Crisp upper-left illumination, graphite/stone sides | A rectangle plus drop shadow with the same book on every activity |
| B soft game token | 96×76, sculptural octagonal/capsule form, 6px broad edge | Matte enamel, one soft highlight and bounded contact shadow | Plastic gloss everywhere, emoji art, treasury/rewards |
| C sculpted polygon | 88×68, original offset facets, two side faces, 6px depth, 1.5px bevel | Restrained mineral face and contrasting side planes | Tracing Coddy's hexagon, arbitrary gradient decoration |

Perspective must be consistent across all activity marks. Keep glyph plane aligned to top face; do not float a flat glyph above an unrelated shadow. Separate side thickness, bevel and contact shadow. The current face can be lime; availability is not merely less saturated lime. Display actual scale next to 2× craft inspection.

## Type versus state

| Dimension | Visual treatment | Curriculum / product constraint |
|---|---|---|
| Theory | Paired inset planes / page mark | A mode inside an existing lesson; not an extra fabricated lesson |
| Quiz | Split question/answer mark | Formative activity, not signed mastery |
| Coding | Terminal cut-in | Coding context does not enable execution |
| Practice | Return-loop mark | Device-local practice label |
| Project | Distinct broader folio silhouette | py-project is a real lesson; gate on py-combine remains |
| Current | Offset double edge + “Navbatdagi” | Recommendation and user selection are separate |
| Available | Neutral face + named activity | A later lesson is not automatically locked |
| Completed practice | Small check + text | Never uses verified badge or XP amount |
| Locked | Lock insert + written concise reason | Use only actual prerequisite; do not lock all future Python lessons |
| Chapter checkpoint | Factual chapter boundary marker | Decorative progress landmark, not an added assessment route |

A native specimen plate should show these ten examples in each material system. Verified mastery is a separate semantic reference specimen only, labeled unsupported for this Python course; never assigned to a formative completion. Do not make activity and progress two conflicting color systems.

## Real sequence

Current source expanded/python.ts has py-start (basics, print, variables, types); py-data (input, convert, arithmetic, format); py-decisions-module (compare, boolean, branch, decisions); py-collections (for, while, lists, dictionaries); py-building (functions, returns, combine, project), 20 total. Native authoring should bind display names to these real IDs. A demonstration progress fixture may mark py-basics and py-print practiced and recommend py-variables; annotate it synthetic, not real learner progress. The course project locks until py-combine is practiced, as confirmed in PythonJourney.tsx.

Curve design: cubic main path with tangent continuity at node anchor points. Completed and remaining segments share centerline; never route through text/preview. Dotted branches require real optional activity edges. No such extra branch was established for this linear Python slice; show branch geometry in a labeled graphic study only, not as a clickable fictional lesson. Chapter landmarks use existing five topic identities. Keep persistent titles off the map except chapter labels; preview holds selected title.

## Compact preview contract

Desktop: 240–280px auto-height, title max two lines, type and one Start/Continue/Review action; concise lock reason replaces action. Anchor to chosen side with 12px gap; flip on collision; clamp 16px inside viewport. Close icon has 44px hit area. Mobile: width min(358px, viewport−32px), above/below selected node, clearance from dock/safe area. Never move the path/nodes when opening. Keep separate closed, selected and edge-position variants; focus returns to invoker. Later browser implementation must verify anchors, scroll, outside click, Escape and keyboard order. Figma prototype only demonstrates intent.
`;
docs['GRAPHIC_ASSET_PLAN.md']=`# Graphic asset production plan

Gate: native authoring unavailable. No image generation, vector generation, Blender install, external service or paid credit used. No new original art files exist yet. A vector/construction brief is not reported as a finished asset.

Preferred native workflow: create one representative node per direction, validate face/side/bevel at actual size, then derive type and progress variants from named shared groups. Functional icons reuse verified licensed existing SVG sources. Original expressive vectors must be created with the actual supported Figma workflow after discovering tools/skills; do not invoke credit-using generation tools without verifying cost and authorization. Cached 25.0.0 skill routes new graphics to generation first, whereas this brief prohibits activating paid credits. If that route requires paid credits, reuse permitted existing original assets where suitable, or report the remaining asset-authoring constraint; do not silently consume credits or bypass tool rules.

If manual native vector tools are supported within the authorized workflow, keep editable paths. Original SVG artwork can be an import source, but importing it does not automatically create components, responsive constraints or application behavior. Reserve raster/rendered 3D for decorative landmarks only; primary UI, path, labels, buttons and progress remain native editable layers. Procedural or Blender 3D is optional and cannot justify installing tools or creating new services.

Bounded first batch: three node base materials, three activity marks per direction, one representative button family plate per direction, then required state specimens. Only after quality review build three desktop + three mobile Journey concepts and one Hybrid Discover consistency frame. No full route redesign or complete production component library before founder approval.

Naming: Explore/A/Node/Technical, Explore/B/Node/Enamel, Explore/C/Node/Facet; Activity=Theory/Quiz/Coding/Practice/Project; Progress=Available/Current/Practiced/Locked; keep verified reference separate. Asset manifest records owner/origin, source license, native node ID, intended size, light/dark behavior and observed render defects. No proprietary references or unlicensed font binaries in archive.
`;
docs['GOLDEN_SCREEN_REVIEW.md']=`# Golden Screen specification and review status

**NOT CREATED — native design blocked.** No design-quality rating or rendered comparison is assigned. Historical HTML concepts are not counted as new Golden Screens.

Target: three 1440×900 Journey frames, one per direction, using the same Python fixture and chapter for fair comparison. Required content: shared professional shell; Learning navigation; Python / Python bilan boshlash; 2/20 locally practiced synthetic progress; five chapter segments; py-basics and py-print practiced, py-variables current, py-types available; continuous path; later real chapters; py-project locked by py-combine. Never show all future lessons locked by default. Use actual lesson titles, no filler courses or missions.

One current-node compact preview is open; a paired closed state demonstrates no path movement. Segments count factual course practice, not verified mastery. No enabled Run Code, fake XP, rankings, live presence or Daily Missions. Distinguish prototype start-navigation from actual app access; a lesson destination is an interaction-intent frame, not a runner implementation.

| Review criterion | A target | B target | C target |
|---|---|---|---|
| First-screen task | Precise recommended lesson | Inviting tactile current token | Clear next action within professional shell |
| Composition | Structured route + outline rail | Open map with expressive landmark | Calm map + minimal supporting context |
| Material | Engraved technical face | Matte sculpted enamel | Restrained polygon facets |
| Typography | Plex Sans hierarchy | Manrope expressive but bounded | Shared Manrope with precise labels |
| Prototype affordance | Clear click target and preview | Physical face/press feedback | Learning depth; quiet Core controls |

Actual visual comparison, node/text bounds, optical alignment and reference craftsmanship remain pending. Native output must be reviewed at 100%, not only scaled contact sheets. Approve neither direction nor “professional quality” based on the presence of this checklist.
`;
docs['MOBILE_REVIEW.md']=`# Mobile concepts and review status

**PARTIAL — specification only; three 390×844 native frames not created.**

Independent layout, not reduced desktop: topbar 56px; horizontal gutter 16px; bottom navigation 64px plus safe area; at least 16px content clearance above dock. Prioritize Learn/current chapter and the next action. Existing functional navigation destinations only; no newly invented “Rewards” tab. If a destination belongs in overflow, expose it through a labeled More action consistent with current product navigation.

A uses a narrow technical route; B a wider sculptural route; C a controlled polygon route. See direction briefs for artwork dimensions and lateral offsets. Preview follows selected node, flips/clamps within 16px, and never moves other nodes. A long Uzbek title gets two readable lines, not a smaller type size. Action remains a 44–48px target with unwrapped label; if necessary preview widens or action takes its own row. No horizontal Journey panning is necessary for primary progression.

Acceptance still required: 390×844 light/dark, actual Uzbek/English strings, top/bottom edge preview positions, one-hand target spacing, closed/open consistency, node recognition at actual size, visible current state independent of color, readable metadata, keyboard/prototype focus intent. Later browser checks must cover 320px, zoom, keyboard, safe-area behavior, reduced motion and screen reader; static Figma cannot certify those.

No mobile screenshot, native prototype test or device usability claim is supplied in this blocked phase.
`;
docs['VISUAL_QA.md']=`# Visual QA

Native render gate: **BLOCKED**. This report separates historical observation, measured planning checks and required future validation.

Performed: visually inspected the saved current Journey detail and prior Hybrid desktop concept; reviewed their composition, node depth, button hierarchy and persistent setup area. Read current source IDs/tokens and historical behavior reports. Calculated explicit candidate color pairs with the reviewed replica-design contrast checker. These checks cannot pass typography, composition, native editability, interaction or mobile usability.

## Two required refinement cycles — NOT EXECUTED

Cycle 1 starts only after initial native A/B/C desktop/mobile renders exist. Capture before frame links and PNGs; correct composition, text hierarchy, button geometry, wrapping and spacing. Keep the same realistic Python content and record visible defects with coordinates/node IDs. Capture after; do not rename unchanged output as an iteration.

Cycle 2 uses cycle-1 output as its before evidence. Refine functional glyph optical weight, expressive activity silhouettes, top/side/bevel consistency, current/practiced distinction, curve tangency, chapter transitions and mobile preview collision handling. Record the specific visible improvements and remaining weaknesses, then capture after. Two planning documents do not satisfy two rendered improvement cycles.

For each direction inspect hierarchy, typography, color balance, alignment, composition, affordance, recognition, depth/material, learning engagement, brand coherence, professionalism, mobile usability, accessibility and originality. Use observed defects rather than inflated numeric scores. Founder judges the rendered comparison; passing token ratios alone is not acceptance.

Native checks pending: frame bounds, text overflows, font fallback, actual glyph support, Auto Layout/constraints, instance consistency, light/dark mappings, press/focus variants, touch targets, preview no-displacement, prototype links and export appearance. Browser checks remain a later authorized implementation phase. No complete WCAG claim.
`;
docs['COST_AND_USAGE.md']=`# Cost and usage controls

Observed this task: zero Figma calls, zero Figma writes, zero generated-image/vector requests, zero paid service activations, zero installations and zero purchases. Official integration discovery and public web research were used; their underlying account token cost is not visible here. No exact currency saving is claimed.

The current official limits page lists View/Collab access up to 20 reads/month, Professional Full/Dev up to 200/day and 10/minute, and Education at the same 200/day and 10/minute allowance. Selected writes/identity tools are exempt from read limits. Image/vector generation and Make prompts may use AI credits. These are documented plan rules, not the founder's remaining balance or confirmed Education status. [Official rate limits and credits](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/), checked 3 December 2026. The previous 6/month historical figure is not used as a current entitlement.

Account plan, seat, Education approval and credit balance are UNKNOWN until authenticated inspection. Do not upgrade to solve the blocker. Prefer the official connection flow and non-generative editable primitives when supported. Avoid billable tools unless explicitly approved after showing the actual operation and visible cost.

Bounded native scope: three material/control concept plates, three desktop and three mobile Journey concepts, one Core Discover frame for the recommended hypothesis, and only representative prototype states. Batch safe related edits; reuse components; retrieve narrow metadata and one relevant screenshot rather than repeatedly fetching entire files. Two real visual refinement cycles are required; no dozens of cosmetic near-duplicates. Stop for founder review after the bounded scope is complete.
`;
docs['DESIGN_COMPARISON.md']=`# Direction comparison — provisional

This compares design intent, not rendered outcomes. A/B/C below are the NEW names in this task; they do not correspond to the older product-design-audit A/B label ordering.

| Dimension | A Precision | B Playful Mastery | C PeerSwap Hybrid |
|---|---|---|---|
| Composition | Route + structured outline rail | Broad exploratory stage, restrained landmarks | Open route within disciplined shared shell |
| Graphic grammar | Engraved technical modules | Matte sculptural tokens | Beveled original polygonal facets |
| Button family | Crisp keyline, mostly flat | Tactile learning faces | Shared Core base, restrained Learning depth |
| Main strength | Scan clarity and professional density | Highest educational expressiveness | Coherent Core/Learning bridge |
| Main weakness | Risk of insufficient engagement | Asset effort and juvenile visual risk | Needs strict material boundaries |
| Recommended audience test | Can I find the next task instantly? | Does this feel crafted rather than childish? | Do Discover and Journey feel like one product? |
| Current evidence | Written brief only | Written brief only | Written brief only |

Provisional recommendation: **C**, because founder feedback demands richer learning graphics without compromising professional collaboration. A is the clarity control; B tests the upper bound of expressiveness. This is not founder selection and not visual acceptance.

Convenient native comparison board remains pending: same-size desktop frames across A/B/C; mobile frames below; button/icon/node plates adjacent; close crops and actual-size graphics; light/dark and Uzbek/English specimens; one Hybrid Discover consistency preview. Include honest defects and exact frame links once those frames exist.
`;
docs['KNOWN_LIMITATIONS.md']=`# Known limitations

1. NATIVE FIGMA DESIGN: BLOCKED. No active authenticated Figma tool or native read/write capability is available in this session.
2. V2 file, editable components, variants, variables, native assets, desktop/mobile Golden Screens and prototype were not created. No actual URL can be supplied.
3. All three art directions, foundations, button/icon/node studies and mobile treatments are written specifications, not finished visual concepts.
4. Two rendered design-refinement cycles, before/after captures and founder comparison are pending. Historical screenshots are not reused as new work.
5. Education approval, actual seat, file permission, account usage and credit balance are unknown. Cached Figma skills are not connection proof.
6. The founder's specific Coddy Journey screenshot was not located. The geometric reference relies on the brief and explicitly historical notes; no direct pixel comparison is claimed.
7. Fonts have source-license evidence, but exact Figma availability and Uzbek glyph rendering have not been verified. No binaries were copied.
8. Candidate contrast calculations do not establish complete screen/control contrast, keyboard, mobile or WCAG compliance.
9. Current product semantics were checked against local source and reports; no fresh authenticated app use, curriculum publishing or learner progress access occurred.
10. The review ZIP intentionally contains research, documentation and numeric evidence only. Rendered previews, comparison screenshots and original artwork are absent, not silently substituted with HTML.

No React, TypeScript, Firebase, runtime policies, Python execution, assessments, progress, XP, PeerPoints, chat consent, scheduling, deployment configuration or previous design files were changed.
`;
docs['FOUNDER_REVIEW.md']=`# Founder review

**PENDING — not yet ready for final visual direction approval.** The connection gate must be resolved and native visual work completed first. Do not ask the founder to approve a finished design on the basis of these written briefs.

Later review package: three distinct directions, three button families, three expressive icon sets and node materials, actual-size type/state plates, 1440×900 desktop Journeys, 390×844 mobile Journeys, light/dark specimens, one Hybrid Discover frame, native prototype intent and two substantive before/after cycles. Cite verified native file/frame URLs and list remaining defects.

Review prompts once output exists:

- Which direction best feels like PeerSwap: A, B or C, and what visible element needs changing?
- Which button material communicates action without looking childish?
- Which node set is crafted, recognizable at real size and distinct from Coddy?
- Does the mobile preview stay compact and keep the map visible?
- Does the recommended Core screen remain professional and share the same identity?

An explicit subsequent founder choice is required before complete design-system development, all-route design or React work. Prototype completion is not acceptance. Education approval is unrelated to design approval.
`;
docs['NEXT_STEPS.md']=`# Next steps

1. Founder installs/connects the official Figma integration through Codex and returns to this chat. No credentials or personal access token should be pasted.
2. Recheck tool inventory, actual skill version, identity/plan/seat and Education status. Discover read, write, native components/variables/Auto Layout/variants, import, screenshot and prototype capabilities separately.
3. Resolve destination and confirm whether V2 already exists; create the authorized native file only after verification. Use three pages with sections if the actual plan requires it. Preserve old files.
4. Locate the original founder Coddy screenshot for direct visual analysis, or explicitly proceed with the documented evidence limitation.
5. Construct bounded original node/button/icon plates and candidate type/color specimens. Verify fonts/Uzbek text and permitted asset workflow/cost before creating graphics.
6. Compose A/B/C desktop and mobile Golden Screens, plus one C Discover consistency preview. Keep actual Python IDs/prerequisites and distinguish local practice from signed mastery.
7. Run two genuine rendered refinement cycles, saving before/after evidence. Validate editability, visual quality, themes and prototype intent.
8. Publish verified file/frame links and update the ZIP with actual previews. Present founder comparison and stop for an explicit direction decision.

Current stop is the native integration gate, not the founder selection gate: visual concepts have not been rendered. No app implementation or deployment follows automatically after connection or design review.
`;
docs['FINAL_REPORT.md']=`# PeerSwap — Figma Art Direction: current result

3 December 2026 · **NATIVE FIGMA DESIGN: BLOCKED**.

Official Figma discovery found an available but uninstalled integration; this session exposes zero Figma tools and local configuration inspection did not establish a Figma MCP endpoint. Authentication, account permissions, Education approval and usage cannot be verified. Cached Figma 25.0.0 skill files were located after the older 20.0.0 catalog path proved stale. No native file or design link was fabricated.

Completed useful independent work: reviewed the previous studio, product-design audit and learning/Coddy reports; visually inspected saved Journey/current-concept screenshots; checked current Python identities and prerequisite semantics; researched selected official references; discovered/read specialist skills; specified three distinct compositions/material systems, candidate light/dark foundations, button role/state matrices, icon and node production plans, mobile/preview behavior, two future refinement cycles and founder-review criteria. Candidate contrast calculations and repository integrity evidence accompany this documentation. No new HTML studio, frontend or substitute design was created.

Required user action: **Install Figma through Codex Plugins, sign in and allow access, then return to this chat.** This follows the [official Figma Codex connection instructions](https://developers.figma.com/docs/figma-mcp-server/remote-server-installation/#codex). Connection must expose actual native write tools before authoring resumes. Do not purchase credits or subscriptions. See FIGMA_SETUP.md for the concrete gate checks.

| Verdict | Result |
|---|---|
| Figma connection | BLOCKED |
| Figma native read access | BLOCKED |
| Figma native write access | BLOCKED |
| Education status | UNKNOWN |
| Installed skill utilization | PARTIAL |
| Native design file | BLOCKED |
| Art Direction A | PARTIAL — brief only |
| Art Direction B | PARTIAL — brief only |
| Art Direction C | PARTIAL — brief only |
| Visual Foundations | PARTIAL — candidate specifications and numeric contrast checks |
| Button Concepts | PARTIAL — family/state specifications, no native variants |
| Icon Concepts | PARTIAL — strategy and construction brief |
| Journey Graphics | PARTIAL — original material brief, no authored assets |
| Golden Screens | PARTIAL — content/layout contract only |
| Mobile Concepts | PARTIAL — responsive composition brief only |
| Prototype | BLOCKED |
| Cost Controls | PASS for observed actions; account balances unknown |
| Founder Approval | PENDING |
| Frontend Implementation | NOT AUTHORIZED |
| Production Deployment | NO-GO |

The requested new file name is PeerSwap — Product Design V2; it has not been created or verified to exist. No native component/variable inventory or prototype link exists. The old Figma file remains historical context. No full-product design was started.

The new A/B/C labels mean Precision, Playful Mastery and PeerSwap Hybrid; do not confuse these with the older audit's different A/B ordering. C is a provisional recommendation, not a founder-approved choice. Rendering and two substantive improvement cycles are incomplete and are not replaced by planning prose.

Deliverables: this docs/figma-art-direction folder and figma-art-direction.zip at the repository root. The archive includes all requested documentation topics, token candidates, contrast results and sanitized capability/integrity records. It intentionally has no rendered designs, proprietary reference assets, private account screenshots, fonts or credentials. The archive is supplementary research, not the requested native design.

Source integrity: see evidence/repository-integrity.json for the actual final comparison. Baseline covers 2,429 existing tracked/nonignored paths, including previous reports and missing tracked files. Only the new documentation tree and review archive are permitted changes. No builds, app tests, runtime/server launches, dependency changes, backend operations, commits, pushes or deployment were performed; those would not validate a blocked native design.

Next: resolve official integration, verify capabilities and then create the limited native concept scope. Stop at explicit founder review after native visuals exist. Known missing evidence and validation are listed in KNOWN_LIMITATIONS.md, GOLDEN_SCREEN_REVIEW.md and VISUAL_QA.md.
`;
for(const [file,body] of Object.entries(docs))await fs.writeFile(path.join(root,file),body);
const definitions={A:{lightBg:'#F4F5F7',lightSurface:'#FFFFFF',darkBg:'#0B0B0C',darkSurface:'#191B1E',darkRaised:'#25282C'},B:{lightBg:'#F7F5EF',lightSurface:'#FFFEFA',darkBg:'#111410',darkSurface:'#1C211B',darkRaised:'#293028'},C:{lightBg:'#F5F6F0',lightSurface:'#FFFFFF',darkBg:'#0B0F0D',darkSurface:'#18201B',darkRaised:'#26312A'}};
for(const [concept,d]of Object.entries(definitions)){
 const color={brand:'#C6F432',ink:'#0B0B0C','light-bg':d.lightBg,'light-surface':d.lightSurface,'light-raised':'#FFFFFF','dark-bg':d.darkBg,'dark-surface':d.darkSurface,'dark-raised':d.darkRaised,'light-text':'#17201B','light-muted':'#526057','dark-text':'#F4F7F2','dark-muted':'#B8C3BB','light-control':'#727C74','dark-control':'#87988A','light-accent':'#34520D','dark-accent':'#C6F432','light-success':'#17603B','dark-success':'#6EE7B7','light-warning':'#854D0E','dark-warning':'#FBBF24','light-error':'#B42318','dark-error':'#FDA4AF','light-info':'#175CD3','dark-info':'#93C5FD'};
 const pairs=[['ink','brand']];
 for(const theme of ['light','dark'])for(const bg of ['bg','surface','raised']){for(const fg of ['text','muted','accent','success','warning','error','info'])pairs.push([theme+'-'+fg,theme+'-'+bg]);pairs.push([theme+'-control',theme+'-'+bg,'ui'],[theme+'-accent',theme+'-'+bg,'ui']);}
 await fs.writeFile(path.join(root,'evidence',`tokens-${concept}.json`),JSON.stringify({status:'UNAPPROVED CANDIDATE; NOT NATIVE VARIABLES',concept,color,pairs},null,2));
}
console.log(JSON.stringify({documentationFiles:Object.keys(docs).length,candidateTokenSets:3,nativeFiles:0}));
