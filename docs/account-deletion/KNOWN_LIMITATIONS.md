# Known limitations: account deletion

- **Emulator only.** Production needs a deploy authorization, both flags and the two indexes, built before the functions.
- **Retention periods are open.** Reports and the PeerPoints ledger keep a pseudonym, but nothing deletes them after a period yet, because the periods are a legal-review decision.
- **Grace-period sign-in.** The Auth user stays enabled during the 14 days, so the person can sign in and cancel. Cancelling is a button on `/profile`; there is no app-wide banner.
- **The peer's view.** A deleted peer's messages show an empty text, and the client has no dedicated "O‘chirilgan foydalanuvchi" label yet. The peer's chat shows whatever it shows for a missing profile.
- **Calendar V2** is not live. Its documents are pseudonymized, but future bookings are not cancelled through a cancel path, because none is deployed. `calendar_v2_reservations`, `calendar_v2_outbox` and `calendar_v2_reminder_jobs` are not touched; their shape holds no user ID that was checked.
- **Notifications** that peers already received (for example about a chat request) are left as they are. They hold request IDs, not names.
- **Batches are not atomic across steps.** Every step is safe to rerun, and the job records the last finished step.
- **Scale.** Each step loads all matching documents for one user. That is fine for a pilot. A very active account would need paging.
- **The Learning erase** is not called step by step. The profile's subcollections and the Learning fence are deleted directly, which covers the same documents.
