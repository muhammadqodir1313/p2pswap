# PeerSwap — project context

A concise orientation for agents and new contributors. It is compiled from `PRODUCT.md`, `DESIGN.md`, `AGENTS.md`, `docs/ROADMAP.md`, the phase reports in `docs/` and the code at `995f972`. Where a report states a verdict, it is quoted as that report's verdict and has not been re-verified here.

## Founder decisions (added 4 December 2026, figma-design-refinement)

These are recorded authoritatively in the root `CLAUDE.md`. In short:
- Figma A/B/C are rejected as final, and a new professional concept is authorized: "03 — Crafted Learning" in V2.
- Coddy is the Learning craft benchmark.
- Use descriptive task names.
- Work in the V2 file only, and create no unnecessary Figma files.
- Implementation needs founder design approval.
- No commit, push, deploy or history rewriting without separate authorization.
- The Python execution limits are current status, not a permanent prohibition.
- The Uzbek-only interface is distinct from the learning-content languages.

## Product purpose

PeerSwap is a peer-to-peer skill exchange. People list what they can teach and what they want to learn, find a compatible partner, talk in private chat and arrange learning sessions. PeerPoints link teaching and learning: landing copy says 10 starting PeerPoints and 1 lesson = 1 PeerPoint, and the backend is authoritative. A separate, self-paced **Learning** area (courses, a Python Journey and practice) recognizes verified progress with **Learning XP**.

- **Audience:** people exchanging practical skills such as design, programming, languages, music and marketing.
- **Interface language: Uzbek only.** Russian was removed and older preferences migrate to Uzbek. Users' communication and learning languages remain profile data.
- **Content rule:** never invent users, testimonials, ratings or activity metrics. Illustrative diagrams are labeled DEMO.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TanStack Router and Start (file routes in `src/routes`, generated `routeTree.gen.ts`), Vite 8, Tailwind CSS 4, shadcn/ui primitives in `src/components/ui` |
| 3D and motion | three 0.186 with @react-three/fiber (Learning Journey), native Web Animations API and CSS; no animation library |
| Server rendering and hosting build | Nitro 3 beta with Wrangler (Cloudflare Workers output); `scripts/prepare-dist.mjs` prerenders SSR `index.html` |
| Backend | Firebase: Auth, Firestore and Cloud Functions v2 (`firebase-functions` 6, `firebase-admin` 13), TypeScript compiled to `functions/lib` |
| Legacy | Supabase client and mock (`src/integrations/supabase`, publishable keys in a tracked `.env`); Firebase is the active provider |
| Tests | Node `--test` units, Firestore emulator Rules tests (needs Java), Playwright and Chrome browser suites in `e2e/` |
| Runtimes | **Node 24.22.2** for the app, **Node 22.23.4** for Functions (see [RUNTIME_COMPATIBILITY.md](RUNTIME_COMPATIBILITY.md)) |

## Architecture

- **`src/routes/`:** public `index`, `login`, `signup`, `forgot-password`; onboarding (a skippable two-step skill questionnaire for new accounts); `dashboard`, `matches`, `partner`, `profile`, `chats`, `calendar`, `sessions`, `subscription`, `admin`; and `learn.*` (catalog, courses, lessons, paths).
- **`src/components/`:** feature folders `landing/`, `auth/`, `chat/`, `calendar-v2/`, `workspace/` and `ui/`. `src/features/learning/` holds the Learning UI (V1, `v2/`, Journey, Python study).
- **`src/lib/`:** client services covering auth, Firebase environment, chat, discovery, activity counts, product mode and motion.
- **`functions/src/`:** `index.ts` exports callables and triggers. Feature modules are `chat*`, `private-message`, `room-exchange`, `calendar-v2/`, `activity-counts`, `session-availability`, `learning/` (V1 service, XP ledger and policy, V2 pilot, expanded course content) and `d4-qa`.
- **Product mode** (`src/lib/product-mode.ts`) is currently `{ chatFirst: true, financialUI: false, sessions: false }`: the MVP is chat-first, with financial and session UI turned off.
- **Feature flags (Vite env):** `VITE_LEARNING_*` (V2, XP, Journey, Journey 3D, Journey Polish, Interactive, Rebuild, Workspace, Persistence, Preview), `VITE_CHAT_WORKSPACE`, `VITE_ACTIVITY_COUNTERS`, `VITE_FIREBASE_EMULATORS`, `VITE_LOCAL_DEMO_PROJECT`, `VITE_D4_QA`. Most Learning work is **opt-in and emulator-only**.

