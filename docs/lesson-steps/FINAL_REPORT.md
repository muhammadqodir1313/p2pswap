# Step-by-step lessons: Python module 1 (11 December 2026)

## Why
The founder said the Python lessons are harder to follow than Coddy's and carry too much text. On 11 December 2026 they approved a new lesson format for the lesson screen, built first on Python module 1 so they can review screenshots before it reaches the other lessons.

Coddy's lessons are not copied. Every step here is our own writing. Coddy is used only as the quality bar.

## What changed
- **Format** (`LessonStep` in `src/features/learning/content/course/types.ts`). A lesson is a list of short steps:
  - `read`: one or two sentences, an optional tiny code example and its output;
  - `quiz`: one question with 3 choices and one sentence explaining the answer.
- **Content** (`src/features/learning/content/python-course/steps.ts`). Module 1, rewritten in plain Uzbek. The lessons are `py-basics`, `py-print`, `py-comments`, `py-errors-read` and `py-sequence`, with 5–6 steps each. The old objective and summary blocks are not shown.
- **Player** (`src/features/learning/course-ui/LessonSteps.tsx`, `lesson-steps.css`). It shows:
  - one centred card;
  - a progress bar with "n/6";
  - one big "Davom etish" button, which stays disabled on a question until the right choice is picked;
  - "Orqaga" to go back a step.
  
  Questions:
  - A wrong pick turns red and shows "Unchalik emas". The learner tries again.
  - A right pick turns green and shows the reason.
  - The existing feedback sound plays.
  - Code and output choices use a monospace font.
  
  When the lesson is done, the learner sees "Dars tugadi!" with "Keyingi dars" and "O‘quv yo‘li".
- **Lesson page** (`src/features/learning/v2/PythonStudy.tsx`). A lesson with steps opens in the step player. In that mode the top bar keeps only the Journey link, sound and theme; the catalog, outline and previous/next links are hidden. One quiet link, "Batafsil mashqlar va kod", opens the old workspace: questions, ordering, debugging and the editor. Lessons without steps are unchanged.
- Finishing the steps marks the lesson as practised on this device, as the old practice flow did. There is no XP and no gems, and nothing is sent. Python is still never run or graded.

## Tests
- New: `test/learning-lesson-steps.unit.test.mjs`. It checks:
  - module 1 has steps and each lesson starts with an explanation;
  - there are 4–8 steps, each with Uzbek and English text, at most 220 characters;
  - every answer index is in range and choices are distinct.
- `e2e/learning-interactive.browser.mjs` now opens `py-basics` in step mode and checks:
  - the progress bar and "1/6";
  - "Davom etish" stays disabled until the right answer;
  - a wrong answer, then the right one.
  
  It then opens the old workspace with "Batafsil mashqlar va kod" and runs its existing checks. The performance sample "first_theory_visible" became "first_step_visible".

## Verification
| Check | Result |
| --- | --- |
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors, 13 baseline warnings |
| `npm run test:unit` | 364/364 (1 new) |
| `npm run build` | exit 0 |
| `node scripts/learning-demo/verify-profiles.mjs crafted` | pass (learning-v2, journey-polish, learning-interactive, refinement-performance) |

Screenshots (local evidence, not committed): `steps-read.png` (390 px), `steps-quiz-correct.png` (390 px), `steps-quiz-desktop.png` (1440 px).

## Modules 2–12 (founder approval, 11 December 2026)

After reviewing module 1 the founder approved the format for the rest of the course ("Ha, yoz").

- Every Python lesson except the 10 project lessons now has 4–6 steps:
  `steps-b.ts` (modules 2–3), `steps-c.ts` (modules 4–6) and `steps-d.ts` (modules 7–12), merged in
  `steps.ts`. 55 lessons in total. Project lessons keep their own project screen.
- Steps follow each lesson's published explanation, example and common mistake.
- Every code sample with a printed output, and every "Nima chiqadi?" question, was run with a local
  CPython 3.14 during authoring (218 samples, 0 mismatches). This was an authoring check only: the app
  still does not run or grade Python, and nothing is awarded for the steps.
- Error lines show the first part of the CPython message; newer versions may add a hint after it
  (for example "Did you mean: …").
- `test/learning-lesson-steps.unit.test.mjs` now checks every non-project lesson.

## Not done yet
- The original Cybersecurity course is not written yet; it will use this format.
- Not checked: Safari, Firefox, a real phone.
