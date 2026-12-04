# PeerSwap Learning Journey · Design specification

25 November 2026 · Research prototype specification · Founder approval pending

## Qisqa xulosa

PeerSwap’da har bir kurs uchun darslar xaritasi asosiy ko‘rinish bo‘ladi. Xarita o‘quvchiga qayerdaligini, qaysi darslar tekshirilganini va keyingi tavsiya etilgan darsni ko‘rsatadi. O‘quvchi boshqa ochiq darslarni ham tanlay oladi. Amaldagi klaviatura bilan boshqariladigan dastur ro‘yxati saqlanadi. Darsda yoki modul yakunida kerakli ko‘nikmani taklif qiladigan hamkorlarni topish mumkin. Xabar jo‘natish uchun o‘quvchi amaldagi so‘rovni o‘zi yuboradi. Avvalo xaritani sinash taklif etiladi. XP va reyting keyingi bosqichda ko‘rib chiqiladi. Reytingga qo‘shilish ixtiyoriy. Quyidagi maketlar tasdiqlash va rejalash uchun tayyorlandi.

## Evidence and design direction

The Phase 2B.4 capture shows a path header, a full-width peer panel, a progress row, a nested enrollment panel and expanded modules. A learner can reach every lesson, while the next meaningful action competes with the surrounding panels and repeated course metadata. Source confirms that the featured path view uses the same accordion at every size. The lesson workspace already has its own curriculum access, current and next labels, previous/next links, an account-scoped progress summary and a mobile dock. Retain those useful interactions. This review used the founder’s written comparison and the stored PeerSwap captures. The supplied attachment directory contained the text brief and supplied no competitor or founder-comparison images. [Current curriculum capture](../evidence/phase2b4/03-curriculum.png) · [Mobile workspace capture](../evidence/phase2b4/07-mobile-workspace.png) · [Phase 2B.4 verification](../PHASE_2B4_LEARNING_EXPANSION_IMPLEMENTATION_REPORT.md)

Present one recommended action and a connected lesson map ahead of dense details. Each module is a short sequence with a clear goal, meaningful progress, and an end milestone. A restrained connection between lesson markers makes the sequence legible. Pair the map with phase-specific education or peer help, then introduce competitive surfaces only under a separate approval and feature gate. The journey borrows the interaction idea of connected, bite-sized steps. The route, typography, icon use, wording, and restrained lime-on-neutral visual system are PeerSwap’s.

## Information architecture and data

- **My Learning** remains the authenticated Learning landing. Its leading card resumes the pinned release. Secondary sections keep in-progress paths, completed learning, archived history and catalog exploration.
- **Explore** remains searchable and filterable. Each path lead-in uses a title, outcome, languages, and verified lesson count when loaded. Recent or relevant content can use visible curriculum metadata. Recommendations carry a specific reason when shown.
- **Path detail** defaults to **Journey**. A sibling **Curriculum** control renders the accessible module-and-lesson list within the same page. Overview contains the existing objectives, prerequisites, skill, and duration. Route-safe deep links continue to work.
- **Lesson workspace** retains the existing reading, formative practice, server-verified check, help, and previous/next flow. Its back link keeps the pinned path release and restores the previously selected module or lesson when possible. Direct lesson URLs remain usable. Link text can name the next action or lesson.
- **Activity** starts as a private summary on My Learning or the path rail. Future optional XP, rankings, missions and collections belong here. They never replace the core course or peer actions. Activity errors leave the journey available.
- **Discover** receives the existing validated path and skill context. Eligibility, offered-skill filtering, blocks, reporting, and explicit consent remain in charge. Reuse the existing editable introduction suggestion with skill only.

