# Maydon nomi / Name a form control

[v2-web-studio-forms · track map](./../HTML_CSS_CURRICULUM_V2.md) · concept · 35 min · prerequisite v2-web-semantic

## O‘zbekcha

**Maqsad.** Ikkita maydonni yagona identifikatorlar orqali yorliqlarga bog‘lang va doimiy nomning zarurligini tushuntiring.

Maydon nomi foydalanuvchiga nimani kiritishni bildiradi. `label` elementining `for` qiymati maydonning yagona `id` qiymatiga teng bo‘lsa, ular bog‘lanadi. Matn terilganda yo‘qoladigan ko‘rsatma doimiy nom vazifasini bajara olmaydi.

**Yechilgan misol.** `<label for="seat">O‘rindiq</label><input id="seat">` bitta bog‘lanish hosil qiladi. Ikkinchi maydonga shu `id`ni bersangiz, yorliq qaysi maydonga tegishli ekanini yo‘qotasiz.

**Birga bajaramiz.** Ism va mahalla maydonlarini chizing. Har biri uchun ko‘rinadigan nom va alohida identifikator tanlang.

**Bilimni tekshirish**

1. `for="street"` va `id="road"` o‘zaro bog‘lanadimi? Bitta aniq tuzatish kiriting.
2. Matn kiritilgandan keyin maydon vazifasini qaysi axborot tushuntirib turadi?

**Mustaqil vazifa.** Ro‘yxatga yozilish uchun ikki maydon yarating. Klaviatura bilan ikkalasiga yetib boring va har ikkala yorliq ko‘rinishini tekshiring. Haqiqiy ma’lumot kiritmang.

**Yangi vaziyatga ko‘chirish.** Yuqori va pastki qismlarda bittadan qidiruv maydoni bor. Ikkalasi uchun turli identifikator va tushunarli nom taklif qiling.

**Yakunlash.** Har bir maydon va yorliqni juftlang, ikki id noyobligini va matn kiritilganda yorliq ko‘rinishini tekshiring. Xatoni tuzatgach, qaysi qadam o‘zgarganini izohlang.

**Vaqt va murakkablik.** 35 daqiqa. Bitta tushuncha va qarama-qarshi misolni mustaqil ajratish talab etiladi.

**Vosita va taklif etilgan XP.** Cheklangan mahalliy HTML/CSS ko‘rish oynasidan foydalaning. Skript va tashqi manbalar kerak emas. Yo‘naltirilgan mashq va qayta urinish uchun 0 XP. Tasdiqlangan mustaqil ish uchun 3 XP, boshqa sharoitda alohida tasdiqlangan qo‘llash uchun bir marta 2 XP taklif etiladi.

## English

**Objective.** Bind unique labels to two inputs and explain where a placeholder disappears.

A form control needs a stable accessible name. A visible label associates with a control when its `for` matches the control’s unique `id`. This also gives a larger click target. A placeholder disappears after typing.

**Worked example.** `<label for="seat">Seat</label><input id="seat">` creates one association. Reusing that ID for another input makes the document ambiguous.

**Guided practice.** Sketch name and neighbourhood fields. Assign each a visible label and unique ID.

**Knowledge checks**

1. Do `for="street"` and `id="road"` establish a label association? Give one repair.
2. Which information should continue to identify a field after someone types?

**Independent challenge.** Build two sign-up fields, visit both by keyboard and check both labels remain visible. Use fictional input only.

**Transfer challenge.** Give distinct IDs and descriptive labels for two search fields on the same page, one for books and one for events.

**Completion.** Provide two correct associations, unique IDs and labels that survive typing. After revision, explain the step that changed.

**Effort and difficulty.** Reasoning about a single distinction precedes implementation. 35 minutes includes practice and revision.

**Delivery and proposed XP.** Current preview sanitizes listed elements/attributes, disallows scripts and external resources, and restricts CSS. Forms are structural exercises. Trusted DOM/CSS assessment is proposed. Never grade by pixel identity. Guided practice, reading, retries and first-try correctness earn 0. A new verified independent artifact can earn 3 XP. A separate independent transfer can earn 2 XP once. No award is active for this draft.
