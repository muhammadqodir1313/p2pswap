# Classroom — research notes (7 December 2026)

Public help pages only. Nothing here is copied into PeerSwap: no assets, wording, names or branding. These notes record **patterns**, each with its source. The pages were read on 7 December 2026.

## Tinkercad Classrooms (primary inspiration)

Source: the Tinkercad Help Center, section *Teaching with Tinkercad → For teachers → Tinkercad Classrooms*. The pages render client-side, so they were read in a browser.

| Topic | Pattern | Page |
| --- | --- | --- |
| Teacher role | The account role must be set to Teacher before the user can create a class. A class has a name, an age or grade level, a subject and a Safe Mode default. There is no limit on classes, but each class holds **at most 250 students**. | `/help-center/creating-and-organizing-classes` |
| Archive vs delete | Archive hides the class from the main list and can be undone, and students keep access. **Delete removes the class and all teacher-created student seats and their designs.** | same |
| Join code | Each class has a **9-character code** shown large for a projector, plus a **class link** that joins in one click. **"Generate a new code"** rotates it when the code leaks or the class is reused. | `/help-center/onboarding-students` |
| Student account types | (1) Teacher-created **Class Seats** need no email: a nickname plus a teacher-issued student login, and the seat is bound to one class. (2) Ordinary accounts for users 13 or older. (3) **Child accounts** under 13, which need a moderator (a parent or teacher). | `/help-center/creating-class-seats`, `/help-center/onboarding-students` |
| Roster | Students can be added one at a time or in bulk (paste one per line). There is a printable roster with the code and each login. A student's name is **private between teacher and student**. | `/help-center/creating-class-seats` |
| Dashboard | Tiles for students, designs, tutorials completed and activities. Tutorial progress shows complete, in progress and not started. Activity participation shows **"Has work / No work"**. There is a per-student progress table. | `/help-center/using-your-class-dashboard` |
| Activities (assignments) | Name, cover, rich-text student instructions with links, and starter files (the teacher's designs or built-in tutorials). Student work is grouped per activity, with a progress count of who has started. **There is no built-in grade**: review is opening the student's work. | `/help-center/creating-an-activity-from-scratch`, `/help-center/reviewing-student-activity-work` |
| Safe Mode | Per class or per student. It limits public content, prevents publishing, disables social sharing and links, and limits profile editing. It is on by default for under-13 users and for class members whose teacher enables it. | `/help-center/safe-mode` |
| Moderation | A Moderation tab lists students' recent activity. The teacher can edit a design or **ban** it (hidden from the public and from the student). The teacher can view **version history** (restoring makes a copy) and can **suspend** under-13 students. | `/help-center/moderating-students` |
| Co-teachers | The creator stays the primary administrator. Co-teachers join through an **invite link**, must be adults with their own account, and are limited to **5 per class**. Invites can be withdrawn. | `/help-center/class-co-teachers` |
| Removal and deletion | Deleting a **seat** permanently deletes that student's data. Removing a full account only removes it from the class, and the student keeps their data. A child account is deleted only when no other moderator remains. | `/help-center/removing-and-deleting-students-from-a-class` |
| Google Classroom bridge | Teachers often use a Tinkercad class link to onboard students under 13, and create assignments in Google Classroom. | `/help-center/creating-and-organizing-classes` |

## Google Classroom (submission, grading and return lifecycle)

| Topic | Pattern | Source |
| --- | --- | --- |
| Join | Students join by class link, class code or email invite. Codes are **6–8 letters and digits**, with no spaces or symbols. | support.google.com/edu/classroom/answer/6020297 |
| Assignments | An assignment can be assigned now, scheduled or saved as a draft. It can go to the whole class, to chosen students (up to 100 at once) or to groups. It is worth 100 points by default, and **has no due date by default**. Attachments can be view-only, editable or "a copy for each student". **Deleting an assignment deletes its grades and comments and cannot be undone.** | answer/6020265 |
| Status | Work moves through Assigned → To review → Graded → Returned. **Students cannot edit attached files until the teacher returns the work.** | answer/6020294 |
| Grading | The teacher can give a numeric grade, comments only, or both, and **can return work without a grade**. Custom scales need paid editions. Students see the grade when the work is returned. Grade history is kept. A grade can be changed and the work returned again. | answer/6020294 |
| Deadlines | Work is marked **Missing** or **Turned in late** automatically at the due time. Missing work gets a draft score of 0 by default, and the teacher can turn this off. | answer/6020294 |
| Export | Grades can be downloaded to Sheets or CSV. | answer/6020294 |

## GitHub Classroom and Replit

- **GitHub Classroom:** the docs page now states that the product was **closed on 28 August 2026** in favor of partner solutions. No feature details were available. Lesson: do not depend on a third-party classroom backend.
- **Replit Teams for Education:** `docs.replit.com/teams/overview` returned 404, and the docs home had no education content. No facts were taken from Replit.

## What these products have in common (input to the spec)

1. A **class has an owner**, with optional co-teachers who are adults and capped in number.
2. Students **join with a short code or link**, and the code can be **rotated**.
3. **Assignments carry instructions and starter material**. Student work is **grouped per assignment**, with a who-started / who-has-work view.
4. A **turn in → review → return** lifecycle, with comments, an optional grade and automatic late or missing marking.
5. **Archive is not delete.** Deletion has explicit, different consequences for teacher-managed and self-owned accounts.
6. Minors get a **restricted mode** (no public sharing, limited profile) and a **responsible adult**.