| Data needed | Current source or proposed contract | Display rule |
| --- | --- | --- |
| Course order, counts, skills and language | Published manifest, path release membership and course outline | Flatten stable hierarchy in manifest order and keep module grouping. A top-level lesson without a module uses a plain list section. Compute counts and minutes from release metadata. Provide a lesson estimate only when the source has one. |
| Verified progress | Account-scoped enrollment, exact course release, existing required-check result set | A lesson is complete after all required checks pass. A module is complete when its required lessons are complete. Use verified lesson count over lessons with required verification for the pinned release. A formative or subjective activity remains visibly separate. |
| Lesson focus | Open lesson address and view-local selected preview | Current indicates the open or returned-to lesson when its identity is known. A separate recommended-next state comes from the existing first incomplete required check in pinned release order. Selection alone changes neither state. |
| Enrollment and release eligibility | Existing Functions and publication controls | Keep explicit enrollment. Show read-only historical review according to the current release contract. Never derive eligibility from XP, rank, payments or a browser claim. |
| Optional side rail | Private activity summary and separately consented public competition read model, if approved | Labels identify scope and freshness. Keep personal state separate from board-visible fields. Load optional panels independently after the journey is usable. |

The renderer must support six path shapes from shared metadata.

| Expandable path | Course release | Modules / lessons | End-of-path application | Discover skill |
| --- | --- | ---: | --- | --- |
| C++ Fundamentals | `cpp-fundamentals-v2` | 5 / 20 | Workshop stock report | C++ |
| Python Fundamentals | `python-fundamentals-v1` | 5 / 20 | Guided beginner project | Python |
| HTML & CSS Fundamentals | `web-fundamentals-v1` | 5 / 20 | Landing page project | HTML & CSS |
| Interface Design Fundamentals | `interface-fundamentals-v2` | 5 / 15 | Booking flow redesign | UI/UX Design |
| SQL Fundamentals | `sql-fundamentals-v1` | 5 / 15 | Guided data analysis | SQL |
| Digital Marketing Fundamentals | `marketing-fundamentals-v1` | 5 / 15 | Campaign strategy project | Digital Marketing |

All six expanded paths have Uzbek and English lessons. Earlier releases and the Uzbek-only expense-calculator sample retain their actual language, identity, courses and lesson counts. Single-course layout is one case of path composition. A multi-course path keeps the course boundary explicit and shows the associated skill at the relevant lesson and course. Follow the authoritative release membership even when a path ID also identifies a newer active release. [Manifest](../../src/features/learning/content/manifest.ts) · [Existing path detail](../../src/features/learning/LearningCatalog.tsx) · [Progress selection](../../src/features/learning/persistence/publication.ts) · [Skill mappings](../../src/lib/learning-peer-skill.ts)

## Original low-fidelity specifications

All names, counts, standings and example rewards in the layouts below are **fictional mock data**. They specify placement and behaviour. Activity panels describe future gated proposals, and their appearance here does not indicate implementation.

### 01 · Desktop learning journey

```text
Global PeerSwap nav     C++ Fundamentals       [Journey] [Curriculum]
                        7 of 20 lessons verified    [Continue learning]
                        Jump to next lesson · Overview

                        Module 02  Input and expressions       3 of 4
                        ✓ Reading user input
                          ╰ ✓ Arithmetic operators              Learning activity
                          ╭ ✓ Expressions and precedence        Goal / XP summary
                          ╰ ○ Count the remaining stock          Weekly Board (if eligible)
                              Recommended next                   Find a C++ peer
                        ◆ Module milestone · 1 lesson remaining
                        Module 03  Decisions                     0 of 4
                        ○ Comparison operators
```

At 1,440 px retain the global sidebar. Center a flexible journey column with an optional contextual rail around 260–300 px; use a 24 px gap and bounded reading widths. Keep nodes in manifest order even when the visual markers shift slightly across a vertical spine. Use simple decorative CSS connectors, hidden from assistive technology and pointer events. Every lesson label reads left to right in a stable column. A static module marker summarizes verified lessons and the module outcome. An authored checkpoint can use a link to its real exercise. A derived milestone has no assessment and earns no separate credit by default.

The header owns Continue or Start. Jump to next lesson reveals and focuses the recommended node in the map. It does not enroll or open a lesson. If the course is complete, the primary action becomes Review path and moves focus to the first reviewable module. Before progress is known, use the neutral Browse lessons link. At launch the optional rail shows a course outcome and Find a Peer. Only show the weekly preview, progress signals, and daily learning plan when their corresponding features are approved and available.

