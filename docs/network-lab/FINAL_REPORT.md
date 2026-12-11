# Network lab v1 — final report

Date: 11 December 2026. Branch: `fix/stage-3-2-stabilization`.

## What was asked

The founder asked for a Cisco Packet Tracer–style practice space, like Tinkercad, so learners can practise
after the networks lessons and build their own projects. Packet Tracer itself cannot be embedded (it is a
proprietary desktop app), so this is our own browser lab, "Tarmoq laboratoriyasi". The founder approved
"Lab v1" = the first three practicals of the university syllabus *Kompyuter tarmoqlarini administratorlash*
(only the topic titles were used; no syllabus content was copied).

## What shipped

- `/learn/lab` — lab home: three practical tasks with progress, and "Mening loyihalarim" (own projects:
  create, open, delete).
- `/learn/lab/$labId` — editor:
  - toolbar: Kompyuter, Noutbuk, Server, Kommutator, Marshrutizator, Kabel, O‘chirish;
  - gridded canvas: drag devices (mouse, touch or arrow keys), click two devices to cable them (first free
    port on each side), select a cable to remove it; port dots show green (up), amber (up, far end down),
    red (shut down);
  - device panel: "Sozlamalar" (hosts: name, IP, mask, gateway with validation; switches/routers: live
    port table) and "Buyruq satri";
  - Cisco-like CLI for switches and routers: `enable` (with `enable secret`), `configure terminal`,
    `hostname`, `banner motd`, `interface`, `ip address`, `no shutdown`/`shutdown`, `description`,
    `line console 0` + `password`/`login`, `ip default-gateway`, `show ip interface brief`,
    `show running-config`, `show startup-config`, `copy running-config startup-config`/`write memory`,
    `ping`, `do`, `exit`, `end`, `?` (Uzbek help), real IOS-style error lines;
  - host command line: `ipconfig`, `ping` with Windows-style output plus an Uzbek "Maslahat:" hint on
    failure (for example a shut-down router port or a missing gateway);
  - ping animation: a packet dot travels the real path; green on success, red on failure; no transition
    under reduced motion;
  - task panel: intro, addressing table, steps and a live checklist.
- Tasks (`src/features/learning/netlab/tasks.ts`):
  1. **Birinchi tarmoq** (lesson `net-devices`) — two PCs, one switch, same subnet, ping. 4 checks.
  2. **Kommutatorni dastlabki sozlash** (lesson `net-mac-ip`) — hostname, enable secret, banner, console
     password, Vlan1 address, ping, saved config. 7 checks.
  3. **IP manzillash: ikki tarmoqni ulash** (lesson `net-ipv4-subnet`) — router with two subnets,
     gateways, ping across. 5 checks.
- Links: "Tarmoq laboratoriyasi" button in the course catalog; a "Amaliyot: tarmoq laboratoriyasi" card on
  the three linked networks lessons.

## Cisco look and names (founder feedback, same day)

- Devices carry their Packet Tracer default models: router **1941**, switch **2960-24TT**, **PC-PT**,
  **Laptop-PT**, **Server-PT**; the model shows on the toolbar, under each device and in the device panel.
- Real port sets: 2960-24TT has Fa0/1–Fa0/24 plus G0/1–G0/2; 1941 has G0/0–G0/1 (down until
  `no shutdown`); hosts have Fa0.
- New devices get Packet Tracer default names (Router0, Switch0, PC0, Laptop0, Server0). Task devices
  use Cisco Networking Academy lab names: R1, S1, S2, PC-A, PC-B.
- Device pictures are our own SVGs in the classic network-diagram style (blue disc with four arrows for a
  router, blue box with crossing arrows for a switch, beige PC and server). No Cisco artwork was used.

## Model limits (by design, v1)

- Layer 2: switches forward within one broadcast domain; no VLANs, STP or MAC tables yet.
- Layer 3: routers know only directly connected networks (no static or dynamic routing yet).
- Hosts use static addressing only (no DHCP or DNS yet).
- These are the v2 (VLAN, Inter-VLAN, static routing) and v3 (RIP/OSPF simplified, ACL, DHCP, DNS) scope.

## Product rules kept

- UI is Uzbek only (new i18n keys `lab.*` in `uz.json`; `en.json` mirrors them for key parity).
- No XP, gems, mastery or grade. The checklist is self-check only and nothing is sent to the server.
- Projects are saved only in this browser (`localStorage`, key `peerswap:netlab:v1:<uid|guest>`), stated
  in the UI. Server saving needs a separate decision (Rules/callable work).
- No Firebase config, Rules, Auth or Functions changes. No Cisco or Packet Tracer assets were used.

## Verification

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors, 13 warnings (pre-existing) |
| `npm run test:unit` | 369/369 (5 new in `test/netlab.unit.test.mjs`) |
| `npm run build` | exit 0 |
| `node scripts/learning-demo/verify-profiles.mjs netlab` | pass |

The `netlab` browser profile (`e2e/network-lab.browser.mjs`) signs in a synthetic emulator learner, opens
the lab from the catalog, builds task 1 from an empty canvas (drag, cable, settings, ping), configures R1 in
task 3 by commands, sets the PCs, pings across, checks the packet animation, runs axe (WCAG 2.1 AA, no
violations in the editor), reloads to prove local saving, checks 390 px has no page overflow (the canvas
scrolls inside its own frame) and checks the lesson card link.

A bug found by the browser test and fixed: leaving the editor within 300 ms of the last change lost that
change; the editor now also saves when it closes.

Evidence screenshots (not committed): `home`, `task-1-done`, `task-3-router-cli`, `task-3-packet`,
`task-3-done`, `task-3-390` under the run's `evidence/network-lab/` folder.
