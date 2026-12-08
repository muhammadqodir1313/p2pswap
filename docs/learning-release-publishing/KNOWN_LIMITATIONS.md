# Known limitations: Learning release publishing

- **Emulator only.** Running the script against production needs a separate authorization, `PEERSWAP_LEARNING_TARGET=production`, the named database and a deliberate change to the guard.
- **No status changes.** The script only creates missing controls. Withdrawing or archiving a course is still a manual, deliberate step, and there is no tool for it.
- **A new course version needs a new release ID.** A changed course with the same ID has another digest, so the script refuses to touch it. That is intended: enrolled learners stay pinned to the old digest.
- **The V2 control** is written by the script, but the demo session still creates its own. Running the script before a V2 demo session would make that session's `create` fail. Do not mix them on one emulator.
- **Digests depend on the target.** Controls written for the emulator are not valid in production, and the other way round.
