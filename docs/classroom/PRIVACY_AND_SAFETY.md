# Classroom — privacy and safety

Classrooms bring **minors** and **an adult with authority over them** into a peer-to-peer app where, by default, any signed-in user can read profiles and send chat requests. That is the main risk. This document lists the controls required before each pilot stage.

## 1. Findings in the current codebase that matter here
- `profiles/{uid}` is readable by **any signed-in user** (`firestore.rules`, the `profiles` match, `allow read: if isSignedIn()`). Classroom data must therefore **never** be written to profile top-level fields: no "teaches group X", no group display name, no grades.
- There is **no age or date-of-birth field** anywhere in signup or onboarding. PeerSwap cannot tell a minor from an adult today. Every age rule below needs a new, minimal data point (decision D4).
- Chat is consent-based (request → accept), but a minor can still receive requests from strangers. Discover lists active profiles.

## 2. Age rules (decision D4; recommendation)
| Option | Description | Assessment |
| --- | --- | --- |
| A | **16+ only** (self-declared birth year at join), university and adult center groups | **Recommended for the pilot.** Smallest legal surface |
| B | 13+ with an institution confirmation: the teacher confirms "the center holds parental consent" for the group | Possible after legal review, and requires class-only mode (§4) |
| C | Under 13 through teacher-created seats without email (the Tinkercad pattern) | **Not recommended**: a new account type, credentials handled by teachers, the highest legal burden |

A legal check is needed before any minor is admitted. It should cover Uzbekistan's **Law on Personal Data (2019)**, including the consent rules for minors, and the **2021 amendment on localizing Uzbek citizens' personal data on servers in Uzbekistan**, which matters for Firebase hosting. This document is not legal advice. Both points must be confirmed by a lawyer before a production launch.

## 3. What each role can see
| Data | Owner / co-teacher | Student (self) | Other students | Stranger |
| --- | --- | --- | --- | --- |
| Group name, teacher display name | ✓ | ✓ | ✓ | Only through the code preview |
| Roster (display names) | ✓ | — | Only if `rosterVisibleToStudents` (names only) | — |
| A student's submissions, versions, comments | ✓ | ✓ own | — | — |
| A student's drafts | — | ✓ | — | — |
| Learning progress | **Only the assigned lessons**, only while the membership is active | ✓ | — | — |
| Email, phone, profile bio, other groups, XP, gems, PeerPoints, chats | — | (own, as today) | — | — |

The consent text shown at join lists exactly the teacher column (see the spec, §4.2).

## 4. Minor protections (required before options B or C)
- **Class-only mode** (built on 7 December 2026, phase 6; founder choice: a per-group switch for the owner): the group's students are hidden from Discover. They can receive chat requests only from their groups' teachers, and only after the student accepts. See PHASE6_REPORT.md.
- **Attendance and similarity hints** (phase 7): a student sees only their own attendance marks, never the group's. Similarity hints are shown to teachers only, store nothing and are never a penalty; the screen tells the teacher to talk to the student first. Erasure removes a student's attendance marks. See PHASE7_REPORT.md.
- No public sharing of classroom work; there is no public page in v1 anyway.
- No student-to-student messaging inside groups.
- Teachers are adults: owner and co-teacher eligibility requires an 18+ declaration, and under D1 admin approval in the pilot.
- **Report a group or teacher** (Uzbek: "Shikoyat qilish") from the group page, going to the admin queue. An admin can **freeze** a group (read-only for everyone, joins blocked) while investigating.

## 5. Teacher abuse and content safety
- Comments and instructions are plain text or a sanitized markdown subset. Links are shown as text with a warning and are never auto-fetched or embedded.
- Student HTML/CSS is previewed only in a **sandboxed iframe without scripts or same-origin**, and student JS or Python runs only in the existing isolated runner. These outputs are formative and never graded.
- Rate limits: group creation (5 per day per teacher), join previews (10 failures per hour), comments (30 per 10 minutes), drafts (30 per minute).
- Audit log for joins, approvals, removals, code rotations, review outcomes and grade changes. Admins read it only when handling a report.

## 6. Removal, leaving and deletion
| Event | Student access | Student's data |
| --- | --- | --- |
| Teacher **removes** a student | Ends immediately | Kept with the group for the teacher's records until the group is deleted. The student can request erasure (below) |
| Student **leaves** | Ends | Same as above |
| Group **archived** | Read-only | Unchanged |
| Group **deleted** | Ends | 30-day soft delete, then the scheduled purge hard-deletes the group, members, assignments, submissions, versions, comments, drafts, audit and index entries |
| Student **deletes their PeerSwap account** | n/a | All their drafts, versions and comments are deleted. Submission records are replaced by "O'chirilgan o'quvchi" counters so that group statistics stay truthful without personal data |
| Student **requests erasure** of one group's data | n/a | Honored for minors without question. For adults the teacher is notified, and the request is honored after 14 days (a university may need the record; the founder may simplify this) |

## 7. Data minimization
- Only a **birth year** is collected (option A), not a full date of birth, and it is stored backend-only.
- Group display names are class-scoped.
- The export contains display names, statuses, late flags and grades only, with no uid, email or contact data.
- No IP addresses or device data are stored in Classroom documents.

## 8. Separation guarantees (tested)
- Classroom writes never touch `learning_xp*`, `learning_gem*`, PeerPoints, mastery or profile fields.
- Teacher grades are not Learning evidence and never affect the Journey.
- Python work is reviewed by a human. The runner's output is labeled formative everywhere.