### 02 · Lesson node and preview

```text
○  Count the remaining stock                 Recommended next
   ┌ Lesson preview ─────────────────────────────────────────┐
   │ C++ Fundamentals · Module 02                            │
   │ Predict the result of a stock calculation               │
   │ Code example · Practice · Required check               │
   │ [Open lesson]       [Close preview]                     │
   └────────────────────────────────────────────────────────┘
```

Use a native button for preview and a real link inside the preview for lesson navigation. Desktop uses one inline disclosure at a time. Mobile uses a modal sheet with a labelled heading, description, close action and an independently scrolling body. Avoid a hover-only preview. Unavailable lessons show a text reason. A published lesson stays open when its prerequisites are recommendations. If opening a lesson requires enrollment for progress, the preview offers the real Start learning flow and explains the change. Merely previewing, reading, and reviewing leave verification unchanged.

| Marker | Label and behavior |
| --- | --- |
| Open lesson | Text label **Current lesson** and an outline. In the curriculum link list use `aria-current="page"` only for the real current lesson. |
| First incomplete required lesson | Text label **Recommended next**. Can coexist with current when they are the same lesson. |
| Verified lesson | Check icon plus **Verified**. Primary destination is **Review lesson**. Reopening retains verification. |
| Available lesson | Open circle plus **Available**. Opening it is allowed even when another lesson is recommended. |
| Genuine restriction | Show **Unavailable** with a reason and eligible route forward if one exists. A withdrawn or unavailable check uses the existing publication policy. No default sequence locks. |
| Unknown progress | Neutral marker with **Progress unavailable** in the section summary and Retry. Lesson availability follows content eligibility and omits any inferences about completion. |

### 03 · Weekly leaderboard

```text
Weekly leaderboard          [How it works] [Leave rankings]
Mock example · Week of 23–29 Nov · 24 active ranked members
Place    Display alias         Verified weekly XP
  1      Atlas                 180
 =2      Olive                 155
 =2      Linden                155
 …
  9      You                    85
Rank updated at 16:10         [Back to Learning]
```

Recommended later pilot: a single opt-in weekly board, shown only when it has at least 20 eligible active ranked members under the agreed window and counting policy. Qualifying activity accrues after an informed opt-in. Before opt-in show the private weekly activity summary and an explanation of what the board would share. Before the threshold, show a truthful **Rankings haven’t opened for this group yet** panel with the private summary. The prototype uses shared standings for ties as a candidate. Confirm the counting policy, ordering of equal placements, timezone, and reset labels before publication. Only published results get a rank. “Updating” uses the last timestamped visible snapshot when legitimate; missing and small-population views give no fabricated rank or rows. Limit the public row to an alias, weekly XP and placement. Display no private progress, email, UID, full profile, learning history or streak. The opt-out action describes when the public name disappears and what private progress the learner retains. Use a semantic table on desktop and a compact equivalent with explicit column semantics on mobile.

### 04 · League progression

```text
League overview                        Mock future concept
This week: Bronze                      3 days remaining
Placement 5 of 24   ·   Shared promotion cutoff: 6
Projected placement uses the latest provisional snapshot.
Week closes Sunday 23:59, Asia/Tashkent  [Rules]
Last closed week     Bronze · No tier change
```

Defer cohorts and tiers behind a later population and fairness gate. During the initial board pilot, omit tier UI. In the future view, show the current cohort tier, a qualified provisional status and the last finalized weekly result with its effective dates. Use a simple accessible list for status history. If a cohort is undersized, inactive, awaiting verification, or held due to an unresolved tie, show a status message and no promotion prediction. A new entrant sees the applicable placement policy. League results never change learning access or peer privileges. Tier names and cutoff above are illustrative. [Gamification strategy](LEARNING_GAMIFICATION_STRATEGY.md)

### 05 · Daily missions

