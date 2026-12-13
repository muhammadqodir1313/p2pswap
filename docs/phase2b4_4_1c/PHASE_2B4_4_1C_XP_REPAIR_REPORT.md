# Server-side XP repair

Events have an atomic monotonic sequence. Repair reads up to 100 events at a time using a private checkpoint with the owner generation and reward epoch. Intermediate amounts never replace the active projection. On completion the transaction reads the same sequence head used by awards. Concurrent new events move the head and force the ending page to include them before replacement. Sequence gaps, stale generations, malformed amount and stale epoch fail closed.

Run the private routine for lifetime or an explicit ISO weekly bucket. Each repair job has its own cursor. Weekly and lifetime serve as independent consistent projections during repair. A multi-bucket all-at-once cutover is outside the pilot. The path has no client callable. Cost is O(events) per repaired output, with at most 100 event reads per transaction plus metadata. A long-running stream of awards may extend a rebuild.
