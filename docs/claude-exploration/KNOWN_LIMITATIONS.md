# Known limitations and open decisions

None of these was changed during this handoff. Each one needs a decision or a separately authorized task.

## Repository

| # | Item | Impact | Suggested action |
| ---: | --- | --- | --- |
| 1 | All 19 commits use author `Your Name` | Wrong attribution if pushed | Set `git config user.name/user.email`, then rebase `--exec "git commit --amend --no-edit --reset-author"` onto `f3c49b2` **before** pushing (safe because nothing is pushed). Not done, because history rewriting was out of scope. |
| 2 | Commits were grouped by file, so intermediate commits may not build | Bisecting inside the series is unreliable | Review and merge as one PR, or squash |
| 3 | The 19 commits are unpushed | Work exists only on this machine | Push the branch when ready (not authorized here) |
| 4 | `a.playState` and `innerWidth})` are untracked | Clutter | Safe to delete (verified as Playwright eval error output) |
| 5 | `.env` is tracked, in pushed history since Sep 2026 | Exposes Supabase **publishable** client keys (designed to be public, but Supabase appears to be legacy) | Consider untracking `.env` and relying on `.env.example`. Rotate only if a non-publishable key is ever added. |
| 6 | `bun.lock` is tracked alongside `package-lock.json` | Two lockfiles can drift | Remove one; npm is the documented manager |
| 7 | `README.md` links root `LOYIHA_*.md`, which moved to `docs/` | Broken links | Update the links |
| 8 | About 260 MB of QA evidence and all review zips are gitignored | Report screenshots don't render from git; evidence exists on this disk only | Keep, or archive externally if it must be shared |

## Runtime

| # | Item | Impact | Suggested action |
| ---: | --- | --- | --- |
| 9 | Only Node 26.13.0 is installed system-wide | Default `npm` runs off-pin | Install Node 24.22.2 and 22.23.4 through an approved version manager (not authorized here) |
| 10 | The pinned runtimes used for verification sit in `%LOCALAPPDATA%\Temp\peerswap-phase2-runtime` | Temp cleanup can delete them | Same as #9 |
| 11 | No CI configuration exists | No automated runtime or test enforcement | Add a CI workflow pinned to 24 and 22 later |

## Functions build output

| # | Item | Impact | Suggested action |
| ---: | --- | --- | --- |
| 12 | `functions/lib` is tracked, though deploys always rebuild it through `prepare:deploy` | Redundant generated churn in diffs | Decide: either ignore `functions/lib/` and untrack it, or keep it tracked and always commit fresh builds |
| 13 | Tracked stale `functions/lib/calendar.js` (+ `.map`) has no source | Dead file, unused and dropped at deploy | Remove if `lib` stays tracked |
| 14 | Tracked `functions/lib/build-manifest.json` is stale (13 of 40 inputs) | Misleading; deploy rewrites it | Remove, or regenerate it with `prepare:deploy` |

## Lint and tests

| # | Item | Impact | Suggested action |
| ---: | --- | --- | --- |
| 15 | 13 `react-refresh/only-export-components` warnings | Development hot reload falls back to a full reload for those files | Optional: split hooks and `cva` variants into separate modules |
| 16 | The 34 tracked `docs/**` tool scripts are unlinted (847 Prettier errors and 2 parse errors) | No impact on the app | Leave ignored, or move maintained tools to `scripts/` |
| 17 | Emulator, Rules, e2e, chat and demo suites were not run in this handoff | Their state at HEAD is unverified here | Run `npm run test:emulator` and the browser suites before release |

## Product and design (carried forward from phase reports)

- Python execution, trusted grading, Python mastery and XP, Python enrollment and cross-device progress are all **BLOCKED or NO-GO** pending runner qualification (2B.4.4.1D).
- Learning V2, Mastery and XP Policy 2 are verified only on the **local emulator** two-competency pilot. They are not in production.
- Journey Polish visual acceptance, Figma art direction and the product-design direction all await **founder approval**. Frontend redesign implementation is NO-GO until a design is approved.
- Physical-device, screen-reader and broad assistive-technology checks remain open across phases.
- The `plugin:design:figma` connector needs OAuth through `/mcp`. The official Figma MCP works without it.
- Figma write access and multi-mode variables on the Education plan are unverified (no write test was made).
