# PeerSwap midnight/lime landing redesign — 5 November 2026

## Result

Replaced the public landing's warm illustration/cream visual world with the user-selected Midnight Black #0B0B0C, Pure White #FFFFFF and Lime Green #C6F432 palette. The original composition uses actual skill-exchange concepts: teaching UI/UX, learning Python, coordinating a lesson and earning/spending PeerPoints. Example cards are explicitly labeled; no social proof was invented. Navigation, footer, readable responsive typography, thin borders, selected states, focus and static radial glow all use the same three-color system.

Theme values live inside `.peer-landing`; no global, authenticated, login, backend or payment tokens were changed. The previous marketing story carousel was replaced by a single, clear localized skill-sharing hero. Existing signup/login routes, anchors, language persistence, three-step explanation, seven FAQ topics and PeerPoint facts remain. User instructions supplied product truth and the fixed visual direction, so no additional design approval round was needed.

## Files changed

- `src/components/landing/EditorialLanding.tsx`: new public page, navigation, original example exchange, three-step links, points, FAQs and footer.
- `src/components/landing/landing.css`: fully scoped palette, responsive composition, surfaces, glow, focus, card/button feedback and FAQ transitions.
- `src/components/landing/copy.ts`: added original localized hero and exchange labels, retaining existing product copy.
- `src/components/landing/useLandingMotion.ts`: adapted selectors and coordinated entrances; mobile skill-card observer; reduced-motion and cleanup retained.
- `e2e/landing.visual.ts`: updated existing public-page regressions for the redesigned behavior, palette, destinations, language, FAQ and scope.
- `PRODUCT.md`: captured product truth and the explicitly authorized public-only scope from the user brief/existing app.
- `DESIGN.md`: documented this scoped visual system.
- `docs/LANDING_REDESIGN_REPORT.md`: this report.

The checkout already contained substantial unrelated changes and untracked work. They were retained. No package/dependency, backend, auth, payment, database or deployment code changed in this task. Old public illustration assets remain unused and were not deleted.

## Skill use

Read the installed/supplied design-taste-frontend, impeccable, javascript-animation, gsap-web and playwright-cli instructions, plus relevant design/motion references. Applied the pinned user palette and original product-specific composition, Impeccable's design and polish guidance, and Playwright CLI for real browser verification. The canvas-film workflow is not appropriate for this DOM application. GSAP is not installed; the existing native Web Animations API provides this small coordinated sequence and once-only observers without adding another engine. The user's requested section reveals and specified palette take precedence over generic skill layout/reveal/palette suggestions. No external fonts, image-generation service or runtime image assets were required.

## Motion

Heading lines: 600ms, 75ms stagger. Description: 600ms with 150ms offset. Actions: 550ms with 225ms offset. Skill cards/session row: 650ms, 75ms capped stagger; 16–18px travel. Mobile cards wait for the board to enter the viewport. Below-fold section content reveals once for 550ms with short capped stagger. All content defaults visible; failed enhancement does not hide it. Focus cancels the focused action's entrance, and media changes cancel active animations. Hover feedback is 180–200ms with 2–3px lift; press scales gently. FAQ remains native details with keyboard support. The glow is static.

## Verification

- `npm run typecheck`: passed, including frontend and E2E TypeScript.
- `npm run lint`: passed with existing warnings and zero errors.
- `npm run test:unit`: 24/24 passed.
- `npm run test:workers`: passed after installing the missing test Chromium runtime. This command performs the production build and launches only local Wrangler. All 11 existing runtime/landing tests passed. Covers production SSR, assets, HTTP semantics, route hydration/navigation, anonymous Auth/named-database configuration, and the four updated public landing tests. It does not deploy.
- Impeccable source detector on the final landing component: `[]`.
- Additional Playwright CLI live-app checks: coordinated native animation calls and real computed opacity/translation samples; settled visibility; skill-card lift/reset; button hover/press; all four section reveals and no re-entry replay; FAQ keyboard open/close; visible focus; widths 1440/1024/768/390/360 in all three languages; language persistence after reload; login destination; unchanged body/auth tokens; back navigation; reduced-motion fresh load and FAQ behavior; no console or page errors.
- Measured contrast: muted paragraph text 8.43:1 against midnight; black/lime primary button 15.35:1.
- Desktop and mobile screenshots were visually inspected. The reference image's branding, wording and developer dashboard were not used.

## Artifacts

All visual evidence is in the existing ignored `e2e/artifacts/motion/` directory:

- `lime-desktop.png` and `lime-desktop-full.png`
- `lime-mobile.png`, `lime-mobile-full.png`, `lime-mobile-cards.png`
- `lime-redesign.webm`: desktop browser recording of hero entrance, skill-card hover/reset, button hover/press, native section scrolling and FAQ opening/closing.
- `lime-mobile-redesign.webm`: mobile browser recording of hero, skill exchange and native FAQ interaction.
- `verify-lime.txt`, `record-lime.txt`: browser-tool verification/recording function sources.
- `lime-workers.log`, `lime-lint.log`, `lime-unit.log`: check logs.

Workers verification uses a guarded loopback runtime and blocks external browser requests. Additional live checks did not create accounts, request payments or mutate backend data. Test-browser installation changes tooling only, not project dependencies. Limitations: Chromium viewport tests, not physical-device or Safari/Firefox certification. Full signed-in multi-user transaction/settlement E2E was not rerun because business logic was unchanged. Dormant authenticated menus/tabs/dialogs were preserved, not visually redesigned. The existing development server remains available at http://127.0.0.1:3000/. No deployment.
