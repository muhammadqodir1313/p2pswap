# Client write limits: final report

Date: 23 December 2026. Local emulator only. Nothing was deployed.

## Problem

Signed-in users could write unbounded or forged documents directly to Firestore. The five-per-day
report cap in `reportUser` had no effect, because Rules accepted direct report creates and the
client fell back to them whenever the callable failed.

## Changes

- `reports`: client creates are closed. Only `reportUser` and `reportChatRequest` create reports,
  sharing one cap of five per day. Both client fallbacks are removed.
- `reportUser`: validates the user ID, session ID and reason.
- `feedback`: fixed fields, integer rating 1 to 5, comment up to 2000 characters, and the author
  must be a participant of an existing session.
- `ai_recommendations`: only the shape written by the partner finder, at most six items.
- `profiles`: text and language lists are bounded, and `is_demo: true` is rejected on create. Only
  changed fields are checked, so an older long profile stays editable.
- `validSkills`: one pass instead of 30 checks per list. The old form hit the 1000-expression limit
  in the emulator when onboarding saved two skills in each list. The largest allowed profile now
  saves.
