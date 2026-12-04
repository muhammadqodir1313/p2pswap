# Design-system audit

| Layer | Existing owner and finding | Disposition |
| --- | --- | --- |
| Tokens | `src/design-tokens.css` sets shared brand palette, font, radius, card shadow, light and dark scopes. `src/styles.css` maps Tailwind v4 `@theme inline` and global utilities. No separate Tailwind configuration was found in the inspected tree. | Retain semantic entry point. Define foreground/background pairs, border roles, elevations and spacing before migration. |
| Typography | Shared token specifies Arial/Helvetica. Headline scale and tracking vary between Home, Discover and Learning. Learn has more controlled text width but repeated setup headings crowd the workspace. | Approve one bilingual UI scale, text-width bounds, narrow label wrapping and explicit code face. Prototype uses locally available Segoe UI and Cascadia Mono as candidates. |
| Controls | `src/components/ui/button.tsx` and UI form primitives provide useful shared variants. Screens also use native selects, feature buttons, direct links and unique spacing. | Preserve semantics and loading. Build appearance variants once, retire duplicate wrappers as surfaces migrate. |
| Cards | The shared surface and feature cards both exist. Activity, filter, profile edit, course and empty states often use the same broad bordered plane. | Use three roles with distinct density: work surface, grouped content and status. |
| Navigation | `AppHeader.tsx` with scoped theme/layout CSS owns sidebar and mobile dock. Learning adds its own contextual navigation. Calendar preview uses a separate shell. | Preserve desktop destinations and bottom mobile dock. Reuse preference and notification control behavior. |
| Overlays | `ui/dialog.tsx` provides shared behavior, and `PythonJourney.tsx` uses a native popover. | Reuse focus and dismissal behavior. Align insets and overlay contrast. Keep non-modal previews non-modal. |
| Feedback and motion | General styles include `src/components/motion.css`. Lesson feedback uses Learning-specific result states and sounds. Journey uses bounded CSS motion. | Align semantic colors and live feedback. Preserve reduced motion and optional sound. |
| Themes | App light/dark, Learning scoped colors and Calendar dark exist. Contrast and elevation vary by scope. | Approve role-by-role contrast pairs and keep feature accent choices under those roles. |

The strongest reusable pieces are keyboard-operable controls, the dock/sidebar, the permission-aware chat entry, Learning's descriptive state names and popover behavior. Highest redesign priorities are the visual button contract, common page composition, course badges, Journey node assets, and empty-state density. No migration was made during the audit.
