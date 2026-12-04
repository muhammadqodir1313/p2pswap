# Ustaxona hisobotini tuzish / Build a workshop report

[v2-python-studio-report · track map](./../PYTHON_CURRICULUM_V2.md) · independent application · 85 min · prerequisite v2-python-studio-object

## O‘zbekcha

**Maqsad.** Noto‘g‘ri qatorlarni ajratadigan, bir xil kirish uchun bir xil hisobot qaytaradigan jarayon yarating.

Hisobot qayta ishlab chiqilishi uchun kirish matni, qabul qilish qoidasi va hisoblash bosqichi alohida bo‘ladi. Bitta yaroqsiz qator butun to‘plamni bekor qilishi shart emas. Rad etilgan qatorning tartib raqami va sababi tuzatishga yordam beradi.

**Yechilgan misol.** `A|2`, `B|x`, `A|3` dan A uchun 5 chiqadi; 2-qator miqdori o‘qilmagani uchun rad qilinadi. B ga nol yozish hisobotning ma’nosini o‘zgartiradi.

**Birga bajaramiz.** Bo‘sh ro‘yxat va bir xil matn ikki marta berilgan holatlar uchun siyosat belgilang. Bu topshiriqda har bir qator mustaqil kuzatuv.

**Bilimni tekshirish**

1. `Z|0`, `Z|-1`, `Z|2` dan necha qator qabul qilinadi?
2. Har ishga tushganda avvalgi jami saqlanib qolsa, bir xil kirishning ikkinchi hisobida nima buziladi?

**Mustaqil vazifa.** Qatorlar ro‘yxatini oladigan sof funksiya tuzing. Jami, yaroqli qatorlar soni va rad sabablari qaytsin. Disk, paket va tarmoqqa ehtiyoj yo‘q.

**Yangi vaziyatga ko‘chirish.** `A|0`, `A|0`, `X|?` kelganda qabul qilingan satrlar soni va jami miqdorni ajrating.

**Yakunlash.** Rad etilgan qatorning raqami va sababini saqlang. Qabul qilinganlar sonini jami miqdordan ajrating va takroriy hisobni tekshiring. Xatoni tuzatgach, qaysi qadam o‘zgarganini izohlang.

**Vaqt va murakkablik.** 85 daqiqa. Usulni mustaqil tanlash, chegaraviy holatni sinash va qarorni dalil bilan asoslash kerak.

**Vosita va taklif etilgan XP.** Jadvalni qog‘ozda tekshirish mumkin. Python kodini avtomatik baholash uchun ajratilgan interpretator kerak. Yo‘naltirilgan mashq va qayta urinish uchun 0 XP. Tasdiqlangan mustaqil ish uchun 3 XP, boshqa sharoitda alohida tasdiqlangan qo‘llash uchun bir marta 2 XP taklif etiladi.

## English

**Objective.** Create a repeatable batch transformation with a rejection log and tests.

A repeatable batch report separates parsing, validation and aggregation. One bad row can be quarantined without discarding valid measurements. Store a line number and a category so the data producer can repair it.

**Worked example.** Rows `A|2`, `B|x`, `A|3` yield A equal to 5 and a rejection on line 2. Inventing a zero for B changes what the report claims.

**Guided practice.** Define behaviour for empty input and repeated text. In this task each row is an independent observation.

**Knowledge checks**

1. How many rows qualify in `Z|0`, `Z|-1`, `Z|2` under a nonnegative-count contract?
2. What goes wrong on a second run if totals from the first invocation are retained?

**Independent challenge.** Build a pure function from an in-memory list to totals, valid-row count and rejection reasons. Demonstrate identical output on two independent runs.

**Transfer challenge.** For rows `A|0`, `A|0`, `X|?`, distinguish accepted-row count from aggregate quantity.

**Completion.** Report line number and cause for a rejected row, distinguish valid count from total, and verify two independent runs. After revision, explain the step that changed.

**Effort and difficulty.** The learner chooses the method and defends a decision under new constraints. 85 minutes includes practice and revision.

**Delivery and proposed XP.** Browser offers editing and bounded formative activities. Arbitrary Python needs an approved interpreter. Streams are synthetic in-memory data. Host files, network and packages are unnecessary. Guided practice, reading, retries and first-try correctness earn 0. A new verified independent artifact can earn 3 XP. A separate independent transfer can earn 2 XP once. No award is active for this draft.
