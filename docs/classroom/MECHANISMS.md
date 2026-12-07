# Classroom — extra mechanisms, ranked

Ranking: **value to a learning center or university practical class** against **build and safety cost**, in light of PeerSwap's rules (callable-only writes, no invented data, no XP or PeerPoints coupling). "Phase" refers to [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

| # | Mechanism | Why it matters | Cost | Phase | Recommendation |
| --- | --- | --- | --- | --- | --- |
| 1 | **Deadlines + late/missing marking** | The core of homework. Teachers chase whoever is behind | Low: server timestamps, derived state | 2 | **Must have** |
| 2 | **Resubmission loop (return → revise → resubmit)** | Practical tasks are iterative. "Qayta ishlash kerak" is the main teaching moment | Low: immutable versions with a counter | 2 | **Must have** |
| 3 | **Roster management** (approve, remove, rename, pause joining) | Codes leak into WhatsApp and Telegram groups. Teachers need control | Low | 1 | **Must have** |
| 4 | **Code rotation and expiry** | A leaked code is the most likely abuse; a reused class needs a fresh code | Low | 1 | **Must have** (rotation in phase 1, optional expiry date in phase 4) |
| 5 | **Progress dashboard** (per assignment: has work / no work / needs review / accepted; per student: overdue count) | The "who needs help" view; Tinkercad's strongest teacher feature | Medium: server-maintained counters | 3 | **Must have** |
| 6 | **Learning-lesson assignments with progress** | PeerSwap's unique advantage: assign Python, SQL or HTML va CSS lessons the platform already has | Medium: read-only bridge to Learning V2 state | 3 | **Must have**, with the Python formative-only rule |
| 7 | **Private feedback thread per submission** | Feedback must be specific to the work and private | Low | 2 | **Must have** |
| 8 | **Announcements** (one-way, teacher → group) | Schedule changes and reminders. One-way avoids a moderation burden | Low | 4 | Should have |
| 9 | **Notifications** (assigned, returned, accepted, due in 24 h) | Without them students miss work | Low: the existing `profiles/{uid}/notifications` pattern | 4 | Should have |
| 10 | **Co-teachers** (invite link, ≤ 4, adult only) | Centers run groups with an assistant; universities have lab assistants | Medium: role checks everywhere | 4 | Should have |
| 11 | **Rubrics** (criteria × points, reusable) | Fair, fast university grading | Medium | 4 | Should have, **only if grades exist (D3)** |
| 12 | **Grades** (points or done / not done) | Universities need a number; centers often do not | Low technically, high in policy | 4 | **Founder decision D3**: recommend "Bajarildi" only in v1 and optional points later |
| 13 | **CSV export** (statuses, late flags, grades; group display names only) | Teachers paste results into their own journals and reports | Low | 4 | Should have (Pro) |
| 14 | **Assignment templates and copy to another group** | A teacher runs the same course for 3 groups | Low | 4 | Should have |
| 15 | **Scheduled publish** | Prepare the week ahead | Low | 2 | Nice: comes almost free with assignment states |
| 16 | **Class-only mode for minors** (hidden from Discover, chat only with the group's teachers) | Protects minors from strangers in a peer-exchange app; the analogue of Tinkercad's Safe Mode | Medium: touches Discover and chat consent, which needs its own authorization | 5 | **Required before any under-16 pilot** |
| 17 | **Reporting and admin freeze** | A student can report a group or teacher, and an admin can freeze it | Low | 5 | Required before a public launch |
| 18 | **Audit log** (joins, removals, code rotations, grade changes) | Disputes ("I submitted on time!") and safety | Low: append-only | 1 | **Must have** (it is cheap and protects everyone) |
| 19 | **Plagiarism and similarity hints** between submissions | Common in coding classes | High; false positives hurt students | later | Defer. If ever built, it is a *hint for the teacher*, never an automatic penalty |
| 20 | **Teacher-created student seats** (no email, like Tinkercad) | Young children without accounts | High: a separate account type, credential handling, legal review | later | **Not recommended now** |
| 21 | **File uploads** (images, PDF, zip) | Some practical work is not text | Medium: Storage Rules, scanning, quotas | later | Defer; the link field covers v1 |
| 22 | **Attendance and live sessions** | Centers track attendance | High; overlaps Calendar 2.0 and disabled sessions | later | Defer; re-scope with Calendar |
| 23 | **Auto-grading with tests** | Saves teacher time | Very high; needs runner gates C–D | later | **Blocked**: not until trusted execution is qualified |
| 24 | **LMS / Google Classroom integration** | Universities ask for it | High | later | Defer |
| 25 | **Institution (center) accounts** with many teachers and billing | The commercial path | High | later | Defer; depends on finance re-enablement |

## Deliberately excluded
- **XP, gems or PeerPoints for classroom work.** It would let a teacher mint currency, and it breaks the XP/PeerPoints separation.
- **Public leaderboards of students.** Minors and shaming risk.
- **Student-to-student chat or comments** in v1. Moderation burden.
