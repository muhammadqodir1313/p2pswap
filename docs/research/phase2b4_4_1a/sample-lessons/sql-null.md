# Nol va noma’lum qiymat / Zero and missing values

[v2-sql-studio-null · track map](./../SQL_CURRICULUM_V2.md) · concept · 35 min · prerequisite v2-sql-analysis-project

## O‘zbekcha

**Maqsad.** Yo‘q qiymat va o‘lchangan nolning sanoq va o‘rtachaga turlicha ta’sirini ko‘rsating.

NULL qiymat o‘lchanmagan yoki ma’lum emasligini bildiradi. Nol esa ma’lum o‘lchovdir. `COUNT(*)` qatorlar sonini, `COUNT(score)` qiymati mavjud ballar sonini sanaydi. Hisobotda maxrajni tanlash mazmunni o‘zgartiradi.

**Yechilgan misol.** `[0, 8, NULL, 4]` to‘rtta satr va uchta o‘lchovdan iborat. O‘lchanganlar o‘rtachasi `(0+8+4)/3=4`. Yo‘q qiymatni nolga almashtirish maxrajni to‘rtga chiqaradi.

**Birga bajaramiz.** `[NULL,0,6]` ni satr, o‘lchov va yig‘indi bo‘yicha ajrating. Har bir son qaysi savolga javob beradi?

**Bilimni tekshirish**

1. `[NULL,NULL]` uchun `COUNT(score)` va `AVG(score)` qanday chiqadi?
2. Yo‘q qiymatlarni ajratish uchun `= NULL` ishlaydimi? Predikat yozing.

**Mustaqil vazifa.** To‘rt qatorli o‘z jadvalingizda nol va NULL bo‘lsin. Hisobotda barcha qatorlar, o‘lchanganlar va o‘lchanganlar o‘rtachasini ajrating.

**Yangi vaziyatga ko‘chirish.** Qiymatlar NULL, 0, 9. Yana bitta NULL qo‘shildi. Qaysi sanoq o‘zgardi, o‘rtacha nima bo‘ldi?

**Yakunlash.** Qatorlar va kuzatuvlar sonini ajrating, barcha ballari NULL bo‘lgan holatni ham hisobga oling. Xatoni tuzatgach, qaysi qadam o‘zgarganini izohlang.

**Vaqt va murakkablik.** 35 daqiqa. Bitta tushuncha va qarama-qarshi misolni mustaqil ajratish talab etiladi.

**Vosita va taklif etilgan XP.** Yangi jadvallarni avval qog‘ozda tekshiring. Mahalliy o‘quv muhiti faqat books va loans jadvallarida cheklangan o‘qish so‘rovlarini bajaradi. Yo‘naltirilgan mashq va qayta urinish uchun 0 XP. Tasdiqlangan mustaqil ish uchun 3 XP, boshqa sharoitda alohida tasdiqlangan qo‘llash uchun bir marta 2 XP taklif etiladi.

## English

**Objective.** Distinguish a missing measurement from a measured zero in counts and means.

NULL represents a missing or unknown value, while zero is an observed value. `COUNT(*)` counts rows and `COUNT(score)` counts non-null scores. A denominator should match the population the question actually describes.

**Worked example.** For `[0, 8, NULL, 4]`, there are four rows and three observations. The observed mean is 4. Imputing zero changes the denominator to four and answers a different question.

**Guided practice.** Trace row count, observed count and sum for `[NULL,0,6]`. Name the question each number answers.

**Knowledge checks**

1. What do `COUNT(score)` and `AVG(score)` return for two missing scores?
2. Does `= NULL` select missing measurements? Write the predicate.

**Independent challenge.** Design a four-row fixture including a zero and a NULL. Write a report showing total rows, observations and observed mean.

**Transfer challenge.** Add one NULL to values NULL, 0, 9. Which count changes and what happens to the observed mean?

**Completion.** Show both counts and the all-null mean. Explain which denominator answers the original question. After revision, explain the step that changed.

**Effort and difficulty.** Reasoning about a single distinction precedes implementation. 35 minutes includes practice and revision.

**Delivery and proposed XP.** Current read-only parser targets books/loans only. New datasets, unsupported joins or CTEs use paper traces until an approved adapter exists. DML, DDL, writable transactions and query plans require future isolation. Guided practice, reading, retries and first-try correctness earn 0. A new verified independent artifact can earn 3 XP. A separate independent transfer can earn 2 XP once. No award is active for this draft.
