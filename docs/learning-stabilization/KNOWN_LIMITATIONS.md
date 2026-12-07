# Known limitations: learning-stabilization

1. **Paid hints are unlocked per device.** The gem debit happens on the server (a transaction, an idempotent request id, Rules `if false`). The hint unlock, however, is stored in `localStorage` (`peerswap:lv2-help:<uid>:<generation>:<revision>`).
   - On a new device or browser, tier 2 shows as locked again. Opening it there charges again.
   - Hint and method text ship in the client bundle (`lesson-help.ts`). A determined user can read them without paying.
   - This is acceptable for study hints, but the gate is not authoritative. A server-held unlock list would fix both points. That is product work, not done here.
2. **Hint spending reuses the `retry` price for tier 3.** The tier-3 "method" spends gem kind `retry` (10 gems). No separate `method` kind exists on the server. This was not changed, because it would be a new reward mechanic.
3. **Lesson bites are view state.** A refresh starts the reading again at bite 1. The test treats this as intended behaviour, not a defect.
4. **Course Lab self-check is device-only.** It never calls a Function and earns 0 XP and 0 gems. The test asserts that no Function request is made.
5. **Suites not run:**
   - `phase2-motion` checks `.workspace-welcome`, a dashboard hero removed by the dashboard refresh. It needs a rewrite for the current dashboard, not a string fix.
   - Chat-stack suites (`chat-workspace`, `chat-workspace-mvp`, `ui-interactions`, `activity-counts`, `hybrid-learning`, `cinematic-dashboard`, `learning-v2-reviewer`) need the chat emulator stack or older runners. Their only change here is the renamed conversation-actions label.
   - `demo-day-readiness` was deliberately not run, to keep the existing Demo Day data untouched.
6. **Fixture-only harnesses ran from a temporary repo copy.** `ui-redesign`, `dynamic-motion`, `interactive-motion` and `calendar-preview` write into tracked `docs/evidence/*` folders. To leave those archives unchanged, they ran from a copy of the repo in `%TEMP%`.
7. **Two different Uzbek words for "Submissions".**
   - Legacy workspace: "Natijalar".
   - V2 workspace: "Topshiriqlar".
   
   Both are existing canonical strings, and neither was changed. A native-speaker pass should pick one.
8. **The mobile unit chips hide per-unit progress counts.** Below 1100 px each chip shows its index (or a check mark when the unit is complete) and its title, but not "done/total". Full counts remain on desktop.
