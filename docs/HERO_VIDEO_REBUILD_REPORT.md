# PeerSwap video-reference hero rebuild

Implemented in the running local project at http://127.0.0.1:3000/. No deployment or business-logic changes.

## Changed files

- `src/components/landing/EditorialLanding.tsx`: mounts the stream and workflow; adds the outlined eyebrow and compact navigation signup action.
- `src/components/landing/PeerLightStream.tsx`: reusable SVG strands, traveling light pulses, localized pause/resume control, offscreen/tab visibility/reduced-motion lifecycle and cleanup.
- `src/components/landing/ExchangeWorkflow.tsx`: four-step illustrative workflow, curved connectors, timed highlights and demonstration statuses. Explicit DEMO label and non-live footer.
- `src/components/landing/copy.ts`: localized hero headings and workflow/pause labels in Uzbek, English and Russian.
- `src/components/landing/landing.css`: 45/55 desktop hero, italic serif emphasis, black/white/lime palette, translucent panel, stream/workflow keyframes, mobile simplification and reduced-motion fallbacks. Removed obsolete two-card illustration styles.
- `src/components/landing/useLandingMotion.ts`: coordinates eyebrow, heading, description, actions and panel entrances; preserves once-only lower-section reveals and visible fallback content.
- `e2e/landing.visual.ts`: updates hero assertions and adds moving/paused/resumed/offscreen/reduced-motion regression coverage.
- `DESIGN.md`, `PRODUCT.md`: records the requested reference direction and motion constraints.
- `docs/HERO_VIDEO_REBUILD_REPORT.md`: this report.

## Reference comparison

Read the attached brief and inspected the actual video's 17-second dark website frame in Chromium. The bundled Playwright FFmpeg build cannot demux this MP4, but Chromium decodes it successfully. The implementation follows the left text/right translucent workflow composition, sans/italic type contrast, restrained navigation, outlined monospace labels, dark atmosphere, and lime stream convergence below the text spreading toward the right. PeerSwap's own copy, logo, links, locales and lower sections remain. This is an adaptation rather than a pixel-exact reproduction; the four-step skill-exchange diagram and mobile composition are original to PeerSwap.

## Checks completed

- `npm run typecheck`: passed, including frontend and e2e types.
- `npm run lint`: 0 errors, 13 existing warnings in unrelated files.
- `npm run test:unit`: 24 passed.
- `npm run test:workers`: production build passed, then 12 guarded local Workers/browser tests passed. No deployment.
- Playwright CLI on the actual port-3000 site: desktop 1440×900; mobile 390×1240 and additional overflow checks at 360, 768, 820 and 1024px widths.
- Verified three mobile languages fit without horizontal overflow; login destination and back/forward navigation; landing styles absent from login; FAQ keyboard open/close; repeated pause toggles; button hover and press transforms.
- Fresh-load computed samples confirm actual entrance movement: first heading opacity 0.458 with 9.76px translation; second heading opacity 0.091 with 16.37px translation. Final content settles fully visible. Below-fold section animations were observed running after scrolling.
- Stream dash offset changed from 887.484px to 841.638px; connector offset changed from 90.154px to 58.316px. Sequential workflow node borders/status highlights were observed. Manual pause freezes the current playhead and resumes it; offscreen pauses automatically.
- Reduced motion: no CSS animation, no spatial entrances, readable workflow and heading. Tested with Web Animations and IntersectionObserver unavailable: essential content stays visible.
- No console or page errors during the browser verification. No horizontal overflow or stuck invisible content observed.
- Impeccable detector: one aesthetic warning about the existing Arial stack; retained the native sans-serif stack and Georgia italic to avoid introducing font-loading dependencies.

## Evidence and limits

Artifacts are in `e2e/artifacts/motion/`: `stream-desktop.png`, `stream-mobile.png`, browser recording, CLI verification scripts, entrance samples, and check logs. Recording shows a fresh hero entrance, continuously moving stream, workflow sequence, hover response, lower-section reveal, and FAQ transitions.

Headless Chromium reports background tabs as visible even after another tab is brought forward. Real hidden-tab suspension could not be verified in this environment; the implementation subscribes to `visibilitychange` and gates both decorative animations with `document.hidden`. Offscreen suspension was verified. Browser verification covers Chromium only. No new animation dependency was required: CSS owns continuous effects, native WAAPI owns entrances, and they animate separate properties. Existing lower sections and backend/authentication/payment logic were preserved.

Final deliverables: `e2e/artifacts/motion/stream-desktop.png`, `e2e/artifacts/motion/stream-mobile.png`, and the approximately 18-second `e2e/artifacts/motion/peerswap-motion.webm` (720×450). The original untrimmed browser recording is `peerswap-light-stream.webm`. The final clip was decoded and inspected after trimming; it contains the actual animated site rather than still-image animation.