## Existing features

- **Landing and auth:** dark editorial landing with a continuous SVG light stream and skill exploration; shared `AuthLayout`; password recovery.
- **Discovery:** partner discovery and matching using offered levels and skills.
- **Chat:** consent-based chat requests, private conversations, read positions and room exchange; backend-owned writes.
- **Calendar 2.0:** availability slots, bookings, proposals, confirmations, no-show reports, notifications, a reminder outbox and lifecycle controls.
- **Dashboard:** personal dashboard, agenda, activity counts and navigation shell (dark nav on light working surfaces).
- **Learning:** catalog, paths and courses; the Python Journey (5 chapters, 20 lessons, node previews and chapter illustrations); study workspace and editor; mistake recovery; device-local resume.

## Learning Engine V2

The ADR is `docs/phase2b4_4_1c/PHASE_2B4_4_1C_LEARNING_ENGINE_V2_ADR.md`. V2 adds a local release and evidence model alongside the signed V1 service.

- **Immutable release pinning.** `learning_v2_releases/{release}` holds a compiled digest. A withdrawn or mismatched pin stops new commands.
- **Per-user data** under `profiles/{uid}/`: `learning_v2_enrollments` (generation, digest, bounded lesson map), `learning_v2_attempts` (keyed answer fingerprint; **submitted text is not stored**) and `learning_v2_limits` (rate windows).
- **Callables own all state.** These are `getLearningV2`, `enrollLearningV2`, `beginLearningV2`, `submitLearningV2`, `cancelLearningV2` and `markLearningV2`. Clients cannot read or write V2 documents directly.
- **Signing and fences.** HMAC-signed tickets use separate domains. Generation, erasure and reward-epoch fences reject stale or replayed attempts.
- **Status** (Phase 2B.4.4.1C report): a GO for the exercised **local, emulator-only, two-lesson pilot**. V2 issuance requires the exact Learning emulator project and server flag. It is not in production.

## Mastery Engine

The Phase 2B.4.4.1C report gives a **GO for the two pilot competencies only**. Mastery is accumulated server-side as the strongest accepted criterion verdict per activity within a V2 enrollment. **Python mastery is BLOCKED** until trusted execution exists (see below).

## XP Policy 2

The report is `docs/phase2b4_4_1c/PHASE_2B4_4_1C_XP_POLICY_2_REPORT.md`.

- **Model B, server-owned.** Knowledge checks, retries, guided work and reviews earn **0 XP**. **Independent** evidence earns **3** and **transfer** evidence earns **2**, once per stable competency.
- Hashes bind the reward kind and competency or milestone identity. Family and receipt markers stop the same proof from being counted twice.
- **Status:** GO for ordinary competencies. Milestone activation waits for qualifying curriculum.
- **Policy 1 still exists for V1** (`docs/PHASE_2B4_4_XP_ARCHITECTURE_ADR.md`): 10 XP for first verified assessment success, +5 for first-attempt correct, 20 per lesson, +0/+10/+20 by difficulty, 50 per module and 100 per course.
- All `learning_xp*` collections are **deny-all** in Rules. Owners read a bounded projection through a callable.

## PeerPoints separation

