# Continuous public background implementation

Reused the existing lime SVG paths, pulses, glow, palette and CSS animation engine. No new animation dependency or GSAP was needed. One viewport-fixed rendering surface remains behind the full landing, navigation through footer. Hero layout, workflow content, text, primary actions, section entrances and business logic are preserved.

## Files changed

- src/components/landing/PeerLightStream.tsx — imports reusable stream styling; functional pause-state toggle.
- src/components/landing/stream.css — shared fixed SVG surface, traveling pulses, persistent pause control, mobile simplification and static reduced-motion rules.
- src/components/landing/EditorialLanding.tsx — mounts the single stream at the landing root rather than inside the hero.
- src/components/landing/landing.css — transparent hero, viewport texture, subtle translucent lower-section backing, shared pause selectors and offscreen workflow suspension.
- src/components/landing/ExchangeWorkflow.tsx — independent IntersectionObserver with cleanup to pause offscreen diagram animation.
- src/components/auth/AuthLayout.tsx — shared login/signup layout; mounts the same background and localizes pause controls without changing form identity.
- src/components/auth/auth.css — dark translucent form panels and opaque neutral inputs; reduced-motion entrance fallback.
- src/routes/login.tsx and src/routes/signup.tsx — existing forms wrapped in AuthLayout. No authentication handlers, validation, loading, routing or translations changed.
- e2e/landing.visual.ts — updates continuous-scroll expectations and panel colors; adds auth form-state/pause/reduced-motion regression coverage.
- DESIGN.md — records the shared public background arrangement.
- docs/CONTINUOUS_BACKGROUND_REPORT.md — this report.

## Verification completed

- npm run typecheck: passed.
- npm run lint: 0 errors, 13 existing unrelated warnings.
- npm run test:unit: 24 passed.
- npm run test:workers: production build succeeded, 14 local Workers/browser tests passed.
- playwright-cli on http://127.0.0.1:3000/: desktop 1440×900 and mobile 390×640, including scrolling through short authentication viewports.
- At navigation, how-it-works, PeerPoints, FAQ and footer, verified the exact same SVG DOM node and Animation object remained mounted, with one renderer, viewport top 0, height 900px, and changing stroke offsets. No per-section instances or animation restarts.
- Pause freezes the current offset; resume continues. Existing workflow animation also obeys the shared control and pauses independently offscreen.
- Login/signup each have one renderer. Email and password values, plus email DOM-node identity, remain stable after repeated pause toggles, viewport changes and reduced-motion changes. No forms were submitted or accounts created.
- Reduced motion leaves the static strands readable and disables traveling pulses. Mobile paints half the filaments and omits blurred duplicate paths; SVG is resolution-independent and does not allocate a document-height canvas.
- FAQ pointer interaction works; normal focus styles and opaque input backing remain. No horizontal overflow, blocked interactions, stuck invisible content, page exceptions or unexpected console errors during successful browser verification.
- Impeccable detector returned no findings for the changed background/auth components.

## Evidence and limits

Artifacts: e2e/artifacts/full-stream/landing-lower.png, login.png, signup.png, login-mobile.png, signup-mobile.png and continuous-background.webm. The recording shows the moving background through scrolling to lower sections/footer, then login and signup. Browser evidence and command logs are saved alongside them.

The document-visibility listener and observer cleanup remain in the reusable background. A real hidden-tab transition could not be fully exercised by headless Chromium; that runtime previously reports background tabs as visible. Chromium desktop/mobile emulation was tested; physical-device GPU performance and other browser engines remain unverified. There is no separate recovery route or password visibility control in the existing auth forms, so none was invented. Authenticated screens, backend logic, permissions, PeerPoints and subscriptions were left outside this task. No deployment.
