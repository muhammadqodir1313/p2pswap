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

## Lab v2 and the lesson beside the lab (founder approval, 11 December 2026)

The founder approved a lesson + lab screen (Coddy "LAN Labs" pattern studied for layout only; no content
or assets copied) and Lab v2.

- **Screen.** Every task opens with its short step lesson on the left (the same `LessonSteps` player as
  Python module 1) and the task card (intro, addressing table, steps) under it; the lab is on the right.
  "Darsni yashirish" gives the lab the full width, "To‘liq ekran" uses the browser Fullscreen API, and a
  "Natija" card lists live checks with a "Tekshirish" button that names the next missing step. Below
  1000 px the lesson and the lab are two tabs ("Dars", "Laboratoriya"). The lab column uses a container
  query: the device panel sits beside the canvas only when the column is at least 960 px wide.
- **Model.** Switches forward per VLAN: access ports carry one VLAN untagged, 802.1Q trunks carry all
  VLANs tagged with native VLAN 1 untagged, and access ports drop tagged frames. Routers support
  subinterfaces (`G0/0.10` + `encapsulation dot1Q`) and static routes (longest prefix first),
  including pings from the router itself. When an address exists but cannot be reached at layer 2 the
  hint says "boshqa VLAN da yoki port/kabel o‘chiq".
- **CLI.** `vlan`, `name`, `no vlan`, `switchport mode access|trunk`,
  `switchport access vlan` (creates a missing VLAN with the IOS message), `interface g0/0.10`,
  `encapsulation dot1Q` (IOS refuses an address on a subinterface without it), `ip route` /
  `no ip route`, `show vlan brief`, `show interfaces trunk`, `show ip route`. As in IOS, a global
  command typed in a sub-mode (for example `interface fa0/2` from `(config-if)#`) runs and moves there.
- **Tasks.** 4 *VLAN: bitta kommutator, ikki bo‘lim* (VLAN 10 SOTUV, VLAN 20 BUXGALTERIYA; PC-A must
  reach PC-B and must not reach PC-C), 5 *Inter-VLAN: router-on-a-stick*, 6 *Statik marshrutlash: ikki
  filial* (R1–R2 over 10.0.0.0/30, routes needed both ways). Tasks 1–3 also got short lessons.
- **Not in the course yet.** Tasks 4–6 have no networks course lesson to link from: the course has no
  VLAN or routing lessons. Adding them is the networks course rewrite (separate step).

## Lab v3: DHCP, DNS, ACL and OSPF (founder go-ahead, 12 December 2026)

The founder said "Ha, boshla" to Lab v3. It uses the same lesson + lab screen. There is no new design.

- **DHCP.** On a router: `ip dhcp excluded-address`, then `ip dhcp pool` with `network`,
  `default-router` and `dns-server` in `(dhcp-config)#`, and `show ip dhcp binding`. On a host,
  `ipconfig /renew` asks the first router on its layer-2 segment that has a pool for that network. The
  host gets the lowest free address that is not excluded and not already used. Typing an address by
  hand in Settings clears the DHCP flag. There are no leases or timers.
- **DNS.** On a router: `ip host <nom> <ip>`, `ip dns server` and `show hosts`. Hosts have a new
  "DNS server" field in Settings, which DHCP can also fill. Hosts gain `nslookup <nom>` and
  `ping <nom>`. Every failure has a "Maslahat:" hint: no DNS address, server unreachable, service off,
  or no record.
- **ACL.** Standard numbered lists only (1–99): `access-list N permit|deny host A | A wildcard | any`,
  `ip access-group N in|out` and `show access-lists`. Rules are checked top to bottom, and the hidden
  deny any applies at the end. A list that does not exist yet lets everything through, as in IOS. The
  check matches the packet's source address on the router interface it enters or leaves. Replies are
  checked too. Traffic the router itself sends is not filtered.
