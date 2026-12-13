# Instructional edition and assessment compatibility

`web-layout-study-r2` is a new content-only immutable instructional revision pinned to `web-layout-v2-pilot-r1`. Browser links opt into it with `edition=web-layout-study-r2`, while old lesson URLs retain R1 instructional copy. The edition keeps release, enrollment, receipt and grading authority in R1. No Firestore migration or fallback to an unpinned assessment is needed.

| Study material | Assessment pin | Stable competency |
| --- | --- | --- |
| Revised cascade sections and lab | `cascade-r1` | `web-scoped-cascade` |
| Revised flex sections and lab | `flex-r1` | `web-flex-fit-and-order` |

The prior public manifest, Functions-only manifest, original lock and private rubrics each matched the SHA-256 of the equivalent file in the previous owned emulator stage. The old public digest is `81c6e72db22f188be43634ee746264ff00d6bf4c39c02a8b3e855a37cdf3752e`. The original private digest is `9b6929f4e66ca03e4e5835290e1d0b075454c1bf49487080032b89f5897c48f2`. The study edition digest is `a18e6d7567fe80cebde92563f28d3e12cf4cfbef0a2694432aa834912bc04bfc`. Content revisions reuse the assessment activities, evidence families and reward identities. Historical enrollments remain pinned, and the same previously mastered activity remains complete in either study presentation.

Run `node scripts/learning-v2/author.mjs check`. The authoring command validates the source, exact assessment references and the edition lock. It compares generated output, detects source edits and requires a new edition for further content changes. `node scripts/learning-v2/author.mjs preview --uz` includes the public revised edition. The ordinary preview keeps rubric data external to the public content. New executable verifier formats remain rejected. [Prior architecture](../phase2b4_4_1c/PHASE_2B4_4_1C_LEARNING_ENGINE_V2_ADR.md)
