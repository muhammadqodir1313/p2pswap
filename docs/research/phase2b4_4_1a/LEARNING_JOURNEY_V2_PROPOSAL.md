# Journey proposal for longer curriculum

Keep the 3D scene and keyboard-operable DOM fallback as views of one graph. Represent sections as collapsible module groups. Start with the active module and a recommended action. Keep the structured list available and provide a stable screen-reader traversal order.

| Node type | Meaning and interaction |
|---|---|
| Lesson | Concept and practice with prerequisite and estimated active effort. |
| Practice or review | Optional retrieval or rehearsal, visible due state and flexible order. |
| Challenge | Independent applied task with criteria. Show pending distinct from locked or passed. |
| Mastery checkpoint | Required evidence across concepts. Explain the missing criterion and link to remediation. |
| Project | Demonstration milestone with artifact, review route and effort. |
| Locked | Name the missing competency and an available practice or placement route. |

Use text and shape for node types and statuses. Display required mastery and optional practice separately. Save selection in navigation state. Group rendering by section and defer closed modules. Add virtualization only after measuring proposed long paths, with a full accessible text view. Add title/concept search if learners lose their place in pilots. Keep animation subordinate to progress. [Current design](../LEARNING_JOURNEY_DESIGN_SPEC.md) · [3D implementation](../../PHASE_2B4_3_1_3D_JOURNEY_IMPLEMENTATION_REPORT.md)
