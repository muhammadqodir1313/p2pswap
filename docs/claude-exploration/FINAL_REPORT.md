# PeerSwap — Claude exploration handoff

4 December 2026 · **Verification complete. No commits, pushes, history changes, deployments, deletions or Figma edits were made in this handoff.**

## Verdicts

| Area | Verdict |
| --- | --- |
| Repository state | **CLEAN.** Branch `fix/stage-3-2-stabilization` with HEAD `995f972` is 19 commits over `f3c49b2` (`origin/main`). The only untracked files are the two artifacts. |
| Push status | **NOT PUSHED.** The remote holds only `main` at `f3c49b2`. |
| Runtime intent | **CONSISTENT.** App on Node 24.22.2 (`.nvmrc`, engines `>=24.12.0`); Functions on Node 22.23.4 (`functions/.nvmrc`, engines `22`, `nodejs22`). No CI config exists. |
| Tests on intended runtimes | **PASS.** Node 24: typecheck, lint (0 errors), 326/326 unit tests, production build. Node 22: Functions typecheck, lint, 103/103 tests. |
| ESLint ignores | **SAFE.** All 563 tracked source, Functions, test and script files are linted. Only `docs/**` tools and evidence and the generated `functions/lib/**` are ignored. 13 development-only Fast Refresh warnings remain. |
| functions/lib | **MATCHES SOURCE.** A fresh Node 22 `tsc` build reproduces it byte for byte. Two stale tracked leftovers (`calendar.js` and `build-manifest.json`) are unused. Deploys always rebuild. |
| Untracked `a.playState`, `innerWidth})` | **SAFE TO DELETE.** Both are Playwright eval error output created by unquoted `=>` shell redirects. Not deleted. |
| Project context | **PREPARED.** See [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) and [PROPOSED_CLAUDE.md](PROPOSED_CLAUDE.md). No root `CLAUDE.md` existed, and none was created. `AGENTS.md` is untouched. |
| Figma readiness | **READY (read).** The official Figma MCP is connected on an Education Full seat, and both PeerSwap files are readable. Writes are untested by design. |

## What was verified, and how

1. **Repository.** Checked with `git branch -vv`, `rev-list`, `ls-remote`, `branch -r --contains`, `status`, `stash list` and per-commit `--stat`. → [REPOSITORY_STATUS.md](REPOSITORY_STATUS.md), [COMMIT_AUDIT.md](COMMIT_AUDIT.md)
2. **Runtime.** Read `.nvmrc` files, `engines`, lockfiles and Firebase `runtime` fields, and looked for CI config. The checks ran on **existing, OpenJS-signed portable Node 24.22.2 and 22.23.4** binaries left by earlier PeerSwap QA phases and documented in their reports. Nothing was installed. → [RUNTIME_COMPATIBILITY.md](RUNTIME_COMPATIBILITY.md)
3. **Tests and lint.** Coverage was measured per tracked file through the ESLint API, and the ignored `docs/` scripts were linted separately to prove they are not app code. → [TEST_REPORT.md](TEST_REPORT.md)
4. **Functions build.** Covered the tracking history, the `prepare:deploy` policy, a rebuild-parity check, source-to-output mapping and entry-point wiring for the learning, calendar 2.0, activity-count and session-availability modules. → [RUNTIME_COMPATIBILITY.md § functions/lib](RUNTIME_COMPATIBILITY.md#functionslib-build-artifacts)
5. **Untracked files.** Read in full, with origin traced to a `.playwright-cli` console log from the same minute. → [REPOSITORY_STATUS.md](REPOSITORY_STATUS.md#untracked-files)
6. **Context.** Drawn from `PRODUCT.md`, `DESIGN.md`, `AGENTS.md`, `docs/ROADMAP.md`, the Learning V2 ADR, the XP ADRs and Policy 2 report, runner qualification, the product-design and Figma audits, `firestore.rules`, `product-mode.ts` and `session-availability.ts`. → [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md)
7. **Figma.** Used `whoami`, `create_session` and page-level `get_metadata` on both files. → [FIGMA_READINESS.md](FIGMA_READINESS.md)

## Remaining blockers and decisions

These are listed in full in [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md). The main ones:

- **Before pushing:** fix the placeholder git author (`Your Name`) on all 19 commits. Intermediate commits are not individually buildable.
- **Runtimes:** the pinned Node versions are available only as temp-folder copies. A durable install needs authorization.
- **`functions/lib` policy:** decide whether to keep tracking it, and remove the 2 stale files if so.
- **Hygiene:** `.env` (publishable Supabase keys) and `bun.lock` are tracked, and the README has broken links.
- **Design:** the founder must choose the art direction (the audit recommends C) before figma-design-refinement starts. Frontend implementation stays NO-GO.
- **Product:** Python execution and mastery remain blocked pending runner qualification (2B.4.4.1D).

## Deliverables

`docs/claude-exploration/`: FINAL_REPORT, REPOSITORY_STATUS, COMMIT_AUDIT, RUNTIME_COMPATIBILITY, TEST_REPORT, PROJECT_CONTEXT, FIGMA_READINESS, KNOWN_LIMITATIONS and PROPOSED_CLAUDE.

The review archive is `claude-exploration.zip` at the repository root. It is gitignored by the `*.zip` rule.

**Stop point.** The handoff is complete, and the next authorized task is figma-design-refinement.
