# 03 · Content schema and publication

## Records and identity

| Record | Required fields |
| --- | --- |
| Category | id, localized label, order |
| Skill | id, locale labels, explicitly reviewed aliases |
| Path release | pathId, releaseId, status, ordered course-release references, required/optional flags, localized title and outcome |
| Course release | courseId, releaseId, status, categoryIds, skillIds, difficulty, estimatedMinutes, prerequisite references, localized metadata, ordered outline |
| Outline node | stable id and discriminant: section, chapter or lesson reference. Section and chapter nodes carry ordered children while lessons reference a specific revision. |
| Lesson revision | lessonId, revisionId, schemaVersion, locale coverage, ordered blocks, skill IDs |
| Activity version | activityId, versionId, kind, required policy, grading mode, public localized prompt, private evaluator reference when graded |

Status belongs to release metadata and controls discovery. A published release has immutable payload and assessment references. Archive unlists new enrollment while retaining approved access for enrolled learners where content rights and safety allow. A separate withdrawal state may disable unsafe content immediately. Existing records stay attributable to their exact versions.

## Block contract

A discriminated union gives every block a stable `id`, `type`, `schemaVersion` and type-specific payload. Ordered array position is the render order. UI copy lives in i18n resources and curricular prose lives in localized content payloads. An activity block refers to an activity version rather than embedding its evaluator.

| Block variant | Public payload and validation | Accessibility and completion |
| --- | --- | --- |
| heading / text | Heading level or bounded structured paragraphs. Safe Markdown subset if needed later. | Semantic headings and readable prose. Informational. |
| image | Approved asset reference, localized alt or explicit decorative mode, optional caption. | Render meaningful alt and preserve aspect ratio. Informational. |
| codeExample | Allowlisted syntax language and bounded text with optional caption. | Selectable code, scroll within its region on small screens, descriptive label. Informational. |
| singleChoice / multipleSelect / outputPrediction | Activity version, prompt and stable localized option IDs. Output prediction may reuse choice input. | Fieldset and legend, native radios or checkboxes, names and feedback. Completion by activity policy. |
| shortAnswer | Activity version and constrained input such as integer, enum or fixed format. | Labeled input, examples, clear format and error messages. Deterministic validation for explicitly supported formats. |
| codingChallenge | Activity version, starter source and public examples. | Labeled editor with plain-text fallback, explicit status/stdout controls. Verified Submit only once infrastructure is approved. |
| practicalAssignment / reflection | Task, rubric or prompt reference and optional user-entered material. | Readable criteria, privacy notice where relevant. Practice, self-reported or peer-reviewed according to policy. |
| projectCheckpoint | Rubric and checkpoint references. | Textual criteria and state. Future project workflow. |
| peerHelp | Skill and lesson references, optional localized question template. | Explicit editable draft and clearly labeled destination. Optional support action. |

Use one renderer registry keyed by block type, with metadata grouped by resource kind and validators shared where trust permits. Unknown block type or unsupported schema version fails manifest validation. If stale clients encounter one, they show localized unavailable content and preserve other valid lessons. Never silently skip a required activity.

## Editorial pipeline

1. Author original Uzbek objectives, content and activity modes. Check local terminology, source/license and imagery.
2. Validate IDs, references, predecessor cycles, ordering, optional outline groups, unique locales/option IDs, positive effort and bounds. Published courses need at least one reachable Uzbek lesson. Outcome and estimates should match the actual sample.
3. Review content with a fluent Uzbek reviewer and subject matter reviewer. Test deterministic answer keys separately for graded activities and document reviewer sign-off. Source text, locale, title, stable IDs and code literals are independently reviewable.
4. Build a public manifest, per-lesson public DTO and a separate private grader artifact. Gate on import boundaries and fixture sentinel scans. Validate the projected DTO shape rather than relying on TypeScript erasure.
5. Pin content digest, release ID and evaluator version. A meaning-changing correction or different assessment produces a new release/activity version. Locale additions use a versioned translation artifact after review and cannot silently alter scoring.

Use BCP 47 tags with `uz` as the initial published locale. A locale selector can expose only published locales for a release, with an explicit choice to switch to available Uzbek. Never silently inject English where an Uzbek release is required. Normalize query apostrophe variants and casing without rewriting saved prose. A future authoring backend emits the same validated public/private contracts. Editorial editing and publishing authority remain separate from learner identity.
