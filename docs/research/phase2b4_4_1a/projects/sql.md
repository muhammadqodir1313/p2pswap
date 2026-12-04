# SQL · original projects

## Module project

Report loan activity for every synthetic book, including books without loans. State grain, key, ordering and interpretation of missing duration. Entry requires Course A's foundations. Submit a short brief, annotated intermediate artifact and revision after feedback. Validate NULL duration and a book without loans against a hand-drawn result. Allow 90 minutes plus optional critique.

**Module fixture.** Local fixture books Clay and Beam have two loans each, Atlas has one loan with an unknown duration, and Fern has none. Distinguish loan counts from counts of measured durations.

## Course capstone

Design a coverage report over an invitation roster and events, explain duplicate and unknown events, and specify an integrity-preserving data model. Entry requires the final Course B unit. Allow 180 minutes over two sessions. Submit requirements, a first attempt, evidence of failure on an edge case, a revised artifact and a short handoff in Uzbek or English. Compare row-grain and group-grain results; supply tests for zero observations, duplicate events and one unmatched key.

**Capstone fixture.** Roster S1,S2,S3,S4,S5 has events S1,S1,S3,S9. State group coverage, separate the unmatched event, then supply four input mutations with predicted results.

## Acceptance

A reviewer scores correctness of the stated task, handling of the specified edge case, and clarity of justification separately on 0–2. A 0 means missing evidence, 1 means a result that needs prompting, and 2 means independently reproducible evidence. Require 2 on correctness and edge handling and at least 1 on explanation. Accept alternative valid methods. A failed dimension receives one specific revision request. Assess a distinct transfer variant after revision. Peer critique is formative and opt-in. Keep submission private by default.

Current read-only parser targets books/loans only. New datasets, unsupported joins or CTEs use paper traces until an approved adapter exists. DML, DDL, writable transactions and query plans require future isolation. Proposed Model B project award eligibility requires approved, distinct evidence and idempotent semantic identity. A repeat or ordinary resubmission earns zero.
