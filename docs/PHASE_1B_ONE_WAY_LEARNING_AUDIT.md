# Phase 1B — one-way learning audit

Date: 2026-11-06. Status: audit only; no implementation approved or performed.

Historical baselines read: [chat architecture audit](CHAT_MVP_ARCHITECTURE_AUDIT.md) and [chat implementation plan](CHAT_MVP_IMPLEMENTATION_PLAN.md). Neither is modified. This report records the updated product model and source findings, not deployed capabilities. See the [economy audit](PHASE_1B_PEERPOINTS_ECONOMY_AUDIT.md), [target architecture](PHASE_1B_TARGET_ARCHITECTURE.md) and [roadmap](PHASE_1B_UPDATED_ROADMAP.md).

## Approved requirements versus existing behavior

The new brief approves community-wide one-way learning: a teacher can earn from one learner and spend with another teacher. Each lesson has exactly two distinct participants, one teacher, one learner, one topic and a fixed 1 PeerPoint transfer with no commission. Both must confirm completion before the teacher receives credit. A cancellation before starting returns the full reserved point. Learning happens only in PeerSwap's private text chat.

Option C remains the chat decision: isolated Firebase-native private conversations with preserved historical session/calendar data. Chat requests and ordinary messaging remain free; chat acceptance is not lesson acceptance. One accepted conversation per unordered pair can host multiple sequential lessons. The new chat still excludes video, audio, attachments, typing and presence.

The repository already supports a directed learner-to-teacher transfer, but does not implement this complete product model. No new private DM or reservation subsystem was found beyond the Phase 1 proposal. Existing exchange attendance, video and calendar paths cannot simply be renamed.

## Actual flow and reciprocal assumptions

| Source | Observed behavior | Required conceptual change |
| --- | --- | --- |
| `src/lib/peerswap.ts:matchScore` | Intersects my `learn` with peer `teach` (`theyTeach`), and my `teach` with peer `learn` (`iTeach`). Reciprocal skill match gets 60 base points versus 40 for either one-way direction; communication-language bonuses/penalties follow | Rank learning opportunities primarily by what the teacher offers that the learner wants. Do not require a reverse offer or use reciprocal bonus as the main relevance signal |
| `src/lib/peerswap.ts:rankMatches` | Active non-self profiles with positive match scores are ranked. It already permits one-way matches | There is no universal hard reciprocal prerequisite to remove; distinguish biased ranking from mandatory authorization |
| `src/lib/ai-match.functions.ts:calculateMatch` | Deterministic keyword/sub-string matching with +15 reciprocal bonus. Starts at 50 and clamps to at least 35, including weak/unrelated candidates | Do not represent this as verified AI inference or reliable percentage confidence. Make topic relevance explicit and show honest empty/low-relevance results |
| `src/components/AiMatchFinder.tsx` | Calls local `calculateMatch`, sorts candidates; quality selection changes result count (3/4/6). Writes recommendation history | Existing AI label does not establish a remote AI capability. Preserve actual implementation provenance; remove reciprocal emphasis conceptually |
| `src/routes/matches.tsx`, `SkillSearchFilter.tsx` | Search covers teach/learn/name/bio, category and language, with teach/learn/mutual filter semantics and match-based sorting | Default teacher discovery should search offered skills and the selected learning topic; an optional teaching-opportunity view searches others' learning goals. Review mutual filter/copy rather than silently keeping it as the core model |
| `src/routes/dashboard.tsx` | Uses `rankMatches` for recommended partners | Update recommendation direction consistently, not only the main discovery route |
| `src/components/MatchCard.tsx:requestSwap` | Sends both `requesterTeaches` and `partnerTeaches`, current user as learner and peer as teacher. CTA/quota state references exchange requests and one lesson | Replace relevant CTA with the approved free consent-request flow later. Propose a separate single-topic lesson only inside an accepted conversation |
| `functions/src/index.ts:createSwapRequest`, `resolveSessionRoles` | Learner/teacher must be the two participants, either direction; reverse teaching is not server-required. Two teaching strings default to `Kelishiladi` | Existing role integrity is reusable as a principle, but single-topic agreement and no-reservation semantics need a new lifecycle |
| `src/lib/peerswap.ts:SwapSession`, `UserDashboardSwapsAndSkills.tsx`, `src/routes/sessions.tsx` | Session stores two teaching strings and requester/partner status/attendance. Acceptance/cancellation includes direct client updates | Do not use mutable legacy teaching strings as immutable paid-topic agreement |
| `SessionReviewModal.tsx` | Attendance call can settle before feedback is saved; local attendance is recorded afterward | Separate financial completion confirmation from optional feedback. Failure to save feedback must not imply a failed financial transfer |

The old mutual terminology, two-sided teaching presentation, session review topic selection, exchange CTAs and subscription copy need a scoped Uzbek content pass during implementation. Preserve user-authored skills, names and language preferences. No UI text was changed in this audit.

