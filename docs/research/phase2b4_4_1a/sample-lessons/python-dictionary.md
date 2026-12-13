# Kalit bo‘yicha hisoblash / Count by key

[v2-python-studio-dictionary · track map](./../PYTHON_CURRICULUM_V2.md) · guided lab · 55 min · prerequisite v2-python-studio-tuple

## O‘zbekcha

**Maqsad.** Kalit bo‘yicha miqdorlarni jamlang; kuzatilmagan kalit bilan nol qiymatli kalitni farqlang.

Lug‘atda kalit bitta guruhni, qiymat shu guruhning hozirgi natijasini bildiradi. Bir xil kalit qayta uchraganda eski qiymat ustiga qo‘shiladi. Boshlang‘ich qiymatni har gal nolga almashtirish oldingi qatorlarni yo‘qotadi.

**Yechilgan misol.** `[('anor',2),('olma',3),('anor',1)]` ketma-ketligida birinchi qadam `anor=2`, so‘ng `olma=3`, oxirida `anor=3`. `d.get(k,0)` mavjud bo‘lmagan kalit uchun vaqtinchalik nol beradi.

**Birga bajaramiz.** Har qadamdan keyin lug‘atni yozing: A 0, B 4, A 2. Nol bilan hali kelmagan kalitni farqlang.

**Bilimni tekshirish**

1. A 2, A 5 uchun faqat `d[k]=n` yozilsa natija va kerakli jami qancha?
2. Nol miqdorli qator kelganda, kalit hech kuzatilmagan deyish mumkinmi?

**Mustaqil vazifa.** Uch rastaning buyurtmalarini kalit bo‘yicha jamlang. Kalitlar tartibi natija qiymatiga ta’sir qilmasligini ikkita permutatsiyada ko‘rsating.

**Yangi vaziyatga ko‘chirish.** Kirishda `Y:0, X:2, Y:1` bor. X va Y jami hamda Z kalitining mavjudligini aniqlang.

**Yakunlash.** Takroriy kalitning eski va yangi qiymatlarini, nol yozuvini va bo‘sh kirish natijasini ko‘rsating. Xatoni tuzatgach, qaysi qadam o‘zgarganini izohlang.

**Vaqt va murakkablik.** 55 daqiqa. Bir nechta qadamni birlashtirish va xatoning qayerdan kelganini aniqlash kerak.

**Vosita va taklif etilgan XP.** Jadvalni qog‘ozda tekshirish mumkin. Python kodini avtomatik baholash uchun ajratilgan interpretator kerak. Yo‘naltirilgan mashq va qayta urinish uchun 0 XP. Tasdiqlangan mustaqil ish uchun 3 XP, boshqa sharoitda alohida tasdiqlangan qo‘llash uchun bir marta 2 XP taklif etiladi.

## English

**Objective.** Build a frequency table and distinguish an unseen key from a zero count.

A dictionary stores one current total per key. On a new row, read the previous total, add the new quantity and store the result. Initialising a key only when absent preserves earlier rows.

**Worked example.** For pomegranate 2, apple 3, pomegranate 1, the pomegranate total moves from 2 to 3. `d.get(k,0)` supplies a starting value for an unseen key.

**Guided practice.** Trace A 0, B 4, A 2. Distinguish a present zero from a key that never appeared.

**Knowledge checks**

1. For A 2 then A 5, what does assignment alone leave, and what total is required?
2. Can a key with one zero-quantity row be classified as never observed?

**Independent challenge.** Aggregate orders from three stalls. Show that two permutations produce the same key-value totals.

**Transfer challenge.** For Y:0, X:2, Y:1, give both totals and report whether key Z is present.

**Completion.** Trace the old and new totals for a repeated key and include present-zero and empty-input cases. After revision, explain the step that changed.

**Effort and difficulty.** The learner coordinates several steps and diagnoses a common failure. 55 minutes includes practice and revision.

**Delivery and proposed XP.** Browser offers editing and bounded formative activities. Arbitrary Python needs an approved interpreter. Streams are synthetic in-memory data. Host files, network and packages are unnecessary. Guided practice, reading, retries and first-try correctness earn 0. A new verified independent artifact can earn 3 XP. A separate independent transfer can earn 2 XP once. No award is active for this draft.
