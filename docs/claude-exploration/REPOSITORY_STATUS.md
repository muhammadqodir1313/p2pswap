# Repository status

Verified 4 December 2026. Read-only inspection; no commits, pushes, rebases, amends, resets or deletions were made during this handoff.

## Branch and HEAD

| Item | Value |
| --- | --- |
| Current branch | `fix/stage-3-2-stabilization` (no upstream configured) |
| HEAD | `995f9723fe62b958bbdd7038d6c39808fa5afbe2` — `build(functions): rebuild compiled lib from current sources` |
| Baseline | `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e` — `feat: add i18n support and language-based matching` (2 Nov 2026, Abdullajonov Muhammadqodir) |
| Baseline location | Tip of local `main` and `origin/main` |
| Local commits above baseline | 19 (`git rev-list --count origin/main..HEAD`) |
| Remote | `origin` → `github.com/muhammadqodir1313/p2pswap` |

## Push status

**None of the 19 commits has been pushed.**

- `git ls-remote --heads origin` lists only `refs/heads/main` at `f3c49b2`.
- `git branch -r --contains HEAD` and `--contains 3ce52e6` (the first new commit) return nothing.
- The branch has no upstream tracking reference.

## Working tree

```
?? a.playState
?? innerWidth})
```

There are no staged, modified or deleted tracked files and no stash entries. The only untracked files are the two shell-redirect artifacts described below. Everything else that existed before is either committed or excluded by `.gitignore`.

## Untracked files

| File | Size | Modified | Contents | Origin | Safe to delete |
| --- | ---: | --- | --- | --- | --- |
| `a.playState` | 196 B | 5 Nov 2026 09:48 | A Playwright `SyntaxError: Unexpected token '='` stack trace | `playwright-cli eval` with an unquoted arrow function such as `a => a.playState`. The shell read `>` as an output redirect and wrote the eval error into a file named after the remaining text. | **Yes** |
| `innerWidth})` | 390 B | 6 Nov 2026 07:50 | A `SyntaxError: Unexpected token ')'` stack trace, page URL `http://127.0.0.1:3000/` and a pointer to `.playwright-cli/console-2026-11-06T02-50-33-150Z.log` | Same mechanism, from an expression like `() => ({ w: innerWidth })`. The timestamp matches that console log (02:50 UTC = 07:50 +05:00). | **Yes** |

Neither file contains source code, configuration or data. Both were left in place as instructed.

## Ignored local material (not versioned, still on disk)

`3ce52e6` added these `.gitignore` rules:

```
*.zip
.playwright-cli/
docs/**/runtime/
docs/**/evidence/**/*.png
```

The rules exclude about 260 MB of QA evidence: Playwright traces, bundled `app.js` snapshots and 877 screenshots, plus every review archive (`*.zip`). The files remain on disk. Reports that link to evidence screenshots render without those images when viewed from git.

## Other observations (pre-existing, not changed)

- **`.env` is tracked.** It has been in pushed history since `9c0ae91` (Sep 2026) and holds only Supabase publishable (client-side) keys: `VITE_SUPABASE_*`, `SUPABASE_*`. No commit in this branch touched it. See [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md).
- **`bun.lock` is tracked** alongside `package-lock.json`. npm is the documented package manager.
- **Broken README links.** `README.md` still links `./LOYIHA_DOKUMENTATSIYASI.md` and `./LOYIHA_HISOBOTI.md` at the root, but those files now live under `docs/`.
- **Placeholder author.** Git `user.name` is `Your Name`, and all 19 new commits carry that author.
