# EdTech Demo Day — golden path

Prepared for November 21, 2026. Official presentation duration is unknown. Use a roughly three-minute core story and omit optional material if necessary. These are rehearsal estimates, not a confirmed event schedule.

## Safety and preparation

Use the local emulator demo only. Do not use deployed chat, financial/session operations, Google sign-in, real profiles or production Firebase. The screenshots contain synthetic test activity, not adoption evidence.

Prerequisites already used locally: Node 24 frontend/test runner, Node 22 Functions, installed Java, existing npm dependencies, cached Firestore emulator 1.22.0 and installed Playwright Chromium. No installation is part of rehearsal. Keep the laptop connected to power; confirm event check-in/presentation time with the organizer separately.

From the repository, run the fresh-source automated rehearsal:

```powershell
& "$env:TEMP/peerswap-node24/node_modules/node/bin/node.exe" scripts/demo-day-rehearsal.mjs
```

It creates a fresh `demo-peerswap-chat-demoday-readiness<timestamp>` namespace, compiles Functions in a disposable directory, runs tests, starts loopback Auth/Firestore/Functions/Vite, prepares two synthetic users through the existing client provisioning path, executes the browser scenario, exports local data privately, and stops only owned services. It does not overwrite root `functions/lib`. Known legacy financial-suite failures are recorded explicitly; the current containment suite and browser scenario must pass. An exit of zero is not a claim that the complete legacy suite passed.

For the actual interactive rehearsal, choose an unused demo namespace and keep Terminal A open:

```powershell
$env:DEMO_PROJECT = "demo-peerswap-chat-demoday-edtech21"
& "$env:TEMP/peerswap-node24/node_modules/node/bin/node.exe" scripts/demo-day-rehearsal.mjs --serve
```

In Terminal B, set the SAME `DEMO_PROJECT` and open two authenticated, independent browser contexts using the existing operator tooling:

```powershell
$env:DEMO_PROJECT = "demo-peerswap-chat-demoday-edtech21"
& "$env:TEMP/peerswap-node24/node_modules/node/bin/node.exe" scripts/demo-start.mjs --browser-only
```

Use `--browser-only`; the old services launcher consumes root compiled artifacts, which this sprint deliberately preserves. The new launcher has no export-import option: an earlier exported conversation is not automatically restored. A fresh namespace is a new rehearsal, not permission to reset another namespace. Stop if ports are occupied by an unknown process or frontend identity checks fail.

The existing fixtures are User A (Abdullajonov Muhammadqodir: teaches SQL/Excel, learns React/Frontend Development) and User B (Baxodirov Javlonbek: teaches React/Frontend Development, learns SQL). They are synthetic local accounts. Passwords are generated and DPAPI-encrypted under the current Windows user's `%LOCALAPPDATA%/PeerSwap-local-demo`, outside Git. Browser tooling enters them without printing them. Never paste the vault, Auth export, browser storage or raw service logs into the pitch or repository.

## Core presentation

| Action                                                                             | Expected result                                                                          | Estimate |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | -------: |
| Introduce the problem: people can teach one practical skill while learning another | Audience understands a reciprocal learning relationship, not a paid course marketplace   |     20 s |
| Show signed-in User A Dashboard and profile                                        | Teaching and learning skills are visibly distinct; counts reflect this synthetic profile |     20 s |
| Optionally add a teaching and learning skill in Profile                            | Owner edits persist after reload; keep this out of the short version                     |    +25 s |
| Open Discover (`/matches`), search React, choose Uzbek and advanced level          | User B appears with relevant actual profile skills                                       |     20 s |
| Open B's profile; choose Chat qilish                                               | Introduction form appears; no conversation is created merely by viewing a profile        |     15 s |
| Write a short introduction offering SQL help and requesting React help; submit     | Pending request appears                                                                  |     20 s |
| Switch to B; open Notifications                                                    | B sees the actual introduction                                                           |     15 s |
| Accept as B                                                                        | One consented conversation appears with the introduction exactly once                    |     15 s |
| A opens the conversation and sends a message; B replies                            | Both independent sessions receive messages and read feedback                             |     25 s |
| Reload one conversation                                                            | The messages remain, without duplication                                                 |     10 s |
| State current limitations and next milestone                                       | Local emulator MVP; AI is planned; public beta is not certified                          |     20 s |

Suggested honest narration: “PeerSwap bilim va amaliy ko‘nikmalarni almashish uchun hamkor topishga yordam beradi. Men SQL bo‘yicha yordam bera olaman va React o‘rganmoqchiman. Hamkorim so‘rovni qabul qilganidan keyin suhbat boshlanadi. Bu ikki sinov hisobidagi mahalliy demo. AI asosidagi semantik moslashtirish keyingi bosqichda rejalashtirilgan.”

## Troubleshooting and backup

- Pending request already exists: continue it; do not repeatedly create requests or delete records. Accepted request: demonstrate the existing conversation. For a clean initial scene use a deliberately chosen new demo namespace after stopping owned services.
- No matching profile: clear filters, confirm React/Uzbek/advanced, exact demo project, emulator ports and both profiles. Do not remove block/privacy checks to force a result.
- No messages: confirm the recipient accepted, both sessions match the same project, and Functions are ready. Do not use direct Firestore writes as a fallback.
- Logout may finish on `/login` rather than `/` because the protected-route redirect and navigation both run. The session must be cleared; sign in normally. This is not an authentication bypass.
- A failed test retains screenshots/failure evidence; do not call it a pass. Review the specific failure before another attempt.
- Stop Terminal B's browser, then Ctrl+C Terminal A. The rehearsal launcher attempts a private local Auth/Firestore export before terminating owned services. Exports contain sensitive local test authentication material: keep them private. Do not assume an export was made unless `backup-output.txt` says PASS.
- If services fail at the event, use the latest passing run's screenshots to explain the flow explicitly as a **recorded local test**, not a live interaction. No fake AI, fake production activity or FFmpeg-dependent recording.
- A backup pointer is not proof of restore. Restore and the headed two-window operator mode require a separate rehearsal; the sprint's headless browser result does not certify projector/window-switching behavior.

Review `DEMO_DAY_EDTECH_MVP_REPORT.md` for exact results and evidence before presenting.
