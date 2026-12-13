# Stage 3.6 — Cloudflare Workers Runtime Certification

Date: 2026-11-05, Asia/Tashkent.

## 1. Executive summary

**Local Workers runtime certification passes. Production deployment remains No-Go.** The actual Nitro Cloudflare entry now serves TanStack SSR correctly in Wrangler/workerd, delivers public assets, hydrates in Chromium, preserves deep-link navigation/refresh and returns proper 404s for invalid/private paths.

A real release defect was found and fixed: Nitro selected the legacy root `index.html` as its catch-all renderer, bypassing the existing TanStack SSR service. All routes initially returned the same 990-byte empty shell with HTTP 200 and no client script. A small explicit Nitro renderer now delegates to that existing service; no application rewrite or new product feature was introduced.

Final result: **103 passing tests**, preserving the 96-test Stage 3.5 baseline (which includes the earlier 94) plus seven focused Workers tests. No production Firebase/Supabase access, provider account inspection, deployment, migration, commit, push or merge occurred. No existing dependency version was upgraded.

## 2. Baseline and exact files changed

Read the Stage 3.2–3.5 reports and historical migration proposal, inspected Git status/diff, scripts, Vite/TanStack configuration, installed adapter source and generated output. The working tree was already dirty. A 67-file byte/hash snapshot of prior changed/untracked files was captured outside Git before editing. Branch remains `fix/stage-3-2-stabilization`; HEAD remains `f3c49b20f7f16ddbf924b56d64287141f7b6ce7e`. Prior reports, application features, Firestore rules and Functions source are preserved.

Stage 3.6 file list, relative to that snapshot:

| File | Change |
| --- | --- |
| `nitro.config.ts` | Explicit Cloudflare preset, compatibility date and renderer; retain Node compatibility and generated Wrangler config. |
| `src/worker-renderer.ts` | Forward Nitro requests to the existing TanStack SSR service through `fetchViteEnv("ssr", req)`. |
| `package.json` | Pin development-only Wrangler 4.157.0; add `test:workers` fresh-build/local-runtime command. |
| `package-lock.json` | Lock Wrangler and its new tooling graph; no previously locked package version changed or disappeared. |
| `tsconfig.json` | Include the new Nitro configuration in strict typechecking. |
| `e2e/run-workers.mjs` | Guarded local Wrangler launcher, port checks, restricted bindings/configuration, cleanup and ignored logs. |
| `e2e/workers.playwright.config.ts` | Separate production-worker Chromium/HTTP suite, one worker and no retries. |
| `e2e/workers.runtime.ts` | Seven runtime, routing, asset, security and hydration regressions. |
| `e2e/README.md` | Reproduction, isolation, asset boundary and certification limits. |
| `docs/STAGE_3_6_REPORT.md` | This report. |

Wrangler was previously absent, so this is a new pinned development tool, not an upgrade to an existing framework. The lock adds 55 package paths, including its platform/tooling dependencies. Nitro, React, TanStack, Vite, Firebase SDKs and existing locked packages retain their stage-start versions. No dependency-major approval was required for an existing package upgrade because none occurred.

Generated `.output`, `dist`, Wrangler state and browser artifacts remain ignored. Backend output was rebuilt and hash-verified through the existing preparation hook, not hand-edited. The generated route-tree content remains unchanged; only build-created line-ending churn is normalized after verification.

Final snapshot verification confirms exactly ten Stage 3.6 changed/new files, all 67 prior files still present and 64 byte-unchanged. Only the earlier changed `package.json`, `package-lock.json` and `e2e/README.md` were extended; the other existing repository edit is the previously clean `tsconfig.json`. Earlier reports, Firestore rules and backend/application source retain their stage-start bytes. `git diff --check` passes, and Workers result JSON is confirmed Git-ignored.

## 3. Cloudflare configuration and root cause

The existing Lovable wrapper continues to supply TanStack Start, React and Nitro plugins. No duplicate plugins were added. The new standard Nitro configuration is:

```ts
{
  preset: "cloudflare-module",
  compatibilityDate: "2026-11-02",
  cloudflare: { nodeCompat: true, deployConfig: true },
  renderer: { handler: "./src/worker-renderer.ts" }
}
```

