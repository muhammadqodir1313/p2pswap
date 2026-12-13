# Recon map: WEAREBRAND visual direction → PeerSwap public landing

Scope: public web landing page only, explicitly chosen by the user. PeerSwap's authenticated platform, economy, Firebase architecture and existing features remain intact.
For: PeerSwap learners and skill-exchange partners.
Date: 2026-11-05.

## Sources

| Source | URL | Evidence |
| --- | --- | --- |
| Public reference homepage | https://wearebrand.io/ | Visually inspected in browser: fullscreen photographic carousel, oversized white type, sparse wordmark/header, layered surreal imagery, compact controls and dark contact footer. |
| Public sales terms | https://wearebrand.io/terms-and-conditions-of-sale-wearebrand/ | Public agency-service terms reviewed; no account or contractual agreement entered. No source, private API, licensed artwork or brand identity copied. |
| Existing PeerSwap landing | http://127.0.0.1:3000/ | Local route/source: signup/login, three languages, explanation, starting points and FAQ. |
| Existing PeerSwap login/signup | http://127.0.0.1:3000/login and http://127.0.0.1:3000/signup | Existing destinations retained, no auth implementation changes. |

Reference screenshots were viewed through the browser tool and remain conversation-only reference; none is shipped as a PeerSwap asset. `screens/README.md` records that boundary. No reference bundles, CSS source or private network calls were inspected.

## Core loops

Reference: discover a creative agency's visual positioning, then use its project/contact CTA.
PeerSwap adaptation: understand teaching/learning exchange, then join or log into the existing platform. The site's agency sales workflow is not copied into the EdTech product.

## Screens / states

| ID | Screen | Route | Purpose | Components | Observed / adapted states |
| --- | --- | --- | --- | --- | --- |
| S01 | Reference immersive homepage | https://wearebrand.io/ | Four visual positioning stories | Fullscreen hero, white oversized type, image layers, carousel controls | Initial rose-cloud slide, alternative landscape slide, scroll to footer; no account accessed |
| S02 | Reference contact footer | Same page, bottom | Contact/project conversion | Large wordmark, office/contact columns, CTA | Desktop/tablet-width footer visible |
| S03 | PeerSwap landing | / | Explain skill exchange and enter existing app | Original art carousel, editorial explanation, point model, FAQ, CTA/footer | SSR, hydrated, carousel selection/pause, languages, mobile, reduced motion |
| S04 | PeerSwap signup | /signup | Existing registration | Existing form | Destination retained; unchanged implementation |
| S05 | PeerSwap login | /login | Existing login | Existing form | Destination retained; unchanged implementation |

## Flows

F01 Discover a learning story: S03 initial hero → choose one of four stories. One click; keyboard controls and pause available.
F02 Start exchanging: S03 → S04 via primary CTA. One click, then existing registration.
F03 Return to learning: S03 → S05 via header/footer login. One click, then existing login.
F04 Understand the model: S03 → same-page explanation → points → FAQ. Anchor links or scrolling; FAQ expands with one click.
F05 Choose language: S03 → UZ/EN/RU. One click; existing i18next language persistence retained.

## Components

Wordmark; transparent header; language controls; rounded link with arrow; full-bleed image story; giant multiline heading; numbered slide selector; previous/next/pause controls; horizontal subject list; editorial step columns; illustrative point-exchange diagram; native FAQ disclosures; large closing CTA; dark footer.

Motion: slow image drift and short text/image transitions. Reduced-motion preference disables autoplay/drift. Manual interaction pauses the carousel; controls remain accessible without hover. No wheel hijacking or forced smooth scrolling.

## Inferred data model

Reference Slide: title, summary, background artwork, CTA; evidence S01 public presentation; confidence medium (presentation inference only, no backend inferred).
Reference Contact: office label, public contact links; evidence S02; confidence high for displayed fields only.
PeerSwap LandingStory: localized lines, summary, selector label, visual palette; local presentation data only, no database entity.
PeerSwap Profile/Session/Points: existing source remains authoritative; no schema or settlement changes in this scope.

## Feature matrix / exclusions

See `features.csv`. Artwork, text, layout details and PeerSwap-specific copy are newly authored. Do not reuse the reference's car, astronaut, UFO, logo, copy, social/contact identities, source code or proprietary assets. Cookie banner is not copied because it is not part of PeerSwap's existing landing requirements. No new backend, payments, account system or WebRTC feature.

## Size and implementation

One redesigned screen, two existing destination screens, five small flows and no new persisted entity. Hard parts: responsive cinematic composition, accessible carousel motion and multilingual SSR/hydration stability. Size S for this bounded visual refresh; no timeline guarantee implied.

Architecture stage is already established by PeerSwap. A new `/replica-architect` pass is unnecessary for this scope; the adaptation extends the existing React route and locally scoped styles. Verification uses current typecheck/lint/build, Workers runtime tests, browser viewport checks and the existing authenticated emulator E2E.
