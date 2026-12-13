# Networks course v2 — final report

Date: 12 December 2026. Branch: `fix/stage-3-2-stabilization`.

## What was asked

The founder approved opening the `networks-fundamentals-v2` release to add VLAN, routing, DNS and
OSPF lessons ("Ha, boshla", 12 December 2026). Before this, five network lab tasks had no course
lesson linking to them.

## What shipped

- **New module.** `network-routing`, titled "Kommutatsiya va marshrutlash", sits before "Amaliy tarmoq".
  It holds five lessons in the same bilingual format as the rest of the course: objective, explanation,
  example table, activity, a server-checked question and a summary. The setting is the fictional Bog‘
  library, and every address is private.
  - `net-vlan`: VLANs on one switch.
  - `net-inter-vlan`: router-on-a-stick (a trunk and dot1Q subinterfaces).
  - `net-static-routing`: two branches. The lesson stresses that routes are needed in both directions.
  - `net-ospf`: dynamic routing, neighbours and wildcards.
  - `net-acl`: standard ACLs. The rules are checked in order, a hidden deny any sits at the end, and
    the list goes near the destination.
- **Step lessons.** Each new lesson has 5–6 short steps in `networks-steps.ts`, with at least one
  question each.
- **Release.** `networks-fundamentals` moved from v1 to v2.
  - The new release has a new private salt.
  - Five answers were added in `functions/src/learning/expanded/networks.ts`.
  - The course now has 20 lessons in 6 modules.
  - `functions/lib` was rebuilt and the inventory regenerated.
- **Lab links.** `taskForLesson` became `tasksForLesson`, so one lesson can link to more than one lab.
  The lesson card lists each task with its own "Laboratoriyani ochish" link. Each link has an
  accessible name that includes the task title.

  | Lesson | Lab task |
  |---|---|
  | `net-devices` | first-network |
  | `net-mac-ip` | switch-setup |
  | `net-ipv4-subnet` | ip-addressing |
  | `net-dhcp-dns` | dhcp, dns |
  | `net-vlan` | vlan-basics |
  | `net-inter-vlan` | inter-vlan |
  | `net-static-routing` | static-routing |
  | `net-ospf` | ospf |
  | `net-acl` | acl (moved from `net-security-basics`) |

## Decisions and limits

- **v1 is replaced, not archived.** The v1 lessons and their answers are unchanged, but completions are
  stored per release. Emulator progress saved against `networks-fundamentals-v1` therefore does not
  carry over to v2. This release was never deployed, so no real learner data is affected.
- The XP and grade rules are unchanged. Lab checks give no XP. Server checks follow the same rules as
  the other expanded courses.
- The founder has not yet reviewed the course text.

## Verification

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors, 13 warnings (pre-existing) |
| `npm run test:unit` | 378/378 (lesson total 185, published total 187) |
| `npm --prefix functions test` | 136/136 (expanded required counts: 7×15, 4×20) |
| `npm run build` | exit 0 |
| `verify-profiles.mjs expansion` | pass |
| `verify-profiles.mjs netlab` | pass |

The `expansion` profile now checks the following:
- The catalog shows networks with 20 lessons and 6 modules.
- `net-ospf` opens with a lab link to `/learn/lab/ospf`.
- The server rejects a wrong answer to the `net-ospf` question and accepts the right one.
- `net-dhcp-dns` shows two lab links.

The screenshot `12-networks-ospf` was not committed.