```text
Today’s learning plan          [Manage reminders]
One verified lesson       0 of 1      [Continue lesson]
Review a tricky topic     0 of 1      [Review examples]
Weekly plan                               [View]
```

A future mission tile names the skill-building action, shows actual progress, and links directly to the applicable content. The private **Review examples** action can serve as an optional practice prompt with a lightweight self-check, while **Verified lesson** uses the authoritative check. If mission tracking is not approved, keep the content link under Suggested next action and omit the mission completion indicator. Separate completed, due, paused, missed and unavailable states. Respect the learner’s selected cadence. Avoid countdown pressure, paid resets, auto-send chat prompts, or rewards for opening a peer profile. Opt in separately to reminders. The day boundary, grace period, reward eligibility and any weekly incentives are founder decisions.

### 06 · Streak and XP dashboard

```text
My Learning                                       [Explore paths]
Continue: Interface Design                 4 / 15 verified
[Resume Typography]
Learning activity · Private
Learning XP 340       This week 85       Learning days 3
Mon ✓ Tue ✓ Wed ✓ Thu ○ Fri ○ Sat ○ Sun ○    [View activity]
Verified learning · 2 active paths · 1 completed module
```

Lead with personal next steps. If an XP phase is approved, begin with candidate A, verified first-time completion. Show private lifetime and weekly Learning XP as distinct quantities and visually separate them from PeerPoints. Show the real definition of a qualifying day and accessible date/status text instead of relying on dot colors. Count claims only after authoritative reconciliation. If an award is pending, **Verified · XP updating** separates confirmed mastery from the delayed reward. If activity is paused, compromised or missing, preserve known completion and offer retry. A collaborative task or review opens an educational destination and shows the actual participation semantics. Level thresholds, XP amounts, caps and streak policies remain subject to founder approval.

### 07 · Achievement collection

```text
Achievements                                  Private to you
[All] [Earned] [Available]
✓ Verified first lesson    Earned 25 Nov    [View criteria]
○ SQL module completed     1 of 3 lessons   [Continue SQL]
○ Interface path complete  4 of 15 lessons  [View path]
```

Describe each achievement in plain language and associate it with a verifiable event or a clearly labelled personal milestone. Use a check icon and text for earned items. Use a neutral outline and criteria link for achievable items. Date, scope and exact prerequisite come from authoritative results. Training completion is not proof of proficiency or a credential. Given explicit approval, an optional profile signal could show **Completed SQL Fundamentals** with its release and evidence date. The learner previews that fact and explicitly chooses to publish or remove it. Public skill labels and peer eligibility stay separate.

### 08 · Mobile journey

```text
PeerSwap                                             [Notices]
Interface Design Fundamentals
4 of 15 lessons verified         [Continue]
[Journey] [Curriculum]   [Activity if available]
Jump to next lesson
Module 02 · Visual hierarchy            1 of 3
│ ✓ Make the booking action clear
│ ● Typography                  Recommended next
│ ○ Spacing and alignment
◆ Module milestone · 2 lessons remaining

──────────────────── Persistent app dock ────────────────────
 Home                   Discover        Chats           More
```

Use a single vertical column through the existing app navigation breakpoint. Keep the centerline near the leading edge so node text wraps to several lines. Present **Activity** as a clear link or independently scrolling sheet. A lesson sheet can cover the application while modal; its footer and scrolling content must respect safe areas, the visual viewport and the on-screen keyboard. On dismissal return keyboard focus to the invoking lesson node. Avoid an additional permanent Learning dock or sticky footer. Existing bottom padding and `--mobile-dock-height` keep last content and focused controls reachable above the current dock. Set scroll margins for sticky regions and the dock, and preserve intuitive focus when jumping to a node after a collapsed section opens. If a short viewport leaves no room beneath a sticky header, let it scroll normally. Use the existing 1024 px sidebar breakpoint. At narrow desktop widths use one center pane plus a collapsible activity surface. Open the independent rail only when there is room for both the center and rail without clipping labels.

### 09 · Light theme

