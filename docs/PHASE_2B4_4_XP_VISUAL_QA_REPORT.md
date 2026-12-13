# Learning XP visual QA

27 November 2026 · Authenticated Windows Chrome

Amber distinguishes Learning XP from the ordinary lime interface and green and red answer results. Learning and Journey share the same summary placement. The immersive workspace uses a compact header chip. The owner’s Profile uses a separate indicator. Reward components in the existing completion dialog come from the signed success response. The gold token is original CSS and a local icon. There is no additional WebGL scene or external media.

## Correction rounds

1. The first completion capture showed both the old lime completion glyph and the new gold reward token. The gold reward now replaces the redundant glyph on the XP completion state, keeping the existing title and actions. A viewport-bounded scroll area keeps the dialog usable on short screens.
2. The pending history snapshot showed an extra stacked action row that moved the catalog heading down on desktop. The XP amount and history action now share one line when space allows. The action retains a 44 px touch target and can wrap on narrow screens.

The final authenticated Chrome run supplied all numbered captures below. Workspace overflow checks covered 320, 390, 768, 1024 and 1920 px, and mobile Learning and Profile were captured at 390 px. The completion dialog fit a 320 × 460 viewport after resizing. The history button worked with Enter. The scoped axe-core WCAG A and AA check reported zero violations on the Workspace XP display. The quiz rewarded a correct retry once, did not replay its animation after switching activities, and suppressed it under reduced motion. The existing feedback sound toggle reported muted. Profile showed an unavailable state during erasure and during a failed XP request, with no displayed balance. Journey regression checked key-based preview focus and mobile safe-area handling.

## Browser evidence

| Area | Captures |
| --- | --- |
| Summary surfaces | [Learning](evidence/phase2b4_4/01-learning.png) · [Journey](evidence/phase2b4_4/02-journey.png) · [Workspace](evidence/phase2b4_4/03-workspace.png) · [Owner Profile](evidence/phase2b4_4/04-profile.png) |
| Quiz outcomes | [Correct and rewarded](evidence/phase2b4_4/05-correct.png) · [Incorrect without XP](evidence/phase2b4_4/06-incorrect.png) · [First-attempt bonus](evidence/phase2b4_4/07-first-attempt.png) · [Repeat without reward](evidence/phase2b4_4/08-repeat.png) |
| Difficulty | [Released beginner reward](evidence/phase2b4_4/09-beginner.png) · [Synthetic intermediate](evidence/phase2b4_4/10-intermediate-fixture.png) · [Synthetic advanced](evidence/phase2b4_4/11-advanced-fixture.png) |
| Completion | [Premium completion](evidence/phase2b4_4/12-premium-completion.png) · [Module milestone](evidence/phase2b4_4/13-module.png) · [Course milestone](evidence/phase2b4_4/14-course.png) |
| Loading and appearance | [Historical reconciliation pending](evidence/phase2b4_4/15-historical-pending.png) · [Unavailable](evidence/phase2b4_4/16-unavailable.png) · [Light](evidence/phase2b4_4/17-light.png) · [Dark](evidence/phase2b4_4/18-dark.png) · [Uzbek](evidence/phase2b4_4/19-uzbek.png) · [English](evidence/phase2b4_4/20-english.png) |
| Mobile and accessibility | [Mobile Learning](evidence/phase2b4_4/21-mobile-learning.png) · [Mobile Workspace](evidence/phase2b4_4/22-mobile-workspace.png) · [Mobile Profile](evidence/phase2b4_4/23-mobile-profile.png) · [Reduced motion](evidence/phase2b4_4/24-reduced-motion.png) |

Verified option text is redacted. The intermediate and advanced images use labeled, rendering-only fixtures because all current released courses are beginner. The remaining images come from an authenticated local Chrome session using signed assessment and XP endpoints. Device hardware, audible output and founder design review remain open. [Visual comparison](evidence/phase2b4_4/compare.html)
