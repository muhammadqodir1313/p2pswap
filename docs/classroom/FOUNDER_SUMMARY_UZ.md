# Guruhlar (Classroom) — asoschi uchun qisqacha

**Holat:** 2026-yil 7-dekabrda tavsiyalar bilan tasdiqlandi (`DECISIONS.md`). Kod hali yozilmagan.

## Nima qilinadi
1. **Ustoz guruh yaratadi**: nomi, fani va darajasini kiritadi.
2. Tizim **8 belgili guruh kodi** va havola beradi. Kod proyektorda katta qilib ko'rsatiladi, kerak bo'lsa yangilanadi.
3. **O'quvchi kod orqali qo'shiladi.** Ustoz nimalarni ko'rishi unga oldindan aytiladi. Ustoz o'quvchilarni tasdiqlashi yoki ularni darhol qabul qilishi mumkin.
4. **Ustoz topshiriq beradi.** Topshiriq ikki xil bo'ladi:
   - PeerSwap darsi (Python, SQL, HTML va CSS yo'llaridan);
   - ustozning o'z amaliy topshirig'i: matn, boshlang'ich kod, muddat.
5. **O'quvchi bajarib topshiradi.** Topshirilgan ish qotib qoladi: ustoz qaytarmaguncha uni o'zgartirib bo'lmaydi.
6. **Ustoz tekshiradi.** U izoh yozadi va ishni "Qayta ishlash kerak" deb qaytaradi yoki "Qabul qilindi" deb belgilaydi. Kechikkan va topshirilmagan ishlar avtomatik belgilanadi.

Python kodi **avtomatik baholanmaydi**: uni ustoz o'zi tekshiradi. Guruh ishlari uchun XP, gem yoki PeerPoints berilmaydi.

## Qo'shimcha imkoniyatlar (muhimlik tartibida)
Muddat va kechikish belgisi · qayta topshirish · o'quvchilar ro'yxatini boshqarish · kodni yangilash · "kim orqada qoldi" paneli · PeerSwap darslarini topshiriq qilib berish · shaxsiy izohlar · e'lonlar · bildirishnomalar · yordamchi ustoz · rubrika va baho · CSV eksport. To'liq ro'yxat: `docs/classroom/MECHANISMS.md`.

## Siz qaror qilishingiz kerak
| # | Savol | Mening tavsiyam |
| --- | --- | --- |
| **D1** | Kim ustoz bo'la oladi? | Pilotda faqat siz (admin) tasdiqlagan ustozlar. Keyinroq 18+ ekanini tasdiqlagan har kim |
| **D2** | Bepul va Pro chegaralari | Bepul: 2 guruh, guruhda 40 o'quvchi. Pro: 20 guruh, 150 o'quvchi, yordamchi ustoz, eksport, rubrika. To'lov qo'shilmaydi: faqat mavjud `plan` maydoni o'qiladi |
| **D3** | Baho bo'ladimi? | 1-versiyada faqat "Qabul qilindi / Qayta ishlash kerak". Ball va rubrika keyin, Pro uchun |
| **D4** | Yosh qoidasi | Pilotda **faqat 16 yoshdan katta** o'quvchilar (universitet va kattalar kurslari). Undan kichiklar faqat huquqshunos tekshiruvidan va "faqat guruh" xavfsiz rejimidan keyin. Hozir PeerSwap'da yosh maydoni umuman yo'q |
| **D5** | Interfeysda nomi | "Guruh", siz aytganingizdek |

**Huquqiy eslatma:** voyaga yetmaganlar qo'shilishidan oldin O'zbekistonning shaxsiy ma'lumotlar to'g'risidagi qonunini (2019) va ma'lumotlarni O'zbekistondagi serverlarda saqlash talabini huquqshunos tekshirishi kerak. Bu Firebase uchun muhim.

## Keyingi qadam
Tasdiqlasangiz:
1. Figma V2 faylida dizayn qilinadi (yangi fayl ochilmaydi).
2. Dizaynni tasdiqlaganingizdan keyin backend (1-bosqich), so'ng ekranlar (2-bosqich) emulatorda, flag ortida quriladi.

Deploy faqat alohida ruxsatingiz bilan bo'ladi.