```text
White surfaces | charcoal text | thin neutral dividers
○ Available on white surface
● Recommended next with an ink label and lime accent
✓ Verified: check + visible state text
[Continue learning]   lime fill / dark label
```

Use the existing semantic workspace tokens for surfaces, text, borders, focus, accents and muted states. Use lime as a fill or underline accent, with a dark readable label and a distinct outline when needed. The spine is decorative and thin. Keep the current and recommended states identifiable through labels and shapes. A dark text token carries readability on bright surfaces. Warn, offline and error states have descriptive copy and a visible icon when helpful.

### 10 · Dark theme

```text
Near-black canvas | charcoal panels | soft-white text
○ Available on charcoal surface
● Recommended next with lime outline and visible text
✓ Verified: check + visible state text
[Continue learning]   lime fill / dark label
```

Use the same layout, spacing and icon semantics. Verify focus against both the background and a selected node. Reduce the connector’s emphasis so the text stays dominant. Let the existing theme switch apply to the journey, rail, menus, curriculum sheet and preview sheets without losing selection or focus. Apply the current portal theme convention to overlays.

## Interaction states and peer loop

| Situation | Next action and visual response |
| --- | --- |
| Progress initially loading | Keep the metadata map navigable and stable. A scoped status reads “Loading your progress”. Show no completion counts until known. |
| Signed-in learner with no enrollment and an exact published release | Show Start learning using the existing enrollment operation. Keep available nodes previewable. After success, direct the learner to the pinned next required lesson. Reenrollment and retry semantics come from the existing API. |
| Enrolled, next check available | Continue resolves to the first incomplete required lesson on the pinned release. After returning from a different lesson, show both current and recommended when appropriate. |
| Last required lesson confirmed | Mark the lesson, its module and path as verified when each exact condition is met. Use one polite announcement, a review action and a secondary Find a Peer action. No reward toast until authority confirms an eligible award. |
| Completion submitted but response dropped | Keep feedback and retry semantics from the existing signed attempt. Reconcile progress by account, generation and exact release. Avoid a duplicate success announcement when refreshing. |
| Offline or progress error | If an authorized in-session snapshot is intentionally retained, show “Last checked” and stale state. Hide authoritative buttons requiring a fresh check as appropriate to existing behaviour. Otherwise show “Progress unavailable”, plus Retry. The content and curriculum remain usable when eligible. |
| Archive with readable history | Surface the archive date or status from actual metadata and allow exact historical review per policy. Every lesson and resume link carries the correct pinned release; preserve the old denominator. |
| Withdrawal or missing release | Show the existing unavailability reason and a safe route to Learning. Preserve historical completion in authorized history when applicable and omit unavailable verification actions. |
| Switch account, sign out, or erase progress | Clear personal and public-self selections, pending XP, recommendation, view-state restoration and any private data belonging to the prior account. Reset must follow existing history-erasure policy. |
| Discover has no match | Adapt the existing truthful empty state. Keep editable skill/language/proficiency filters and offer Back to Learning. Clarify that results come from the existing loaded directory. |

Use peer assistance at decision points. A learner can open the relevant skill from Overview, after selecting an unsuccessful check’s optional **Discuss this topic** suggestion, or at a verified milestone. A private learning record never becomes an automatic peer ranking boost. Any later profile completion fact needs explicit voluntary disclosure. The current Discover return contract carries a validated path identifier. Lesson-specific return is a later proposal requiring an exact validated course/lesson/release destination. Use the path fallback if that validation or eligibility fails. The existing consent UI may offer an editable skill-only message. Only the learner’s intentional send creates a request. Do not pass answer text, performance, XP, streak or course history through Discover or an introduction suggestion. [Existing peer assistance](../../src/features/learning/LearningPrimitives.tsx) · [Current Discover route](../../src/routes/matches.tsx)

## Bilingual labels and rendering

Use existing locale files, workspace theme and heading scale. Validate the map in both locales. Titles, explanations and durations follow authored language and metadata. English fallback for the Uzbek-only historical sample should say **Material in Uzbek** and set the language on the instructional content. Set `lang` for translated content where it differs from the chrome. Use locale-aware numbers and dates. Do not append slashes to labels visually when the translated **of** phrase and a proper progress label help assistive technology.

