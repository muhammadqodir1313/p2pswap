# Coddy → PeerSwap: investigation and Uzbek adaptation

Date: 2026-11-21 (Asia/Tashkent). Method: replica-recon; implementation planning: replica-architect.
Scope: web learning loop, practice, feedback, progress and handoff to PeerSwap partners. Deliverable: research and an implementation brief, not a shipped feature.
Audience: Uzbek-speaking PeerSwap learners and people teaching practical skills.

This investigation has its own folder because `replica/recon.md` and `replica/features.csv` already belong to an earlier reference study. No existing research is replaced.

## Sources and evidence

| ID | Public source | What it supports | Evidence level |
| --- | --- | --- | --- |
| R01 | https://coddy.tech/journeys/cpp/fundamentals | Requested entry redirected to the homepage in this public browser | Observed; authenticated journey map not verified |
| R02 | https://coddy.tech/landing/cpp | Expandable curriculum, section/chapter/lesson hierarchy, projects and activity labels | Viewed and expanded in browser |
| R03 | https://coddy.tech/learn/cpp/fundamentals/hello_world | Public explanation, editor preview, lesson navigation, entry into guest lesson and quiz | Viewed and interacted with in browser |
| R04 | https://coddy.tech/help/how-lessons-work | Lesson structure, test feedback, hidden tests, hints and solution reveal | Official documentation; grading not exercised |
| R05 | https://coddy.tech/ai-tutor | Contextual help and solution analysis | Official description; no live AI conversation tested |
| R06 | https://coddy.tech/help/streaks | Qualifying activity, calendar days and streak protection | Official documentation; account behavior untested |
| R07 | https://coddy.tech/help/xp-and-leagues | XP, weekly groups and squad goals | Official documentation; leaderboard untested |
| R08 | https://coddy.tech/help/projects | Separate learner projects and public sharing | Official documentation; project creation untested |
| R09 | https://coddy.tech/help | Energy limits, plans and certificates | Official overview; no checkout tested |
| R10 | https://coddy.tech/terms | Ownership restrictions including translation | Public terms reviewed; no account created |

Only public pages and the guest lesson entry were used. No bundles, source code, private APIs or network endpoints were inspected. Reference screenshot was viewed in the conversation only; no Coddy artwork or screenshot is shipped. `screens/README.md` records this.

## Recommendation

Add an original Uzbek learning layer to PeerSwap: choose a goal → study one small concept → practice → receive feedback → ask a suitable partner → continue learning. PeerSwap's advantage is the human exchange around the learning path. Do not make a large course catalog the prerequisite for useful partner discovery.

Coddy reference loop: short instruction → active recall or code task → feedback → progress → next activity. [R03, R04]

PeerSwap-specific additions below are proposals, not claims about Coddy: partner checkpoints, a draft question carrying lesson context, teacher review rubrics and practice across design/languages/marketing.

## Screen inventory

| ID | Screen | Route / entry | Purpose and repeated components | States actually seen |
| --- | --- | --- | --- | --- |
| S01 | Public home | Redirect from requested journey | Catalog links and product overview | Public populated page |
| S02 | C++ syllabus | `/landing/cpp` | Hierarchical outline, section summaries, activity badges | Collapsed and expanded sections |
| S03 | Public lesson preview | `/learn/cpp/fundamentals/hello_world` | Explanation, code editor preview, previous/next, start lesson | Public content and quiz invitation |
| S04 | Guest lesson workspace | S03 → Start lesson | Guided introduction, lesson pane, audio control and quiz tab | Tour dialog; lesson after Skip; audio control present but playback untested |
| S05 | Quiz entry | S04 → Quiz | Start, skip and skip-preference text | Ready state |
| S06 | Active quiz | S05 → Start quiz | Code-line selection and submit | Unanswered; Submit disabled |

Authenticated path map, answer feedback, completion, persisted progress, loading recovery, AI conversation, paywalls and mobile app behavior were not tested. Public promotional illustrations of completed/active/locked nodes are not evidence of a working authenticated path map.

## Observed flows

F01 Inspect syllabus: S01 → S02 → Expand all. Two clicks from a working C++ catalog link; direct S02 access needs one click to expand. No account needed.

F02 Try a lesson: S02 → lesson link → S03 → Start lesson → S04 → Skip tour → Quiz → S05 → Start quiz → S06. Six clicks from the expanded syllabus, excluding scroll and quiz answers. A lesson preview is therefore a useful acquisition pattern; durable guest progress remains unknown.

F03 Solve and continue: instruction → quiz/challenge → tests → correction/hints → completion. Documented by R04, not completed in this investigation. No verified click count.

