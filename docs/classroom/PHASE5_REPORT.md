# Classroom phase 5: file uploads and the safety package (7 December 2026)

After phase 4 the founder said "Ha, keyingi bosqichni boshla" and chose two items: **the safety package** (recommended) and **file uploads**. See [DECISIONS.md](DECISIONS.md). Everything runs on the emulator only. Nothing is deployed, and no production data or real accounts are touched.

Still gated: class-only mode for minors (Discover and chat, plus a legal review), attendance (Calendar), similarity hints, auto-grading and any production release.

## The storage choice
The founder accepted a Storage Rules change for uploads. In the end it was not needed:
- Files are kept in **backend-only Firestore paths**:
  - `classrooms/{id}/files/{fileId}` holds the metadata and binding;
  - `classrooms/{id}/file_blobs/{fileId}_{n}` holds 900 KB byte chunks.
- They are read and written **only through callables**. Rules deny both paths, like the rest of `classrooms/{id}`.

So `storage.rules`, `firebase.json`, the Firebase config and the port-locked Learning emulator harness are all unchanged.

The file service is one small module (`functions/src/classroom/files.ts`). A production release would keep its interface and move the bytes to Cloud Storage, with deny-all `storage.rules`. That needs its own decision.

## What was built
### Backend (`functions/src/classroom/`)
- **`policy.ts`:**
  - `filePolicy`:
    - 3 MB per file, 3 per item;
    - 10 unattached uploads per person, 20 uploads per 10 minutes;
    - 100 MB of group storage on Free and 1 GB on Pro;
    - unattached uploads expire after 24 hours.
  - `safeFileName` strips paths and control characters.
  - `detectFile` checks by extension **and** content:
    - PDF, PNG, JPEG and WebP by magic bytes;
    - DOCX, XLSX and PPTX as ZIP;
    - txt, md, csv, json, py, js, html, css and sql as valid UTF-8 with no NUL.
  - `decodeFile` decodes strict base64.
  - `safetyPolicy`, `reportReasons` and `assertFreshAuth`, which requires a sign-in within the last 5 minutes.
- **`files.ts`** (new): upload, download and discard.
  - **Upload:**
    - students upload to a practical task they can see;
    - teachers upload to tasks and posts;
    - quota, rate limit and staged limit apply;
    - a SHA-256 is stored.
  - **Download:** checks the binding, then verifies the SHA-256. Who can download:
    - the uploader;
    - teachers, for task files and turned-in files;
    - students, for the files of a task visible to them and of a live post.
    - Draft files stay private.
  - **Binding:**
    - files move from staged to draft, version, assignment or post inside the save transaction;
    - a removed file goes back to staged;
    - turned-in versions keep their files.
- **`work.ts` and `extras.ts`:** assignments, drafts, turn-in and posts carry `files`. Deleting a post deletes its files and frees the storage.
- **`safety.ts`** (new):
  - **Delete:** owner only, typed title, fresh sign-in. The group is hidden from everyone else at once and purged after 30 days. **Cancel** brings it back archived.
  - **Report:** any member, 5 a day, to `classroom_reports`. Nothing is written to the group, so teachers do not learn who reported.
  - **Moderator** (`admin` claim): the report queue, freeze and unfreeze, resolve or dismiss, and the group's audit log while handling a report.
  - **Purge:** due groups (5 per run) and expired unattached files.
  - **Erasure:**
    - `eraseUser(uid)` is the account-deletion hook;
    - `classroomEraseMine` is the user-facing version, which needs a fresh sign-in;
    - it deletes the person's work, drafts, comments and files and anonymizes their member entry;
    - it is refused while they own a live group.
- **Callables:** 11 new ones, plus the scheduled `classroomPurge` (daily at 03:30 Tashkent time). All are gated by `assertClassroomEnvironment`, and the scheduler returns early wherever Classroom is off.
- **Rules:** `classroom_reports` is an explicit `if false`.
- **Indexes:** six composite indexes and one field override in `firestore.indexes.json` (listed in DATA_MODEL.md).

Classroom still never writes XP, gems, PeerPoints, mastery or profile data. Chat notifications, Discover, Calendar, Auth and the Firebase config are untouched.

### Screens (`src/features/classroom/`)
- **`Files.tsx`** (new):
  - "Fayl biriktirish" offers up to 3 files, each with a remove button and an upload status.
  - "Yuklab olish" saves the file. It is always a download of `application/octet-stream`, so nothing uploaded is opened or rendered in the app.
  - Attachments appear in:
    - the task form;
    - the student's answer, which autosaves with the draft;
    - the task instructions ("Topshiriq fayllari");
    - every turned-in version in the teacher's review;
    - the announcement and material form, and the posts themselves.
