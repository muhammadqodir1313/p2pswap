# Komponent holatlari / Component states

[v2-design-studio-states · track map](./../INTERFACE_DESIGN_CURRICULUM_V2.md) · guided lab · 55 min · prerequisite v2-design-consistency

## O‘zbekcha

**Maqsad.** Bitta asinxron amal uchun tayyor, kutilayotgan, xato va muvaffaqiyat holatlarini belgilang.

Asinxron ish vaqt oladi. Ekran kutayotganini ko‘rsatmasa, odam yana bosishi mumkin. Xato bo‘lganda kiritilgan ma’lumotni saqlash vaqtni tejaydi. Javob kechiksa, muvaffaqiyatni tasdiq kelguncha e’lon qilish mumkin emas.

**Yechilgan misol.** Joy band qilishda kutish paytida “So‘rov yuborilmoqda” ko‘rsating. Vaqt tugasa “Holatni tekshiring” deyish mumkin: javob kelmagani bron yaratilmaganini isbotlamaydi.

**Birga bajaramiz.** Tayyor, yuborilmoqda va tasdiqlangan holatlarni chizing. Har birida tugma, matn va fokus qayerda turishini belgilang.

**Bilimni tekshirish**

1. Serverdan javob kelmasidan muvaffaqiyat belgisini ko‘rsatish qanday xatoga olib kelishi mumkin?
2. Noma’lum natija bilan aniq rad javobi uchun tiklanish matni qanday farqlanadi?

**Mustaqil vazifa.** Ustoz bilan uchrashuv so‘rovining to‘rtta ekranini chizing. Javob kechikishi va takroriy bosishni tushuntiring. Insonlarga haqiqiy so‘rov yuborilmaydi.

**Yangi vaziyatga ko‘chirish.** Ilova qayta ochilganda so‘rovning yakuni noma’lum. Qaysi amallar mavjud bo‘lishini chizing.

**Yakunlash.** Har holatda ko‘rinadigan xabar, mumkin bo‘lgan amal va fokus manzilini ko‘rsating. Natijasi noma’lum so‘rovni alohida izohlang. Xatoni tuzatgach, qaysi qadam o‘zgarganini izohlang.

**Vaqt va murakkablik.** 55 daqiqa. Bir nechta qadamni birlashtirish va xatoning qayerdan kelganini aniqlash kerak.

**Vosita va taklif etilgan XP.** Qog‘oz yoki mahalliy chizma yetarli. Dalilni mezon asosida tekshiruvchi baholaydi. Yo‘naltirilgan mashq va qayta urinish uchun 0 XP. Tasdiqlangan mustaqil ish uchun 3 XP, boshqa sharoitda alohida tasdiqlangan qo‘llash uchun bir marta 2 XP taklif etiladi.

## English

**Objective.** Specify idle busy error and success for one asynchronous action.

An asynchronous action needs visible pending feedback. People may retry when the UI gives no sign that work has started. Preserve their input when recovery is possible and reserve success language for a confirmed outcome.

**Worked example.** For a seat request, show “Sending request” while waiting. After a timeout, offer a status check. A missing response alone cannot establish that no booking exists.

**Guided practice.** Draw ready, sending and confirmed states. Annotate the control, message and focus destination.

**Knowledge checks**

1. What mistaken action could follow a success indicator shown before confirmation?
2. How should recovery copy differ for an unknown outcome and a confirmed rejection?

**Independent challenge.** Prototype four screens for a mentoring-slot request. Explain delayed feedback and repeated taps. The exercise uses fictional people.

**Transfer challenge.** Reopen the app after losing the original response. Design the available actions while the request status is unknown.

**Completion.** For each state supply visible copy, allowed action and focus destination. Explain recovery from an unknown outcome. After revision, explain the step that changed.

**Effort and difficulty.** The learner coordinates several steps and diagnoses a common failure. 55 minutes includes practice and revision.

**Delivery and proposed XP.** Paper or local design artifacts suffice. Human rubric review is proposed. Structure and contrast checks help with objective constraints. Peer suggestions require consent. Guided practice, reading, retries and first-try correctness earn 0. A new verified independent artifact can earn 3 XP. A separate independent transfer can earn 2 XP once. No award is active for this draft.
