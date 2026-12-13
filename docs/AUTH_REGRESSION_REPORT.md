# Authentication regression investigation

## Confirmed causes and live status

Live authentication is still blocked by Firebase project settings. The frontend design was preserved; no auth provider, database rules, permissions, API, token handling, or account-creation implementation was replaced.

- At http://127.0.0.1:3000/login, the user-authorized email/password login reached Firebase Identity Toolkit and returned HTTP 400 with PASSWORD_LOGIN_DISABLED. The Firebase SDK exposes this as auth/operation-not-allowed. The submitted credentials were cleared from the browser afterward. No production account was created; this response does not establish whether the supplied credentials are otherwise valid.
- Google login reproduced auth/unauthorized-domain. A read-only Firebase project configuration response was HTTP 200, but neither 127.0.0.1 nor localhost was in authorizedDomains.
- No Firebase CLI administrative session or configured application-default administrative credential is available in this environment. The required backend setting changes therefore remain blocked.

A Firebase project administrator must enable Email/Password under Authentication → Sign-in method and add the development hostname(s) under Authentication → Settings → Authorized domains. No security rules need to be weakened. Google should be retested after that change. The investigation did not establish when these configuration settings changed.

## UI and code diagnosis

- The stream has pointer-events: none. Hit testing at the email input reaches the input, not the background.
- Both submit buttons have type=submit, Google buttons have type=button, and the decorative pause control has type=button outside the forms.
- Fresh forms are enabled after authentication initialization. Failed requests exit loading and preserve input values. Repeated background pause toggles preserve the fields.
- The recent visual diff wraps existing forms and adds styling/loading feedback; the original Firebase handlers/provider and intended dashboard redirects remain intact.
- Both signup and login succeeded against the real local Auth/Firestore emulators with the same application code and real security rules. Signup persisted the profile, login reached the dashboard, and existing profile/skill edits persisted. These are backend authentication checks, not merely click or build checks.
- The pre-existing forms do not contain password visibility or password recovery controls/routes. None was removed by the visual changes, and no new feature was introduced while feature development is paused. Consequently there is no existing recovery flow to certify.

## Small code changes

- src/lib/auth-errors.ts: localized, actionable messages for unauthorized domains, disabled methods, network errors, and rate limiting; safe extraction of auth error codes without echoing raw backend payloads.
- src/routes/login.tsx and src/routes/signup.tsx: use those messages while preserving existing credential-validation copy, handlers, loading-finally blocks, redirects, and layout. Error logs contain only a normalized error code rather than the whole Firebase error object.
- src/components/landing/stream.css: keep the pause control above Firebase's local-emulator warning banner. The new mobile test caught the banner intercepting this decorative control; this is emulator-only and does not explain the live authentication failure.
- e2e/fixtures.ts: optional, strictly validated loopback test origin on ports 3000/3001 so existing auth tests can run on an isolated emulator-mode server without changing the running production-configured dev server.
- e2e/auth.playwright.config.ts: focused emulator auth-test configuration.
- e2e/auth.regression.ts: mobile registration, failure recovery, keyboard submission, stable fields/background controls, and switching login/signup.
- test/auth-errors.unit.test.mjs: domain-error localization and safe error fallback coverage.
- docs/AUTH_REGRESSION_REPORT.md: this report.

## Checks completed

- playwright-cli reproduction on port 3000: live Google domain error, supplied-account password request/response, correct button state after failure, visible actionable errors. No production signup was attempted.
- playwright-cli with an isolated port-3001 dev server explicitly configured for demo-peerswap and local Auth/Firestore emulators: real registration HTTP 200, profile persisted, keyboard login HTTP 200, dashboard redirects, wrong-password HTTP 400 INVALID_PASSWORD, restored controls, and preserved input values. Non-loopback requests were blocked for this local verification.
- Existing e2e/peerswap.spec.ts registration/login/profile/skill-persistence test: passed against the actual emulators and existing Firestore rules.
- New mobile auth regression: passed. Both focused auth tests passed together after clearing only prior local fixture identities created by this investigation. An initial run caught the emulator warning overlap and a later rerun encountered duplicate local fixture identities; the final clean run passed.
- npm run typecheck: passed.
- npm run test:unit: 26 passed.
- npm run lint: 0 errors, 13 existing unrelated warnings.
- npm run test:workers: production build succeeded and 14 guarded Workers/browser checks passed.

## Limits and artifacts

The successful local email tests do not certify live backend authentication. Live email/password authentication must be retested after the provider is enabled; live signup was intentionally not attempted. Live Google remains unverified past the domain rejection. No authorized Google account was used, no production accounts were created, and no password-reset email was sent.

Sanitized response evidence, command logs, and the actionable Google-domain screenshot are under e2e/artifacts/auth-regression. No passwords or tokens are included in this report or the sanitized response evidence. The normal dev server remains on port 3000. Temporary emulator testing used port 3001. No deployment.
