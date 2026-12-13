# Responsive audit

Installed Chrome captured Home and the actual Python Journey at 320, 390, 768, 1024, 1440 and 1920 px. All 12 captures reported zero document-level horizontal overflow. The viewports were resized desktop Chrome with reduced motion. They do not represent browser chrome, keyboard or notch behavior on a physical device.

| Width | Finding |
| --- | --- |
| 320 / 390 | Bottom navigation stays reachable. Controls and hero stack without overflow. The mobile preferences/header, title and hero take space from the exchange list and lesson map. |
| 768 | Shell breakpoint remains navigable. The Journey still places controls ahead of the path. A tighter composition would expose more useful lesson context. |
| 1024 / 1440 | Sidebar and content fit. Full feature panels often compete for attention with the title or empty states. |
| 1920 | The wide surface reveals disproportionately broad columns with text and nodes clustered near the center. Cap useful feature widths by content role. |

The dark Uzbek Journey also rendered at 390 px. English and Uzbek checks were representative, with no full translation sweep. Keep bottom mobile navigation and preserve notification access. [320 px Home](evidence/current/home-320.png) · [Dark Uzbek Journey](evidence/current/mobile-dark-uz.png) · [Raw observations](evidence/current/observations.json)
