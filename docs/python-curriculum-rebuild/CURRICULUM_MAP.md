# Python Beginner — curriculum map

Generated from `src/features/learning/content/python-course/course.ts`. `V1` marks the 20 lessons shared with the published release `python-fundamentals-v1` (ids, text and answer keys unchanged).

## 1. Python fundamentals — Python asoslari (`py-start`)

Understand how a program runs and how to read an error.

| # | Lesson id | Title (en / uz) | Source | Practice | Tests (fn checks) | Requires |
|---|---|---|---|---|---|---|
| 1 | `py-basics` | What Python does / Python qanday ishlaydi? | V1 | predict, predict | 1 |  |
| 2 | `py-print` | Print and basic syntax / Print va asosiy yozuv qoidalari | V1 | repair, choose | 1 |  |
| 3 | `py-comments` | Comments and readable code / Izohlar va o‘qiladigan kod | new | predict, choose | 1 | `py-print` |
| 4 | `py-errors-read` | Reading error messages / Xato xabarini o‘qish | new | choose, repair | 1 | `py-print` |
| 5 | `py-sequence` | Print options: sep and end / print parametrlari: sep va end | new | predict, complete | 2 | `py-print` |

## 2. Variables and data types — O‘zgaruvchilar va ma’lumot turlari (`py-data`)

Store, read and convert values to the right type.

| # | Lesson id | Title (en / uz) | Source | Practice | Tests (fn checks) | Requires |
|---|---|---|---|---|---|---|
| 6 | `py-variables` | Variables and reassignment / O‘zgaruvchilar va qayta tayinlash | V1 | predict, predict | 1 |  |
| 7 | `py-names` | Naming variables / O‘zgaruvchilarga nom berish | new | choose, predict | 1 | `py-variables` |
| 8 | `py-types` | Basic data types / Asosiy qiymat turlari | V1 | choose, choose | 1 |  |
| 9 | `py-input` | Receiving user input / Input orqali ma’lumot o‘qish | V1 | complete | 3 |  |
| 10 | `py-convert` | Type conversion / Matnni songa aylantirish | V1 | repair | 3 |  |
| 11 | `py-float` | Decimals and rounding / Kasr sonlar va yaxlitlash | new | predict, choose | 3 | `py-types`, `py-convert` |

## 3. Operators and expressions — Operatorlar va ifodalar (`py-operators`)

Calculate and print formatted results.

| # | Lesson id | Title (en / uz) | Source | Practice | Tests (fn checks) | Requires |
|---|---|---|---|---|---|---|
| 12 | `py-arithmetic` | Arithmetic operations / Arifmetik ifodalar | V1 | predict | 3 |  |
| 13 | `py-precedence` | Order of operations / Amallar tartibi | new | predict, predict | 3 | `py-arithmetic` |
| 14 | `py-assign-ops` | Augmented assignment: += and -= / Qisqa tayinlash: += va -= | new | predict, complete | 2 | `py-variables`, `py-arithmetic` |
| 15 | `py-format` | Strings and formatting / Matn va f-string | V1 | predict | 3 |  |
| 16 | `py-math` | The math module / math moduli | new | predict, choose | 3 | `py-float` |

## 4. Conditions — Shartlar (`py-decisions-module`)

Write code that decides by rules.

| # | Lesson id | Title (en / uz) | Source | Practice | Tests (fn checks) | Requires |
|---|---|---|---|---|---|---|
| 17 | `py-compare` | Comparisons / Sonlarni taqqoslash | V1 | complete | 3 |  |
| 18 | `py-boolean` | Boolean expressions / Mantiqiy ifodalar | V1 | predict | 4 |  |
| 19 | `py-branch` | If, elif, and else / If, elif va else bloklari | V1 | predict | 4 |  |
| 20 | `py-nested` | Nested conditions / Ichma-ich shartlar | new | predict, choose | 3 | `py-branch` |
| 21 | `py-grade-rules` | Decisions over ranges / Oraliqlar bo‘yicha qaror | new | predict, repair | 7 | `py-branch`, `py-nested` |
| 22 | `py-decisions` | Practical decision-making / Amaliy qaror va chegaralar | V1 | repair | 3 |  |

## 5. Loops — Sikllar (`py-loops`)

Repeat work, accumulate and stop when needed.