## Reusable patterns and PeerSwap interpretation

| Pattern | Evidence | PeerSwap adaptation | Order |
| --- | --- | --- | --- |
| Hierarchical learning path | R02 | `Yo‘nalish → Bo‘lim → Dars`; one clear next lesson | First |
| Short lesson plus active task | R03, R04 | Explanation, one question, one practical task and a reflection | First |
| Immediate actionable feedback | R04 | Explain the mistake and suggest the next action; distinguish service errors from wrong answers | First |
| Hint before complete solution | R05 | Start with authored Uzbek hints; add AI only after evaluation and cost controls | Authored first; AI later |
| Habit indicator | R06 | Voluntary weekly goal, then a daily practice streak if useful | Later |
| XP and cooperative goals | R07 | Separate non-spendable learning progress; optional partner goal | Later |
| Projects and shareable evidence | R08 | Private-by-default practical work with explicit sharing | Later |
| Certificates | R09 | Accurate completion record after assessment; avoid implying accreditation | Later |
| Energy restrictions and upgrades | R09 | Do not adopt in the first learning slice | Skip initially |

The expandable syllabus makes structure understandable before commitment. The guest lesson lets a learner sample the experience. The quiz's disabled submit communicates that an answer is needed, but PeerSwap should also provide a visible instruction explaining how to select an answer. Coddy's reference interface and character art are not PeerSwap's design system.

## PeerSwap source audit

These findings are from current local source, not a production runtime certification:

| Owning source | Current finding | Consequence |
| --- | --- | --- |
| `PRODUCT.md`, `DESIGN.md` | Skill exchange; Uzbek product direction; dark public surfaces and light authenticated surfaces | Keep human learning and existing typography/colors central |
| `src/lib/product-mode.ts` | `chatFirst: true`, `financialUI: false`, `sessions: false` | First release hands off to partner chat; never enables settlement or sessions |
| `src/routes/dashboard.tsx` | Current mode selects `PersonalDashboard` | Put a future Continue learning card in the active dashboard, not only its legacy branch |
| `src/components/PersonalDashboard.tsx` | Profile skills, partner cards, chat entry, loading/error/empty states | Reuse actual profile and directory state; no fabricated activity |
| `src/lib/discovery.ts` | Skill/language/level filters; excludes self, inactive/demo and blocked profiles | Reuse eligibility logic for lesson partner discovery |
| `src/lib/chat-entry.ts` | Unavailable/loading/error/blocked/conversation/incoming/outgoing/eligible states | Preserve request acceptance; lesson context cannot bypass it |
| `src/lib/i18n/i18n.ts`, `src/lib/i18n/index.tsx` | Uzbek default and Uzbek-only public type contract, but English resources and stored-English handling still exist | Uzbek remains the new feature's default; do not claim every existing runtime path is strictly Uzbek-only |
| `firestore.rules` | Default deny plus explicit collection permissions | New learning collections require explicit rules and tests before real persistence |

No dedicated journey/streak/XP subsystem was identified in the inspected routes and targeted source search. Existing mentions of lessons in session/calendar code do not establish a self-study engine.

### Current flow opportunities

The dashboard exposes skills and people but has no inspected, explicit lesson sequence answering “what should I study next?” Free-text skills need stable skill IDs before reliable course-to-partner matching. The chat request state is useful but lacks a proposed lesson-context draft. These are source-based product gaps, not results from a usability test of signed-in production screens.

## Inferred reference data model

Conceptual entities only; Coddy's storage/backend is unknown:

- Journey → Section → Chapter → Lesson: high confidence in content hierarchy, R02/R04.
- Lesson → QuizItem / Challenge / Hint: high confidence in visible content concepts, R03/R04.
- LearnerProgress: medium confidence; progress is described, fields and persistence are inferred.
- Attempt: medium confidence from documented test results; implementation unknown.
- Habit / XPEvent: medium confidence from R06/R07; no internal schema observed.
- LearnerProject: medium confidence from R08; implementation unknown.

## Scope, size and next step

Reference inventory: 6 screens, 3 flows, 7 conceptual entity groups. See `features.csv`: all implementation statuses start at `no` or explicit `skip`.

First PeerSwap slice is medium engineering scope: one original Uzbek path, short lessons/quizzes, owner-only progress and existing partner chat. Full C++ execution plus AI and public credentials is large scope. The three hardest parts are trustworthy grading/execution, original Uzbek curriculum quality, and permission-safe progress/partner integration. No calendar, economy, authentication or production migration is part of this investigation.

Next implementation brief: `architecture.md`. Original learning specimen and product copy: `uzbek-adaptation.md`.