- **`Safety.tsx`** (new):
  - **State banner:** archived, frozen ("moderator tomonidan vaqtincha to‘xtatilgan"), or deleting, with the purge date and "O‘chirishni bekor qilish".
  - **"Guruhni o‘chirish"** in the settings: type the title; it shows the storage used.
  - **"Shikoyat qilish"** for students and co-teachers.
  - **"Guruhlardagi ma’lumotlarimni o‘chirish"** on the Guruhlar page.
  - **The moderator page** `/groups/admin` ("Guruh shikoyatlari"):
    - open and all reports;
    - "Guruhni to‘xtatish" / "Qayta ochish";
    - "Hal qilindi" / "Rad etish";
    - "Guruh jurnali".
    - A "Shikoyatlar" link appears for admins.
- **Group cards:** "To‘xtatilgan" and "O‘chirilmoqda" badges.

The UI is Uzbek only. All new errors have Uzbek messages, including the fresh sign-in request.

## Security review (7 December 2026)
A manual review of the new paths, against the project rules (default-deny, backend-owned writes, no production):

| Area | Finding | Status |
| --- | --- | --- |
| Direct database access | `files`, `file_blobs` and `classroom_reports` are denied to owner, member, stranger and admin (Rules emulator tests) | Pass |
| Upload content | Extension and content must agree; executables, SVG and files without an extension are refused; size is checked before and after decoding | Pass |
| Rendering uploaded content | Files are only downloaded, as `application/octet-stream`; the app never previews them, so an uploaded HTML or SVG cannot run | Pass |
| File access | Each download re-checks active membership, the role, the binding and task visibility; drafts are private; deleted posts and tasks hide their files | Pass |
| Quota and abuse | Quota and the per-user rate limit are inside the upload transaction; the staged limit is a pre-check (a burst can exceed 10 by a little, still bounded by the rate limit) | Accepted |
| Discard race | Discard could delete a file that a parallel save was attaching. **Fixed:** discard now claims the file (`binding: deleted`) in a transaction before deleting the bytes | Fixed |
| Integrity | SHA-256 is stored at upload and checked on every download | Pass |
| Destructive actions | Delete and erasure require a sign-in within the last 5 minutes (`auth_time`) and an explicit confirmation | Pass |
| Moderator power | Every admin callable checks the `admin` custom claim on the server; the audit log is read only through a report | Pass |
| Reporter privacy | Reports are not written to the group or its audit log; teachers cannot see who reported | Pass |
| Purge scope | The purge deletes only `classrooms/{id}` and its own index, inbox and code entries; Learning, XP, profiles and chat are not touched | Pass |
| Not covered | No virus scanning; Office files are only checked to be ZIP. Reports outlive erasure (retention is for the legal review) | Known limitation |

## Verification (7 December 2026)
| Check | Result |
| --- | --- |
| `npm --prefix functions test` | 127 pass (1 new phase 5 policy test) |
| `npm run test:emulator` | 44 pass (4 new phase 5 tests, below) |
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors; 13 warnings, none in Classroom files |
| `npm run test:unit` | 363 pass |
| `npm run build` | pass |
| `node scripts/learning-demo/verify-profiles.mjs classroom` | pass (steps 1–22, about 163 s) |

The 4 new emulator tests cover:
- files: kinds, limits, the quota, access per role, binding, re-staging and discard;
- delete, cancel and purge;
- reports, freeze and resolve;
- erasure.

The Rules denial list now includes `files`, `file_blobs` and `classroom_reports`.

The browser test (steps 18–22) runs the real flow:
1. The teacher posts a material with `konspekt.md`, and the student downloads it.
2. A `.exe` is refused. The teacher attaches `misol.py` to a task, and the student downloads it. The student attaches `javob.txt` and turns in, and the teacher downloads it from the review.
3. The student reports the group.
4. A synthetic moderator freezes the group, and the student sees the banner. The moderator reads the audit log, reopens the group and resolves the report. A non-moderator is refused on `/groups/admin`.
5. After a fresh sign-in the student erases their Classroom data. Their member entry reads "O‘chirilgan o‘quvchi", and none of their files remain.
6. After a fresh sign-in the owner deletes the group by typing its title. The co-teacher no longer sees it. The owner restores it, and it comes back archived. The student's PeerPoints balance is unchanged.

Screenshots 22–31 are in `docs/classroom/evidence/phase5/` (gitignored).

## Rollback
Unset `VITE_CLASSROOM` and `PEERSWAP_CLASSROOM`. All phase 5 data is in Classroom-only, backend-only paths. Reverting the commit removes the features. The new Rules entry denies everything, and the new indexes only add query support. The purge job does nothing where Classroom is off.

## Still needs its own decision
- Moving file bytes to Cloud Storage (`storage.rules`) for production.
- Virus scanning.
- A retention period for reports (legal review).
- Class-only mode for minors (Discover and chat).
- Attendance (Calendar).
- Similarity hints.
- Auto-grading (runner gates A–D).
- Any production release.