| Setting | Verified value |
| --- | --- |
| Generated Wrangler config | `.output/server/wrangler.json` |
| Actual worker entry | `.output/server/index.mjs` |
| Assets binding | `ASSETS` |
| Public assets directory | `.output/public` (generated relative path is platform-specific) |
| Compatibility date | `2026-11-02`, explicitly pinned instead of changing with build date |
| Compatibility flags | Existing `nodejs_compat` retained; no new permissive flag |
| Module configuration | Generated `no_bundle: true`, ES module rules for emitted modules |
| Local listener / inspector | `127.0.0.1:8787` / port 9231 |

Installed Nitro source showed that its automatic `index.html` template resolution sets the renderer before Vite SSR auto-detection. The generated catch-all therefore called `renderer-template.mjs`, although the actual TanStack service was already built. The new renderer uses Nitro's exported Vite-runtime dispatcher to select `ssr`, preserving `src/server.ts` and its existing error handling. The legacy HTML source and Node shim are not deleted.

The release path explicitly excludes `dist/server/server.js` and the private server copies inside `dist/.output`. The asset binding points only at `.output/public`, not the complete dist/output root. Real runtime requests for these private paths now return 404; internal modules remain available to the worker module loader only.

The generated worker name remains the inherited configured name. Account, environment, domains, provider limits and routing must be confirmed through a separately approved release process. No account ID, token or production secret was added. Rebuild configuration in the intended CI OS rather than copying Windows-generated paths blindly.

The existing `npm start` remains a Vite preview command; it is not the selected Workers release entry. Certification uses the actual generated worker through Wrangler, and a future approved release must use that worker/configuration and dedicated asset boundary.

## 4. Local Wrangler evidence

Environment: root Node 24.22.2, Functions Node 22.23.4, Java 21; Wrangler **4.157.0**, workerd **1.20261103.1**, Wrangler's nested Miniflare **5.20261103.0-beta**. Existing Nitro remains **3.0.260603-beta**. These are the actual installed/tested versions, not a certification of every future SDK/runtime version.

Reproduce with:

```sh
npm run test:workers
```

That command first builds production output, then runs the actual Wrangler `dev --local` CLI against the generated config. The launcher disables remote bindings, telemetry, dotenv variable loading and provider credentials; rejects occupied ports or unexpected configured service/data bindings; stores state outside generated output; and terminates its child process tree, including workerd. It never invokes the deployment pipeline. The seven tests have no retries.