| English | Uzbek |
| --- | --- |
| Journey | O‘rganish xaritasi |
| Curriculum | Darslar rejasi |
| Continue learning | O‘rganishni davom ettirish |
| Jump to next lesson | Keyingi tavsiya etilgan darsga o‘tish |
| Lesson preview | Dars haqida qisqacha |
| Current lesson | Joriy dars |
| Recommended next | Keyingi tavsiya etilgan dars |
| Verified | Tekshirilgan |
| Available | Ochish mumkin |
| Review lesson | Darsni takrorlash |
| 7 of 20 lessons verified | 20 darsdan 7 tasi tekshirilgan |
| Progress unavailable. Try again. | Natijalarni yuklab bo‘lmadi. Qayta urining. |
| Find a peer | Hamkor topish |
| Back to Learning | O‘rganish sahifasiga qaytish |
| Learning activity · Private | O‘rganish faolligi · Faqat sizga ko‘rinadi |
| Weekly leaderboard | Haftalik reyting |
| Leave rankings | Reytingdan chiqish |
| Today’s learning plan | Bugungi o‘rganish rejasi |
| Achievements | Yutuqlar |

## Implementation handoff and acceptance

1. Read the existing `LearningPath`, `Outline`, lesson workspace and scoped enrollment utilities. Expose a pure derivation from validated metadata, exact publication status and one authoritative progress state, then share it between map, preview, summary and curriculum. Do not execute learner code or SQL. Avoid eager loading content bodies for preview.
2. Use headings, labelled `nav`, lists and a native button with `aria-expanded` plus same-page disclosure region. Tabs must follow the ARIA tabs pattern if implemented as tabs. Native buttons controlling a conditional section are another valid choice when clearly labelled. Ensure only the active view participates in the tab order. Use existing accordion and sheet primitives. On modal open focus the heading for long instructional content or the first useful action for short content. Escape closes, focus stays within while open and returns to the invoking button on close. Restore focus to the map or curriculum control if its opener disappears after a view change. [Animate UI accordion](https://animate-ui.com/docs/primitives/radix-ui/accordion) · [Animate UI sheet](https://animate-ui.com/docs/primitives/radix-ui/sheet) · [WAI modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) · [WAI tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)
3. Aim for 44 × 44 CSS px node, toggle and mobile actions as a product target. Preserve a visible focus ring, text contrast, distinct controls and assistive labels. Keyboard and touch users get the same preview, learning, and review actions. Any animation is brief and optional. Use immediate placement, no connector drawing, and no smooth scroll when reduced motion is requested. Respect zoom, text wrapping, and page reflow. Scoped audits check text and control contrast in both themes. [WCAG target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) · [WCAG contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
4. After approval, demonstrate all six generated map counts plus the archived foundation and multi-course sample, a clean enrollment, an out-of-order open, completion, jump and back navigation, progress error, reload and account switch. Confirm mobile and desktop at 320, 390, 768, 1024 and 1440 px and 200% browser zoom. Repeat a short mobile viewport with the answer keyboard open. Check focus restoration, assistive reading order, reduced motion, no horizontal page overflow, and final row access above the dock. Re-run the relevant Learn, Discover and consent tests on synthetic accounts.
5. Test future opt-in and opt-out, fewer than 20 active ranked members, 20 or more eligible ranked members, tied placements, pending verification, inaccessible or stale data, and private/public visibility in separate feature-gated tests. Capture light and dark side by side with fictional state. No competition view or new write path ships as part of the initial journey approval.

The prototype design is fully described here. No runtime screenshots were generated during this research and no application, routes, telemetry, or data changed. Any approved follow-on browser verification uses the repository-owned Windows host launcher and isolated Chrome contexts, with its existing containment, SDK binding and authorization checks. [Permanent demo runbook](../LEARNING_DEMO_RUNBOOK.md)

