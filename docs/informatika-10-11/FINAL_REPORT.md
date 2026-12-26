# Informatika 10–11: lesson sequence with labs

26 December 2026. Requested by the founder for school teachers who follow the grade 10–11 informatics textbook.

`informatika-10-11.html` is one file. It opens from disk in a browser, needs no internet and no account. It is not part of the PeerSwap app.

## What is in it

- 19 chapters in the textbook's order, split into 60 lessons of 45 minutes.
- Each lesson has five steps: opening question (5 min), explanation (12), practice (15), quiz (8), homework (5).
- 19 labs, one per chapter. Chapter 19 (JavaScript) uses its lab in all five lessons. Lab tasks check themselves.
- 126 quiz questions with explanations.
- A printable lesson plan table and a printable handout for each lesson.
- "Katta ekran" enlarges everything for a projector. Left and right arrow keys change the step.

## Source and build

Sources are in `src/`: `d1–d3.js` hold the lessons, `l1–l3.js` the labs, `core.js` and `app.js` the page.

```
node build.mjs
node --test test.mjs
```

## Verification

- `test.mjs`: 15 of 15 pass (lesson completeness and the logic behind the labs).
- Chrome, at 1366 and 390 px: all 60 lessons and 5 steps opened with no page errors and no sideways scroll.
- Every lab task was solved through the interface at both widths. Unsolved JavaScript exercises correctly report 0 done.
- axe (WCAG 2.1 A and AA) found no violations on the lab lesson of each chapter or on the home page.

## Known limitations

- Only the textbook's table of contents was available. The texts, examples and lesson split are our own, so terms and emphasis may differ from the book.
- No teacher has reviewed the lessons yet, and no class has used them.
- Tested in Chrome only, not on a school computer. An old browser (before about 2021) may not run it.
- Progress is stored in the browser of one computer. There is no login, class list or grade book.
- The spreadsheet lab supports only common functions (SUM, AVERAGE, MIN, MAX, COUNT, IF, AND, OR, ROUND, COUNTIF, SUMIF, VLOOKUP).
- The mail merge lab uses a simplified conditional field, not Word's own syntax.
- The JavaScript lab stops endless loops only when the loop body is written in braces.
