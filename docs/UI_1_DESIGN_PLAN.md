# UI-1A — audit and implementation plan (before UI edits)

Kind: software / chat-first skill-sharing application. Primary action: find a partner, then request a consent-based chat. Existing landing is the visual source of truth; no new identity or backend.

## Audit evidence

HEAD f3c49b2, extensive existing uncommitted work preserved. Sixteen original desktop/mobile screenshots are in e2e/artifacts/ui1/before/{1440,390}, covering landing, login, signup, discovery, partner profile, own profile, chats and notifications. No horizontal overflow was found in those captures. Existing namespace demo-peerswap-chat-demoday-final is accepted-history continuation, not a clean request fixture.

Landing has a strong black/white/lime identity, bold Arial/Helvetica headings, italic selective lime emphasis, thin translucent borders, 14–24px rounded frames, and one continuous lime-stream SVG surface. Preserve its composition and 1400/1600ms landing reveals and independent stream/pause lifecycle. Working application is intentionally light; do not turn chat/forms into a dramatic dark landing.

Concrete issues: application type/spacing lacks the landing's deliberate hierarchy; mobile navigation wraps into a tall uneven header; controls are mostly 32–36px high; authentication is a small centered generic panel on a wide viewport; partner profile is an undifferentiated list; discovery cards lack distinct skill/goal hierarchy and appear inert; selected chat tabs look neutral while primary buttons dominate; request/notification rows have weak action grouping. Browser-generated English emulator warnings are visually intrusive on public/discovery pages; replace their presentation with an explicit Uzbek local-test notice without removing the warning or changing gates.

## Research and skill selection

Authenticated Instagram access worked. The actual saved collection is named **website**, not Websites. Reviewed only that collection and two relevant saved posts:

- https://www.instagram.com/p/DfcwOHLh76I/ — motion_ui_interface: controlled state feedback, quiet focus treatment, clear transitions. Reuse the principles, not floating-label semantics, checkout, delete animation or proprietary code.
- https://www.instagram.com/_code_and_chill_/reel/DffBnb2vlUn/ — application hierarchy and panel rhythm. Reuse clear grouped controls; reject blue gradients, charts and unrelated analytics content.

Public sources actually reviewed: shadcn button docs, Animate UI Radix dialog docs, Uiverse, Vengeance UI, Uilora, Forge UI, Motion accessibility guide and Radix Dialog docs. Select existing shadcn-style Button/Input and Radix dialogs; retain their existing API/focus lifecycle. No external code or package is needed. Uiverse offers isolated CSS inspiration; Vengeance's pointer effects are too decorative; Uilora/Forge premium blocks are unnecessary; Animate UI/Motion imports would add overlapping lifecycle/motion dependencies. New styling is original CSS, with no copied component license obligations. Existing installed library licenses remain unchanged.

Installed/selected skills: design-taste-frontend (system/hierarchy/motion references), micro-interaction (fast CSS feedback), accessible-animation (tiered reduced-motion), playwright-cli (existing Playwright browser workflow). awesome-design-md exists and was read, but no unrelated reference system is selected because PeerSwap is the explicit reference. Literal frontend-design, playwright and web-design-guidelines directories are absent; playwright-cli is available. javascript-animation/gsap-web and other animation skills exist; not needed for these CSS changes. Skill templates/full-page replacement workflows conflict with the explicit existing-app preservation requirement, so use their applicable guidance within the existing system.

## Shared visual settings

- Brand tokens already present: --peer-bg #0B0B0C, --peer-white #FFFFFF, --peer-lime #C6F432. Reference these rather than duplicate brand hex values.
- Light app: white cards on blended neutral white/black canvas; midnight text, accessible neutral secondary text, dark olive functional accent ink; lime only on primary CTAs and selected indicators. Existing semantic success/error/warning distinctions retained.
- Typography: local Arial/Helvetica sans stack to match landing; desktop page title 36–48px, mobile 28–34px, body 16px, labels/meta 12–14px. No external font fetch.
- Spacing: 4/8/12/16/24/32/48/64px; max-width existing 1120px, preserve layout ownership.
- Radius: controls 12px, panels 16px, main cards 24px. Thin borders, restrained static elevation; no large animated shadows.
- Motion: hover 160ms, press 100ms, focus 180ms, panel 220ms, page 260ms; cubic-bezier(.22,1,.36,1). Existing landing pacing remains unchanged. New UI motion is CSS transform/opacity; no list replay on snapshots. Reduced motion removes movement and uses short color/fade feedback.

## File-by-file implementation stages

1. UI-1B: src/styles.css shared type/radius tokens; components/motion.css feedback tokens; ui/button.tsx and ui/input.tsx/textarea.tsx hooks and control polish. No event-handler, loading, disabled or type changes.
2. Shared presentation: components/ui-refinement.css scoped to public/auth and active MVP; AppHeader.tsx add accessible skip link, existing-route nav icon hierarchy, compact mobile layout and presentation classes. New EnvironmentNotice.tsx presents existing emulator state in Uzbek; no config changes.
3. UI-1C: auth/AuthLayout.tsx + auth.css add restrained desktop editorial panel and clear form hierarchy, single-column mobile; preserve stable children and existing handlers. Recovery shares this layout automatically.
4. UI-1D: PartnerDiscovery.tsx use deliberate heading, filter grouping, skill chips, skeleton/empty presentation and hover cards. routes/partner.tsx refine avatar/header and skill/goal sections. routes/profile.tsx add presentation classes to existing editable sections. No matching/query/persistence changes.
5. UI-1E: chat/chat.css refine tabs, rows, message/metadata rhythm, composer and empty states. Consent.tsx presentation-only classes if required. Keep all subscriptions, keys, lifecycle and operation IDs. No historical-message entrance animation.
6. UI-1F: landing/EditorialLanding.tsx + landing.css only notice and CTA/focus consistency; preserve stream, content, composition and existing animations.
7. UI-1G: e2e/ui-review.mjs before/after captures at 360/390/768/1024/1440; add focused UI/accessibility/keyboard/reduced-motion assertions. Existing identity and fresh Demo Day journey, unit/emulator checks, typecheck, focused lint and build. Existing demo scripts/fixtures/config/backups remain untouched. Use their supported commands for temporary isolated test namespaces and restore the original afterward.

## Verification gates

Inspect actual rendered screenshots after each group. Halt on functional regression. Test dialog Escape/focus restoration, password visibility/Enter, filters/empty state, chat draft stability, controls, reduced motion, external request guard and financial non-interference. Use installed axe, report limitations instead of claiming WCAG certification. Signup submits only synthetic local accounts, never remote. No remote Firebase/Supabase, deployment, dependency installation, commit or push. Browser reference browsing is read-only and unrelated to backend access.

