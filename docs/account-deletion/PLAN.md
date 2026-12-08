# Account deletion: data inventory and plan (8 December 2026)

Status: **a plan only.** No code, Rules, Auth setting or data is changed. Each **[decision]** is the founder's, and the legal review ([../classroom/PRODUCTION_PLAN.md](../classroom/PRODUCTION_PLAN.md) §5) should read this before anything is built.

The founder chose "Avval reja": inventory the data first, then decide how to delete it.

## Decisions (8 December 2026)
The founder accepted the plan's recommendations ("Accept recommendations"):
1. **Chat:** anonymize the deleted user's messages. A conversation is deleted only when both sides are gone.
2. **Grace period:** 14 days. Signing in during that time cancels the deletion.
3. **PeerPoints ledger:** kept, pseudonymized. The retention **period** is still open; it goes with the legal review.
4. **Reports:** kept for a fixed period, then deleted. The **period** is still open; it goes with the legal review.
5. **An open moderator case** against the user blocks deletion until the case is closed.

This does **not** authorize building it. Changing the chat, calendar, Auth and Rules areas still needs its own go-ahead.

## 1. What exists today
| Erase | What it removes | Entry point |
| --- | --- | --- |
| **Learning** | The learner's Learning data, in batches with a lifecycle fence and a fresh-sign-in check | `requestLearningErase` (`functions/src/learning/erase.ts`) |
| **Classroom** | Drafts, versions, comments, files, submissions and attendance marks. Memberships become "left" under a neutral name; profile-side Classroom documents are deleted. Needs a fresh sign-in (5 minutes). | `classroomEraseMine` → `eraseUser` (`functions/src/classroom/safety.ts`) |
| **Claims** | `learningPilot` and `admin`, audited | `eraseClaims` (`functions/src/learning/claims.ts`). Nothing calls it yet. |

There is **no account deletion**: nothing deletes the profile, the chat, the calendar data or the Auth user.

## 2. Data inventory
Everything is in Firestore (the named app database in production). Firebase Storage is not used. Supabase is used only for a realtime typing channel, with no tables. "Proposed" is a recommendation for the **[decision]** in section 4.

### Owned by the user alone
| Where | Holds | Proposed |
| --- | --- | --- |
| `profiles/{uid}` | Name, bio, skills, languages, onboarding, `class_only` and other flags | **Delete** |
| `profiles/{uid}/learning_*` (enrollments, results, attempts, limits, XP v1/v2, gems, V2) | Learning progress, XP and gems | **Delete** (the Learning erase) |
| `learning_lifecycle/{uid}`, `learning_xp_epochs/{uid}` | Learning fence and XP epoch | **Delete** after the Learning erase finishes. They are the fence the erase itself uses, so this must come last. |
| `profiles/{uid}/classroom_*` | Classroom index, limits, operations, age, notifications, templates | **Delete** (the Classroom erase) |
| `profiles/{uid}/chat_inbox`, `chat_blocks`, `chat_operations`, `chat_limits`, `notifications` | The user's own chat index, blocks and limits | **Delete** |
| `profiles/{uid}/calendar_v2_notifications`, `calendar_v2_operations`, `calendar_v2_limits` | Calendar notices and limits | **Delete** |
| `feedback` (`user_id`), `ai_recommendations` (`user_id`), `subscription_requests` (`user_id`) | Feedback, AI match suggestions, Pro requests | **Delete** |
| `learning_access/{uid}`, `classroom_teachers/{uid}`, `classroom_guard/{uid}`, `admins/{uid}` | Access and role records | **Delete**. `admins` and `classroom_teachers` are kept only if a moderator is mid-case. **[decision]** |
| Auth user | Email, password, sign-in providers, claims | **Delete last** |

### Shared with other people
Deleting these would remove the other person's history too.

