# Password recovery — local verification, 2026-11-06

## Flow and configuration

Login now links to `/forgot-password`, using the existing AuthLayout, continuous
lime stream, theme, email input and button primitives. The application stays Uzbek.
Native required/email validation is localized and described inline. Messages have
accessible alert/status roles; loading is announced by the shared button.

`requestPasswordRecovery` calls Firebase `sendPasswordResetEmail` with the existing
Auth instance. It does not query whether an account exists, introduce a provider,
set a custom action URL or alter password policy. Success, missing-user and
disabled-user responses use the same confirmation:

> Agar ushbu email bilan akkaunt mavjud bo‘lsa, parolni tiklash bo‘yicha ko‘rsatma yuboriladi.

An in-flight ref guards synchronous duplicate submissions. Success disables the
same request until the email is edited. Offline/network/deadline failures resolve
loading and retain the email. The deadline is 15 seconds, matching the existing
request utility. A timeout cannot cancel Firebase's already-issued email request;
it may complete later, so a deliberate retry after timeout may generate another
email. Late completion cannot overwrite form state. Provider throttling remains.

No application reset-completion handler existed. Firebase's SDK uses the project's
configured email template/action handler; by default that is the provider-hosted
`https://<authDomain>/__/auth/action` flow. We preserved this mechanism instead of
building a duplicate password form or accepting/resetting codes in app routes.
Password-policy enforcement, password entry and expired-link UX belong to that
provider-hosted handler. The app never stores/logs reset codes or passwords.

Before production use, the project owner must verify in Firebase Console:

1. Email/Password provider enabled in the intended existing Firebase project.
2. Authentication → Templates → Password reset sender, subject/body and action URL.
   Use the existing working hosted handler; do not point it at `/forgot-password`
   (that route requests email and does not consume codes).
3. Authorized domains and Firebase Hosting/custom auth-domain configuration. Check
   actual mail delivery, provider-hosted completion/expired links and the return
   path to `/login`. No custom continue URL was added by this change.
4. Project email-enumeration protection and provider quotas. Neutral UI does not
   change underlying project/API enumeration configuration.

`auth.languageCode = "uz"` requests Uzbek email localization; actual supported
template/hosted-page localization and sender delivery require Console/provider
verification. The project's domain is configured in `firebase-applet-config.json`;
live template settings were not read or modified.

Firebase documentation: [password reset requests](https://firebase.google.com/docs/auth/web/manage-users#send_a_password_reset_email),
[default/custom action handlers](https://firebase.google.com/docs/auth/custom-email-handler/).

## Verification actually completed

Only loopback Auth/Firestore emulators with project `demo-peerswap` were used for
all registration/reset/password writes. Port 3001 served the guarded emulator app;
port 3000/production Workers checks never submitted a valid recovery email.

- New recovery regressions: **2/2 passed**. Mobile keyboard/native Uzbek validation,
  same registered/unregistered confirmation, no overflow, AXE A/AA scan with zero
  violations, offline retry, duplicate dispatch guard, real 15-second deadline and
  retry after its outstanding network request finishes.
- A genuinely generated emulator OOB action was validated and completed through
  Firebase's browser SDK against the emulator. Invalid/reused codes were rejected,
  weak passwords rejected, valid reset succeeded, old password failed and new
  password logged in through the actual application. Refresh retained the session.
- `playwright-cli` separately exercised signup → onboarding skip → dashboard →
  logout → recovery → reset → old-password rejection → new-password login:
  **10 browser assertions passed**. Codes/passwords stayed in process memory and
  were not printed. This is SDK completion in the browser, not a claim that the
  production provider-hosted password form was exercised.
- Existing auth/onboarding/profile regression subset: **7/7 passed**, including
  both skip steps, persisted skills/profile editing, offline retry, provisioning
  recovery and legacy account redirects.
- Production local Workers/public suite: **15/15 passed**, including the 950ms
  three-cycle reveal regression and recovery route hydration/keyboard validation.
  Frontend/E2E TypeScript, focused lint, production guard/build/dist preparation,
  `git diff --check`, and 28/28 frontend unit tests passed. Existing build warnings remain.
- Mobile/desktop recovery screenshots were inspected. The English/red Firebase
  emulator notice is development infrastructure, not platform interface copy.

Emulator limitation: its `validateOobCode` only looks up the code in memory; it
does not model expiration timestamps. Actual elapsed-time expiry and production
hosted error pages remain unverified. No fake expiry result is counted as a pass.
The emulator's GET action page returns developer JSON instructions, so completion
used SDK POST requests rather than putting a new password in a query string.

Test trace/video capture is disabled for the reset suite. The local emulator is
started with `e2e/redact-auth-links.cjs` to redact generated action secrets before
CLI/debug logging. Application errors expose only curated Uzbek messages.

Evidence: `e2e/artifacts/recovery/{tests,browser,existing-regressions,typecheck,lint,build,workers,unit}.log`,
`mobile.png` and `desktop.png`. Companion motion results are in `SCROLL_ANIMATION_FIX.md`.

## Implementation files

- `src/routes/forgot-password.tsx`, `src/lib/password-recovery.ts` (new).
- `src/routes/login.tsx`, generated `src/routeTree.gen.ts` (route/link).
- `e2e/recovery.regression.ts`, `recovery.playwright.config.ts`,
  `recovery.browser.cjs`, `redact-auth-links.cjs` (new test workflows).
- `e2e/landing.visual.ts` adds production recovery hydration/validation coverage.

During implementation, captured-input state updates could reset the controlled email
before its change handler ran. Message clearing now shares `onChange` with the email
update; controls wait for hydration. The final tests verify retained fields. An initial
test-only held-route race was fixed by awaiting its actual network response before
removing the route; the application's deadline/error assertions were retained.

No production email was sent, real password changed, backend/rules replaced or
deployment performed. The earlier undeployed security fixes and release gates
remain unchanged.
