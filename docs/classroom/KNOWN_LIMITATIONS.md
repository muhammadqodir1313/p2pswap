# Classroom — known limitations (after phase 1)

- **Backend only.** There are no screens, client service or `VITE_CLASSROOM` wiring yet (phase 2). The callables have been exercised through the service against the Firestore emulator, not through the HTTP callable path of the Learning demo stack.
- **Age is a self-declared birth year.** The age is the year difference in Tashkent time, so someone who turns 16 later this year is admitted. A wrong declaration can only be corrected by an admin (there is no callable for it yet).
- **Teacher approval is an `admin` custom claim only.** It does not use the `ADMIN_EMAILS` / `admins/{uid}` path in `index.ts`, which avoids an import cycle. Setting the claim is a manual emulator step.
- **Group limits** are counted on `classroom_teachers/{uid}.ownedGroups`. A downgrade from Pro to Free does not archive existing groups; it only blocks new ones.
- **The `maxStudents` snapshot** is taken when the group is created. A later plan change does not resize existing groups.
- **Not yet built:** delete and purge, co-teachers, code expiry, assignments, submissions, review, notifications, export, class-only mode and reporting (phases 2–5).
- Retired codes are kept indefinitely until the purge job (phase 5) exists.
- The roster read is capped at 260 documents. That is within the 250-member ceiling, but it is not paginated.
