# PeerSwap — Claude Code instructions

Read `AGENTS.md` first: its UI and component-source rules apply to all design and frontend work, and this file does not replace them. Full product context lives in `docs/claude-exploration/PROJECT_CONTEXT.md`.

## Founder decisions (4 December 2026)

- **Design direction.** Figma concepts A, B and C are rejected as final designs. A genuinely new professional concept is authorized; it lives on the V2 page `03 — Crafted Learning`. A/B/C stay preserved for reference.
- **Benchmark.** Coddy is the primary benchmark for Learning graphical craft (node material, path, preview, button tactility). Never copy Coddy assets, characters or fictional activities and rewards.
- **Task naming.** Use descriptive task names (for example `figma-design-refinement`), not nested numeric phases such as `2B.4.4.1D`.
- **Figma files.** Work only in `PeerSwap — Product Design V2` (`hQIoVYIPSwqrimz9NJIqDT`). Never modify the historical file `khx9TrLSUaulF7A70LVTeU`. Never create unnecessary Figma files.
- **Implementation gate.** Frontend implementation of a new design requires explicit founder design approval. The founder **accepted the Crafted Learning direction on 4 December 2026** for full-product design. Implementation in code still needs a separate, explicit approval. On 4 December 2026 the founder approved implementing the **Python Learning Journey** screen (Coddy-level craft; `docs/learning-journey-crafted/`). Other screens still need approval.
- **Git and deploy.** No commit, push, deploy or history rewriting without separate, explicit authorization for that action.
- **Python.** The current lack of Python execution (runner gates A–D PARTIAL or BLOCKED) is **current implementation status, not a permanent prohibition**. Until execution is qualified, never claim to run or grade Python, and never award Python mastery or XP.
- **Languages.** The app **interface is Uzbek only**. That is separate from the **learning-content languages** a course may teach or use (for example Python code, English identifiers, Ingliz tili courses). Do not translate the UI, and do not assume content must be Uzbek.

## Product invariants

- Never invent users, testimonials, ratings, learner metrics, XP, mastery or features. Label illustrative content `DEMO`.
- **Learning XP and PeerPoints are separate.** XP never enters profiles, Discover, PeerPoints or financial writes.
- **Learning gems (founder decision, 4 December 2026; `docs/learning-economy/ADR.md`).** Gems are a Learning-only currency, separate from XP. They may become PeerPoints **only** through the one-way, capped, server-side exchange: 100 gems = 1 PeerPoint, at most 2 PeerPoints a month on Free and 5 on Pro. No energy system. Python earns no gems until execution is qualified. Emulator only, behind `VITE_LEARNING_GEMS` and `PEERSWAP_LEARNING_GEMS`. Production needs a separate decision.
- MVP-1 is chat-first. Session and finance callables stay disabled (`MVP1_FINANCIAL_SESSION_DISABLED`). Do not re-enable them.
- Learning V2, Mastery and XP Policy 2 are verified only on the local emulator pilot. XP features are opt-in flags; keep a rollback path. On 8 December 2026 the founder removed the old Journey designs: with `VITE_LEARNING_V2` the Crafted Journey is the only Journey, with no flag to roll back (`docs/old-journey-removal/`).

## Safety

- **Never deploy** or touch the `production` Firebase alias, real accounts or real learner data. Use synthetic fixtures and the emulators.
- Firestore Rules default-deny. Backend-owned collections stay `if false`; new writes go through callables.
- Do not change Firebase config, Rules, Authentication, chat consent, calendar logic, runtime versions or the Functions build policy without a task that authorizes it.

## Runtimes and commands

- App: Node **24.22.2** (`.nvmrc`). Functions: Node **22.23.4** (`functions/.nvmrc`). Do not change pins to suit a machine.
- `npm run typecheck` · `npm run lint` · `npm run test:unit` · `npm --prefix functions test` · `npm run build`
- Emulator Rules tests: `npm run test:emulator` (needs Java). Learning demo: `docs/LEARNING_DEMO_RUNBOOK.md`.

## Conventions

- Prettier (width 100, double quotes) runs through ESLint. `docs/**` and `functions/lib/**` are lint-ignored.
- Conventional Commits (`feat(scope):`, `fix:`, `docs:` …), only when a commit is authorized.
- Each task writes `docs/<task-name>/` (FINAL_REPORT, KNOWN_LIMITATIONS, evidence). Review zips and evidence binaries are gitignored.
- Design tokens for the new direction are the Figma `Crafted / Color` and `Crafted / Dimension` collections (code syntax `var(--ps-…)`); see `docs/figma-design-refinement/DESIGN_SYSTEM.md`. Until implementation is approved, the shipped palette and motion in `DESIGN.md` and `src/components/app-theme.css` remain authoritative for code.
