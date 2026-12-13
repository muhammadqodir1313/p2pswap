# Qatorning torayishi / Shrinking rows

[v2-web-studio-flex · track map](./../HTML_CSS_CURRICULUM_V2.md) · guided lab · 55 min · prerequisite v2-web-studio-cascade

## O‘zbekcha

**Maqsad.** O‘qish tartibini saqlagan holda tor ekranda tugmalar panelini keyingi qatorga o‘tkazing.

Flex konteyner elementlarni asosiy o‘q bo‘ylab joylaydi. `gap` ham joy egallaydi. O‘lchamlar sig‘masa, elementlar qisqarishi yoki yangi qatorga o‘tishi mumkin. O‘qish ketma-ketligi uchun avval hujjat tartibini tanlang.

**Yechilgan misol.** Ichki kenglik 240 px, ikkita bo‘linmas tugma 110 px dan va oraliq 24 px. Jami 244 px. `flex-wrap: wrap` ikkinchi tugmani keyingi qatorga o‘tkazishi mumkin.

**Birga bajaramiz.** Oraliqni 16 px qiling va zarur kenglikni qayta hisoblang. Keyin matn uzayib, birinchi tugma 135 px bo‘lganini tekshiring.

**Bilimni tekshirish**

1. 100 px va 120 px tugmalar orasida 12 px bo‘lsa, 228 px kenglik yetadimi?
2. Faqat `order` yordamida tugmalar joyini almashtirish klaviatura yurishida qanday tafovut tug‘dirishi mumkin?

**Mustaqil vazifa.** Uzbekcha uzun yorliqlarga ega panel yarating. 320 va 768 px da yorliqlar kesilmasin; Tab bosilganda vizual va mantiqiy tartib mos bo‘lsin.

**Yangi vaziyatga ko‘chirish.** Uchta 70 px element, ikkita 10 px oraliq. 228 px va 230 px ichki kenglikda holatlarni taqqoslang.

**Yakunlash.** Kengliklar yig‘indisini yozing, uzun yorliq bilan sinang va ikki ekranda klaviatura tartibini tekshiring. Xatoni tuzatgach, qaysi qadam o‘zgarganini izohlang.

**Vaqt va murakkablik.** 55 daqiqa. Bir nechta qadamni birlashtirish va xatoning qayerdan kelganini aniqlash kerak.

**Vosita va taklif etilgan XP.** Cheklangan mahalliy HTML/CSS ko‘rish oynasidan foydalaning. Skript va tashqi manbalar kerak emas. Yo‘naltirilgan mashq va qayta urinish uchun 0 XP. Tasdiqlangan mustaqil ish uchun 3 XP, boshqa sharoitda alohida tasdiqlangan qo‘llash uchun bir marta 2 XP taklif etiladi.

## English

**Objective.** Make a toolbar wrap while preserving reading and focus order.

A flex container distributes items along a main axis. Gaps consume real space. Items may shrink or wrap when space runs out. Establish reading order in the document before choosing visual spacing.

**Worked example.** Two nonshrinking 110 px controls with a 24 px gap need 244 px. In a 240 px content box the second control wraps when wrapping is enabled.

**Guided practice.** Recalculate with a 16 px gap, then with the first control enlarged to 135 px.

**Knowledge checks**

1. Can nonshrinking controls 100 px and 120 px wide plus a 12 px gap fit in 228 px?
2. What mismatch can rearranging controls with CSS `order` introduce for keyboard users?

**Independent challenge.** Build a toolbar with long Uzbek labels. At 320 and 768 px retain full labels and align Tab order with the intended reading order.

**Transfer challenge.** Three nonshrinking 70 px controls have two 10 px gaps. Compare 228 px and 230 px content boxes.

**Completion.** Calculate the fit, test a long label and verify keyboard order at both widths. After revision, explain the step that changed.

**Effort and difficulty.** The learner coordinates several steps and diagnoses a common failure. 55 minutes includes practice and revision.

**Delivery and proposed XP.** Current preview sanitizes listed elements/attributes, disallows scripts and external resources, and restricts CSS. Forms are structural exercises. Trusted DOM/CSS assessment is proposed. Never grade by pixel identity. Guided practice, reading, retries and first-try correctness earn 0. A new verified independent artifact can earn 3 XP. A separate independent transfer can earn 2 XP once. No award is active for this draft.
