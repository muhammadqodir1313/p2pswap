# Test report

All checks ran at HEAD `995f972` on 4 December 2026 against a clean working tree (only the two untracked artifacts were present). Nothing was deployed, and no emulator, browser suite or remote Firebase project was used.

## Intended runtimes

### Application — Node 24.22.2

| Command | Exit | Result |
| --- | ---: | --- |
| `npm run typecheck` (`tsc --noEmit` for app and `e2e/tsconfig.json`) | 0 | No errors |
| `npm run lint` (`eslint .`) | 0 | 0 errors, 13 warnings, about 10 s |
| `npm run test:unit` | 0 | 326 tests, 326 pass, 0 fail |
| `npm run build` (env check, `vite build`, `prepare-dist`) | 0 | Client, SSR and Nitro builds succeeded; SSR `index.html` prerendered |

### Functions — Node 22.23.4

| Command | Exit | Result |
| --- | ---: | --- |
| `npm --prefix functions run typecheck` | 0 | No errors |
| `npm --prefix functions run lint` | 0 | No output; uses the root ESLint and config |
| `npm --prefix functions test` (runs `pretest: tsc` first) | 0 | 103 tests in 6 suites, 103 pass, 0 fail |

After the Functions build, `git status` still showed no tracked changes, so the compiled `lib` matches the source.

`functions/test/deploy_preparation.test.mjs:64` deliberately compiles `export const invalid: number = "not a number"` to confirm that deploy prep rejects a failing build. That produces the `# src/index.ts(1,14): error TS2322` line in the log; it is **expected output, not a failure**.

## Earlier session on Node 26.13.0 (for comparison)

| Check | Before fixes | After `9f4148d` |
| --- | --- | --- |
| Functions tests (run from `functions/`) | 69/70. `session-availability.test.mjs` crashed with ENOENT before registering its 34 tests | 103/103 |
| App unit tests | 326/326 | 326/326 |
| Lint | 253 Prettier errors, run took over 10 minutes | 0 errors, about 10 s |
| Typecheck and build | Pass | Pass |

The results on Node 24 and 22 match Node 26 exactly.

## Not run (out of scope or needs services)

- `test:emulator` and `test:rules` (Firestore emulator with Java), `test:chat`, `test:e2e`, `test:workers` and `demo:*` suites. These need running emulators, browsers or demo credentials. The handoff brief covered application and Functions tests only.
- Physical-device, screen-reader and production checks.

## ESLint coverage

Measured by asking ESLint (`isPathIgnored` and `calculateConfigForFile`) about every tracked JS/TS file:

| Area | Tracked | Linted | Ignored |
| --- | ---: | ---: | ---: |
| `src` | 275 | 275 | 0 |
| `functions/src` | 40 | 40 | 0 |
| `functions/test` | 8 | 8 | 0 |
| `functions/scripts` | 1 | 1 | 0 |
| `e2e` | 79 | 79 | 0 |
| `test` | 61 | 61 | 0 |
| `scripts` | 47 | 47 | 0 |
| Root config files | 5 | 5 | 0 |
| `functions/lib` (generated) | 41 | 0 | 41 |
| `docs` | 34 | 0 | 34 |

- **No application, Functions, test or maintained script file is ignored.** Outside `docs/` and `functions/lib/`, nothing is ignored, and no file falls through without a matching config.
- `e2e/artifacts/**` and `.playwright-cli/**` contain only gitignored local verification output.
- The 34 tracked `docs/` scripts are one-off audit and capture tools: Figma audit `tools/`, product-design `capture.mjs` and motion-evidence helpers. Nothing in the app imports them. Linted directly with `--no-ignore`, they produce 847 `prettier/prettier` errors and 2 parse errors, so they were never lint-clean. Ignoring `docs/**` also stops ESLint from crawling the multi-megabyte `docs/**/runtime/app.js` evidence bundles, which caused the 10-minute runs.

## Remaining 13 warnings (`react-refresh/only-export-components`)

All 13 are development-only (React Fast Refresh) and have no production effect. They come from standard shadcn/ui and React-context patterns that export a non-component next to components.

| Location | Export that triggers it |
| --- | --- |
| `src/components/ui/badge.tsx:32` | `badgeVariants` (cva) |
| `src/components/ui/button.tsx:72` | `buttonVariants` (cva) |
| `src/components/ui/toggle.tsx:42` | `toggleVariants` (cva) |
| `src/components/ui/form.tsx:163` | `useFormField` hook |
| `src/components/ui/navigation-menu.tsx:111` | `navigationMenuTriggerStyle` |
| `src/components/ui/sidebar.tsx:743` | `useSidebar` hook |
| `src/lib/auth.tsx:203, 208, 229` | `useAuth`, `useRequireAuth`, `useRequireAdmin` alongside the provider |
| `src/lib/i18n/index.tsx:10, 44, 90` | `i18n` / constants re-export, `useTranslation`, `spokenLanguageLabel` |
| `e2e/fixtures/learning-workspace-quiz.tsx:58` | Test fixture component with no exports |

The only effect is that editing these files triggers a full page reload instead of a hot swap. Fixing them would mean moving hooks and variants into separate files, which would be refactoring outside this task, so they were left as they are.
