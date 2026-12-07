# Founder review — Crafted Learning

**Status: DIRECTION ACCEPTED** by the founder on 4 December 2026, to carry into full-product design. Decisions 2–6 below are still open. Frontend implementation still requires separate, explicit approval.

## How to review (about 10 minutes)

1. Open the page [03 — Crafted Learning](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=17-2).
2. **Play the prototype.** In Present mode, choose the flow "Journey — desktop".
   1. Click the lime node to open the preview.
   2. Close it with ×, then reopen it.
   3. Press "Darsni davom ettirish" (watch the pressed edge) to reach the Workspace.
   4. Use "Xarita" to go back.
   5. Use the top nav "Hamkorlar" to open Discover, then "O‘rganishga qaytish".
   6. Repeat with the flow "Journey — mobile".
3. **Judge the node material** at the size learners see it. Compare the study [18:2](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=18-2) with the kit [20:487](https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT?node-id=20-487).
4. **Check honesty.** All progress figures are marked DEMO. Python execution is shown as unavailable. No XP, streaks or mastery appear for Python.

## Decisions needed from you

| # | Decision | Recommendation |
| ---: | --- | --- |
| 1 | Accept Crafted Learning as the direction to carry into full-product design? | Accept, subject to the item 2 fixes |
| 2 | Before implementation, tokenize the node material so Dark mode works (limitation #1)? | Yes. This is the main blocker for a correct Dark theme. |
| 3 | Is the lime "next step only" rule right for Discover? Three "Chat qilish" buttons are lime there. | Keep, because MVP-1 is chat-first. The alternative is Secondary buttons, with lime reserved for Learning. |
| 4 | Adopt Onest, with Instrument Serif as the accent and JetBrains Mono for code, replacing Arial? | Yes. All three are SIL OFL, with good Uzbek Latin ‘ ’ support. |
| 5 | Is the Workspace trace table (predict the outcome per input) wanted as the activity format while Python cannot run? | Yes, as a no-XP practice aid. It is a proposal, not an existing feature. |
| 6 | Add a leading-icon option to the button family? | Yes, as a small foundation follow-up |
| 7 | Next task after approval | `full-product-design`: chats, calendar, profile, onboarding and error states on this foundation. Then `crafted-learning-implementation`, behind the existing Journey flag. |

## What did not change

- No app source, Firebase, Rules, auth, Learning V2, Mastery, XP Policy 2, PeerPoints, learner data, chat consent, calendar logic, runtimes, Functions build policy or git history.
- No commit, push or deploy.
- A/B/C and the historical Figma file are untouched.
- Repository changes are limited to the root `CLAUDE.md`, a decisions section in `docs/claude-exploration/PROJECT_CONTEXT.md`, and `docs/figma-design-refinement/`.
