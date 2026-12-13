# A versioned learning engine

Retain TanStack Router, owner-scoped Query sessions, the 3D Journey and DOM fallback, immersive Workspace, signed assessment transactions and XP ledger. Extend the authoring model with a stable competency graph. Release manifests pin every lesson, activity, public asset, locale pair and verifier version. Existing enrollments continue to reference their original release.

| Entity | Proposed fields and invariant |
|---|---|
| Track → course → section → module → lesson | Stable logical ID, immutable revision, ordered children, bilingual objectives, estimated active effort, explicit prerequisite competencies. Reject cycles, missing locales and dangling references at publication. |
| Activity | Kind, stable evidence family, difficulty, critical objectives, scaffold level, verifier reference, renderer and keyboard fallback. Public manifests carry safe examples. Private rubrics live in a separately permissioned server package. |
| Receipt | Existing signed attempt, authenticated owner, erasure generation, manifest digest, evidence family, verdict and trusted time. Private evidence refs expire under an explicit retention policy. |
| Mastery projection | Derived per owner, competency and release. Store completed critical criteria and independent transfer evidence. Rebuild from authorized receipts in bounded pages. |
| Review item | Private misconception category, last successful retrieval, due window, accessible equivalent variant. No public score or notification by default. |

Flow: authored draft → bilingual editorial and technical review → schema/graph validation → immutable local pilot → signed submissions → atomic progress and versioned XP. Publish only after source/locale diff review, marker scans, missing-translation tests and a rollback rehearsal. A future CMS may produce the same signed manifest. Start with offline validation and a reviewer preview to avoid building a CMS before the schema stabilizes.

Lazy-load each module and locale. Load the editor only for coding activities and keep the text controls available offline. Instrument time to first instruction, verifier failure rate, queue delay, replay conflicts and late results using opaque IDs and aggregate counts. Compare cold/warm against the [previous pilot](../../PHASE_2B4_4_XP_PERFORMANCE_COST_REPORT.md). Roll back the new enrollment selector while continuing to serve pinned V1 and V2 receipts. Keep chat consent, Discover eligibility, Calendar and PeerPoints independent.
