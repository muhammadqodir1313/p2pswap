# PeerSwap shared color system

The approved palette is shared globally through `src/styles.css`. Landing-specific typography, stream effects and choreography remain scoped to `.peer-landing`. Application layouts, content, translations and behavior stay intact.

## Direction

The user-supplied video's final dark website guides the hero composition: 45/55 text and workflow split, restrained navigation, sans-serif heading with an italic Georgia closing phrase, outlined monospace eyebrow, translucent workflow panel, and a fine curved lime stream converging below the text and spreading up-right. Preserve original PeerSwap identity and real lower-section content. The illustrative four-step diagram is explicitly labeled DEMO, with no invented activity, users or metrics.

## Palette

Midnight Black #0B0B0C, Pure White #FFFFFF, Lime Green #C6F432. Secondary surfaces, muted text, borders and bloom derive from these colors. Lime buttons use black text. Keyboard focus remains visibly lime.

## Motion

Native Web Animations API owns progressive hero entrances (800ms heading/visual, 600ms supporting copy/CTA) and repeatable direction-aware section groups (600ms, signed 18px, 70ms stagger capped at 140ms; no mobile stagger). Fade and movement use one continuous two-keyframe curve, cubic-bezier(0.2, 0.75, 0.2, 1). Repeated step cards and FAQ answers enter individually; their parent grids never receive a second entrance transform. Re-arm follows a full 32px offscreen exit, with a 6px direction threshold. Focus immediately settles the relevant group; initialization failure keeps content visible. CSS still owns fast 180–200ms hover/press feedback and native FAQ transitions. The shared stream speed is 70% of its original progression. Local SVG connector traces last 1100ms and introduce no continuous loop. See `docs/NATURAL_SCROLL_MOTION.md` for the current reference comparison and `docs/SCROLL_ANIMATION_FIX.md` for historical verification.

The reusable SVG stream has 28 static curved filaments with continuously traveling dash pulses; mobile hides half the strands and removes blurred duplicate paths. A 12-second CSS workflow sequence highlights nodes in order and sends brief pulses down curved connectors. These animate different properties from the panel's entrance. No added dependency, scroll hijacking or WebGL.

The pause button freezes both stream and workflow playheads. IntersectionObserver and visibilitychange pause them offscreen or in hidden tabs, with listener/observer cleanup. Reduced motion shows a static readable composition and skips entrances and loops.

## Responsive and product constraints

Desktop uses a 45/55 split; mobile stacks text before the simplified workflow and keeps primary CTAs full width. The interface is Uzbek only. Signup now enters the skippable skill questionnaire; existing users retain the normal dashboard destination. Existing product facts, Firebase provider, payment and PeerPoint policies remain unchanged. No deployment.

## Application surfaces

Operate mode: `src/components/app-theme.css` scopes light tokens to `.peer-app` and its portal root: canvas #F5F5F5, cards/popovers #FFFFFF, ink #0B0B0C, muted ink #5D5D65, borders #D9D9DD, input boundaries #85858D. Navigation remains dark with lime focus/active states. Filled lime actions use black text. Links on white use dark olive #46570B; focus rings use #51640F. Native controls use light color-scheme. Public pages retain dark tokens; no theme switcher exists. Dashboard starts with the user's name, actual skills and useful actions. Profile groups offered skills and learning interests separately.

Light-surface semantic tokens: success #146044, warning #785000, destructive #AE2039, information #214F91. Labels and icons accompany these colors. Filled destructive actions use white text. Calendar kinds retain labels and patterns. The original Google sign-in mark keeps its brand colors. Browser icon geometry stays recognizable.

Check light-surface contrast separately from public dark surfaces; decorative pale borders are not control boundaries. Input boundaries, semantic text, muted text and focus rings have darker dedicated tokens. Arbitrary user media are not covered by token checks.

## Continuous public background

The approved SVG stream now mounts once at the landing root and once inside the shared login/signup AuthLayout. Its rendering surface is viewport-fixed, not document-sized; the same node and CSS animation playhead persist while scrolling. One fixed pause/resume button controls the active page decoration. Lower section surfaces allow the stream through; readable cards remain backed. The workflow pauses separately offscreen. Authentication forms use 86% midnight backing and restrained 12px backdrop blur, with opaque neutral inputs. Background state updates do not remount form fields. No streams are added to authenticated application pages.
