# PeerSwap uchun o‘zbekcha o‘rganish modeli

Sana: 2026-11-21. Quyidagi matnlar va topshiriqlar PeerSwap uchun yangidan yozilgan takliflardir. Ular Coddy darslarining tarjimasi emas.

## Asosiy yo‘l

Maqsadni tanlash → qisqa dars → mashq → izohli natija → zarur bo‘lsa hamkorga savol → keyingi dars.

Birinchi versiyada foydalanuvchi mustaqil mashq qilishi va mavzu bo‘yicha hamkor topishi mumkin. Hamkor topilmasa ham o‘rganish to‘xtamasligi kerak. Sessiya band qilish va PeerPoints hisoblash amaldagi mahsulot ruxsatlariga bog‘liq bo‘lib qoladi.

## Tavsiya etilgan atamalar

| Tushuncha | Interfeys matni | Qo‘llanishi |
| --- | --- | --- |
| Learning path | O‘rganish yo‘li | Bitta maqsadga olib boruvchi ketma-ketlik |
| Section | Bo‘lim | Yaqin mavzular guruhi |
| Lesson | Dars | Bitta tushuncha va uning mashqi |
| Challenge | Amaliy topshiriq | Bajariladigan ish |
| Quiz | Bilimingizni tekshiring | Qisqa tekshiruv |
| Hint | Yo‘l-yo‘riq | Javobni bermasdan yordam |
| Continue | Davom etish | Saqlangan joydan ochish |
| Streak | Ketma-ket mashq kunlari | Faol o‘rganish kunlari |
| Learning XP | O‘rganish ballari | Sarflanmaydigan faollik ko‘rsatkichi |
| Ask a partner | Hamkordan yordam so‘rash | Mavzu bilan mavjud chat oqimiga kirish |
| Self-reported completion | Bajarildi deb belgilangan | Avtomatik tekshirilmagan ish |

O‘rganish ballarini PeerPoints bilan bir xil nom, belgi yoki hisobda ko‘rsatmang. Dars tugallanishi o‘qituvchi malakasini avtomatik tasdiqlamaydi.

## Birinchi o‘rganish yo‘li: C++ bilan amaliy hisoblash

Bu kichik dastur bo‘lib, to‘liq C++ kursi degan da’vo qilmaydi. Muharrir va kompilyator tayyor bo‘lmaguncha kod natijasini taxmin qilish savollari hamda hamkor ko‘rib chiqadigan topshiriqlardan boshlash mumkin. Bunday holatda “Kod tekshirildi” deb yozilmaydi.

| Dars | Natija | Mustaqil mashq | Hamkor bilan muhokama |
| --- | --- | --- | --- |
| 1. Qiymat va o‘zgaruvchi | Butun sonni saqlashni tushunish | Buyurtmadagi mahsulot sonini aniqlash | Nega bu qiymat butun son? |
| 2. Hisoblash va birliklar | Narx va miqdordan jami hisoblash | Ikki xil mahsulot narxini qo‘shish | Birliklarni adashtirmaslik |
| 3. Shart orqali tanlash | Chegaraga qarab qaror chiqarish | Yetkazib berish shartini ifodalash | Chegara qiymatlarini tekshirish |
| 4. Takrorlanuvchi hisob | Bir nechta qiymatni jamlash | Haftalik mashq daqiqalarini hisoblash | Takrorlash qayerda tugaydi? |
| 5. Vazifani funksiyaga ajratish | Hisoblashni qayta ishlatish | Bitta hisobni alohida funksiyaga ko‘chirish | Kirish va chiqish nima? |
| 6. Kichik loyiha | Natijani tushuntirib taqdim etish | O‘quv qurollari uchun xarajat hisoblagichi | Oddiy mezonlar bilan fikr bildirish |

### Namuna dars: xarajatni hisoblash

**Maqsad:** dasturdagi sonlar nimani anglatishini tushuntirish va hisob natijasini aniqlash.

**Qisqa tushuntirish:** bitta daftar narxi va daftarlar soni alohida qiymatlardir. Jami xarajat ularning ko‘paytmasiga teng. O‘zgaruvchi nomi qiymatning vazifasini ko‘rsatib tursa, kodni hamkoringiz ham osonroq tushunadi.

```cpp
int narx = 7000;
int soni = 3;
int jami = narx * soni;
```

**Savol:** ushbu hisobdan keyin `jami` qanday qiymatga ega?

- 10000
- 21000
- 70003

**To‘g‘ri javob:** 21000. Bitta daftar 7000 so‘m, uchta daftar esa 7000 × 3 = 21000 so‘m bo‘ladi.