| # | Lesson id | Title (en / uz) | Source | Practice | Tests (fn checks) | Requires |
|---|---|---|---|---|---|---|
| 23 | `py-for` | For loops / For va range | V1 | predict | 3 |  |
| 24 | `py-range` | range: start, stop and step / range: boshlanish, to‘xtash, qadam | new | predict, complete | 3 | `py-for` |
| 25 | `py-while` | While loops / While va holat yangilanishi | V1 | repair | 2 |  |
| 26 | `py-accumulate` | Totals and counters / Yig‘indi va hisoblagich | new | predict, predict | 3 | `py-for`, `py-assign-ops` |
| 27 | `py-break` | break and continue / break va continue | new | predict, choose | 3 | `py-while` |
| 28 | `py-nested-loops` | Nested loops / Ichma-ich sikllar | new | predict, predict | 2 | `py-range`, `py-sequence` |
| 29 | `py-guess` | Project: number guessing game / Loyiha: son topish o‘yini | new · project | predict | 3 | `py-break`, `py-accumulate`, `py-branch` |

## 6. Strings — Satrlar (`py-text`)

Slice, clean and split text.

| # | Lesson id | Title (en / uz) | Source | Practice | Tests (fn checks) | Requires |
|---|---|---|---|---|---|---|
| 30 | `py-strings` | Strings: indexing and length / Satrlar: indeks va uzunlik | new | predict, choose | 3 | `py-types`, `py-for` |
| 31 | `py-slices` | Slicing / Kesmalar (slicing) | new | predict, predict | 3 | `py-strings` |
| 32 | `py-string-methods` | String methods / Satr metodlari | new | predict, complete | 3 | `py-strings` |
| 33 | `py-split-join` | split and join / split va join | new | predict, predict | 3 | `py-string-methods`, `py-for` |
| 34 | `py-string-loop` | Looping over a string / Satr bo‘ylab sikl | new | predict, choose | 4 | `py-strings`, `py-accumulate` |

## 7. Lists and tuples — Ro‘yxatlar va kortejlar (`py-collections`)

Store and process sequences of data.

| # | Lesson id | Title (en / uz) | Source | Practice | Tests (fn checks) | Requires |
|---|---|---|---|---|---|---|
| 35 | `py-lists` | Lists and indexing / Ro‘yxatlar va indekslar | V1 | complete | 2 |  |
| 36 | `py-list-methods` | List methods / Ro‘yxat metodlari | new | predict, choose | 3 | `py-lists` |
| 37 | `py-list-loop` | Analysing a list with a loop / Ro‘yxatni sikl bilan tahlil qilish | new | predict, repair | 3 | `py-list-methods`, `py-accumulate`, `py-split-join` |
| 38 | `py-tuples` | Tuples / Kortejlar (tuple) | new | predict, choose | 2 (2) | `py-lists` |
| 39 | `py-comprehension` | List comprehensions / Ro‘yxat yig‘ish ifodasi | new | predict, complete | 3 | `py-list-loop` |
| 40 | `proj-quiz` | Project: quiz application / Loyiha: viktorina dasturi | new · project | choose | 2 | `py-tuples`, `py-string-methods`, `py-accumulate` |

## 8. Dictionaries and sets — Lug‘atlar va to‘plamlar (`py-mappings`)

Look data up by key and count it.

| # | Lesson id | Title (en / uz) | Source | Practice | Tests (fn checks) | Requires |
|---|---|---|---|---|---|---|
| 41 | `py-dictionaries` | Dictionaries / Lug‘atlar va kalitlar | V1 | predict | 3 |  |
| 42 | `py-dict-loop` | Looping over and updating dictionaries / Lug‘at bo‘ylab sikl va yangilash | new | predict, choose | 2 | `py-dictionaries`, `py-for` |
| 43 | `py-counting` | Counting with a dictionary / Lug‘at bilan sanash | new | predict, repair | 3 | `py-dict-loop`, `py-split-join` |
| 44 | `py-sets` | Sets / To‘plamlar (set) | new | predict, choose | 2 | `py-lists`, `py-dictionaries` |
| 45 | `proj-expenses` | Project: personal expense tracker / Loyiha: shaxsiy xarajatlar hisobi | new · project | choose | 3 | `py-counting`, `py-break` |
| 46 | `proj-words` | Project: word frequency analyzer / Loyiha: so‘z chastotasi tahlilchisi | new · project | choose | 3 | `py-counting`, `py-string-methods`, `py-tuples` |

