# Known limitations: learning-courses-and-mechanics

## Research

- **Coddy's site refuses automated fetches (HTTP 403).** Coddy facts come from two public help articles, read once each in the user's connected Chrome, from Coddy's public curriculum repository on GitHub, and from one third-party review. Journey pages, the editor and the pricing page were not opened: they need an account or are login-gated.
- **Not every platform could be read.** The Codecademy help center (403) and freeCodeCamp's `/learn` page (empty) were unreadable. Hint thresholds and solution-reveal rules for Mimo, SoloLearn, Brilliant and DataCamp are not public and are marked "not stated".
- **Catalog counts drift over time.** Counts such as about 42 journeys and about 140 courses are point-in-time and vary between Coddy's own pages.

## Course skeletons (`VITE_LEARNING_COURSE_LAB`)

- **Outlines, not courses.** JavaScript asoslari and Git va terminal each have 16 lesson outlines and **one** written sample lesson. The other 15 lessons in each are titles only, and the UI labels everything `DEMO`.
- **Not published, not verified.** The skeletons sit outside the manifest because a published course needs server answer keys in `functions/src/learning/expanded/`, a backend change outside this task. Their self-checks run on the device only and earn **0 XP, 0 gems and no mastery**.
- **Answer index ships in the client.** The sample's correct option is stored client-side, which is acceptable only because the check is device-only and earns nothing.
- **Code samples have no syntax highlighting.** They render as plain preformatted text, because `LearningCode`'s language set (`cpp`, `python`, `html`, `css`, `sql`) does not include JavaScript or shell.

## Lesson mechanics (`VITE_LEARNING_LESSON_MECHANICS`)

- **V2 pilot workspace only.** The mechanics apply to `WorkspaceV2` (the two-lesson CSS pilot). The Python study screens (`PythonStudy.tsx`, `PythonEditor.tsx`) and runner files were not touched, because another session owns them.
- **How the gem spend kinds are used (confirmed by the founder, 4 December 2026).** The ADR leaves "hint and retry content per activity type" open. This task uses `hint` (5 gems) for the tier-2 targeted hint and `retry` (10 gems) for the tier-3 "solving method, then retry" walkthrough. **Plain retries are never charged**, and the tier-1 common-mistakes note is always free. The research supports this split: Coddy and the other platforms we could check keep retries free. The founder confirmed this split on 4 December 2026 (see the ADR addendum).
- **No walkthrough on mastery-evidence checks.** Tier 3 is offered only on knowledge checks. Independent and transfer checks get tiers 1–2 only, so mastery evidence stays the learner's own work. The server does not know a hint was used: XP and mastery are unchanged by hint use.
- **Unlocked help is stored per browser.** Paid help stays unlocked in `localStorage`, keyed by uid, generation and activity revision. A new browser or cleared storage loses the display, but not the charge. The stored request id keeps a repeated spend from charging twice.
- **`spendLearningGems` is debit-only on the server.** Hint content is delivered by the client, from `v2/lesson-help.ts`. A learner could read the hint text in the client bundle without paying. That is acceptable for nudges that never contain answers, but a server-delivered hint would be needed if hints ever became valuable.
- **Recap numbers cover the current visit only.** "Attempts this visit" and "Hints opened" reset on reload. Only "Verified checks" comes from the server.
- **The next-lesson handoff knows only the pilot's linear order.** It reads `pilot.lessons` order and `requiredLessons`. The pilot's last lesson hands back to the journey.
- **Bite-sized theory splits by sentence pairs.** When the Uzbek and English sentence counts differ, the lesson falls back to a single part. The refined edition reveals one theory section at a time.
- **No browser evidence was captured beyond the screenshots noted in FINAL_REPORT.** End-to-end gem spending needs the emulator stack with `VITE_LEARNING_GEMS=true` and a learner with gems.