- **OSPF.** Single area, every link costs 1. Commands: `router ospf N`, `network A wildcard area X`
  (and `no network`), `show ip ospf neighbor`, and `O` routes `[110/cost]` in `show ip route`.
  Two routers are neighbours when the interfaces facing each other are both in OSPF, in the same area
  and on the same subnet. Routes come from a breadth-first walk over the neighbours. Static routes win
  over OSPF for the same prefix, because their distance is lower. There are no hello timers, DR/BDR
  elections or multiple areas.
- **Tasks.** The tasks are numbered 7–10:
  - 7 *DHCP: manzillarni avtomatik berish* links from lesson `net-dhcp-dns`.
  - 8 *DNS: nom bilan topish* uses `sayt.nur.local` on a server at 192.168.1.20.
  - 9 *ACL: serverni himoyalash* links from lesson `net-security-basics`. The guest PC-A is blocked
    from the accounting server and staff PC-B is allowed.
  - 10 *OSPF: routerlar yo‘lni o‘zi topadi* uses three routers in a chain.

  Each task has 4 checks and a short lesson with one question. The names are fictional, in the "Nur"
  setting.

## Troubleshooting tasks (founder go-ahead, 12 December 2026)

The founder said "Ha, boshla" to troubleshooting tasks. Each task starts as a working network that has
planted faults. The learner finds each fault from the ping "Maslahat:" hint and the `show` commands,
then fixes it.

- **11 *Nosozlik: ofis serverga chiqa olmayapti*** has two faults: R1 G0/1 is shut down, and PC-B's
  gateway points to 192.168.1.254, an address no device owns. There are 3 checks.
- **12 *Nosozlik: buxgalteriya ajralib qoldi*** has three faults: PC-B's port is in VLAN 30, Fa0/3 is not
  a trunk, and G0/0.20 is tagged dot1Q 21. There are 4 checks.
- **13 *Nosozlik: filiallar bir-birini ko‘rmayapti*** has two faults: R1 has a route to the wrong
  network, and R2 has a wrong next hop (10.0.0.3). The checks are a ping in both directions and that
  the wrong routes are removed.

All three tasks share a short method lesson: test from near to far and read the hint. Lesson
`net-troubleshoot` now lists the three tasks.

The unit test found one model fix. A ping towards a router port that is shut down used to say
"ip route kerak", which sent the learner the wrong way. It now names the port and says
`"no shutdown" kerak`.

The `netlab` browser profile now also covers task 11. The learner reads the hint, turns the port on by
command and corrects the gateway in Settings, and the task reaches "Natija · 3/3". The test also checks
that the lesson shows three troubleshooting lab links. Screenshot (not committed): `fault-office-done`.

## Model limits (by design)

- Layer 2: no STP, MAC tables, port security or trunk allowed-VLAN lists.
- Layer 3: no NAT, extended ACLs, RIP, multi-area OSPF or OSPF costs. DHCP has no leases or relay.
- DNS is a router host table only, with no DNS server on Server devices and no recursion.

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
| `npm run test:unit` | 372/372 (8 in `test/netlab.unit.test.mjs`). After v3: 378/378 (12 lab tests). After troubleshooting tasks: 381/381 (15 lab tests) |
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

Lab v3 browser check (same profile): a learner configures DHCP on R1 and runs `ipconfig /renew` on
PC-B and then PC-A, which get .11 and .12. PC-A pings PC-B and the Settings panel shows the DHCP note.
Next the learner adds the DNS record, types the DNS address in Settings, and runs `nslookup` and
`ping sayt.nur.local`. Finally the learner turns on OSPF on all three routers and checks the `O`
route and a ping across. Every task reaches "Natija · 4/4", and axe finds no violations. The test found
one bug: the UI did not save lab changes made by host commands, so `ipconfig /renew` was lost. That is
now fixed. Screenshots (not committed): `v3-dhcp-done`, `v3-dns-done`, `v3-ospf-done`.
