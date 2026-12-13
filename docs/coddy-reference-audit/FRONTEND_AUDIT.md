# Frontend audit

| Component | Observed structure and state | PeerSwap recommendation |
| --- | --- | --- |
| Journey shell | R1/R2 desktop Main left rail, center syllabus toolbar and progress track, peripheral objectives/reward information | Use existing Learning shell and center the learning action. Secondary gamification has lower priority |
| Syllabus | R1/R2 chapter context above the map, compact navigation label and search affordance. Opening Syllabus exposed course/section information | Keep heading and module navigation in a stable top area, with semantic labels and mobile overflow |
| Path | R2 staggered columns in a vertical sequence; 56×41 px node face, 72×60 active ancestor, typical 60 px horizontal and 100 px row step | Replace the four-across feel with vertical progression through actual modules. Use original path geometry, button roles and localized state |
| Contextual next step | R1/R2 active node has nearby title and wide Continue button. Other active-state assets may be present without a visible CTA | Keep one visible contextual next action and separate selected inspection from the next recommendation |
| Lesson | R3 two-region desktop hierarchy, with reading and practice prompt, plus file toolbar above source area | Pair short instructions with Monaco only in coding activities. Keep Try distinct from Run |
| Quiz | R3 separate entry below editor. Public text associates quiz participation with progress | Keep PeerSwap formative checks separate from signed assessment and display authority clearly |
| Lesson navigation | R3 named previous and next destinations | Add next activity or next lesson text near feedback and keep return-to-map focus |
| Mobile | R2 at 390 removes desktop Main rail from the visible nav. R3 Run moves below explanation | Retain top-level PeerSwap dock outside immersive lessons. Use native keyboard/tab semantics and test 320–1440 widths |

The inspected active map art was exposed as images and container elements. That sample establishes markup, while whole-route keyboard reachability remains NOT VERIFIED.