## 9. Functions — Funksiyalar (`py-building`)

Split code into reusable, testable parts.

| # | Lesson id | Title (en / uz) | Source | Practice | Tests (fn checks) | Requires |
|---|---|---|---|---|---|---|
| 47 | `py-functions` | Defining functions / Funksiyani ta’riflash | V1 | complete | 2 (1) |  |
| 48 | `py-returns` | Parameters and return values / Parametrlar va return | V1 | repair | 3 (3) |  |
| 49 | `py-params` | Default and keyword arguments / Standart va nomli argumentlar | new | predict, choose | 3 (3) | `py-returns` |
| 50 | `py-scope` | Scope: local and global / Ko‘rinish sohasi: lokal va global | new | choose, predict | 2 (1) | `py-returns` |
| 51 | `py-combine` | Combining functions and collections / Funksiyalarni ro‘yxatlar bilan ishlatish | V1 | predict | 3 (3) |  |
| 52 | `proj-temperature` | Project: temperature converter / Loyiha: harorat konvertori | new · project | choose | 5 (1) | `py-returns`, `py-format`, `py-precedence` |
| 53 | `proj-grades` | Project: student grade analyzer / Loyiha: baholar tahlilchisi | new · project | choose | 3 (1) | `py-grade-rules`, `py-list-loop`, `py-params` |

## 10. Error handling — Xatolarni boshqarish (`py-errors`)

Write programs that survive bad input.

| # | Lesson id | Title (en / uz) | Source | Practice | Tests (fn checks) | Requires |
|---|---|---|---|---|---|---|
| 54 | `py-exceptions` | try and except / try va except | new | predict, choose | 3 | `py-convert`, `py-errors-read` |
| 55 | `py-validate-input` | Asking again until input is valid / Kiritishni qayta so‘rash | new | predict, choose | 3 | `py-exceptions`, `py-break` |
| 56 | `py-raise` | Raising errors / Xato ko‘tarish: raise | new | predict, complete | 3 (3) | `py-exceptions`, `py-functions` |
| 57 | `proj-basket` | Project: shopping basket calculator / Loyiha: xarid savatchasi | new · project | choose | 3 | `py-dict-loop`, `py-break`, `py-exceptions` |

## 11. Object-oriented programming — Obyektga yo‘naltirilgan dasturlash (`py-objects`)

Bundle data and behaviour into classes.

| # | Lesson id | Title (en / uz) | Source | Practice | Tests (fn checks) | Requires |
|---|---|---|---|---|---|---|
| 58 | `py-classes` | Classes and objects / Klass va obyekt | new | predict, complete | 2 (2) | `py-functions`, `py-dictionaries` |
| 59 | `py-methods` | Methods and state / Metodlar va holat | new | predict, choose | 2 (2) | `py-classes` |
| 60 | `py-objects-list` | A list of objects / Obyektlar ro‘yxati | new | predict, choose | 2 (2) | `py-methods`, `py-list-loop` |
| 61 | `py-inheritance` | Inheritance / Meros olish | new | predict, predict | 2 (2) | `py-methods` |
| 62 | `proj-contacts` | Project: contact manager / Loyiha: kontaktlar boshqaruvchisi | new · project | choose | 3 | `py-methods`, `py-dict-loop` |
| 63 | `proj-inventory` | Project: inventory management simulation / Loyiha: ombor boshqaruvi simulyatsiyasi | new · project | choose | 3 (1) | `py-raise`, `py-methods` |

## 12. Capstone projects — Yakuniy loyihalar (`py-projects`)

Combine everything in complete programs.

| # | Lesson id | Title (en / uz) | Source | Practice | Tests (fn checks) | Requires |
|---|---|---|---|---|---|---|
| 64 | `py-project` | Mini-project: a book loan report / Mini-loyiha: kitob qarzlari hisoboti | V1 | choose | 3 (3) |  |
| 65 | `proj-hotel` | Project: hotel booking simulation / Loyiha: mehmonxona bron qilish simulyatsiyasi | new · project | choose | 2 | `py-inheritance`, `proj-inventory` |

## Totals

- Modules: 12
- Lessons: 65 (20 V1 + 45 new, of which 10 projects)
- Coding challenges: 65
- Public test cases: 174 (30 function checks)
- Knowledge-check items: predict 52, repair 9, choose 32, complete 11
- Estimated study time: 698 minutes

