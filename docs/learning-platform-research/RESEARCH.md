# Learning platform research: course coverage and lesson loop

Date: 4 December 2026. Task: `learning-courses-and-mechanics`.

## Method and clean-room rules

- **Public sources only.** We read help-center articles, catalog pages, a public curriculum repository and a third-party review. We did not log in, pass a paywall or open any account.
- **Coddy's site refuses automated fetches** (HTTP 403). Two public Coddy help articles were read once each, at human speed, in the user's own connected Chrome. We did not use their account pages, journeys or editor.
- **No copying.** This document paraphrases. It holds no course text, exercises, images, characters, mascot names or reward names, and PeerSwap does not reuse any of them. Coddy's AI tutor and its reward tokens are only described here. We do not adopt them.
- **Gaps are marked.** Several platforms gate details behind accounts. Wherever a fact comes from a third-party review rather than the vendor, the text says so.

### Sources

| # | Source | URL | Used for |
| --- | --- | --- | --- |
| 1 | Coddy help: "What is Coddy?" (updated 20 Nov 2026) | https://coddy.tech/help/what-is-coddy | catalog scope, lesson loop summary, free model |
| 2 | Coddy help: "How lessons work" (updated 17 Oct 2026) | https://coddy.tech/help/how-lessons-work | lesson parts, test feedback, hints, solution, first-try bonus |
| 3 | Coddy public curriculum repository | https://github.com/coddytech/curriculum | journey list, section structure, counts |
| 4 | Coddy curriculum: Python and SQL journey files | https://github.com/coddytech/curriculum/blob/main/journeys/python.md, `.../sql.md` | section names and lesson counts |
| 5 | Third-party review (officebook.dev, 11 Sep 2026) | https://officebook.dev/reviews/coddy/ | AI-tutor limits, solution offer after failures, plan gating (secondhand) |
| 6 | Codecademy catalog and course page | https://www.codecademy.com/catalog, https://www.codecademy.com/learn/learn-python-3 | catalog breadth, lesson/project/quiz mix |
| 7 | Exercism docs, FAQ and tracks | https://exercism.org/docs, https://exercism.org/docs/using/faqs, https://exercism.org/tracks | test-driven exercises, mentoring, unlocks |
| 8 | Mimo | https://mimo.org/ | catalog, short lessons, adaptive hints, free tier |
| 9 | SoloLearn | https://www.sololearn.com/, https://www.sololearn.com/en/learn/courses/python-introduction | bite-sized lessons, in-lesson quizzes, Pro features |
| 10 | Brilliant | https://brilliant.org/, https://brilliant.org/help/ | interactives, guiding-question tutor, streaks/XP (titles only) |
| 11 | DataCamp | https://www.datacamp.com/, https://support.datacamp.com/en-us/collections/19782717-learn | video plus exercise loop, AI hints, XP and streaks |
| 12 | freeCodeCamp forum | https://forum.freecodecamp.org/ | free model; `/learn` returned an empty page to our fetcher |

Unreadable: the Codecademy help center (HTTP 403), the freeCodeCamp `/learn` page (empty body), the Coddy pricing page (login-gated) and the Mimo and Coddy store listings (no content returned).

## 1. Coddy

### Catalog

- **Scale.** The repository counts about 42 journeys and about 140 courses [3]. The review counts 125 courses across 17 language filters [5]. Coddy's own pages disagree on the number of languages: 19, 20+ or 25+.
- **Language journeys** [3]: Python, JavaScript, HTML & CSS, Java, C++, C#, C, Go, Rust, PHP, Ruby, Swift, Kotlin, Dart, Lua, R, SQL, Assembly, Verilog and Solidity. TypeScript sits inside the React journey.
- **Framework and tool journeys** [3]: React, Next.js, Node.js, Django, Flutter, Pygame, Unity, Godot and GDScript, plus Terminal with Git, Docker and Kubernetes inside it. Data and office journeys cover Excel, Power BI and machine learning. There is also an AI-prompts journey.
- **Cross-language topic courses** [1][3]: data structures and algorithms (about 16 courses), interview preparation (about 10), graph algorithms (about 7) and computer networking (about 4). One algorithm course can be offered in many languages.
- **Career paths** [1] put courses in order toward a role, such as backend developer or data analyst. A short placement test lets a learner skip ahead.
- **Beyond code** [1][3]: math, chess, physics, chemistry and cybersecurity.
- **Structure** [2][4]: course → sections → chapters → lessons. The Python journey has three sections (Fundamentals, Logic & Flow, Object Oriented Programming) and about 219 lessons. SQL has two sections and about 99 lessons. A certificate is issued for each finished section.

