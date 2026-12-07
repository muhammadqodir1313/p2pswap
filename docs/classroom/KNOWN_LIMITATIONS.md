# Classroom — known limitations (after phase 3)

- **Emulator only.** The screens work only on the Learning emulator stack with `VITE_LEARNING_V2`, `VITE_LEARNING_PERSISTENCE` and `VITE_CLASSROOM` on (`node scripts/learning-demo/verify-profiles.mjs classroom`). Teachers are approved by writing `classroom_teachers/{uid}`, or by `classroomSetTeacher` with an `admin` claim. There is no admin screen for this yet.
- **Assignments go to the whole group.** There is no audience selection and no scheduled publish.
- **Learning lessons:** one lesson per assignment, and only from course releases the server verifies (the registry). Progress is the lesson's verified checks in the student's current Learning enrollment. A student who erases Learning data, or whose enrollment belongs to an older release, shows as "Boshlanmagan". For Python the checks are verified questions: code is not run or graded, so the teacher view says "formativ". Students cannot attach code to a lesson assignment (spec §4.3 "code the student chooses to submit" is not built).
- **The summary is computed on read.** "Topshirilmagan" for practical tasks is active students minus handed-in work, and the per-assignment counters still include work from students who were later removed, so it can undercount. Lesson summaries read each active student's enrollment on every list (at most 250 students × the open lesson tasks). There is no stored `stats/summary` document.
- **No code runs in review.** Python and JavaScript are shown as code only (the browser runner is not wired in here). HTML is previewed in a fully sandboxed iframe with no scripts. CSS and SQL are shown as text.
- **Editor:** a plain monospace textarea (Tab indents, Esc then Tab leaves). There is no syntax highlighting.
- **Opening a submission marks review as started** (the student can then no longer unsubmit it). The review panel waits for that call before a return or accept, so the two never overlap. Two teachers reviewing the same work at once are serialized by the transaction, and the slower one gets a state error.
- **Dates** are formatted by hand as "7-dekabr, 15:36" in Tashkent time, because browsers' `uz-UZ` locale data is uneven.
- **Comments** cannot be edited or deleted yet. There are no notifications: students see changes when they open the page.
- **Removed students' work** stays visible to the teacher in the submission view, but the per-assignment table lists only active students.
- **Age is a self-declared birth year.** The age is the year difference in Tashkent time, so someone who turns 16 later this year is admitted. A wrong declaration can only be corrected by an admin (there is no callable for it yet).
- **Teacher approval is an `admin` custom claim only.** It does not use the `ADMIN_EMAILS` / `admins/{uid}` path in `index.ts`, which avoids an import cycle. Setting the claim is a manual emulator step.
- **Group limits** are counted on `classroom_teachers/{uid}.ownedGroups`. A downgrade from Pro to Free does not archive existing groups; it only blocks new ones.
- **The `maxStudents` snapshot** is taken when the group is created. A later plan change does not resize existing groups.
- **Not yet built:** delete and purge, co-teachers, code expiry, lesson assignments, notifications, export, class-only mode and reporting (phases 3–5).
- Retired codes are kept indefinitely until the purge job (phase 5) exists.
- The roster read is capped at 260 documents. That is within the 250-member ceiling, but it is not paginated.
