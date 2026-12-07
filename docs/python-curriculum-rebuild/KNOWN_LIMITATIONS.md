# python-curriculum-rebuild — known limitations

## Scope

- **65 lessons, not 122.** The indicative 122-lesson structure was a quality target, not a quota. This
  pass ships 12 modules / 65 lessons, each with a learn section, a common-mistake note, a knowledge
  check and a tested coding challenge. Topics deliberately not covered yet (candidates for a later
  pass): file I/O, `with`, modules and imports of your own, `datetime`, `random` beyond the guessing
  game, recursion, `*args/**kwargs`, generators, dataclasses, unit testing, and a second debugging
  lesson per module.
- **Debug activity.** Debugging is covered by 9 "repair" knowledge-check items, the
  `py-errors-read` and `py-exceptions` lessons and every lesson's common-mistake note, but not every
  lesson has a dedicated Debug step and there is no separate Debug tab.
- **Explore activity.** Worked examples show their verified output; they are not yet a separate
  editable "Explore" runner. Learners run code in the Code tab.
- **Ordering inside guided practice.** "Ordering" (arrange the lines) items are not implemented;
  the four kinds are predict, complete, repair and choose.

## Progress and compatibility

- Progress remains the local list of practised lesson ids (`python-beginner-study-r1`). All 20 V1
  ids are unchanged, so existing progress stays valid. Because new lessons are inserted between V1
  lessons, **Resume** now points to the first unpractised lesson, which can be a new lesson that
  sits before a lesson the learner already practised. Nothing is reset or migrated.
- The counter on the course page now reads `n/65` instead of `n/20`.
- The published V1 release (`python-fundamentals-v1`), its server answer keys
  (`functions/src/learning/expanded/python.ts`) and the XP curriculum are untouched. The new lessons
  exist only in the formative study course; they are not part of any server-verified release.

## Runner and assessment

- Browser execution and public tests are **formative and client-reported**: 0 XP, 0 gems, no
  mastery, no receipts, nothing stored or sent. Trusted grading is not activated; no external
  execution provider is connected. Runner qualification gates are unchanged.
- Tests compare normalised stdout. Function checks (`after`) run extra Python after the program in
  the same namespace; a learner can still print the expected text without solving the task. This
  is acceptable for formative practice and must not be used for verified assessment.
- `input()` prompts are suppressed in test mode (as before), so expected outputs contain only
  `print` output.
- Per-run interpreter reset restores `sys.modules`, module attributes, `sys.path` and the recursion
  limit. It does not undo changes inside C-level module state, files written to the in-memory file
  system, or mutations of objects held by preloaded modules (for example appending to a list owned
  by a stdlib module). The Reset button (fresh sandbox) remains the full reset.
- The reference solution unlocks only after every code hint is opened; there is no "attempted at
  least once" signal from the runner to the editor.
- Every reference solution is executed in Pyodide in the unit suite; in the browser a representative
  sample of 8 lessons is executed through the real sandboxed runner (see FINAL_REPORT).

## Localization

- Content is bilingual (uz/en) through the existing `Words` pairs. The interface is Uzbek only; no
  language switcher was added. English strings are present for completeness and future use.
- Program output in challenges is mostly English text (for example `Total: 12`), because it is code
  output, not interface copy.

## Testing

- Verified on Windows with installed Chrome (Playwright, Chrome sandbox on, no video) and the local
  emulators only. No physical Android or iOS device was used; 390 px is a mobile viewport emulation.
