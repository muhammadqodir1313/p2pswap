# PeerSwap isolated browser E2E and release checks

Use Node 24.22.2 (root `.nvmrc`) for frontend tooling and Node 22.23.4
(`functions/.nvmrc`) for Cloud Functions. Java 21 must be on PATH.
Install root dependencies with `npm ci`, and functions dependencies with
`npm ci --prefix functions` under Node 22. Then install the test browser:

```sh
npx playwright install chromium
```

Set `PEERSWAP_FUNCTIONS_NODE` to the absolute Node 22 executable path. On Windows:

```powershell
$env:PEERSWAP_FUNCTIONS_NODE = 'C:\path\to\node22\node.exe'
npm run test:e2e
```

On POSIX:

```sh
PEERSWAP_FUNCTIONS_NODE=/absolute/path/to/node22 npm run test:e2e
```

The runner compiles Functions, starts Auth (9099), Firestore (8080), and Functions
(5001) emulators with project `demo-peerswap`, and serves the real application
on `http://127.0.0.1:3000`. It stops the application and emulators on completion.
Occupied ports cause startup to fail. No external BASE_URL is accepted.

Browser contexts block non-loopback requests and WebSockets. Emulator mode uses
only a fake key, demo project, and default emulator database. Persistent chat is
real Firestore; Supabase typing broadcasts use the existing local mock. There
are no WebRTC or payment upgrades in this suite. Admin claims and test fixtures
are created only through guarded emulator Admin SDK clients.

Seven sequential journeys cover signup/login, profile/skills, matching and
partner-only acceptance, chat and dual attendance, calendar booking/settlement,
upgrade requests, admin dispute handling, duplicate calls, decline, and quotas.
Legitimate transactions use the UI and real callable HTTP transport. Explicit
negative REST/callable probes must be denied; positive writes do not disable
Firestore rules. The old Python entry point forwards to this same runner.

Results are in `e2e/artifacts/results.json`. Traces and screenshots are retained
only on failure. Test artifacts are Git-ignored because they may contain local
account session data. The final test attaches balance/ledger/network evidence.

Other checks:

```sh
npm run typecheck
npm run lint
npm run test:unit
npm test --prefix functions       # run with Node 22
npm run test:emulator             # Node 24 + Java 21; 18 rules/integration tests
npm run build
npm run verify:deploy             # PEERSWAP_FUNCTIONS_NODE set; local predeploy hook only
npm run preflight                # read-only; expected exit 1 while release gates remain
npm run audit:calendar -- e2e/fixtures/historical-calendar.json
```

The historical JSON is synthetic, never a production export. The audit command
reads only the explicit local file, emits classifications, and never writes to a
Firebase database. Real historical inventory, hosting, IAM, and production
rules cannot be verified without a separately approved release process. Scheduled
functions are loaded but automatic Scheduler/PubSub delivery is outside this
Auth/Firestore/Functions browser suite. See `docs/STAGE_3_3_REPORT.md` for limits.

The installed Firebase CLI 15.34.2 starts the explicitly configured default demo
database. The rules suite also loads the same strict rules into the intended
named database under `demo-peerswap` using the emulator's per-database rules
endpoint, then verifies allowed and denied operations there. CLI multi-database
startup does not install both rule configurations reliably; do not substitute a
multi-database startup configuration or accept an open named test database.

`verify:deploy` resolves the named production database from local configuration
and executes the actual Functions predeploy hook locally under Node 22. It does
not invoke deployment or Firebase APIs. It replaces generated `functions/lib`
only after successful compilation and records input/output hashes. Run it after
backend changes before `preflight`. Neither command grants deployment approval.

## Cloudflare Workers certification (Stage 3.6)

```sh
npm run test:workers
```

Use root Node 24.22.2. This command makes a fresh production build, then launches
the pinned Wrangler in local mode on `127.0.0.1:8787` with remote bindings disabled.
Port 9231 is reserved for its local inspector. Occupied ports cause a failure.
The launcher disables telemetry, dotenv variable loading and provider credentials,
uses ignored `.wrangler/certification` state, and stops its Wrangler/workerd tree
on completion. It never invokes a deployment command.

`nitro.config.ts` pins the Cloudflare preset and compatibility date. Its small
renderer forwards to the existing TanStack SSR service; otherwise Nitro selects
the legacy root `index.html` shell instead. The actual entry is
`.output/server/index.mjs`, with only `.output/public` bound as `ASSETS`.
`dist/server/server.js` and the copied private output under `dist` are excluded
from this release path. Do not publish the full dist directory as public assets.

Seven focused tests exercise SSR, static assets, private/invalid paths, HTTP
semantics, React hydration/navigation/refresh, anonymous Firebase Auth startup
and named-database selection. Browser requests outside the local worker are
aborted before transmission, including configured Firebase/Supabase destinations.
The tests observe configuration without reading production data. Full authenticated
two-user exchanges continue to run separately against the Firebase Emulators via
`npm run test:e2e`; the Workers production-build suite does not sign into production.

The public landing refresh adds four checks to that same Workers suite (eleven
tests total): carousel/CTA behavior, all seven FAQ topics and persisted language,
mobile fit for every story in Uzbek/English/Russian, and reduced-motion/keyboard
behavior. Stable desktop/mobile screenshots are saved under the ignored
`e2e/artifacts/landing/` directory after transitions complete.

Worker logs, JSON results and failure artifacts are ignored under
`e2e/artifacts/workers/`. Local certification does not establish live account,
domain, IAM, production data, or remote deployment readiness.
