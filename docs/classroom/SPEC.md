# Classroom — feature spec (draft for founder approval)

**Status:** DRAFT, design only. No app code exists. Frontend and backend implementation both wait for explicit founder approval (`CLAUDE.md`, implementation gate).
**Internal name:** Classroom. **Interface name (Uzbek):** **Guruh**, the founder's own word ("ustoz guruh yaratadi, guruh kodi").

## 1. Goal

Learning centers (o'quv markazlari) and university practical classes (amaliy mashg'ulotlar) need one place where:

1. a teacher (**ustoz**) creates a group (**guruh**);
2. students (**o'quvchi**) join it with a **group code** or link;
3. the teacher hands out homework (**uyga vazifa**) and practical tasks (**amaliy topshiriq**), either as PeerSwap Learning lessons or as the teacher's own tasks;
4. students do the work and submit it (**topshirish**);
5. the teacher reviews it, comments, returns it for revision (**qaytarish**) or accepts it (**qabul qilindi**), and sees who is behind.

It is inspired by the public concept of Tinkercad Classrooms, with Google Classroom's submission lifecycle (see [RESEARCH.md](RESEARCH.md)). No assets, copy or branding are taken from either.

## 2. Non-goals (v1)

- Automatic grading of code. **Python is not graded until runner gates C–D pass**, and v1 does not auto-grade any language. Review is **human review**. The browser runner may *show* output to the teacher, labeled as formative.
- Classroom work earns **no XP, no gems and no PeerPoints**. Classroom grades never enter mastery, profiles, Discover or finance.
- No student-to-student chat inside a group, and no public group directory.
- No live lessons, video or attendance in v1 (see [MECHANISMS.md](MECHANISMS.md)).
- No school or LMS integrations (Google Classroom, Moodle) in v1.
- No payments. MVP-1 finance stays disabled, and plan limits only read the existing `plan` field.

## 3. Roles

| Role | Who | Can |
| --- | --- | --- |
| **Owner teacher** (asosiy ustoz) | The account that created the group, which must be teacher-eligible (founder decision D1) | Everything in the group: settings, code, roster, assignments, review, co-teachers, archive, delete, export |
| **Co-teacher** (yordamchi ustoz) | An adult account invited by link; phase 4 | Assignments, review, comments, roster approval. Cannot delete the group, change the owner, manage co-teachers or export |
| **Student** (o'quvchi) | Any eligible signed-in account that joined with the code (age rules: decision D4) | See the group, its assignments and announcements; save drafts; submit; unsubmit before review; read and answer feedback on **their own** work; leave the group |
| **PeerSwap admin** | Existing `admin` claim | Freeze a reported group, read the audit log for a report, enforce deletion. Not part of day-to-day teaching |

A user can teach in some groups and study in others. Role is **per group**, held in the membership document, never in the public profile.

## 4. Core flows

### 4.1 Teacher creates a group
1. **Guruhlar → Yangi guruh.** Fields: name (3–80 characters), subject (free text or a Learning path), level (Boshlang'ich / O'rta / Yuqori, or university course year), and optional description (≤ 500).
2. Settings, with defaults: join policy **Ustoz tasdiqlaydi** (teacher approves) or **Darhol qo'shiladi** (joins immediately); maximum students (plan limit); whether students see the roster (**off**).
3. The server creates the group, a unique **8-character code** and a **join link**. The teacher sees a big-print screen that is projector-friendly.

### 4.2 Student joins
1. **Guruhga qo'shilish**: the student types the code or opens `/classroom/join/<code>`. A code is not personal data, so it may appear in the URL.
2. The server checks the code, then shows a **preview**: group name, teacher's display name, and what the teacher will see (below). The student confirms.
3. **Consent shown at join (Uzbek copy):** "Ustoz sizning shu guruhdagi topshiriqlaringizni, yuborgan ishlaringizni va guruhga biriktirilgan darslardagi yutuqlaringizni ko'radi. Boshqa ma'lumotlaringizni ko'rmaydi." (The teacher sees your work in this group and your progress on lessons assigned to it, and nothing else.)
4. The student picks a **group display name**, which defaults to their profile first name. It is private to teachers and the student.
5. The membership becomes `active` (open policy) or `pending` (approval policy). Pending students see "Ustoz tasdiqlashini kuting".

### 4.3 Teacher assigns work
Two kinds of assignment:

| Kind | Content | Student sees | Evidence for the teacher |
| --- | --- | --- | --- |
| **Learning lesson** (`learning_lesson`) | A pinned Learning course, lesson and content version (Python, SQL, HTML va CSS paths) | A card that opens the lesson in the Crafted Journey | Server-read lesson state: not started, in progress or completed. For non-code checks, completion uses the existing verified attempts. **For Python, code is never graded.** The teacher sees "completed (formative)" plus the code the student chooses to submit for review |
| **Practical task** (`practical_task`) | Title, instructions (rich text, links, ≤ 8,000 characters), optional starter code with a language (`python`, `html`, `css`, `sql`, `javascript`, `text`) | A task page with an editor (or a text area) and a **Topshirish** button | The submitted text or code, the version history, and comments |

Common fields: due date and time (**optional**; there is no default deadline), close date (after which turn-in is blocked), whether late work is allowed, the resubmission limit, audience (the whole group, or chosen students), and publish now, schedule, or keep as a draft (**qoralama**).

### 4.4 Student works and submits
- A **draft** is saved server-side, debounced, and visible only to the student.
- **Topshirish** freezes an immutable **version** (text ≤ 20 KB, code ≤ 64 KB, an optional https link). The student cannot edit it until they press **Qaytarib olish** (unsubmit, allowed only before the teacher starts review) or the teacher returns it. This mirrors the "cannot edit until returned" rule.
- The server sets **late** when `turnedInAt > dueAt`. At `dueAt`, students without a turn-in show as **Topshirilmagan** in the teacher view. No zero is written automatically, because grades are decision D3.

### 4.5 Teacher reviews
- **Tekshirish navbati** (review queue): all turned-in work across assignments, oldest first. Each item shows the student, the assignment, the version, and late or on time.
- Review screen: instructions on the left; the student's work on the right (read-only code view; HTML/CSS preview in a sandboxed iframe; a formative Python or JavaScript run in the existing browser runner, labeled "Natija faqat ko'rish uchun, baholash emas"); a comment thread below.
- Outcomes:
  - **Qabul qilindi** (accepted / done). Optionally a grade and rubric (decision D3, phase 4).
  - **Qayta ishlash kerak** (return for revision) with a required comment. The student can resubmit up to the limit.
- Returned and accepted work notifies the student. Grade changes are allowed and audited.

### 4.6 Statuses

| Student-side label | Teacher-side label | Internal state |
| --- | --- | --- |
| Bajarilishi kerak | Berilgan | `assigned` (no submission doc, or `draft`) |
| — | Topshirilmagan (muddati o'tgan) | derived: `assigned` and now > `dueAt` |
| Topshirildi / Kechikib topshirildi | Tekshirish kerak | `turned_in` (+ `late`) |
| Qayta ishlash kerak | Qaytarildi | `returned` |
| Qabul qilindi | Qabul qilindi | `accepted` |

Transitions: `assigned → draft → turned_in → (returned → turned_in)* → accepted`. `turned_in → draft` is allowed only by the student (unsubmit) and only before review starts. An accepted submission can be **reopened** by the teacher, and this is audited.

### 4.7 Roster management
Approve or reject pending students; rename a display name; remove a student (they lose access, and their work is kept for the teacher until the group is deleted; see [PRIVACY_AND_SAFETY.md](PRIVACY_AND_SAFETY.md)); pause joining; rotate the code.

### 4.8 Leaving and ending
- A student may **leave** a group at any time. Their submissions stay with the teacher as a record, and a student under the minors rule can ask for erasure (see the safety doc).
- **Archive** (arxivlash) is read-only for everyone, cannot be joined and can be undone. **Delete** is a 30-day soft delete, then a server job hard-deletes all group data.

## 5. Screens (UI copy is Uzbek; designs go to Figma V2 after approval)

Teacher: Guruhlar ro'yxati · Yangi guruh · Guruh kodi (projector view) · Guruh: **Umumiy** (dashboard) / **Topshiriqlar** / **O'quvchilar** / **E'lonlar** / **Sozlamalar** · Topshiriq yaratish · Tekshirish navbati · Ishni tekshirish.
Student: Guruhga qo'shilish · Guruhlarim · Guruh sahifasi (Bajarilishi kerak / Topshirilgan / Qaytarilgan) · Topshiriqni bajarish.
Every screen needs loading, empty, error, success and disabled states, keyboard navigation and reduced motion (`AGENTS.md`). The visual system is Crafted (`docs/figma-design-refinement/DESIGN_SYSTEM.md`) once implementation is approved.

**Empty-state rule:** never show invented students, counts or activity. Illustrations and examples are labeled `DEMO`.

## 6. Plan limits (proposal; decision D2)

| Limit | Free | Pro |
| --- | --- | --- |
| Groups a teacher owns (active) | 2 | 20 |
| Students per group | 40 | 150 (hard ceiling 250) |
| Co-teachers per group | 0 | 4 |
| Published assignments per group | 30 | unlimited (soft cap 500) |
| CSV export | — | yes |
| Rubrics | — | yes |

The limits come from the server-side `plan` field (`free` or `pro`, as `planOf` in `functions/src/learning/gems.ts`). No purchase flow is added.

## 7. Acceptance criteria for v1 (phases 1–3)

- A teacher creates a group and gets an 8-character code and link. A second account joins with the code and appears in the roster, as pending or active by policy.
- A wrong code shows a generic error and is rate-limited. A rotated code stops working at once.
- A teacher publishes a practical task. The student saves a draft, submits, and cannot edit afterward. The teacher returns it with a comment, the student resubmits, and the teacher accepts it.
- The late flag is correct around `dueAt`, and "Topshirilmagan" appears after `dueAt`.
- A removed student loses read access to the group immediately, through the callables.
- A student cannot read another student's submission, comments or display name (unless the roster setting is on, in which case they see names only).
- No client can read or write any Classroom collection directly (Rules emulator tests).
- Classroom actions write nothing to XP, gems, PeerPoints, mastery or the public profile (regression test).
