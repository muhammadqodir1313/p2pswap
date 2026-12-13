# Workspace proposal for deeper lessons

The existing Workspace supports pinned theory, practice, verified quiz, reference, submissions, a desktop split and mobile bottom navigation. Monaco drafts and HTML/SQL previews already give learners a place to experiment. The previous local QA exercised keyboard flow, reduced motion, light/dark and narrow widths. Physical assistive-technology validation remains pending. [Prior workspace QA](../../PHASE_2B4_3_3_VISUAL_QA_REPORT.md)

| Stage | Proposed interaction |
|---|---|
| Read and predict | Keep a short objective and prerequisites visible. Pin one theory section at a time. Reveal a worked step after a prediction. Search reference by concept without losing editor selection or draft. |
| Guided edit | Preserve scoped drafts. Label protected scaffolding and editable sections. Show Run sample as formative. Give comparable expected and actual outputs with an expandable explanation. |
| Independent task | Use one active question or artifact and a criteria list that tracks pending, passed, retry and interrupted. Allow navigation without re-triggering success or invalidating verified criteria. Preserve input when verification is unavailable. |
| Results and recovery | Group compilation, runtime, resource and wrong-result feedback. Offer a diagnostic clue then a new variant. Submission history gives attempt time, release and safe criterion outcomes. Success summarizes new evidence and confirmed XP. |
| Small screens and access | Stack theory, edit, results and reference under named tabs. Keep focus and scroll position per pane. Announce the result once, offer keyboard editor escape and order controls, and avoid nested scroll traps. |

Retain PeerSwap's visual identity. Make formative and verified states distinguishable with text and icons. Test 320 px and 200% reflow, focus restoration, error announcements, keyboard-only editing, screen readers, dark/light contrast and reduced motion. Validate mobile drafts using virtual and physical keyboards. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Observed mechanisms](LEARNING_MECHANISMS_ANALYSIS.md)
