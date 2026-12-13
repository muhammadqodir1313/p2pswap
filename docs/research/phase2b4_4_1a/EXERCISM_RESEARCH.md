# Exercism research

28 November 2026 · PeerSwap Learning V2 research

## Learning sequence

A result that works for several unseen inputs provides evidence beyond choosing a familiar definition. A second axis is solution quality. Automated feedback attaches to an iteration after submission, so correctness and improvement can be discussed separately. A learner can try a different implementation without creating a new credential.

## Evidence sampled

| Evidence | Observed mechanism | Qualification |
| --- | --- | --- |
| [Learner dashboard](https://exercism.org/dashboard) · DIRECTLY OBSERVED — authenticated interface | Language-track progress, practice and mentoring entry points were visible. | Mentor dispatch and response time untested. |
| [Names and functions](https://exercism.org/tracks/python/exercises/guidos-gorgeous-lasagna) · DIRECTLY OBSERVED — public interface | An introductory concept exercise combines naming, return values and function documentation. | No test run or community solution inspected. |
| [Boolean expressions](https://exercism.org/tracks/python/exercises/ghost-gobble-arcade-game) · DIRECTLY OBSERVED — public interface | A game-state context gives truth values practical consequences. | No test run or community solution inspected. |
| [Numeric reasoning](https://exercism.org/tracks/python/exercises/currency-exchange) · DIRECTLY OBSERVED — public interface | Related calculations require the learner to distinguish operations and represent numerical outcomes. | No test run or community solution inspected. |
| [Calendar conditions](https://exercism.org/tracks/python/exercises/leap) · DIRECTLY OBSERVED — public interface | A practice exercise asks for one rule with exceptional boundary cases. | No test run or community solution inspected. |
| [Text processing](https://exercism.org/tracks/python/exercises/word-count) · DIRECTLY OBSERVED — public interface | The task specifies how text is converted to counted words, including cases where naive splitting is insufficient. | No test run or community solution inspected. |
| [Unlocking exercises](https://exercism.org/docs/building/product/unlocking-exercises) · OFFICIAL DOCUMENTATION | Learning mode uses completed concept exercises as prerequisites. Practice mode opens the exercise library. Mentoring is available in either mode. | Track behavior varies with availability of concept exercises. |
| [Automated feedback](https://exercism.org/docs/using/feedback/automated) · OFFICIAL DOCUMENTATION | After submission the platform may attach analyzer feedback about known issues to the particular iteration. | An analyzer can miss a valid alternative or a quality issue. |
| [Local solving](https://exercism.org/docs/using/solving-exercises/working-locally) · OFFICIAL DOCUMENTATION | Track exercises can be downloaded in a package with instructions and submitted using the CLI. | No CLI installed or used. |
| [Python track](https://github.com/exercism/python) · OFFICIAL OPEN-SOURCE IMPLEMENTATION | The official language track has its own exercises, concepts and configuration. | Repository inspection does not prove deployment parity. |
| [Python track license](https://raw.githubusercontent.com/exercism/python/main/LICENSE) · OFFICIAL OPEN-SOURCE IMPLEMENTATION | The examined track repository carries an MIT license. | Do not generalize this license to community submissions, brand or site. |

## PeerSwap design decision

Adopt contract-based exercises with multiple valid implementations. Surface a concise failed public case and a concept hint. Offer a separate review action that shares a learner-chosen excerpt with a consenting peer. A peer comment is formative. Only the trusted verifier can advance verified mastery.

## Trade-offs and open evidence

Building high-quality tests, checking alternative solutions and running language-specific analyzers carry distinct costs. Start with supported SQL and authored reasoning tasks. Defer C++ and Python execution until isolation and budget gates pass. No public observation establishes mentor capacity, analyzer precision or retention effects.

[Cross-platform evidence](RESEARCH_COVERAGE_MATRIX.csv) · [Source register](SOURCE_AND_LICENSE_REGISTER.md)
