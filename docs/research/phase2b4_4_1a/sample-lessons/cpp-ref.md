# Nusxa yoki havola / Value or reference

[v2-cpp-studio-ref · track map](./../CPP_CURRICULUM_V2.md) · concept · 35 min · prerequisite v2-cpp-project

## O‘zbekcha

**Maqsad.** Chaqiruvchi bilan funksiya ichidagi obyektlarni ajrating va havola orqali o‘zgarish qachon saqlanishini ko‘rsating.

Chaqiruvchi funksiyadagi butun sonni argument sifatida uzatadi. Parametr `int n` bo‘lsa, funksiya o‘z nusxasi bilan ishlaydi. `int& n` mavjud obyektga boshqa nom beradi. O‘zgarish chaqiruvchiga ko‘rinishi shartmi, avval shuni aniqlang. `const int&` orqali o‘qish mumkin, lekin shu havola orqali yozish mumkin emas.

**Yechilgan misol.** `void add(int x){ ++x; }` chaqiruvidan oldin `tickets=4` bo‘lsa, `add(tickets)` dan keyin ham 4 qoladi. Funksiya ichidagi 5 boshqa obyektga tegishli. `int& x` yozilsa, bitta obyektning qiymati 5 bo‘ladi.

**Birga bajaramiz.** `stock=3` uchun qog‘ozda ikkita katak chizing. Nusxaga 2 qo‘shing. Keyin yangi tajribada bitta katakka ikki nom yozib, amalni qaytaring.

**Bilimni tekshirish**

1.  `void take(int n){n-=2;}` va dastlab 7 bo‘lsa, chaqiruvdan keyingi qiymat nechta? Nega?
2. Hisobot funksiyasi hisobni o‘zgartira olmaydigan qilib parametrni tanlang. Cheklov qayerda ishlaydi?

**Mustaqil vazifa.** Bir dona olish funksiyasini loyihalang. Nol zaxirada rad javobi, musbat zaxirada muvaffaqiyat qaytsin. Boshlang‘ich 0 va 1 uchun jadval tuzing.

**Yangi vaziyatga ko‘chirish.** Hisob 2 dan boshlanadi. Ikki marta nusxa oladigan, keyin bir marta havola oladigan qo‘shish funksiyasi chaqirildi. Yakuniy hisob va joylashuvlarni chizing.

**Yakunlash.** Nusxa va havola uchun ikkita alohida chizma, chaqiruvdan keyingi qiymat va nol zaxiraga oid qaror ko‘rsating. Xatoni tuzatgach, qaysi qadam o‘zgarganini izohlang.

**Vaqt va murakkablik.** 35 daqiqa. Bitta tushuncha va qarama-qarshi misolni mustaqil ajratish talab etiladi.

**Vosita va taklif etilgan XP.** Kod kuzatuvini qog‘ozda bajarish mumkin. Mustaqil C++ dasturini avtomatik baholash uchun tasdiqlangan, ajratilgan kompilyator kerak. Yo‘naltirilgan mashq va qayta urinish uchun 0 XP. Tasdiqlangan mustaqil ish uchun 3 XP, boshqa sharoitda alohida tasdiqlangan qo‘llash uchun bir marta 2 XP taklif etiladi.

## English

**Objective.** Trace caller and callee storage before and after mutation and repair an accidental copy.

A by-value integer parameter begins as a copy. A non-const reference parameter names the caller’s object. Decide whether a change belongs to the caller before choosing the parameter type. A const reference allows reading without granting write access through that name.

**Worked example.** With tickets equal to 4, `add(tickets)` using `void add(int x){ ++x; }` leaves tickets at 4. The temporary value 5 belongs to the parameter. Changing the parameter to `int& x` makes 5 the caller’s stored value.

**Guided practice.** Draw two boxes for stock equal to 3 and add 2 to the copy. Repeat with two names on one box. Which changes persist?

**Knowledge checks**

1. After calling by-value `take` on 7, what remains in the caller and why?
2. Select a read-only parameter for a reporting function. Where does the restriction apply?

**Independent challenge.** Design a one-item withdrawal. Return failure on zero and success on positive stock. Give the before/after states for 0 and 1.

**Transfer challenge.** Start at 2. Increment a by-value parameter twice in separate calls, then increment through a reference. Draw the boxes and predict the caller’s final count.

**Completion.** Submit both storage diagrams, the post-call values and a defensible zero-stock decision. After revision, explain the step that changed.

**Effort and difficulty.** Reasoning about a single distinction precedes implementation. 35 minutes includes practice and revision.

**Delivery and proposed XP.** Paper traces and structured responses work locally. Monaco edits C++ text. Verifying arbitrary submitted C++ requires a separately approved isolated compiler/test service. Guided practice, reading, retries and first-try correctness earn 0. A new verified independent artifact can earn 3 XP. A separate independent transfer can earn 2 XP once. No award is active for this draft.
