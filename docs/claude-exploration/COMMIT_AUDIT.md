# Commit audit

There are 19 local commits on `fix/stage-3-2-stabilization` above baseline `f3c49b2`, none of them pushed. All were created on 4 Dec 2026 with author `Your Name` and a `Co-Authored-By: Claude Opus 5.5` trailer.

## Baseline

`f3c49b2` — `feat: add i18n support and language-based matching` (Abdullajonov Muhammadqodir, 2 Nov 2026). It is the tip of `main` and `origin/main`.

## Commits (oldest first)

| # | Commit | Subject | Files | + / − |
| ---: | --- | --- | ---: | --- |
| 1 | `3ce52e6` | chore: update tooling, ignore rules and remove stale workspace files | 17 | +14,205 / −4,854 |
| 2 | `1d46e50` | chore(firebase): add project aliases, emulator configs, indexes and rules hardening | 9 | +797 / −105 |
| 3 | `8bcf6e4` | feat(functions): add private chat, message and room exchange backend | 8 | +1,098 |
| 4 | `1f625d5` | feat(functions): add calendar 2.0 reservations and session availability | 10 | +1,362 |
| 5 | `b14ecc8` | feat(functions): add learning service, XP ledger and V2 pilot backend | 24 | +4,241 |
| 6 | `bbf7e98` | feat(functions): wire new callables, activity counts, QA tooling and deploy prep | 29 | +2,173 / −271 |
| 7 | `04fce4f` | feat(ui): add shared design tokens, light app theme and motion system | 38 | +1,708 / −141 |
| 8 | `e9fa3e0` | feat(landing): rebuild public landing with light stream and skill exploration | 25 | +3,307 / −223 |
| 9 | `a1828ec` | feat(i18n): make interface Uzbek only and drop language switcher | 6 | +1,293 / −449 |
| 10 | `e3003ba` | feat(auth): add shared auth layout, password recovery and onboarding | 15 | +1,285 / −113 |
| 11 | `d2f1fa6` | feat(chat): add chat workspace, consent flow and conversation UI | 19 | +3,331 / −409 |
| 12 | `d433e8a` | feat(calendar): add calendar 2.0 booking, lifecycle and notifications UI | 27 | +3,732 / −304 |
| 13 | `a405e78` | feat(learning): add learning paths, Python journey and study workspace | 98 | +24,930 |
| 14 | `57d487e` | feat(app): add navigation, personal dashboard, partner discovery and activity counts | 59 | +6,667 / −643 |
| 15 | `1d48864` | test: add unit, emulator and browser regression suites | 144 | +27,867 / −151 |
| 16 | `60b9175` | chore(scripts): add demo, QA, release preflight and learning tooling | 55 | +7,574 |
| 17 | `cb56dbc` | docs: add phase reports, audits, runbooks and replica research | 859 | +130,749 |
| 18 | `9f4148d` | fix: run stage1 tests from any directory and clear lint errors | 6 | +368 / −189 |
| 19 | `995f972` | build(functions): rebuild compiled lib from current sources | 71 | +4,836 / −15 |

Commits 1–17 package about one month of previously uncommitted work, grouped by feature area. Commits 18–19 are the only code changes made in the stabilization session.

## Integrity caveat

The work was split **by file**, not by hunk. Shared files such as `functions/src/index.ts`, `src/routeTree.gen.ts` and `package.json` landed in whichever group came first. **Intermediate commits are not guaranteed to build or pass tests on their own.** Only HEAD was verified; see [TEST_REPORT.md](TEST_REPORT.md). Treat the series as one reviewable change, or squash it when merging.

Commit 1's large line count comes mostly from `package-lock.json`. It also records the deletion of `.aistudio/…`, `.lovable/project.json` and the root `LOYIHA_*.md` files. Those changes were already present, uncommitted, in the working tree before the session.

## `9f4148d` — files changed

| File | Change |
| --- | --- |
| `test/helpers/stage1-source.mjs` | Resolves `functions/src/*.ts` and `functions/package.json` from the helper's own location (`new URL("../../", import.meta.url)`) instead of the process working directory. Removes the unused `resolve` import. No assertion or test logic changed. |
| `eslint.config.js` | Adds `docs/**`, `e2e/artifacts/**` and `.playwright-cli/**` to the global ignores. See [TEST_REPORT.md § ESLint](TEST_REPORT.md#eslint-coverage). |
| `e2e/recovery.browser.cjs` | Prettier formatting only |
| `e2e/redact-auth-links.cjs` | Prettier formatting only |
| `e2e/scroll-recording.cjs` | Prettier formatting only |
| `e2e/scroll-reveals.browser.cjs` | Prettier formatting only |

## `995f972` — files changed

The commit adds or updates 71 generated files under `functions/lib/` produced by `tsc`:

- **New:** `activity-counts.js`, `calendar-v2/*.js` (7 modules), `d4-qa.js`, `learning/*.js` (14 modules plus `expanded/*` with 7) and `session-availability.js`, each with its `.map` file.
- **Updated:** `index.js`, `chat.js`, `chat-access.js` and the maps for `chat-read`, `chat` and `index`.

There are no source changes. See [RUNTIME_COMPATIBILITY.md § functions/lib](RUNTIME_COMPATIBILITY.md#functionslib-build-artifacts) for the parity verification and two stale leftovers that `bbf7e98` committed.

## Recommended before any push (not performed)

1. Set the real git identity, then rewrite authorship of these unpushed commits.
2. Decide whether to keep tracking `functions/lib` (see [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md)).
3. Push the branch and open a pull request against `main`.
