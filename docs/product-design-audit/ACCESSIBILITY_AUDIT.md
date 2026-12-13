# Accessibility audit

Scoped axe on the main content of Home and Journey reported zero violations under the selected WCAG 2.x A/AA tags in the sampled state. This is an automated sample. It does not establish WCAG conformance. Current navigation text, titled controls and Journey state labels provide a useful starting point.

The native focus ring was visible on the consent introduction and in the Uzbek mobile More sheet. The login toast had clear error text, but its visual separation from the form may make correction harder. [Consent](evidence/current/chat-consent.png) · [More](evidence/current/mobile-more.png) · [Login error](evidence/current/login-error.png)

| Design requirement | Approval check |
| --- | --- |
| Focus | Tab through desktop and dock paths. Return focus after closing consent, calendar and node overlays. |
| Targets | Prefer 44 px application touch targets and verify actual exceptions. Inspect neighboring icons at 320 px. |
| Contrast | Check every theme’s ink, muted copy, control border, focus indicator and state pair. Include forced color settings. |
| Status | Keep loading, empty, error, local practice and verified completion distinct in visible text and announcements. |
| Motion | Preserve static cues when reducing movement. Avoid parallax and perpetual pulsing in work views. |
| Media and reading | Keep decorative graphics out of accessible names. Test outline navigation, 200% and 400% zoom, Uzbek wrapping and long skill names. |

Physical screen readers, keyboard traversals across all product flows, zoom, touch hardware and both themes across every route remain open. [Source observations](evidence/current/observations.json)
