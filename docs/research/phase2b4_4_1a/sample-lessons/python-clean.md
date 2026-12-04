# Satrni tozalash / Normalise a text record

[v2-python-studio-clean · track map](./../PYTHON_CURRICULUM_V2.md) · concept · 35 min · prerequisite v2-py-project

## O‘zbekcha

**Maqsad.** Identifikatorning boshidagi nollarni saqlang va alohida maydondagi miqdorni songa aylantiring.

Jadvaldagi barcha raqamga o‘xshagan qiymatlar son emas. Mahsulot kodi `007` yozuvni bildiradi. Miqdor `007` esa yetti dona bo‘lishi mumkin. Maydonning vazifasi turini belgilaydi. Bo‘sh joyni satr chetlaridan olib tashlash ichki belgilarni saqlab qoladi.

**Yechilgan misol.** `' 004 | 12 '` ni `|` bo‘yicha ajratib, bo‘laklar chetini tozalang. Natija kod `'004'`, son `12`. Ikkalasini ham songa aylantirsangiz, dastlabki kod yo‘qoladi.

**Birga bajaramiz.** `' 08 | 0 '` uchun qiymat va turini ikkita ustunda yozing. Nol bilan bo‘sh satrni qiyoslang.

**Bilimni tekshirish**

1. Qaysi ikkita kodni songa aylantirish bitta qiymatga olib keladi: `05`, `5`, `50`?
2. Bo‘sh miqdorni avtomatik nol qilish qanday noto‘g‘ri xulosa beradi?

**Mustaqil vazifa.** Kod bo‘sh bo‘lmasin, miqdor manfiy bo‘lmagan butun son bo‘lsin. Ikki ajratuvchili yozuvni rad eting va sababini saqlang.

**Yangi vaziyatga ko‘chirish.** `00|00` va `00|` ni alohida sinang. Nega javoblar bir xil bo‘lmasligini izohlang.

**Yakunlash.** Yaroqli nol, bo‘sh maydon va ortiqcha ajratkich uchun qiymat yoki rad sababini ko‘rsating. Xatoni tuzatgach, qaysi qadam o‘zgarganini izohlang.

**Vaqt va murakkablik.** 35 daqiqa. Bitta tushuncha va qarama-qarshi misolni mustaqil ajratish talab etiladi.

**Vosita va taklif etilgan XP.** Jadvalni qog‘ozda tekshirish mumkin. Python kodini avtomatik baholash uchun ajratilgan interpretator kerak. Yo‘naltirilgan mashq va qayta urinish uchun 0 XP. Tasdiqlangan mustaqil ish uchun 3 XP, boshqa sharoitda alohida tasdiqlangan qo‘llash uchun bir marta 2 XP taklif etiladi.

## English

**Objective.** Preserve leading zeroes in identifiers while parsing a numeric count.

Represent a value according to its role. An identifier such as `007` may need every character for a lookup. A count may legitimately become the integer 7. Trimming surrounding whitespace preserves interior characters.

**Worked example.** Split `' 004 | 12 '` at the bar and trim each field. Keep `'004'` as text and parse the count as 12. Converting both fields to integers would destroy information.

**Guided practice.** Give values and types for `' 08 | 0 '`. Contrast a zero count with a missing count.

**Knowledge checks**

1. Which two of `05`, `5`, `50` collapse if converted to integers?
2. What claim about the measurement would silently replacing an empty count with zero make?

**Independent challenge.** Specify a parser for a nonempty code and nonnegative integer quantity. Reject an extra separator and preserve the reason.

**Transfer challenge.** Compare records `00|00` and `00|`. Explain why a parser must handle them differently.

**Completion.** Show values or rejection reasons for a valid zero, a blank field and an extra separator. After revision, explain the step that changed.

**Effort and difficulty.** Reasoning about a single distinction precedes implementation. 35 minutes includes practice and revision.

**Delivery and proposed XP.** Browser offers editing and bounded formative activities. Arbitrary Python needs an approved interpreter. Streams are synthetic in-memory data. Host files, network and packages are unnecessary. Guided practice, reading, retries and first-try correctness earn 0. A new verified independent artifact can earn 3 XP. A separate independent transfer can earn 2 XP once. No award is active for this draft.