Cloudflare documents that local Wrangler runs a real workerd process through Miniflare; this is stronger runtime evidence than Vite dev alone, while still being local verification. [Cloudflare local-development documentation](https://developers.cloudflare.com/workers/local-development/).

Before the fix, `/`, `/login`, `/signup`, `/calendar`, an invalid route and private module paths all returned the identical empty template, status 200. After the fix, observed responses included:

| Request | Actual local response |
| --- | --- |
| `/` | 200, route SSR HTML with module bootstrap (4373 UTF-8 bytes in the inspected response) |
| `/login` | 200, rendered email/password form and client scripts |
| `/signup` | 200, rendered registration fields and client scripts |
| `/calendar`, `/sessions` | 200, distinct route-specific anonymous SSR |
| `/not-a-peerswap-route` | 404, application's existing not-found page |
| `/server/server.js`, `/.output/server/index.mjs`, `/.env`, `/functions/lib/index.js` | 404; no internal file contents |
| GET/POST `/api/adminResolveSession` | 404; not a privileged Worker operation |
| HEAD `/login` | 200, empty response body |
| Hashed JS/CSS and favicon | 200, bytes match the dedicated public files; hashed assets have immutable caching |

Two preparation failures were investigated rather than hidden: an initial Windows `spawn EBUSY` while npm was still completing tooling installation, and a build lock when a manual Wrangler session held state under `.output/server/.wrangler`. Installation completed, the manual process was stopped, and subsequent builds succeeded. The reproducible launcher writes state to ignored root `.wrangler/certification` and starts only after a fresh build. Neither failure required an application workaround or architecture change.

The final fresh-build Workers suite passed all seven tests in 2.9 seconds, excluding build/startup. Logs and result JSON are ignored under `e2e/artifacts/workers/`; earlier diagnostic/final command logs are outside Git at `%TEMP%/peerswap-stage36-*.log`.

## 5. SSR, runtime and hydration verification

The runtime tests require real rendered form fields and module scripts, distinct route bodies and absence of the empty root template. Chromium waits for enabled Auth-controlled fields, follows the React link from login to signup, checks an in-memory window marker survives navigation (no full-document navigation), reloads the deep link and verifies fields become enabled again. No page errors or hydration-error messages were observed. Static assets are checked against on-disk bytes, not merely status 200.

Inspection of emitted server modules found only these explicit Node platform imports: `node:async_hooks`, `node:buffer`, `node:process`, and `node:stream`. No unsupported-API exception occurred while loading the actual worker and exercising the tested SSR routes/methods. The original filesystem-based Node shim is outside the worker entry and asset boundary.

Current Cloudflare documentation enables Node compatibility automatically for dates from 2026-08-04; retaining the existing positive flag is supported. The pinned configuration is the one actually tested. Node compatibility is not a guarantee that every Node API works: some imports are partial/stubs, so no general support for privileged SDKs or arbitrary server-side Node operations is claimed. [Cloudflare Node compatibility documentation](https://developers.cloudflare.com/workers/runtime-apis/nodejs/).

## 6. Firebase compatibility

Firebase client SDK **13.0.0** remains unchanged. It loads as part of the SSR/browser module graph without a Workers runtime exception. Auth initialization completes anonymously after browser hydration, verified by the enabled login submit button and absence of page errors. No production registration/login was attempted.

The worker browser suite intercepts every non-local HTTP request and all WebSockets before transmission. It observes the intended named-database resource in an intercepted Firestore request and aborts it. This proves the built browser selects the configured project/database without reading that database. It is not a successful production RPC test, and the expected offline diagnostic is not represented as one.

Configured candidate pair remains project `beaming-multiplexer-qsmzh`, database `ai-studio-p2pswap-dd0d3ce1-74df-4783-ac3d-28766ee593b1`. The configuration test verifies the frontend database matches `firebase.json`. The separate Firestore suite enforces the same strict rules in that named database **under `demo-peerswap`**, as well as its default emulator database. Local CLI resolution verifies the intended deployment target. No live project/database was queried.

Firebase Admin, settlement, admin authorization and database writes remain in Cloud Functions. Emitted public and Worker modules contain no `firebase-admin` reference. Worker SSR does not perform profile/settlement queries; browser effects and authenticated callables retain the existing architecture. No Firebase server credentials or privileged worker binding were introduced.

Full authenticated two-user registration, profile/skills, matching, acceptance, chat, attendance, settlement, calendar, quota, upgrade-request and admin journeys passed separately against local Auth/Firestore/Functions emulators through the existing Vite browser suite. The production worker suite specifically certifies SSR, anonymous Auth initialization, hydration and browser configuration; it does not claim a deployed Workers-to-production Firebase integration test.

Existing backend `FIRESTORE_DATABASE_ID` override/default fallback, actual cloud region/IAM/index configuration and trusted-admin scope remain release review items. They were not changed to make Workers tests pass. Frontend Node build-engine requirements are separate from the workerd runtime; Functions remains Node 22.

## 7. Security findings

- Public output is recursively checked for private-key/service-account/modern Supabase secret signatures, privileged service-role variable references, Admin SDK references, environment files, source maps and private build directories. No matches were found. Credential checks assert boolean results so failures do not print matching secret values. This is a targeted scan, not proof against every possible credential format.
- Existing Firebase configuration and Supabase publishable configuration are public client settings. No new secret values were added to local config or public assets. The Supabase skill's client/server key boundary guidance was applied to this review; no Supabase service operation or signaling upgrade occurred.
- Production build still rejects enabled Firebase emulator mode. No test-only production auth bypass or emulator feature flag was added. Worker browser requests to configured external services are aborted; backend integration uses guarded demo emulators.
- The generated configuration supplies only local ASSETS to certification. No KV, D1, R2, service bindings or privileged secrets are needed for the tested frontend. No provider login, account enumeration or remote binding was used.
- Invalid/private/backend-operation paths are denied with 404. No permissive CORS headers or Worker admin endpoints were added. Existing Functions CORS and authorization remain unchanged and security-tested.
- The unsafe alternate Node shim remains inherited source and must not be selected/published as a fallback. Its earlier fixture findings do not apply automatically to the now-tested Cloudflare entry; actual private-file denials are covered here.
- `public/supabase-schema.sql` remains an inherited public schema artifact; it contains no detected secret signature but its publication still needs owner review. Historical production exports must stay outside Git/public output.

Fresh npm audits on 2026-11-05 report **24 moderate root findings, zero root production-only findings, and 8 moderate Functions findings**, with zero high/critical in all scopes. Full audits exit 1; root omit-dev exits 0. The prior report's 33 root findings came from its earlier graph/feed assessment; no previously locked version changed in this stage, so the lower count is not claimed as a security fix by Wrangler. The same OTel/esbuild/glob/minimatch/uuid advisory families still require the documented risk decisions. The existing Stage 3.5 risk matrix remains the reachability assessment, subject to a release-time refresh.

## 8. Complete test results

| Check | Result |
| --- | --- |
| Frontend + E2E TypeScript, including new renderer/config/tests | PASS, zero diagnostics |
| Backend TypeScript | PASS, zero diagnostics |
| Root ESLint | PASS, 0 errors, 13 inherited warnings |
| Backend ESLint | PASS, 0 errors/warnings |
| Production frontend build | PASS; client, TanStack SSR, Nitro Cloudflare entry and dist preparation |
| Backend fresh compilation/preparation | PASS; four generated artifacts, TypeScript 5.9.3, manifest verified |
| Backend unit/security/build-safety tests | 47 passed, 0 failed/skipped |
| Root unit tests | 24 passed, 0 failed/skipped |
| Firestore emulator integration/rules/callables | 18 passed, 0 failed/skipped |
| Existing Chromium emulator browser E2E | 7 passed, 0 failed, no retries (1.1 minutes) |
| New actual Wrangler/workerd tests | 7 passed, 0 failed, no retries (final run 2.9 seconds) |
| Static release preflight | Expected BLOCKED, exit 1; named database/project alias/backend manifest/callables verified |
| Dependency audits | High/critical zero; remaining moderates documented above |

**Total: 103 tests passed, zero failed/skipped in final runs.** Workers tests were kept separate from `*.spec.ts` so the existing emulator suite cannot accidentally run them against Vite or mix its port with Wrangler. Final production build and runtime tests use the reproducible `npm run test:workers` entry point.

## 9. Remaining blockers and limits

Local Workers runtime/routing/hydration certification is closed. Production gates remain:

1. Approved offline historical calendar dataset, attendance provenance, ledger/balance reconciliation and any separately approved repair/re-confirmation policy.
2. Explicit acceptance or tested remediation of remaining moderate dependency risks, inherited admin scope and scheduler/report-state races.
3. Separately approved live confirmation of Cloudflare account/worker/environment/domains/limits and Firebase named target, region, IAM, indexes, Auth settings and runtime environment. No live checks were authorized or run.
4. Restore-tested backup, approved maintenance controls, scheduler coordination and rehearsed backend → strict named-database rules → compatible frontend rollout/roll-forward. These services are not atomic.
5. Provider/staging smoke tests under explicit deployment approval. Google OAuth, real external Supabase signaling/WebRTC, Scheduler delivery/concurrency, remote Firebase RPCs and other browser engines remain untested here. Payments were not implemented or exercised.

The existing static preflight retains its broad hosting/maintenance/rollback approval message; it does not infer production readiness from the new local suite. No production test was silently substituted with an emulator result.

## 10. Go/No-Go recommendation

**Go for review of the locally certified Cloudflare build. No-Go for production deployment.** The current changes fix the actual SSR routing root cause and preserve the application's Firebase security boundaries. They grant no authority to deploy, inspect a live environment or modify data.

## 11. Recommended next stage

Proceed to release-gate closure: obtain an approved offline historical export, resolve risk decisions and operational prerequisites, then prepare a separately approved staging rollout using the certified worker/public-assets boundary. Keep the pinned compatibility configuration and rerun `npm run test:workers` after any Nitro, TanStack, Firebase, Wrangler or server import change. Review and commit coherent stages only with explicit user approval; preserve Lovable history.
