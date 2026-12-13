# Future design and implementation plan

| Gate | Approver and required evidence |
| --- | --- |
| 1 · Audit | This evidence pack and known limits. |
| 2 · Art direction | Founder selects A, B, C or a specific revision. **Pending.** |
| 3 · Original assets | Design owner delivers a finished module, node states, course marks and two small empty states in both themes. |
| 4 · Design system | Approve typography, colors, spacing, surface roles, buttons, inputs, icons, navigation, cards, overlays, feedback and motion. Verify contrast and state pairs. |
| 5 · High-fidelity screens | Founder approves Home, Discover, Journey and workspace at desktop and mobile, with Chat and Profile as consistency checks. |
| 6 · Frontend implementation | Only after approval. Ship a local visual slice under existing gates. |
| 7 · Visual comparison | Compare approved mockups with Chrome screenshots at matching state and width. Validate accessibility, performance and localization. |
| 8 · Founder acceptance | Record visual acceptance separately from engineering pass. |

Own foundation tokens in the shared design layer, accessible primitives in the existing component library, navigation geometry in AppShell, and learning art in an isolated asset package. Migrate one complete slice first, then Home/Discover, then Chat/Profile and existing Calendar preview as approved. Keep feature data adapters and routes in place. Rollback should restore presentation through the existing local gates without migrating progress.

Preserve Firebase, Auth, consent, scheduling, immutable Learning releases, Mastery, XP Policy 2, PeerPoints, and all runtime gates. Backend and code execution are outside the design migration.
