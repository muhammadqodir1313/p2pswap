# Progress and resumption

Python practice and quiz recovery are device-local. The session draft stores the next question index and a bounded list of stable missed-question IDs. It never stores typed quiz responses. The existing draft store keys these records by environment, UID, generation, release, lesson and activity, with expiry, quota, concurrent-writing checks and an erasure fence. Clearing the browser or using a new device does not carry the recovery queue over. The practice mark is local and earns zero XP.