| Where | Holds | Proposed |
| --- | --- | --- |
| `private_conversations/{id}` and `messages`, `read_positions` | One-to-one chat | **Anonymize:** replace the author with a neutral "O‘chirilgan foydalanuvchi" and remove the text of the deleted user's messages. Delete the conversation when both sides are gone. **[decision]** |
| `chat_pairs`, `chat_requests` (`senderId`, `recipientId`) | Chat consent and requests | **Delete** pending requests. Keep the pair record as anonymized so a deleted account cannot be re-contacted by its old ID. |
| `swap_sessions/{id}` (`requester_id`, `partner_id`) and its `messages` | Legacy sessions (financial session callables are disabled in MVP-1) | **Anonymize** the deleted side and remove the message text |
| `calendar_v2_*` (slots, discovery, bookings, proposals, confirmations, no-show reports, reservations, outbox, reminder jobs) | Calendar V2 | **Delete** the user's own open slots, discovery entries and pending proposals. **Anonymize** past bookings and confirmations for the other party. Cancel future bookings through the normal cancel path, so the other side is told. |
| `calendar_slots`, `calendar_mvp_availability` | Older calendar | **Delete** the user's own entries. The owner field is to be confirmed in code. |
| `room_exchanges` | Room exchange records | **Anonymize**. Fields to confirm. |
| Classroom groups the user **owns** | Other students' work | **Refuse** deletion until the owner deletes or hands over each group. `eraseUser` already refuses an owner. |

### Kept on purpose (legal or safety)
| Where | Why | Proposed |
| --- | --- | --- |
| `point_transactions` (`learner_id`, `teacher_id`) | PeerPoints ledger: the other party's balance depends on it | **Keep, pseudonymized** (opaque ID instead of the uid). **[decision]** on retention, together with the legal review. |
| `reports`, `classroom_reports` | Abuse reports, by or about the user | **Keep** for a fixed period, then delete. **[decision]** on the period (already open in PRODUCTION_PLAN.md). |
| `classrooms/{id}/audit`, `claims_audit` | Safety and access audit | **Keep.** They already store opaque IDs and no content. |

## 3. Proposed flow
1. **Request.** A "Akkauntni o‘chirish" section in the profile settings asks the user to:
   - sign in again (within 5 minutes, the Classroom rule);
   - type a confirmation phrase;
   - read what is deleted, what is anonymized and what is kept.
2. **Pre-checks.** Refuse while the user:
   - owns an active Classroom group;
   - has an open moderator case against them **[decision]**;
   - has a Learning erase already running (wait for it).
3. **Freeze.** A backend-only job document `account_deletions/{uid}` (`if false` in Rules) is created. The Auth user is **disabled** at once, and the profile is hidden from Discover and chat.
4. **Grace period.** **[decision]** Recommended: 14 days, during which signing in can cancel the deletion. Or none.
5. **Run.** A scheduled job, resumable and in batches, runs each domain eraser in this order:
   1. Classroom (`eraseUser`);
   2. Learning;
   3. chat;
   4. calendar;
   5. the other collections;
   6. claims (`eraseClaims`);
   7. the Learning fence;
   8. the profile;
   9. the Auth user.

   Each step records progress in the job document, so a crash resumes where it stopped.
6. **Done.** The job keeps only `{ uid hash, finishedAt }`. That proves the deletion ran, without keeping personal data.

## 4. Decisions needed
- **[decision]** Chat: anonymize the deleted user's messages (recommended), or delete whole conversations.
- **[decision]** A grace period (14 days recommended) or immediate deletion.
- **[decision]** PeerPoints ledger retention, and pseudonymization.
- **[decision]** Report retention period (shared with PRODUCTION_PLAN.md §5).
- **[decision]** Whether an open moderator case blocks deletion.
- **Authorization** to change the chat, calendar, Auth and Rules areas the flow touches. They are outside the Learning and Classroom work done so far, and CLAUDE.md requires a task that authorizes them.

## 5. Build size, once decided
Large. It needs:
- one eraser per domain, each with emulator tests;
- the job and its scheduler;
- the settings screen;
- a browser test with synthetic accounts that covers both sides of a chat and a booking.

The Learning and Classroom erasers and `eraseClaims` already exist and are reused as they are.
