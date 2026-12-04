# Reference coverage

| ID | Surface and route | Access / viewport | Result |
| --- | --- | --- | --- |
| R1 | C++ Fundamentals Journey | Existing Chrome session, 1664×919 desktop, 768×700 tablet | OBSERVED. Sidebar, syllabus and search controls, node variants including done, active and locked, visible resume card and later-section/certificate UI |
| R2 | Python Fundamentals Journey | Same account, 1664×919 desktop and 390×780 mobile | OBSERVED. Staggered vertical sequence, chapter grouping, contextual Continue, and a mixture of active and done states. Desktop Main rail absent at mobile width |
| R3 | Public Python introductory lesson | Same Chrome profile, public route, 1664×919 and 390×780 | OBSERVED. Explanation and short example, challenge, file/Run toolbar, quiz entry, previous/next links. Mobile Run below the heading and introductory flow |
| R4 | Python public course landing | Public document | OBSERVED. Beginner level, syllabus grouped by sections and chapters, challenge/quiz/mastery/project labels |
| R5 | Tracked lesson attempt and answer feedback | Authenticated study interaction | UNAVAILABLE within read-only scope. Entry can create or resume tracked activity. Run, Check and submit actions were not triggered |
| R6 | Account course switching, enrollment delta, persisted retries | Existing session, no account operation | NOT VERIFIED. Sidebar Journey link remained on the original C++ route while browsing the Python route |
| R7 | Feedback, editor internals, hint transitions, completion, disabled/pressed animation | Visible controls only | NOT VERIFIED. No submissions, effects timings, or hidden DOM/API analytics |
| R8 | Mobile grouping and tablet reflow | Emulated CSS viewports, Chrome desktop | OBSERVED for tested routes. Native touch, short-phone heights other than 780, and accessibility tools remain unverified |

[Python Journey](https://coddy.tech/journeys/python/fundamentals) · [C++ Journey](https://coddy.tech/journeys/cpp/fundamentals) · [Public lesson](https://coddy.tech/learn/python/fundamentals/hello_world) · [Syllabus](https://coddy.tech/landing/python) · [Measured evidence](evidence/measurements.csv)
