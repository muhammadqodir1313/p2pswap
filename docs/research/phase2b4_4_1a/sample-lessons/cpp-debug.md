# Xatoni toraytirish / Minimise a failing case

[v2-cpp-studio-debug · track map](./../CPP_CURRICULUM_V2.md) · guided lab · 55 min · prerequisite v2-cpp-studio-contract

## O‘zbekcha

**Maqsad.** Bir element va bo‘sh vektor yordamida sikl chegarasidagi xatoni kichraytiring va tuzating.

Xatoni tuzatishni eng kichik misoldan boshlang. Sikl chegarasi elementlar soni bilan oxirgi indeksni chalkashtirganda, bitta element ham yetadi. Chegaradan tashqari o‘qish C++ da aniqlanmagan xatti-harakatdir. Tasodifiy natijani to‘g‘ri deb qabul qilib bo‘lmaydi.

**Yechilgan misol.** `[8,2]` uchun `i < size()` qiymatlari 0 va 1. `i <= size()` uchinchi marta 2 ni ham ishlatadi. Izlash jadvalida 2 yoniga “element yo‘q” deb yozing.

**Birga bajaramiz.** `[5]` uchun ikkala chegarani kuzating. Bo‘sh vektor bo‘lsa, birinchi tekshiruv qanday chiqadi?

**Bilimni tekshirish**

1. Bir elementli vektor uchun qaysi indeks birinchi noqonuniy o‘qish bo‘ladi?
2. `i < size()-1` bo‘sh vektorda nega xavfli va oddiy holatda nimani tashlab ketadi?

**Mustaqil vazifa.** Manfiy sonlar sonini sanaydigan funksiyani yozing. Bo‘sh, bitta manfiy va aralash ro‘yxat uchun oldindan natija yozing; keyin siklni tuzating.

**Yangi vaziyatga ko‘chirish.** `[0,-1,-1]` bo‘yicha nol elementlarni sanang. Oxirgi elementni nolga almashtirganda qanday o‘zgarishini oldindan ayting.

**Yakunlash.** Eng kichik buziladigan misol, chegaraviy indeks va tuzatishdan keyingi uchta test natijasini yozing. Xatoni tuzatgach, qaysi qadam o‘zgarganini izohlang.

**Vaqt va murakkablik.** 55 daqiqa. Bir nechta qadamni birlashtirish va xatoning qayerdan kelganini aniqlash kerak.

**Vosita va taklif etilgan XP.** Kod kuzatuvini qog‘ozda bajarish mumkin. Mustaqil C++ dasturini avtomatik baholash uchun tasdiqlangan, ajratilgan kompilyator kerak. Yo‘naltirilgan mashq va qayta urinish uchun 0 XP. Tasdiqlangan mustaqil ish uchun 3 XP, boshqa sharoitda alohida tasdiqlangan qo‘llash uchun bir marta 2 XP taklif etiladi.

## English

**Objective.** Reduce an off-by-one defect to a one-element witness and repair it.

Reduce a failing example until removing another element would hide the problem. A vector of size n has valid positions from zero through n minus one. An out-of-bounds read has undefined behaviour, so an apparently plausible output proves nothing.

**Worked example.** For `[8,2]`, `i < size()` visits 0 and 1. A non-strict comparison also visits 2. Mark that position as missing in a trace before touching any code.

**Guided practice.** Trace both bounds with `[5]`. Repeat with an empty vector before the first body execution.

**Knowledge checks**

1. What is the first invalid index when iterating a one-element vector with the inclusive bound?
2. Why can subtracting one from the unsigned size be dangerous on empty input, and what does this bound skip otherwise?

**Independent challenge.** Repair a negative-value counter. Predict results for empty, singleton negative and mixed input before implementing the loop.

**Transfer challenge.** Count zeroes in `[0,-1,-1]`. Predict the change if the last element becomes zero, then test your boundary reasoning.

**Completion.** Give the smallest failing input, the invalid index and three post-repair test outcomes. After revision, explain the step that changed.

**Effort and difficulty.** The learner coordinates several steps and diagnoses a common failure. 55 minutes includes practice and revision.

**Delivery and proposed XP.** Paper traces and structured responses work locally. Monaco edits C++ text. Verifying arbitrary submitted C++ requires a separately approved isolated compiler/test service. Guided practice, reading, retries and first-try correctness earn 0. A new verified independent artifact can earn 3 XP. A separate independent transfer can earn 2 XP once. No award is active for this draft.
