# Candidate visual foundations

> Current status update: native initial work now exists. The appended Native checkpoint/status section supersedes earlier pre-connection creation-status statements below.

Status PARTIAL. Candidate specifications are partially represented by native Light variables/styles; they are unapproved and do not provide automatic Dark mode. Production tokens remain unchanged.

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

## Native status

Manrope and IBM Plex Sans/Mono families and exact styles were discovered through Figma; native text creation succeeded. Twenty-five native variables and four styles exist. Semantic aliases/scopes/code syntax were read back on the initial native surface. The Starter plan refused a second variable mode; automatic Dark switching is NOT available. B has an explicit dark initial composition, A/C light compositions; this is incomplete theme coverage, not every direction in both themes. Full Uzbek glyph/render validation remains pending.
