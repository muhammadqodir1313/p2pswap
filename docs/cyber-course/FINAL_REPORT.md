# Cybersecurity Fundamentals course (11 December 2026)

## Why
On 11 December 2026 the founder approved the step lesson format and agreed the order: Python first, then an original, defensive-only Cybersecurity course in the same format (memory: lesson-format-decision). After the Python lessons were finished, they said "Kiberxavfsizlik kursini boshla".

## What was added
- **Course** `cyber-fundamentals` (path `cyber-foundations`, category `cybersecurity`, skill `cybersecurity`). It has 15 bilingual (uz/en) lessons in five modules, built the same way as the networks course:
  1. Basics: `cyber-what-is` (confidentiality, integrity, availability), `cyber-threats` (threat, vulnerability, risk), `cyber-malware`.
  2. Accounts: `cyber-passwords`, `cyber-mfa`, `cyber-access` (least privilege).
  3. Social engineering: `cyber-phishing`, `cyber-pretexting`, `cyber-links`.
  4. Devices and network: `cyber-updates`, `cyber-wifi`, `cyber-backup` (3-2-1).
  5. Privacy and response: `cyber-privacy`, `cyber-incident`, and the project `cyber-plan` (a security plan for a small organisation).
- **Content** `src/features/learning/content/expanded/cyber.ts`. The course is defensive only: no lesson shows how to attack, break into or scan a system. The setting is the fictional Nur learning centre. Domains use only the reserved `example.com` and `.test` names. No real organisation, person or statistic appears.
- **Steps** `cyber-steps.ts`: 4–5 steps per lesson (reads and practice quizzes). They appear above the published text, as in the networks course. The quizzes are browser-only practice: they write no grade, XP or progress.
- **Verified check** One server-checked question per lesson, in release `cyber-fundamentals-v1` (`functions/src/learning/expanded/cyber.ts`; `functions/lib` rebuilt). There is no XP curriculum entry, so a passed check counts toward progress and awards 0 XP.
- **Wiring** The course is connected in the following places:
  - the releases file and the loader;
  - the regenerated inventory;
  - the manifest skill;
  - the peer-skill map ("Cybersecurity");
  - the learning origin `cyber-foundations`;
  - the Journey kicker "Kiberxavfsizlik";
  - `LearningLesson.tsx`, which shows the steps for `cyber-fundamentals`.

## Tests
- Unit tests:
  - a new test checks that every cybersecurity lesson has valid steps;
  - the expansion test lists `cyber-fundamentals-v1`;
  - lesson and course counts went up by 15 lessons and 1 course.
- Functions: the release test now counts eleven expanded releases.
- Browser (`expansion` profile): the test opens `cyber-phishing` at 390 px and walks its steps. It clicks a wrong answer, then the right one, and finishes. It runs Axe on the steps, then submits the server check once wrong and once right ("Dars yakunlandi."). It then opens `cyber-passwords` at 1440 px.

## Verification
| Check | Result |
|---|---|
| `npm run typecheck` | 0 errors |
| `npm run lint` | 0 errors (13 earlier warnings) |
| `npm run test:unit` | 374/374 |
| `npm --prefix functions test` | 136/136 |
| `npm run build` | pass |
| `verify-profiles expansion` | pass |

The first `expansion` run failed before any test ran: the emulator stack timed out while starting. The second run failed in the later resume section: the public resume heading took longer than 5 s to show. The cybersecurity part of that run had passed. The third run passed with no changes. The resume section is outside this task.

Screenshots (local evidence, not committed): `09-cyber-steps-390.png`, `10-cyber-quiz-390.png`, `11-cyber-steps-1440.png`.

## Not done yet
- The founder has not reviewed the course text.
- No network-lab-style practical lab for this course.
- Not checked: Safari, Firefox, a real phone.
