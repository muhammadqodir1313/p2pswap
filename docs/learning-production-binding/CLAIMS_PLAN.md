# Who gets in: a plan for the `learningPilot` and `admin` claims (7 December 2026)

Status: **a plan only.** No code, Rules, Auth setting or account is changed. Each **[decision]** is the founder's, and any run against production needs its own authorization.

It follows [REPORT.md](REPORT.md), which built the production binding and left "who gets in" open.

## Update, 7 December 2026: option 3 chosen and built (emulator only)
The founder chose **option 3**. Build steps 1, 2, 3 and 5 of section 5 are done. Step 4, the Rules fix, was authorized separately ("Yes, fix Rules") and is done too. `canReadLearning` now accepts only the two reviewed projects (`demo-peerswap-chat-ui` and `beaming-multiplexer-qsmzh`) and requires the issuer to match the audience. `test/learning-rules.test.mjs` covers both projects and a mismatched issuer. The Rules are **not deployed**.
- `functions/src/learning/claims.ts`: `setClaim` (merge, revoke refresh tokens on removal, audit in `claims_audit`, the `learning_access` list), `resolveUser` (user ID or email), `learningAccess` (admin only: grant, revoke, list) and `eraseClaims` (for the account-deletion flow, which is still not built).
- Classroom callables call `actorOf(auth, false)`: same project, provider and tenant checks, without `learningPilot`. Learning callables are unchanged.
- New callable `classroomLearningAccess`. `/groups/admin` gets an **"O‘rganish ruxsati"** list: a user ID or email, "Ruxsat berish", and "Ruxsatni olish" with a confirmation.
- A student without access sees "O‘rganish darsi hali ochilmagan…" on an assigned Learning lesson instead of the "Darsni ochish" link. The client reads a fresh token, so a grant shows after a reload.
- `scripts/learning-claims.mjs`: grant or revoke `learningPilot` or `admin`, with `--dry-run`. It refuses anything but local Auth and Firestore emulators with a `demo-` project. A production run needs its own authorization, and the guard has to be lifted deliberately for it.
- `claims_audit` and `learning_access` have no Rules match, so clients are denied by default. Both paths were added to the Rules denial test.
- Tests:
  - a functions unit test: Classroom identity accepts a token without the claim, and Learning still refuses it;
  - an emulator test with a fake Auth: merge, keeping `admin`, revoke, audit, email lookup and admin-only access;
  - browser step 20e: a user without the claim opens Guruhlar, and the moderator grants and then revokes access by email.

## 1. What the claims gate today
| Claim | Checked by | Effect |
| --- | --- | --- |
| `learningPilot: true` | `actorOf` (`functions/src/learning/service.ts`) | Required by **every Learning and every Classroom callable**. Without it a call fails with `permission-denied` / `eligibility`. |
| `learningPilot: true` | `canReadLearning` (`firestore.rules`) | The client's own reads of `profiles/{uid}/learning_enrollments`. |
| `admin: true` | `functions/src/index.ts`; Classroom `setTeacher`, `teacherRequests`, reports | Moderators: they approve teachers and handle reports. |

**Nothing in the product sets either claim.** Only test fixtures call `setCustomUserClaims` (`e2e/classroom.browser.mjs`, `e2e/peerswap.spec.ts`, `e2e/qa.audit.ts`).

### A blocker found while writing this plan
`canReadLearning` in `firestore.rules` also pins the token to the **demo project**:
- `aud == 'demo-peerswap-chat-ui'`;
- `iss == 'https://securetoken.google.com/demo-peerswap-chat-ui'`.

In production that check always fails, so the Learning journey cannot read its own enrollments. Callables are not affected. Fixing it is a **Rules change**, which needs its own authorization. The smallest form drops the two lines and relies on the project the Rules are deployed to. The emulator Rules tests must then still pass.

## 2. Things any option must get right
- **`setCustomUserClaims` replaces every claim.** A grant must read the user's current claims and merge them. Otherwise granting `learningPilot` would silently remove `admin`, and the other way round.
- **A grant takes effect only on the next ID token.** That can take up to an hour. After a grant the client must refresh the token (`getIdToken(true)`), or the user must sign in again.
- **A revoke** removes the claim. To end access at once, it also calls `revokeRefreshTokens`.
- **Every grant and revoke is audited** in a backend-only collection (`if false` in Rules): who, whom, what, when and why.
- **Claims stay small.** Firebase caps claims at 1000 bytes; two booleans are fine.
- **Erasure** (`eraseUser`) also removes both claims.

## 3. Options

### Option 1: one operator script for everything
A script grants or revokes `learningPilot` and `admin` for a list of user IDs. It runs from an operator's machine.
- It reads and merges claims, has `--dry-run`, and writes the audit record.
- Its guard refuses production unless given an explicit `--project beaming-multiplexer-qsmzh` **and** a confirmation flag. Each production run is authorized separately.
- **Good:** smallest; nothing new in the app.
- **Bad:** every student needs an operator. That does not scale past one or two centers.

### Option 2: moderators grant Learning access in the app
A new admin-only callable grants or revokes `learningPilot`. A new "O‘rganish ruxsati" list on `/groups/admin` uses it, with the same merge, audit and refresh rules.
- `admin` itself is still set only by the operator script. It is rare, and it must not be self-service.
- **Good:** moderators handle the pilot without an operator.
- **Bad:** a moderator still has to act for every Classroom student.

### Option 3 (recommended): Classroom stops needing `learningPilot`
- **Classroom** callables get their own identity check. It is `actorOf` without the `learningPilot` line: same project, sign-in provider and no tenant. Access stays controlled by what Classroom already has:
  - a moderator-approved teacher;
  - the 16+ age check;
  - join codes;
  - `PEERSWAP_CLASSROOM`.
- **Learning** keeps `learningPilot`. Moderators grant it as in option 2.
- **`admin`** is set by the operator script, as in option 1.
- **Learning lesson tasks:** a student without `learningPilot` cannot open one. Classroom then shows "O‘rganish darsi hali ochilmagan" instead of an error. Practical tasks work for everyone.
- **Good:** a center can run a pilot with groups, tasks, grades and attendance alone. Learning access stays a deliberate, per-person step.
- **Bad:** two identity checks, and a small change to the Classroom tests.

## 4. Recommendation
**Option 3.** A learning center pilot is mostly Classroom, and asking a moderator to approve every student would stall it. Learning is newer and only verified on the emulator, so it keeps a hand-picked group.

## 5. Build steps (after a go-ahead)
1. **The operator script** (`scripts/claims.mjs`): merge, audit, dry run, an emulator-first guard and production only with an explicit flag. Emulator tests cover merge, revoke and audit.
2. **The Classroom identity check** without `learningPilot`. Its tests prove that a user without the claim can join a group and turn in a practical task, and still cannot use a Learning callable.
3. **The admin callable and the "O‘rganish ruxsati" list**, with a token refresh hint for the user. Browser test: a moderator grants access, and the student opens Learning after a refresh.
4. **The Rules fix for `canReadLearning`** (section 1). It needs separate authorization because it is a Rules change.
5. **Erasure** removes both claims.

## 6. Decisions needed
- **[decision]** Option 1, 2 or 3.
- **[decision]** Who the first `admin` accounts are. They should be founder or team accounts only, never a pilot teacher.
- **[decision]** Whether to authorize the `canReadLearning` Rules change.
