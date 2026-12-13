# Yozuvlar nega ko‘paydi / Join multiplicity

[v2-sql-studio-join · track map](./../SQL_CURRICULUM_V2.md) · guided lab · 55 min · prerequisite v2-sql-studio-null

## O‘zbekcha

**Maqsad.** Bog‘lashdan oldin natijadagi bitta qator nimani anglatishini va qaysi mijozga buyurtma mos kelmasligini oldindan ayting.

Bog‘lashdan avval bir qator nimani ifodalashini belgilang. Bir mijozga bir nechta buyurtma tegishli bo‘lsa, bog‘langan natijada mijoz takrorlanishi tabiiy. `LEFT JOIN` chap tomondagi mijozni buyurtmasiz ham saqlaydi.

**Yechilgan misol.** Mijozlar A va B. Buyurtmalar A1 va A2 ikkalasi A ga tegishli. Chapdan bog‘lashda uch qator bor: A/A1, A/A2, B/NULL. B guruhida `COUNT(*)` bir, `COUNT(order_id)` nol.

**Birga bajaramiz.** B ga B1 qo‘shing. Natija satrlari soni nima uchun o‘zgarmasligi mumkinligini chizing.

**Bilimni tekshirish**

1. A da uch buyurtma, B va C da yo‘q. `LEFT JOIN` nechta qator beradi?
2. Mijozlar sonini bilish uchun bog‘langan barcha satrlarni sanash nega xato?

**Mustaqil vazifa.** Bo‘sh buyurtmali mijozlar ham ko‘rinadigan hisobot yozing. Mijoz bo‘yicha guruhlang va mos buyurtma kalitlarini sanang. Qator tartibini shart sifatida belgilasangiz, `ORDER BY`ni yozing.

**Yangi vaziyatga ko‘chirish.** D da bitta buyurtma, E da yo‘q. Barcha buyurtmalar jadvali butunlay bo‘shatilsa, chap bog‘lashda natija qanday o‘zgaradi?

**Yakunlash.** Qo‘lda chizilgan natijani so‘rov bilan solishtiring. Mos yozuvi yo‘q mijoz hisobotda qolsin va uning sanoq ustuni to‘g‘ri bo‘lsin. Xatoni tuzatgach, qaysi qadam o‘zgarganini izohlang.

**Vaqt va murakkablik.** 55 daqiqa. Bir nechta qadamni birlashtirish va xatoning qayerdan kelganini aniqlash kerak.

**Vosita va taklif etilgan XP.** Yangi jadvallarni avval qog‘ozda tekshiring. Mahalliy o‘quv muhiti faqat books va loans jadvallarida cheklangan o‘qish so‘rovlarini bajaradi. Yo‘naltirilgan mashq va qayta urinish uchun 0 XP. Tasdiqlangan mustaqil ish uchun 3 XP, boshqa sharoitda alohida tasdiqlangan qo‘llash uchun bir marta 2 XP taklif etiladi.

## English

**Objective.** Predict output grain and identify unmatched rows before a join.

State the grain of each input first. One customer can match several orders, so a joined customer value can legitimately repeat. A left join also retains a customer with no order by supplying NULL values on the right.

**Worked example.** Customers A and B join to orders A1 and A2, both for A. The left join yields A/A1, A/A2 and B/NULL. In group B, counting rows gives one and counting non-null order IDs gives zero.

**Guided practice.** Add order B1. Draw the new rows and explain why the total joined-row count can stay the same.

**Knowledge checks**

1. A has three orders and B and C have none. How many left-joined rows result?
2. Why does counting all joined rows misstate the customer population?

**Independent challenge.** Write a grouped report retaining zero-order customers. Count matched order keys and give an explicit ordering if output order matters.

**Transfer challenge.** D has one order and E has none. If the right-hand table becomes empty, how does the left-join result change?

**Completion.** Predict result grain and unmatched customers, compare with the query, and retain the zero-order group with its correct count. After revision, explain the step that changed.

**Effort and difficulty.** The learner coordinates several steps and diagnoses a common failure. 55 minutes includes practice and revision.

**Delivery and proposed XP.** Current read-only parser targets books/loans only. New datasets, unsupported joins or CTEs use paper traces until an approved adapter exists. DML, DDL, writable transactions and query plans require future isolation. Guided practice, reading, retries and first-try correctness earn 0. A new verified independent artifact can earn 3 XP. A separate independent transfer can earn 2 XP once. No award is active for this draft.
