# 08 · Learning interface plan

## Existing flow and design decisions

Active dashboard source starts with profile/skills and partner actions. Navigation is managed by AppNavigation and uses a mobile overflow sheet. Existing workspaces already provide skeletons, error retry, empty content, conditional actions and reduced motion. They do not provide a dedicated next-lesson destination. The learning plan introduces a clearly labeled entry without displacing discovery or chat. Source audit covered the current components. Live layout and accessibility must be reviewed during implementation.

Use the authenticated PeerSwap canvas, cards, typography, spacing and focus tokens. Keep dark navigation and selective lime actions. Use existing buttons, skeletons, forms, badges, accordion or native disclosure, and Sheet where appropriate. For UI implementation, assess the component sources in [AGENTS.md](../../AGENTS.md), record official documentation and licensing for anything selected, and use existing primitives where they solve the interaction. No external asset or design component is selected in planning.

## Screens, routes and states

| Screen | Proposed route or surface | Required behavior |
| --- | --- | --- |
| Learning home | `/learn` | Show real published Uzbek courses and optional paths. One clear next action. Handle absent, loading and unavailable content. |
| Category catalog | `/learn/catalog?category=&skill=&difficulty=&q=` | Validate URL filters, clear controls, give a no-matches result with reset. Categories without courses show a truthful empty state. |
| Learning path overview | `/learn/paths/$pathId` | Describe the goal, estimated effort and ordered courses. Indicate archived or unavailable releases. |
| Course details | `/learn/courses/$courseId` | Outline outcome, difficulty, effort, preview and prerequisites. Provide Open lesson before enrollment exists. |
| Curriculum | Same course route with a curriculum section | Optional groups, order, lesson availability and later verified state. Avoid empty headings and redundant route variants. |
| Lesson workspace | `/learn/courses/$courseId/lessons/$lessonId` | Semantic explanation → examples → activity → feedback on all screens. Include previous/next where valid. Absent release, unknown lesson and unsupported block have explicit handling. |
| Quiz | Activity view within lesson | Group options with native form semantics. Prompt before submit, check, retry, hint and announce feedback. Phase 3+. |
| Code playground | Coding activity renderer | Route-lazy editor, labeled input, reset with clear behavior and plain-text fallback. Readable unavailable state until execution qualifies. Phase 6. |
| Challenge results | Same lesson or owner-scoped results view | Distinguish queued, compiling, running, compile/error, verified Submit and diagnostic Run. Clearly label truncated output. Phase 6. |
| Learning progress | `/learn/progress` | Active and completed versions, unknown/unsaved/denied states, no invented totals. Phase 4. |
| Continue dashboard card | PersonalDashboard | Show path or course, current lesson, real completion and first unfinished action. No active record shows catalog entry. Phase 4. |
| Contextual partner discovery | Existing `/matches` and `/chats` with validated handoff | Eligible results from existing query, load more, unavailability, block, incoming/pending and accepted states. Explicit edit/send. Phase 7. |

All new routes follow current file conventions and regenerate the route tree through Vite/TanStack. Keep stable language-independent URLs. Add a phase-local preview gate to both navigation and direct route entry. Release-qualified URLs or a version parameter are required when persisted enrollment lands. The initial pilot has one valid release per course or path. The latest public content must never replace a pin in an existing enrollment.

## Accessibility and responsiveness

- At 390 px, use a single column, readable line length and scrollable code blocks within the content width. Place progress/outline behind an accessible disclosure only when it improves reading. Respect touch targets and long Uzbek labels.
- On tablet and desktop, show optional adjacent outline while preserving DOM order. Keep page zoom, links, navigation shortcuts and browser back working. Never require drag, hover or movement to reveal essential content.
- Ensure headings, focus order, buttons, native radios/checkboxes and status announcements work keyboard-only. Move focus predictably after navigation and make error feedback actionable without losing the learner's answer.
- Use meaningful alt text, restricted contrast tokens, text labels for statuses and visible focus on dark/light surfaces. Honor reduced motion and test content remains visible when motion fails.
- Start with Uzbek course content and interface strings. Match existing i18next architecture while explicitly selecting learning content locale. Do not silently render English lesson content. Code keywords and literals retain their intentional original syntax.

Reference glossary and state copy are in [uzbek-adaptation.md](../../replica/coddy-uz/uzbek-adaptation.md). Label the initial lesson action “Darsni ochish”. Reserve “Natijangiz saqlandi” for an acknowledged save and “Hamkordan yordam so‘rash” for a usable, consent-bound handoff.