Specifically, `src/routes/matches.tsx:108` excludes zero-score results in `mutual` mode; it does not require both `iTeach` and `theyTeach` to be nonempty. Its name implies stronger reciprocity than its implementation. Do not claim this is an existing hard two-way eligibility check.

## Availability and reputation: what actually exists

`src/lib/calendar.ts` defines `CalendarSlot` with owner, optional partner, kind (`teach`, `learn`, `personal`), `skill`, start/end timestamps, status and cost. This supports explicit scheduled slots, not a verified general teacher-availability score or online presence. Do not expose personal slots as discovery availability; preserve existing privacy rules and timezone semantics. A proposed availability ranking must use only deliberately public, unbooked teaching slots and recheck availability server-side if booking is ever integrated. New lessons need not create a calendar booking.

`SessionReviewModal.tsx` writes rating/comment documents to `feedback` after attendance handling. Existing `firestore.rules` feedback creation checks the caller identity but is not evidence of a trustworthy aggregate, unique completed-lesson review or verified teacher reputation. No authoritative teacher-reputation aggregate was identified in the inspected discovery score. Do not invent ratings, achievements, review counts or learning outcomes; future reputation needs completed-lesson eligibility and duplicate/fraud protection.

`fetchProfiles` in `peerswap.ts` can return demo data on empty/error results. Those displayed profiles must never authorize a real lesson, reservation or chat. Validate actual non-demo target identity server-side; show genuine availability/error states rather than charging against synthetic records.

## One-way discovery recommendation

Reuse `teach`/`learn` arrays, existing topic/category text and communication languages. No new AI provider or mandatory reciprocal field is needed. A learner selects a topic, sees teachers with relevant offered skills, and opens a free consent request or existing chat. A teacher may separately browse learners needing an offered skill. A person may participate in both directions with different peers.

Use deterministic, explainable topic relevance first, supported shared-language information next, and optional deliberately public availability only where actually available. Do not assert semantic synonym understanding or verified expertise from string matches. New topic taxonomy/normalization, availability ranking or reputation aggregates are proposals requiring separate implementation and validation. A free conversation may exist even with no lesson proposal or available balance.

## Learning storage options

These A/B/C choices concern lesson storage; they are separate from the already retained **chat Option C**.

| Learning option | Security / maintainability | Migration and concurrency | Verdict |
| --- | --- | --- | --- |
| A. Lesson metadata on conversation | Small apparent schema, but mixes permanent free chat access with financial lifecycle; overwritable single-session fields lose history | Multiple sequential lessons and reservations become nested/bounded-history problems; conversation updates can affect chat listeners | Do not make the conversation the authoritative financial session |
| B. Independent learning-session documents referencing accepted conversation | Immutable role/topic agreement, explicit state machine and independent wallet transactions; conversation consent stays stable | Additive collections/indexes, per-session idempotency; a small conversation-level control doc can enforce sequential sessions | **Recommended** with the existing Firebase backend |
| C. Existing `swap_sessions` plus explicit one-way mode | Reuses routes and fields but inherits admin override, quota, scheduler, direct-update, video and attendance semantics | Every legacy reader/writer/scheduler/rule must discriminate versions; missed paths can charge or mutate wrong records | Greater compatibility risk; preserve historical records instead |

Target: new `learning_sessions` referencing accepted `private_conversations`, funded through private wallets/holds/ledger. Conversation membership never follows merely from lesson proposal. No video/session-room helper is used for new learning messages. Details and proposed callables are in the target report.

## Security and compatibility conclusions

Existing good foundations include strict participant-role mapping, transaction-based dual confirmation, protected ordinary profile edits and settlement retry guards. Gaps include no funding reservation, no explicit start agreement, mutable teaching context, broad legacy admin settlement, separate calendar settlement, old pending-chat permissions and an independently authorized broadcast path (see Phase 1). These are source findings; no production exploit or cloud configuration was tested.

Preserve historical `swap_sessions`, `calendar_slots`, messages, ledgers, Functions and source. Do not auto-convert legacy attendance flags into new completion consent or merge old histories. Decide how active legacy obligations drain against balances before a wallet cutover; dual independent spend authorities are unsafe. Existing calendar/attendance/deployment release gates remain required.

## Verification, limitations and stop point

Executed only read-only source/config/test inspection and primary Firebase documentation research. No browser interaction, emulator mutation, unit suite, typecheck, lint or build was run for this documentation-only audit. No real balances, sessions or cloud data were accessed. Historical test passes are not new verification. Existing reset-based fixtures must not run unchanged under the no-destructive-tests constraint.

No implementation rollback is necessary: only the four Phase 1B reports are created. The original Phase 1 reports remain historical baselines. Product decisions and safe rollout/rollback are listed in the target and roadmap. **Stop after Phase 1B; explicit approval is required before Phase 2.**
