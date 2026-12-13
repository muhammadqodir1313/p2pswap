# Every course in the Crafted Journey

Date: 8 December 2026 · Task: `all-courses-journey`

## Request

After the old Journey designs were removed, the expanded courses (C++, networks and others) opened
on the plain V1 path page. The founder asked for them to open in the Crafted Journey too, and said
to decide everything without asking ("mendan hech narsa so‘rama … o‘zing yaxshi variant topib
bajaraver").

## Decisions taken without the founder

1. **All seven expanded paths open in the Crafted Journey**, through the existing `CourseJourney`
   adapter:
   - C++, Python, HTML va CSS, Interface design, SQL, Digital marketing and Computer networks.
   - Content, lesson ids, routes and server-verified progress are unchanged.
2. **Every module is on the map.** The SQL pilot showed only three modules as a map and the rest as
   a plain list. The list mode is removed: every module now draws as a path of nodes, which is one
   design for all courses.
3. **Catalog cards.**
   - The V2 catalog now has cards for C++, Interface design, SQL, Digital marketing and Computer
     networks. They replace the "Rejada" (planned) placeholders.
   - Python and HTML va CSS get no second card, because each already has a dedicated V2 course
     (the Python study course and the HTML va CSS pilot). Two cards with the same name would
     confuse learners.
   - Their expanded paths still open in the Crafted Journey from a direct link.
4. **Card label.** Each card shows a short subject label (for example "C++" or "Tarmoqlar")
   instead of repeating the course title.
5. **Node label.** Lessons with a code example are now labelled "Kod bilan dars" instead of the
   SQL-only "SQL kodi bilan dars".

## Change

- `journey-pilot/pilots.ts`: the config is built from `expandedTracks` (discipline and label), plus
  `catalogHidden` for Python and HTML va CSS.
- `CourseJourney.tsx`: list-mode code removed, generic code label.
- `CraftedJourney.tsx`: `JourneyUnit.mode` and `listNote` removed, and every unit draws the map.
  The adapters were updated to match.
- `course-ui.css`: the unused `.cu-unit-list` and `.cu-unit-link` styles were removed.
- `LearningV2.tsx`: catalog cards for every expanded course except the hidden ones.
- **Tests.**
  - The pilot unit test checks that every expanded path has a Journey.
  - The SQL Journey suite now:
    - expects 15 nodes and 10 connectors;
    - opens a later module from the map;
    - checks five catalog cards;
    - opens the six other courses, asserting their node counts and one current node.

## Verification

- `typecheck` passes.
- `lint` reports 0 errors. Its 13 warnings existed before this change.
- `test:unit`: 361 / 361 pass.
- `build` passes.
- Learning browser profiles on the isolated emulators all pass: `sql-pilot`, `crafted`, `polish`,
  `runner`, `mechanics` and `classroom`.
  - The first `sql-pilot` runs failed on two expectations from the three-module pilot: the
    "Rejada" (planned) list and three map modules at each width.
  - Both expectations now describe the new state: no planned list, five modules on the map.
  - The suite opens all six other courses and checks their node counts and one current node.

## Known limitations

- Without `VITE_LEARNING_V2`, the V1 path page stays as it was.
- The `expense-calculator` path is not an expanded track, so it keeps the V1 path page.
- No deploy. Production Firebase was not touched.
