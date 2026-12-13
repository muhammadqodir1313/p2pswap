# Proposed CLAUDE.md (not installed)

The repository has **no `CLAUDE.md`**. `AGENTS.md` holds the existing UI and design-source instructions and must stay authoritative. The text below is a proposal: to adopt it, copy everything under the rule into a root `CLAUDE.md`. It deliberately points to `AGENTS.md` instead of duplicating it, so the two cannot drift apart.

---

# PeerSwap — Claude Code instructions

Read `AGENTS.md` first: its UI and component-source rules apply to all design and frontend work. Full context lives in `docs/claude-exploration/PROJECT_CONTEXT.md`.

## Product invariants

- The interface is **Uzbek only**. Never invent users, testimonials, ratings or metrics, and label illustrative content DEMO.
- **Learning XP and PeerPoints are separate.** XP never enters profiles, Discover, PeerPoints or financial writes.
- MVP-1 is chat-first. Session and finance callables stay disabled (`MVP1_FINANCIAL_SESSION_DISABLED`). Don't re-enable them.
- **No Python execution exists.** Never claim to run or grade Python, and don't award Python mastery or XP.
- Learning V2, XP and Journey features are opt-in, emulator-only flags. Keep a rollback path.

## Safety

- **Never deploy** or touch the `production` Firebase alias, real accounts or real data. Use synthetic fixtures and the emulators.
- Firestore Rules default-deny. Backend-owned collections stay `if false`, and new writes go through callables.
- Don't force-push or rewrite pushed history. Commit only when asked.
- Figma: `PeerSwap — Product Design V2` (`hQIoVYIPSwqrimz9NJIqDT`) is experimental, and the historical file (`khx9TrLSUaulF7A70LVTeU`) is preserved read-only. Don't create, move or delete Figma files without explicit approval.

## Runtimes and commands

- App: Node **24.22.2** (`.nvmrc`). Functions: Node **22.23.4** (`functions/.nvmrc`).
- `npm run typecheck` · `npm run lint` · `npm run test:unit` · `npm --prefix functions test` · `npm run build`
- Emulator Rules tests: `npm run test:emulator` (needs Java). Learning demo: see `docs/LEARNING_DEMO_RUNBOOK.md`.

## Conventions

- Prettier (width 100, double quotes) runs through ESLint. `docs/**` and `functions/lib/**` are lint-ignored.
- Use Conventional Commits (`feat(scope):`, `fix:`, `docs:` …).
- Each phase writes `docs/<phase>/` (FINAL_REPORT, README, KNOWN_LIMITATIONS, evidence). Review zips and evidence binaries are gitignored.
- Preserve the approved palette and motion in `DESIGN.md`. Light app surfaces live in `src/components/app-theme.css`.
