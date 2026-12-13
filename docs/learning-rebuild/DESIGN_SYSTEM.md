# Learning design system

Use a Python-first course card and a course header with one primary action. Split roadmap browsing from course details. The editable Workspace removes the application sidebar and uses its own exit, language, theme, and ordered activities. Theory stays readable and a code or answer panel follows the activity. At narrow widths these surfaces stack in DOM order.

| Token or component | Contract |
| --- | --- |
| Surface | Existing dark/light paper, ink and lime roles. Deep green-black hero, lightly bordered practice panels |
| Type | Existing font stack, compact eyebrow, strong 28–48 px titles, 14–16 px interactive labels |
| Shape | 12 px controls, larger section corners, matching node controls |
| Actions | Primary lime for start/check/continue, secondary surface for tooling and back actions, explicit disabled reason, visible focus. Depth compresses on press without layout shifts |
| Icons | Lucide 18 px controls and 22 px nodes with consistent stroke. Decorative icons use aria-hidden |
| Path | Selectable nodes in spatial rows, connecting line behind controls, details below or alongside. Labels and icons separate current, available, practiced, locked and project |
| Motion | Only action press and short color transitions. Reduced motion removes transforms and transition duration. Forced-colors uses system foreground and border roles |
| Editor | Existing Monaco, local auto-save, screen-reader label, toolbar for editor mode and safe execution state |

The original PeerSwap design and information architecture remain distinct from Coddy.