**Noto‘g‘ri javob uchun izoh:** narxga sonni qo‘shish yoki raqamlarni yonma-yon yozish jami xarajatni bermaydi. Har bir daftar bir xil narxda bo‘lgani uchun ko‘paytirish kerak.

**Yo‘l-yo‘riq 1:** bitta daftar uchun 7000 so‘m to‘laysiz. Uchta daftar uchun shu narx necha marta olinadi?

**Yo‘l-yo‘riq 2:** `*` belgisi ko‘paytirishni bildiradi. 7000 ni 3 ga ko‘paytirib ko‘ring.

**Amaliy topshiriq:** daftar va ruchka uchun alohida narx hamda miqdor belgilang. Umumiy xarajatni hisoblang. Kamida ikkita holatni tekshiring: odatiy xarid va mahsulotlardan birining soni nol bo‘lgan xarid.

**Hamkorga savol namunasi:** “Men xarajatni hisoblashni mashq qilyapman. Miqdor nol bo‘lganda natijani qanday tekshirishni tushuntirib bera olasizmi?” Matn avval qoralama sifatida ochiladi; foydalanuvchi yuborishni o‘zi tanlaydi.

**Ko‘rib chiqish mezonlari:** hisob to‘g‘riligi; tushunarli nomlar; ikkita holatni tekshirish; natijani o‘z so‘zlari bilan tushuntirish. Hamkor fikri avtomatik baholash bilan aralashtirilmaydi.

## Dasturlashdan tashqari qo‘llash

| Yo‘nalish | Mashq | Natija mezoni | Hamkor yordami |
| --- | --- | --- | --- |
| Ingliz tili | Tanishuv matnini yozish | Maqsadga mos so‘zlar va tushunarli gaplar | Tushunarsiz jumlani birga tuzatish |
| Dizayn | Bitta ekran uchun asosiy amalni ajratish | Sarlavha, amal va matn tartibi | Maket bo‘yicha mezonli fikr |
| SMM | Mahalliy tadbir uchun post yozish | Kim uchun, nima va qachon aniq aytilgan | Matnni auditoriyaga moslashtirish |

Bu yo‘nalishlarda bitta qat’iy “to‘g‘ri javob” bo‘lmasligi mumkin. Mezonlar, namunaviy izoh va hamkor fikridan foydalaning.

## Holatlar uchun tayyor matnlar

| Holat | Matn / amal |
| --- | --- |
| Hali yo‘l tanlanmagan | “Nimani o‘rganishni xohlaysiz?” → “Yo‘l tanlash” |
| Yuklanmoqda | “Dars yuklanmoqda…” |
| Javob tanlanmagan | “Davom etish uchun bitta javobni tanlang.” |
| Xato javob | “Yana urinib ko‘ring. Izohni o‘qing yoki yo‘l-yo‘riq oling.” |
| Xizmat xatosi | “Javobni tekshirib bo‘lmadi. Qayta urinib ko‘ring.” |
| Saqlash xatosi | “Natija hali saqlanmadi. Qayta saqlash” |
| Saqlandi | “Natijangiz saqlandi.” |
| Mos hamkor yo‘q | “Hozircha bu mavzuda mos hamkor topilmadi. Mustaqil mashqni davom ettirishingiz mumkin.” |
| Chat ruxsati kutilmoqda | “So‘rov yuborilgan. Hamkor javobini kuting.” |
| Keyingi dars tayyor emas | “Keyingi dars tayyorlanmoqda. Oldingi mashqlarni takrorlang.” |

## Til va foydalanish qoidalari

- Lotin yozuvidagi o‘zbekcha matnni asosiy til qiling; kod kalit so‘zlarini tarjima qilmang.
- Birinchi uchrashuvda atamani izohlang: “sikl — takrorlash”, “funksiya — alohida vazifani bajaruvchi kod”.
- Ko‘rinadigan matnda `o‘`, `g‘` va tutuq belgilarini izchil yozing. Qidirishda oddiy apostrof va tipografik variantlarni tenglashtiring; foydalanuvchining saqlangan asl matnini o‘zgartirmang.
- `Intl` orqali son/sanani ko‘rsating; server vaqtlarini UTC saqlang. Dastlab odat kunlarini `Asia/Tashkent` bo‘yicha hisoblang va buni foydalanuvchiga tushuntiring.
- Telefon ekranida izoh → mashq → natija tartibini saqlang. Klaviatura bilan bajariladigan savollar, aniq fokus va matnli holat xabarlari bo‘lsin.
- Audio matnga qo‘shimcha bo‘lsin. Avtomatik ijro qilmang; o‘zbekcha talaffuz sifati tekshirilmaguncha audio sifatini va’da qilmang.