Learning XP and PeerPoints are **independent systems**. The XP ADR states that XP never enters public Profile documents, Discover, PeerPoints or financial writes, and the XP reports record **PeerPoints separation: PASS**. XP has no spending ability, public ranking or weekly competition. PeerPoints, payments and subscriptions stay backend-authoritative. Under the MVP-1 restriction, every session-finance callable rejects with `MVP1_FINANCIAL_SESSION_DISABLED` (`functions/src/session-availability.ts`). That includes `completeSession`, `createSwapRequest`, `confirm*Attendance`, `adminResolveSession` and the subscription and plan callables. Never connect XP to PeerPoints.

## Python execution limitations

**No Python code runs anywhere**, in the browser or on a server. The Python editor shows a clearly labeled output state, and lessons are formative only. Runner qualification (`docs/learning-interactive/RUNNER_QUALIFICATION.md`):

| Gate | Status |
| --- | --- |
| A · Research (Pyodide, providers, cost) | PARTIAL |
| B · Browser formative runtime (pinned Pyodide, isolated origin) | BLOCKED, needs approval |
| C · Trusted provider sandbox (spend cap, data terms) | BLOCKED, needs approval |
| D · Python mastery and XP | BLOCKED, depends on C |

The roadmap's next proposed phase is **2B.4.4.1D: secure code runner qualification**. Python enrollment and cross-device Python progress are NO-GO, and the preview awards no Python mastery or XP.

## Firebase security boundaries

- **Rules default-deny** `/{document=**}`. Access is granted per path.
- **Backend-only collections (`allow read, write: if false`):** all Learning XP, V1 and V2 attempts and limits, V2 enrollments, releases, lifecycle and epochs; Calendar reservations, outbox, reminder jobs, operations and limits; chat `read_positions`.
- Chat, calendar booking and finance mutations go through callables. Swap session creation is backend-only (`cf9c729`).
- **Admin** means custom claim `admin == true` or a verified email in the Functions `ADMIN_EMAILS` set. The `isAdmin()` check in Rules mirrors this.
- Emulator-only gates such as V2 issuance and `d4-qa` check the exact project, database, loopback bindings and server flag. QA uses disposable synthetic accounts.
- **Production project alias:** `.firebaserc` → `production`. **No deployment is authorized.** Every recent phase states "no deployment".

## Existing Figma files

| File | Key | Role |
| --- | --- | --- |
| PeerSwap (historical) | `khx9TrLSUaulF7A70LVTeU` | Preserved reference: 4 public/auth screens with audit notes; no components or variables |
| PeerSwap — Product Design V2 | `hQIoVYIPSwqrimz9NJIqDT` | **Experimental**, not approved. Holds Art Directions A, B and C (desktop and mobile Journey), a Discover frame, a lesson-intent frame, 149 component masters (54 buttons, 60 nodes, 19 icons, 4 nav, 12 materials), 25 variables (Light mode only) and 4 text styles |

Neither file has a wired prototype. See [FIGMA_READINESS.md](FIGMA_READINESS.md).

## Design problems (from the product-design and Figma audits)

- Weak shared visual system. Core pages and Learning use different button treatments, density and surface hierarchy.
- Buttons vary in size, depth and hierarchy, and loading, hover and focus states are weak.
- Learning needs original expressive activity glyphs. The current icons are generic functional ones, and V2's dark icons in Direction B have low contrast.
- Journey graphics need work on depth, material, activity differentiation and chapter composition.
- Repetitive panels and large setup areas bury the next task, and mobile header density and first-screen composition need refinement.
- In Figma, the original file has headline overlap and clipped button labels. V2 has mobile preview occlusion, practice-caption and dock clipping, a preview and chapter-card collision, and A and C are too similar.

## Previous design decisions (approved or in force)