### Lesson loop

1. **Theory.** A short explanation with examples [2]. The review reports that a lesson can also be listened to as audio [5].
2. **Quiz.** A few questions: multiple choice, fill in the blank, or putting code lines in order [2]. A quiz can be skipped on the website, per lesson or always through a preference [2].
3. **Challenge.** The learner writes code in an editor and presses Run. The code runs against test cases. A test tab shows input, expected output and actual output, and a diff view shows where output differs. Some tests are hidden, so printing the expected answer does not pass [2].
4. **Feedback.** Every run is checked straight away [1][2].
5. **When stuck.** Hints are free, revealed one at a time, and do not reduce rewards [2]. An AI tutor explains errors and nudges rather than answers [1]; free accounts get a small daily message allowance [5]. A solution tab is always available, but revealing it before passing forfeits the bonus [2]. The review reports that the solution is offered after several failed runs [5].
6. **Retry.** A failed run costs nothing [2].
7. **Progress.** A first-try pass, with no failed run and no revealed solution, earns extra [2]. Streaks, XP and leagues support a daily habit [1]. The free plan has a daily energy limit, and a passed challenge or finished quiz uses one unit [2].
8. **Monetization** [1][5]: every course and certificate is free within the energy limit. Paid plans remove the limit and add AI features.

## 2. Other platforms

### Codecademy [6]

