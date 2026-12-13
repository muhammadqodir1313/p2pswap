# Cybersecurity CTF — final report

Date: 12 December 2026. Branch: `fix/stage-3-2-stabilization`.

## Founder decisions (12 December 2026)

- **Categories:** cryptography, forensics and logs, web (a simulated site), and network traffic.
- **Placement:** a separate CTF page, `/learn/ctf`. Cyber course lessons link to their challenges.
- **Flag checking:** on the server, with points.

## What shipped

- **8 challenges**, two in each category. All are set in the fictional Nur learning centre.
  Addresses come from the RFC 5737 documentation ranges or private ranges, so nothing points
  at a real system.

  | Id | Category | Points | Linked lesson | Skill practised |
  |---|---|---|---|---|
  | `crypto-base64` | Kriptografiya | 100 | `cyber-passwords` | Encoding is not encryption |
  | `crypto-caesar` | Kriptografiya | 150 | `cyber-what-is` | Caesar shift |
  | `logs-bruteforce` | Forensika | 150 | `cyber-incident` | Find a password-guessing attack in `auth.log` |
  | `forensics-metadata` | Forensika | 200 | `cyber-privacy` | Photo metadata leaks (hex comment) |
  | `web-source` | Veb | 100 | `cyber-access` | HTML comments are public |
  | `web-cookie` | Veb | 200 | `cyber-access` | Never trust a client-side role cookie |
  | `traffic-http-login` | Tarmoq trafigi | 150 | `cyber-wifi` | Plain HTTP exposes form passwords |
  | `traffic-scan` | Tarmoq trafigi | 200 | `cyber-threats` | Spot a port scan, count open ports |

- **Page.** `src/features/learning/ctf/`, with routes `learn.ctf.index.tsx` and `learn.ctf.$ctfId.tsx`.
  - Artifact views:
    - Text block.
    - The fake site in an iframe with an empty `sandbox` (no scripts, no network), plus a
      "show source" toggle.
    - A cookie editor that looks like browser DevTools.
    - A packet table with clickable rows.
  - A decoding tool (Base64, hex, Caesar) appears on the cryptography and metadata challenges.
  - Each challenge has a hint in `<details>`.
  - The flag form reports its result through `role="status"`.
- **Server.**
  - `functions/src/learning/ctf.ts` and `ctf-callables.ts` define `getLearningCtf` and
    `submitLearningCtfFlag`.
  - The server stores only salted SHA-256 hashes of the flags, because the repository is
    public. Comparison is constant-time.
  - Flags are case-insensitive, and spaces around them are ignored.
  - A learner gets 30 attempts per hour. Wrong guesses are counted but never stored.
  - Solving a challenge again returns `alreadySolved` and adds no points.
  - Data is stored in `profiles/{uid}/learning_ctf_solves` and `learning_ctf_limits`.
    - Rules stay default-deny: a learner cannot read or write these directly.
    - Learning erase removes both collections.
- **Flags.**
  - `VITE_LEARNING_CTF` (client) and `PEERSWAP_LEARNING_CTF` (server) are set together by the
    demo launcher.
  - CTF also needs `VITE_LEARNING_V2`.
  - Emulator only: the server refuses outside the emulator target, as gems do.
  - When the flag is off, the page shows a "sinov muhitida" notice and no links appear.
- **Points.** CTF points are their own score and appear only on the CTF page. They are not XP,
  not gems and not PeerPoints, and they never reach profiles or Discover. There is no
  leaderboard, so no learner sees another learner's data.

## Verification

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors, 13 warnings (pre-existing) |
| `npm run test:unit` | 387/387, including 6 new CTF tests |
| `npm --prefix functions test` | 136/136 |
| `npm run build` | exit 0 |
| `verify-profiles.mjs ctf` | pass |
| `verify-profiles.mjs expansion` | pass |

`test/cyber-ctf.unit.test.mjs` solves every challenge the way a learner would: it decodes,
parses the log and counts the scan replies. It then checks that the server accepts the result.
This proves each challenge can be solved without a plain-text flag in the repository.

`e2e/cyber-ctf.browser.mjs` signs in on the emulator and opens the CTF from the catalogue. It
then tests:

- A wrong flag, then the right one on `web-source`.
- The cookie on `web-cookie`.
- The packet detail and the decoding tool.
- The score: 300 / 1250 and 2 / 8 solved.
- The link from the lesson card.
- That a repeat submit is idempotent.
- An unknown challenge id.
- The rate limit on the 31st attempt.
- That direct Firestore reads and writes return 403.
- An axe scan of a challenge page.

Evidence is in the demo temp folder and is not committed.