- **Public palette:** Midnight Black `#0B0B0C`, Pure White `#FFFFFF`, Lime `#C6F432`. Lime buttons use black text, and focus rings are lime.
- **Authenticated surfaces are light neutral** (`src/components/app-theme.css`): canvas `#F5F5F5`, ink `#0B0B0C`, muted `#5D5D65`, input borders `#85858D`, links `#46570B`, focus `#51640F`. Navigation stays dark.
- **Semantic colors on light surfaces:** success `#146044`, warning `#785000`, destructive `#AE2039`, info `#214F91`. Each always comes with a label or icon.
- **Motion:** native Web Animations API with one curve, `cubic-bezier(0.2, 0.75, 0.2, 1)`; hero 800/600 ms; sections 600 ms with up to 140 ms stagger and none on mobile. Reduced motion shows a static readable layout, and the stream has a pause control.
- **Constraints:** no new animation dependency, no scroll hijacking or WebGL on public pages, and no theme switcher.
- **Pending:** the product-design audit recommends **Direction C, Professional Hybrid**. Founder approval is pending, and frontend implementation is NO-GO until a design is approved.

## Current roadmap

| Item | Status |
| --- | --- |
| Learning rebuild (Python Journey, study workspace, Journey Polish) | Current; Journey Polish is ready for local review, with founder visual acceptance pending |
| Product design audit and Figma art direction | Done; founder review pending |
| Figma project audit (4 Dec) | Done; stop point at founder review |
| **figma-design-refinement** | Next authorized task |
| 2B.4.4.1D: secure code runner qualification | Proposed |

## Repository conventions

- **Branch:** `fix/stage-3-2-stabilization`, 19 unpushed commits over `main` (`f3c49b2`). Commit with Conventional Commit prefixes such as `feat(scope):`, `fix:`, `chore:`, `docs:`, `test:` and `build:`.
- **Formatting:** Prettier with `printWidth` 100, double quotes, trailing commas and `endOfLine: auto`. ESLint 9 flat config runs Prettier as a rule and ignores `docs/**` and `functions/lib/**`.
- **Design work (`AGENTS.md`):** inspect the current flow first. Source components only from uiverse, animate-ui, vengenceui, uilora and forgeui, after reading their official docs. Keep one visual system and preserve working behavior.
- **Phase documentation:** each phase writes `docs/<phase>/` with FINAL_REPORT, README, KNOWN_LIMITATIONS, a skills audit and an evidence folder, plus a review `*.zip`. Zips and evidence binaries are gitignored.
- **Standing rules:** no deployment, no production Firebase, no real user data, synthetic fixtures only. New flags are opt-in and need a rollback path.

## Local commands

Run app commands on Node 24 and Functions commands on Node 22.

```powershell
npm install; npm --prefix functions install
npm run dev                       # http://localhost:3000
npm run typecheck
npm run lint
npm run test:unit
npm --prefix functions test       # builds lib, then node --test
npm run build
npm run test:emulator             # Firestore emulator + Rules tests (Java)
npm run test:e2e
npm.cmd run demo:preflight; npm.cmd run demo:learning   # see docs/LEARNING_DEMO_RUNBOOK.md
```

## Relevant installed skills (design track)

| Skill | Use |
| --- | --- |
| `figma:figma-use`, `figma:figma-generate-design`, `figma:figma-generate-library` | Native Figma reading, writing and component library work through the official MCP |
| `figma:figma-design-to-code`, `figma:figma-code-workflows`, `figma:figma-code-connect` | Design-to-code handoff, used later |
| `figma:figma-spec`, `figma:figma-implement-motion` | Specs and motion handoff |
| `design:design-critique`, `design:design-system`, `design:accessibility-review`, `design:ux-copy`, `design:design-handoff` | Critique, system and accessibility gates |
| `impeccable`, `design-taste-frontend`, `frontend-design` | Visual quality bar and frontend build, used later |
| `accessible-animation`, `micro-interaction`, `animation-principles` | Motion quality and reduced-motion handling |
| `superpowers:brainstorming`, `superpowers:verification-before-completion` | Process gates |
