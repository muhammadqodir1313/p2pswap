# Jo‘natmalarni tekshirish / Reconcile a dispatch manifest

[v2-cpp-studio-manifest · track map](./../CPP_CURRICULUM_V2.md) · independent application · 85 min · prerequisite v2-cpp-studio-search

## O‘zbekcha

**Maqsad.** Yetkazilgan miqdorlarni kodlar bo‘yicha tekshirib, mos kelmagan mahsulotlarni chiziqli vaqt ichida toping.

Ikki ro‘yxatni solishtirganda tartib oldindan kafolatlanganmi, aniqlang. Bu mashqda kodlar takrorlanmaydi va ikkala ro‘yxat bir xil tartibda keladi. Farq kelgan miqdor minus kutilgan miqdor. Hisobot yetishmovchilikni musbat son bilan ko‘rsatsa, ishorani faqat ko‘rsatish paytida almashtiring.

**Yechilgan misol.** `A: kutilgan 6, kelgan 4` uchun farq −2, kamomad 2. `B: 3,5` uchun farq +2. Umumiy farq nol bo‘lsa ham ikkita yozuv mos kelmadi.

**Birga bajaramiz.** `[2,4,1]` va `[2,3,3]` ni satrma-satr taqqoslang. Qaysi satr hisobotga kirmaydi?

**Bilimni tekshirish**

1. Umumiy miqdorlar tengligi barcha yozuvlar mosligini isbotlaydimi? Qarshi misol keltiring.
2. Ro‘yxat uzunliklari farq qilsa, eng qisqasigacha yurish nimani yashiradi?

**Mustaqil vazifa.** Qator uzunligi va kod mosligini tekshiring. Mos bo‘lmagan kirishni tushunarli rad eting. Mos kirish uchun kamomad va ortiqchani alohida chiqaring; bo‘sh manifestni ham sinang.

**Yangi vaziyatga ko‘chirish.** Bir xil miqdorli A va B kodlarini ikkinchi ro‘yxatda almashtiring. Dastur natijasini va sababini tushuntiring.

**Yakunlash.** Uzunlik va kod tartibini tekshiring. Natijada kamomad va ortiqcha alohida ko‘rinsin. Bo‘sh kirishni sinang. Xatoni tuzatgach, qaysi qadam o‘zgarganini izohlang.

**Vaqt va murakkablik.** 85 daqiqa. Usulni mustaqil tanlash, chegaraviy holatni sinash va qarorni dalil bilan asoslash kerak.

**Vosita va taklif etilgan XP.** Kod kuzatuvini qog‘ozda bajarish mumkin. Mustaqil C++ dasturini avtomatik baholash uchun tasdiqlangan, ajratilgan kompilyator kerak. Yo‘naltirilgan mashq va qayta urinish uchun 0 XP. Tasdiqlangan mustaqil ish uchun 3 XP, boshqa sharoitda alohida tasdiqlangan qo‘llash uchun bir marta 2 XP taklif etiladi.

## English

**Objective.** Build an independent validator for requested and delivered quantities and explain its complexity.

Reconciliation compares two records describing the same item. Here item codes are unique and both lists share order. Define the signed difference as delivered minus expected. Keep that convention throughout the calculation and convert only when displaying a shortage.

**Worked example.** For A, expecting 6 and receiving 4 gives −2. For B, expecting 3 and receiving 5 gives +2. The total difference is zero even though two items disagree.

**Guided practice.** Trace expected `[2,4,1]` and delivered `[2,3,3]`. Which row is omitted from a discrepancies-only report?

**Knowledge checks**

1. Does equality of totals establish per-item agreement? Supply a counterexample.
2. What discrepancy would silently stopping at the shorter list conceal?

**Independent challenge.** Build a validator with length and code checks. Report shortages and surpluses separately. Include an empty valid manifest and one invalid order.

**Transfer challenge.** Swap two equal-quantity items A and B in the second manifest. Justify the validator’s outcome.

**Completion.** Validate lengths and keys, distinguish shortages from surpluses, and handle an empty input. After revision, explain the step that changed.

**Effort and difficulty.** The learner chooses the method and defends a decision under new constraints. 85 minutes includes practice and revision.

**Delivery and proposed XP.** Paper traces and structured responses work locally. Monaco edits C++ text. Verifying arbitrary submitted C++ requires a separately approved isolated compiler/test service. Guided practice, reading, retries and first-try correctness earn 0. A new verified independent artifact can earn 3 XP. A separate independent transfer can earn 2 XP once. No award is active for this draft.