- **Catalog.** About 15 languages (Python, JavaScript, Java, C, C++, C#, Go, Kotlin, PHP, R, Ruby, SQL, Swift, Bash, HTML/CSS) plus career paths. The catalog lists 800+ items.
- **Loop.** Lessons alternate instruction with in-browser exercises. Python 3 lists 14 lessons, 14 projects and 13 quizzes. Quizzes are auto-graded with immediate feedback. An AI assistant explains errors and projects carry hints.
- **Gating.** Projects, assessments and certificates are paid.

### freeCodeCamp [12]

- Completely free; the curriculum itself could not be read (empty page). From the forum: project feedback is community-driven and peer help lives in the forum. Lesson-level details are **unverified**.

### Exercism [7]

- **Catalog.** 65–85 language tracks, free forever.
- **Loop.** Each exercise is a code stub plus a full test suite (test-driven). Learners submit and get test results, then can request a human mentor review. "Learning mode" unlocks practice exercises after short concept exercises.
- **Motivation.** No streaks, XP or currency. Mastery is shown through unlocked concepts.

### Mimo [8]

- **Catalog.** Web (HTML, CSS, JavaScript, TypeScript, React), Python, SQL and Swift, plus career paths and AI courses.
- **Loop.** Short lessons with explanation and hands-on practice. Hints adapt to progress, and AI guidance is offered.
- **Gating.** A free selection of lessons, with Pro and Max plans.

### SoloLearn [9]

- **Catalog.** 50+ courses, including Python, C-family, Java, JavaScript, SQL, web and AI topics.
- **Loop.** Bite-sized lessons with in-lesson quizzes and code practice, with instant feedback. Python Introduction has 34 lessons.
- **Gating.** Pro lists unlimited practice, daily goals and habit tools.

### Brilliant [10]

- **Catalog.** Math, logic, CS fundamentals and Python.
- **Loop.** Interactive manipulatives are the main exercise. A tutor asks guiding questions instead of giving answers.
- **Motivation.** Streaks, XP and leagues, according to help-article titles only.

### DataCamp [11]

- **Catalog.** Python, R, SQL, BI tools and AI, with career and skill tracks.
- **Loop.** Short videos interleaved with interactive coding exercises. Hints and feedback are AI-assisted. The help center notes that taking a hint or solution changes the XP earned.
- **Motivation.** XP, a leaderboard and streaks.

## 3. Comparison

| Mechanic | Coddy | Codecademy | Exercism | Mimo | SoloLearn | Brilliant | DataCamp | PeerSwap today |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Lesson size | short (theory, quiz, challenge) | lesson + project | one exercise | short | bite-sized | one interactive | video + exercises | one long V2 lesson (34 min) |
| Step-by-step reveal | yes | partial | no | yes | yes | yes | yes | single theory block |
| Instant per-step feedback | yes, per test case | yes | per test | yes | yes | yes | yes | yes, per criterion, server-verified |
| Field-level "what is wrong" | diff of output | error explanation | failing test | not stated | not stated | guided question | AI feedback | criteria listed, fields not marked |
| Hints | free, one by one | in projects | mentor | adaptive | not stated | guiding questions | AI hint, reduces XP | one free "practice hint" |
| Retry cost | free | free | free | not stated | not stated | free | free | free |
| Solution reveal | yes, forfeits bonus | not stated | after publishing | not stated | not stated | not stated | yes, reduces XP | none |
| End-of-lesson recap | certificate per section | quiz | none | not stated | not stated | not stated | not stated | review step without a summary of the attempt |
| Next-lesson handoff | yes | yes | yes | yes | yes | yes | yes | "back to journey" only |
| Energy or hearts | daily energy | none | none | not stated | not stated | none | none | **none (founder decision)** |
| Catalog breadth | ~42 journeys | ~15 languages | 65+ tracks | ~8 | 50+ | math + Python | data stack | 6 expanded courses + 2-lesson V2 pilot |

## 4. Rules we adopt

Each rule is a pattern, not a copy. All PeerSwap text, examples and names are original.

1. **Bite-sized steps.** Split theory into short parts that the learner reveals with "Davom etish", with a visible step count. *Rationale:* every platform studied chunks material, and a 34-minute single block is the outlier. Short parts lower the cost of starting and make progress visible.
2. **Instant, specific feedback.** After each verified check, mark each answer field as met or needing work, next to the field. *Rationale:* Coddy's diff view and Exercism's failing tests both point at the exact problem. PeerSwap's server already returns per-criterion results, and for field activities the criterion ids match the field ids.
3. **Free, unlimited retries that keep correct work.** A retry clears only the wrong fields and moves focus to the first one. *Rationale:* every platform where this could be checked makes retries free. Charging to retry punishes learning, and so does making the learner re-enter correct answers.
4. **A hint ladder that nudges before it tells.** First a free nudge from the lesson's common mistakes, then an authored activity hint, then a step-by-step solving method. A hint never shows the answer key. *Rationale:* Coddy, Brilliant and Exercism mentors all guide rather than answer. A ladder keeps the learner thinking.
5. **Gems pay for optional help, never for access.** Under `VITE_LEARNING_GEMS`, the authored hint costs 5 gems (`hint`) and the solving-method walkthrough costs 10 gems (`retry`), as the ADR sets. The free nudge and the retry itself are never charged. *Rationale:* the ADR sets the prices. The research shows the base loop must stay free (Coddy: free hints and free retries). Help that is paid for is shown at once and kept for that learner.
6. **No energy or hearts.** *Rationale:* founder decision. Coddy's energy limit is also its most criticized, least documented mechanic [5].
7. **End-of-lesson recap.** Show checks passed, attempts, hints used and the key takeaway, then hand off. *Rationale:* closure helps learners remember what they learned, and showing their own numbers (not invented metrics) stays honest.
8. **"Next lesson" handoff.** Recap and mastery states offer the next lesson directly when it is unlocked, and explain the prerequisite when it is not. *Rationale:* every platform does this, and today PeerSwap returns learners to the map.
9. **Device-only practice stays reward-free and labelled.** Local self-checks in course previews say "0 XP · 0 gem". *Rationale:* founder rules: only server-verified lessons earn, and Python earns nothing until execution is qualified.
10. **Course structure: course → modules → short lessons, one concept each.** Keep the existing schema. Lessons last 8–12 minutes, and each has one worked example, one guided task and one check. *Rationale:* this matches Coddy's and SoloLearn's sizing, and our expanded courses already use it.
11. **Not adopted:** leagues and leaderboards (they compare learners; MVP-1 shows no invented metrics), AI tutor (not qualified), and solution reveal on verified checks (it would leak server answer keys and undermine mastery evidence).
