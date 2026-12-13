# Backend security checklist — consent-chat Phase 2

2026-11-06. Scoped update under replica-backend guidance. `replica/architecture.md` does not exist; the actual approved architecture is in `docs/CHAT_MVP_*` and `docs/PHASE_1B_*`. No replacement architecture, backend or credentials were invented.

- [x] Existing Firebase Auth/Firestore/Functions retained; new consent records have independent authorization.
- [x] Strict server validation, verified callable auth, real non-demo profile checks, pair transactions and idempotency.
- [x] Request/report limits use server time; canonical blocks checked before consent operations.
- [x] Private DM rules have no blanket admin read or direct client write path.
- [x] Loopback disposable emulator tests include outsiders, races and exact-once intro; HTTP smoke verifies local Auth tokens.
- [x] Production writes disabled; no deployment, financial changes, dependency installation or migration.
- [ ] Global legacy session/calendar/Supabase block enforcement: release blocker, not claimed complete.
- [ ] Production configuration/IAM/channel policies, receipt retention and general API abuse controls: review before rollout.
- [ ] Full browser journeys and production verification: not performed in backend-only Phase 2.

No payments, mail, uploads or new auth flows were added; those skill checklist items are outside this phase. Dependency audit was not repeated because no dependencies were changed. Full evidence and file list: [Phase 2 report](../docs/PHASE_2_IMPLEMENTATION_REPORT.md), [security verification](../docs/PHASE_2_SECURITY_VERIFICATION.md). Stop before Phase 3 until explicitly approved.
