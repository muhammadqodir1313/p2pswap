# PeerSwap public landing refresh

Date: 2026-11-05. Scope confirmed by the user: public landing page first.

## Reference and implementation

Used the explicitly requested `replica-recon` skill to map the public [WEAREBRAND website](https://wearebrand.io/). Its fullscreen visual stories, oversized white typography, spare navigation and surreal imagery inform the design; its brand, text, contact identity, artwork, code and private APIs are not copied. See [recon map](../replica/recon.md) and [feature matrix](../replica/features.csv): 11 implemented presentation requirements and four explicit exclusions.

The new landing uses a cinematic four-story hero, original learning-themed artwork, an editorial three-step explanation, an illustrative PeerPoint exchange, all seven existing FAQ topics, and a closing signup CTA. Existing signup/login destinations and Uzbek/English/Russian language persistence remain. No fake user counts or new social-proof claims were added.

The carousel supports direct selection, previous/next, pause/resume and keyboard interaction. Focus/manual selection pauses autoplay. Reduced-motion preference disables autoplay, drift and transitions. Mobile typography was corrected after a test caught clipping in the third Russian story. Final mobile checks cover every story in all three languages.

Styles are scoped to the landing; authenticated pages retain their design. The route keeps its existing metadata and delegates to the new component. Initial SSR and first browser render use the same Uzbek copy, then apply the existing persisted language after hydration. This renders the landing on the server without introducing a translation hydration mismatch.

## Files

- `src/routes/index.tsx`: preserve metadata, render the new public landing component.
- `src/components/landing/EditorialLanding.tsx`: presentation, carousel and existing localized FAQ integration.
- `src/components/landing/copy.ts`: landing-only copy in the three existing languages.
- `src/components/landing/landing.css`: scoped visual system, responsive rules and reduced motion.
- `public/landing/learning-orbit.png`: original generated hero art, approximately 2.2 MB, served locally; no external image host.
- `e2e/landing.visual.ts`: four focused interaction, localization, responsive and accessibility regressions.
- `e2e/workers.playwright.config.ts`: include landing checks in the existing real Workers suite.
- `e2e/README.md`: current suite count and screenshot locations.
- `replica/recon.md`, `replica/features.csv`, `replica/screens/README.md`: requested public-source mapping and exclusions.
- `replica/artwork.md`: original asset provenance and exact generation prompt.
- `docs/LANDING_REFRESH_REPORT.md`: this record.

An external temporary hash/byte snapshot preserves the pre-refresh work, including the old landing route. Existing Hero/FAQ/Testimonial component files were not deleted; backend, rules, manifests/locks and previous technical reports are unchanged. No dependency was added.

## Verification

| Check | Final result |
| --- | --- |
| Frontend / E2E typecheck | PASS, no diagnostics |
| Backend typecheck | PASS, no diagnostics |
| ESLint | PASS, zero errors and 13 inherited warnings |
| Production build | PASS, existing TanStack/Nitro Cloudflare architecture |
| Actual Wrangler / landing suite | 11 passed: seven prior runtime tests plus four new landing checks |
| Backend unit/security/build-safety suite | 47 passed |
| Root unit suite | 24 passed |
| Firestore emulator integration | 18 passed |
| Existing two-user browser E2E | 7 passed, zero retries |
| Backend artifact verification | PASS; existing local predeploy hook only, no deployment |

Total: **107 passing tests**, preserving the earlier 103. The initial Russian mobile clipping failure was fixed and affected checks rerun. Screenshots wait for text and palette transitions to finish, avoiding misleading blank transitional captures.

Desktop and mobile previews are generated under ignored `e2e/artifacts/landing/desktop.png` and `mobile.png`. Workers results/logs remain ignored under `e2e/artifacts/workers/`; command logs are outside Git at `%TEMP%/peerswap-landing-*.log`.

Run `npm run test:workers` to rebuild and test the production Worker, including the landing checks. Browser requests to non-local services are blocked in those tests. Authenticated regressions use local demo Firebase Emulators only.

## Boundaries

No production service access, deployment, migration, payment or WebRTC upgrade, commit, push or merge occurred. This visual refresh does not close the historical-data, dependency-acceptance, live configuration or operational release gates in the Stage 3.6 report. Production deployment remains No-Go until those independent gates are resolved.

The generated hero is intentionally cinematic and currently about 2.2 MB. Further responsive image optimization can be considered after review; no external fonts, animation library or runtime dependency was introduced for this design.
