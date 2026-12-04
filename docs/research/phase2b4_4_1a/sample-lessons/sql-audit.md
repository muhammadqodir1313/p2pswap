# Hisobotdagi yo‘qolgan yozuvlar / Audit a coverage report

[v2-sql-studio-audit · track map](./../SQL_CURRICULUM_V2.md) · independent application · 85 min · prerequisite v2-sql-studio-index

## O‘zbekcha

**Maqsad.** Hodisasiz mijoz va guruhlarni ham maxrajga kiritgan tahliliy hisobotni tekshiring.

Qamrov hisobotida maxraj voqea qaydlaridan kattaroq bo‘lishi mumkin. Barcha taklif qilingan guruhlar asosiy jadvalda, tashriflar esa alohida qaydlarda turadi. Bir guruhda o‘nta tashrif bo‘lsa ham, qamrov hisobida u bitta qatnashgan guruhdir.

**Yechilgan misol.** Taklif etilgan guruhlar K,L,M,N. Tashriflar K,K,N. Qatnashgan guruhlar 2, qamrov 2/4. Qatorlarni to‘g‘ridan-to‘g‘ri bo‘lish 3/4 beradi va boshqa narsani o‘lchaydi.

**Birga bajaramiz.** N ga yana bitta tashrif qo‘shing. Qamrov va tashriflar sonini alohida yangilang.

**Bilimni tekshirish**

1. Taklif jadvali bo‘sh bo‘lsa, qamrovni avtomatik 100% deb yozish mumkinmi? Izoh bering.
2. Faqat tashrif jadvalidan boshlangan hisobot qaysi guruhlarni yo‘qotadi?

**Mustaqil vazifa.** Beshta taklif qilingan guruh uchun sun’iy ma’lumot tuzing. Takroriy va noma’lum guruhdan tashrif kiriting. Mos kelmagan hodisalarni alohida sanang va qamrovni tushuntiring.

**Yangi vaziyatga ko‘chirish.** Taklif jadvaliga yangi guruh qo‘shildi, tashriflar o‘zgarmadi. Misoldagi qamrovni qayta hisoblang.

**Yakunlash.** Takroriy hodisa, mos kelmagan kod va bo‘sh maxrajga alohida munosabat bildiring. Har bir birlik qayerdan kelganini ko‘rsating. Xatoni tuzatgach, qaysi qadam o‘zgarganini izohlang.

**Vaqt va murakkablik.** 85 daqiqa. Usulni mustaqil tanlash, chegaraviy holatni sinash va qarorni dalil bilan asoslash kerak.

**Vosita va taklif etilgan XP.** Yangi jadvallarni avval qog‘ozda tekshiring. Mahalliy o‘quv muhiti faqat books va loans jadvallarida cheklangan o‘qish so‘rovlarini bajaradi. Yo‘naltirilgan mashq va qayta urinish uchun 0 XP. Tasdiqlangan mustaqil ish uchun 3 XP, boshqa sharoitda alohida tasdiqlangan qo‘llash uchun bir marta 2 XP taklif etiladi.

## English

**Objective.** Deliver an analysis whose denominator includes customers with zero activity.

A coverage denominator may be larger than the event log. Keep an invitation roster and attendance events separately. Ten visits from one group still represent one participating group when the metric is group coverage.

**Worked example.** Invited groups K,L,M,N generate visits K,K,N. Two groups attended, so coverage is 2/4. Counting events instead produces 3/4 and measures something else.

**Guided practice.** Add a second N visit. Update event count and coverage independently.

**Knowledge checks**

1. If the roster is empty, can the report declare 100% coverage? Explain.
2. Which groups vanish if the report starts solely from visits?

**Independent challenge.** Build a five-group synthetic roster with repeated events and one unrecognised group. Separate unmatched events and justify the coverage denominator.

**Transfer challenge.** Add a new invited group to the worked example with no new visits. Recalculate coverage.

**Completion.** Handle repeated events, unmatched codes and an empty denominator. Reconcile every unit against its source population. After revision, explain the step that changed.

**Effort and difficulty.** The learner chooses the method and defends a decision under new constraints. 85 minutes includes practice and revision.

**Delivery and proposed XP.** Current read-only parser targets books/loans only. New datasets, unsupported joins or CTEs use paper traces until an approved adapter exists. DML, DDL, writable transactions and query plans require future isolation. Guided practice, reading, retries and first-try correctness earn 0. A new verified independent artifact can earn 3 XP. A separate independent transfer can earn 2 XP once. No award is active for this draft.
