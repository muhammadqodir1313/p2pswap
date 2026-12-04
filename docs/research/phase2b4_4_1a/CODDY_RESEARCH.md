# Coddy research

28 November 2026 · PeerSwap Learning V2 research

## Learning sequence

A learner can leave an explanation and immediately change a program whose boundaries are visible. In the recap example the scaffold narrows the problem to one concept. In the later loop task the learner must generalize from a trace to two dimensions. These two tasks justify distinct labels for guided application and transfer in the Journey.

## Evidence sampled

| Evidence | Observed mechanism | Qualification |
| --- | --- | --- |
| [Boolean](https://coddy.tech/journeys/cpp/fundamentals/boolean) · DIRECTLY OBSERVED — authenticated interface | Theory toggle, Reference and Submissions, protected and editable code, quiz access limit, solution, expected/actual and debugging controls were visible together. | No submission or token transaction. |
| [C++ Fundamentals](https://coddy.tech/landing/cpp) · DIRECTLY OBSERVED — public interface | The expanded outline distinguishes challenges, quizzes, mastery checks, recaps and an integrated project. Task mix varies between adjacent nodes. | Published counts differ between crawl dates. |
| [Hello World](https://coddy.tech/learn/cpp/fundamentals/hello_world) · DIRECTLY OBSERVED — public interface | A short output activity follows the language introduction. | Read only. Runtime and grading internals unobserved. |
| [Program structure](https://coddy.tech/learn/cpp/fundamentals/basic_program_structure) · DIRECTLY OBSERVED — public interface | This section explicitly has no code challenge. | Read only. Runtime and grading internals unobserved. |
| [Whole numbers](https://coddy.tech/learn/cpp/fundamentals/whole_numbers) · DIRECTLY OBSERVED — public interface | A concept explanation sits beside a bounded coding task in the variables sequence. | Read only. Runtime and grading internals unobserved. |
| [Variable recap](https://coddy.tech/learn/cpp/fundamentals/recap__initialize_variables) · DIRECTLY OBSERVED — public interface | The scaffold reserves a learner edit area and supplies output logic. The instructions constrain names and types. | Read only. Runtime and grading internals unobserved. |
| [Nested loops](https://coddy.tech/learn/cpp/fundamentals/nested_loops) · DIRECTLY OBSERVED — public interface | A worked trace precedes a new pattern task with example inputs and outputs and a quiz entry. | Read only. Runtime and grading internals unobserved. |
| [Hints and recovery](https://coddy.tech/help/es/how-lessons-work) · OFFICIAL DOCUMENTATION | The help article documents graduated free hints, output comparison and a solution reveal that changes token and XP awards. | Official localized guidance. Account-specific entitlement or earning was not tested. |
| [Competition](https://coddy.tech/help/es/xp-and-leagues) · OFFICIAL DOCUMENTATION | The documented scheme combines difficulty and first-attempt bonuses, time-limited XP boosts, capped competitive practice and weekly cohorts. | Official localized guidance. Account-specific entitlement or earning was not tested. |
| [Energy](https://coddy.tech/help/es/energy) · OFFICIAL DOCUMENTATION | Free-plan energy limits successful completions. Failed runs, reading and practice have different treatment. | Official localized guidance. Account-specific entitlement or earning was not tested. |
| [Streaks](https://coddy.tech/help/es/streaks) · OFFICIAL DOCUMENTATION | The help center documents daily continuity and streak freezes. | Official localized guidance. Account-specific entitlement or earning was not tested. |

## PeerSwap design decision

Adapt expected/actual comparison, an inspectable reference and a submission history organized by attempt. Preserve the draft when moving between them. Begin with deterministic tasks that PeerSwap can already grade. An editable C++ buffer alone cannot establish that a program passed tests.

## Trade-offs and open evidence

Defer an AI debugger until feedback can be checked against the learner’s current version without disclosing private cases. Reject paid XP boosts and energy limits for required learning. Those mechanics control access and ranking, and introduce no additional evidence that a learner can solve a new problem.

[Cross-platform evidence](RESEARCH_COVERAGE_MATRIX.csv) · [Source register](SOURCE_AND_LICENSE_REGISTER.md)
