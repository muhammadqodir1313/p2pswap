# PeerSwap

PeerSwap is a skill-sharing platform for people who want to teach what they know, find learning partners, and arrange learning sessions. This context records the user-provided brief and existing product implementation.

## Core flow

Create a profile, list teaching and learning interests, find a compatible partner, arrange a session, and confirm attendance. PeerPoints connect teaching and learning. Existing landing copy describes 10 starting PeerPoints and 1 lesson = 1 PeerPoint; backend logic remains the authority.

## Audience and language

People exchanging practical skills, including design, programming, languages, music and marketing. The interface is Uzbek only; previous interface preferences migrate to Uzbek. Profile communication and learning languages remain user data. Do not invent users, testimonials, ratings or activity metrics.

## Primary action

Create a profile via /signup. Existing login remains /login. Preserve authenticated routes and all backend, authentication, payments, calendar and PeerPoint behavior.

## Current authorized design scope

The public landing and authentication retain Midnight Black #0B0B0C, Pure White #FFFFFF, Lime Green #C6F432, the continuously flowing SVG stream and reduced-motion fallback. Authenticated working surfaces are now light neutral, with dark navigation, dark text, selective lime actions and labeled semantic statuses. New accounts receive a skippable two-step skill questionnaire; legacy accounts are not forced through it. Preserve routes, Firebase authentication, business logic, and the approved public animation. See `docs/peerswap-positioning-uz.md` for presentation wording.

## Constraints

No deployment. No new animation dependency unless necessary; native Web Animations API and CSS already support the required timing. Respect reduced motion, keyboard access, normal scrolling and mobile performance. Essential content stays visible if enhancement fails.
