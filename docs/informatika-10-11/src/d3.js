CH(14, {
  t: "Loyiha boshqaruvi",
  a: "Ishni bo'laklarga ajratib, muddatni hisoblaysiz va qaysi ish kechiksa hamma narsa kechikishini topasiz.",
  L: [
    { t: "Loyiha va uning bosqichlari",
      g: "O'quvchi loyihani oddiy ishdan ajratadi va bosqichlarini tartib bilan aytadi.",
      h: "Har kuni maktabga borish — loyihami? Maktabda konsert tashkil qilish-chi?",
      p: [
        "Loyiha — boshlanishi, oxiri va aniq natijasi bor vaqtinchalik ish. Har kuni takrorlanadigan ish loyiha emas.",
        "Bosqichlar: boshlash (maqsad, kimga kerak), rejalash, bajarish va kuzatish, yakunlash.",
        "Uch cheklov bir-biriga bog'liq: ko'lam, vaqt, xarajat. Bittasi o'zgarsa, qolganiga yoki sifatga ta'sir qiladi.",
        "Maqsad aniq bo'lsin: \"yaxshi sayt\" emas, \"1-maygacha 5 sahifali maktab sayti\".",
        "Manfaatdor tomonlar — loyiha ta'sir qiladigan hamma: buyurtmachi, jamoa, foydalanuvchi."
      ],
      a: "Guruhda \"Maktab yarmarkasi\" loyihasini boshlang: bitta aniq maqsad, 3 ta manfaatdor tomon, 6 ta ish. Boshqa guruh \"yana 2 ta tanlov qo'shing, vaqt o'sha\" deb talab qilsin. Nima qurbon bo'ladi?",
      q: [
        ["Qaysi biri loyiha?", "Maktab saytini yaratish", "Har kuni sinfni tozalash", "Har oy oylik berish", "Uning boshi, oxiri va aniq natijasi bor."],
        ["Vaqt qisqardi, ko'lam o'sha. Nima bo'lishi mumkin?", "Xarajat oshadi yoki sifat pasayadi", "Hech narsa o'zgarmaydi", "Loyiha arzonlashadi", "Uch cheklov bog'langan: bittasi qisilsa, boshqasi beradi."]
      ],
      w: "O'zingizning kichik loyihangizni (tug'ilgan kun, sayohat) bitta aniq maqsad va 6 ta ish bilan yozing." },
    { t: "Gantt jadvali va kritik yo'l", lab: 1,
      g: "O'quvchi ishlar bog'liqligidan loyiha muddatini hisoblaydi va kritik yo'lni topadi.",
      h: "Osh damlashda qaysi ishlarni bir vaqtda qilsa bo'ladi, qaysilari kutishi shart?",
      p: [
        "Ishlar bo'laklarga ajratiladi (WBS): katta ish — kichik, o'lchanadigan vazifalar.",
        "Bog'liqlik: B ishi A tugamasdan boshlanmaydi. Bog'liq bo'lmagan ishlar parallel bajariladi.",
        "Gantt jadvalida har bir ish — vaqt o'qidagi chiziq. Kim, qachon band ekani ko'rinadi.",
        "Kritik yo'l — boshidan oxirigacha eng uzun zanjir. Uning uzunligi loyihaning eng qisqa muddatiga teng.",
        "Kritik ish bir kun kechiksa, loyiha ham kechikadi. Boshqa ishlarda zaxira vaqt bor."
      ],
      a: "Pastdagi labda ishlang. Avval daftarda hamma zanjirni yozib, uzunligini hisoblang. Keyin qaysi ishlar kritik ekanini belgilang.",
      q: [
        ["Kritik yo'l uzunligi 13 kun. Bu nimani bildiradi?", "Loyihani 13 kundan tez tugatib bo'lmaydi", "13 ta ish bor", "13 kishi kerak", "Eng uzun zanjir eng qisqa muddatni belgilaydi (ishlar qisqartirilmasa)."],
        ["Zaxirasi 3 kun bo'lgan ish 2 kun kechikdi. Loyiha-chi?", "O'z vaqtida tugaydi", "2 kun kechikadi", "To'xtaydi", "Kechikish zaxiradan kichik."]
      ],
      w: "O'z loyihangizdagi 6 ishga muddat va bog'liqlik qo'yib, Gantt jadvalini chizing va kritik yo'lni bo'yang." },
    { t: "Xavflar va loyihani kuzatish",
      g: "O'quvchi xavfni ehtimol va ta'sir bo'yicha baholaydi va unga chora tanlaydi.",
      h: "Konsertga 1 kun qoldi, xonandaning ovozi yo'qoldi. Buni oldindan rejalash mumkinmidi?",
      p: [
        "Xavf bahosi = ehtimol × ta'sir. Avval eng katta ballisi bilan shug'ullaning.",
        "Choralar: oldini olish, kamaytirish, boshqaga o'tkazish (sug'urta), qabul qilish.",
        "Muhim nuqta (milestone) — bosqich tugaganini ko'rsatadigan sana: \"dizayn tasdiqlandi\".",
        "Kuzatish: reja va haqiqat har hafta solishtiriladi. Kechikish erta ko'rinsa, arzonroq tuzatiladi.",
        "Dastur yordam beradi: umumiy taqvim, vazifalar doskasi, xabarlashish. Lekin qarorni odamlar qabul qiladi."
      ],
      a: "Yarmarka loyihasiga 5 ta xavf yozing. Har biriga 1–5 ehtimol va 1–5 ta'sir qo'yib, ko'paytiring. Eng katta 2 tasiga chora toping.",
      q: [
        ["Ehtimol 2, ta'sir 5. Boshqasi: ehtimol 4, ta'sir 2. Qaysi biri birinchi?", "Birinchisi (10 ball)", "Ikkinchisi (8 ball)", "Farqi yo'q", "Ball = ehtimol × ta'sir: 10 > 8."],
        ["Muhim nuqta (milestone) nima?", "Bosqich tugaganini bildiradigan sana", "Eng uzun ish", "Eng qimmat xarajat", "U orqali loyiha rejadan orqada yoki oldinda ekani bilinadi."]
      ],
      w: "Loyihangizga xavflar jadvalini tuzing: xavf, ball, chora, javobgar." }
  ]
});

CH(15, {
  t: "Tizimdan foydalanish sikli",
  a: "Tizim g'oyadan ishlaydigan dasturgacha qanday borishini ko'rasiz va xatoni testlar bilan tutasiz.",
  L: [
    { t: "Tahlil: haqiqiy muammoni topish",
      g: "O'quvchi vaziyatga mos ma'lumot yig'ish usulini tanlaydi va talablarni yozadi.",
      h: "Mijoz: \"Menga ilova kerak\". Birinchi savolingiz nima bo'ladi?",
      p: [
        "Sikl: tahlil, loyihalash, ishlab chiqish va sinash, joriy etish, hujjatlash, baholash, xizmat ko'rsatish. Keyin yana tahlil.",
        "Suhbat: chuqur javob, lekin ko'p vaqt. So'rovnoma: ko'p odamdan tez, lekin sayoz.",
        "Kuzatish: ish aslida qanday bo'lishini ko'rsatadi. Hujjatlarni o'rganish: qanday ma'lumot yurishini.",
        "Talablar o'lchanadigan bo'lsin: \"tez ishlasin\" emas, \"natija 2 soniyada chiqsin\".",
        "Foydalanuvchi talabi oddiy tilda, tizim talabi esa texnik shaklda yoziladi."
      ],
      a: "Rol o'yini: bir kishi oshxona mudiri, qolganlar tahlilchi. 5 ta savol berib, \"navbat uzun\" muammosining haqiqiy sababini toping va 4 ta talab yozing.",
      q: [
        ["500 o'quvchidan fikr olish kerak. Qaysi usul qulay?", "So'rovnoma", "Suhbat", "Kuzatish", "U bir vaqtda ko'p odamga yetib boradi."],
        ["Qaysi talab yaxshi yozilgan?", "Qidiruv natijasi 2 soniyada chiqsin", "Tizim zo'r bo'lsin", "Dizayn chiroyli bo'lsin", "Uni o'lchab tekshirish mumkin."]
      ],
      w: "Maktabdagi bitta noqulay jarayonni kuzating va 5 ta o'lchanadigan talab yozing." },
    { t: "Loyihalash: ma'lumot oqimi va ekranlar",
      g: "O'quvchi oddiy ma'lumot oqimi diagrammasini chizadi va kiritish ekranini loyihalaydi.",
      h: "Uy qurishda chizma nega g'ishtdan oldin turadi? Dasturda-chi?",
      p: [
        "Ma'lumot oqimi diagrammasi (DFD) ma'lumot qayerdan kelib, qayerda ishlanib, qayerda saqlanishini ko'rsatadi.",
        "Unda 4 belgi bor: tashqi ishtirokchi, jarayon, ma'lumot ombori va ularni bog'lovchi oqim (strelka).",
        "Kiritish ekrani: aniq yorliq, mantiqiy tartib, tanlov ro'yxati, tekshiruv va tushunarli xato xabari.",
        "Chiqarish: ekran, hisobot, xabar. Kimga, qaysi ma'lumot, qanday ko'rinishda?",
        "Prototip — tez yasalgan sinov nusxa. Foydalanuvchi uni ko'rib, xatoni arzon bosqichda topadi."
      ],
      a: "Kutubxonadan kitob olish jarayonini DFD qilib chizing: o'quvchi, kutubxonachi, kitoblar ombori. Keyin bitta ekranni qog'ozda chizib, qo'shnida sinang.",
      q: [
        ["DFD nimani ko'rsatadi?", "Ma'lumot tizim ichida qanday yurishini", "Ishlar muddatini", "Tarmoq kabellarini", "Muddatni Gantt jadvali ko'rsatadi, DFD esa oqimni."],
        ["Prototipning foydasi nima?", "Xato erta va arzon topiladi", "Hujjat kerak bo'lmaydi", "Test kerak bo'lmaydi", "Tayyor tizimni o'zgartirish ancha qimmat."]
      ],
      w: "Onlayn taom buyurtmasi uchun DFD chizing: kamida 2 ishtirokchi, 3 jarayon, 1 ombor." },
    { t: "Sinash", lab: 1,
      g: "O'quvchi oddiy, chegaraviy va noto'g'ri test qiymatlarini tanlab, dasturdagi xatoni topadi.",
      h: "Dastur 50 ni to'g'ri qabul qildi. Demak, u xatosizmi?",
      p: [
        "Test ma'lumoti uch xil: oddiy (50), chegaraviy (0 va 100), noto'g'ri (−1, 101, \"besh\").",
        "Eng ko'p xato chegarada bo'ladi: dasturchi `>` o'rniga `>=` yozib qo'yadi yoki aksincha.",
        "Test rejasi: qiymat, turi, kutilgan natija, haqiqiy natija, chora. Kutilgan natija oldindan yoziladi.",
        "Qora quti: ichini ko'rmasdan, faqat kirish va chiqish tekshiriladi. Oq quti: kodning har bir yo'li tekshiriladi.",
        "Alfa sinov tashkilot ichida, beta sinov esa haqiqiy foydalanuvchilar bilan o'tkaziladi."
      ],
      a: "Pastdagi labda ishlang. Uchta dasturning har birida bitta yashirin xato bor. Uni iloji boricha kam test bilan toping.",
      q: [
        ["Dastur 6–18 yoshni qabul qiladi. Qaysi qiymatlar chegaraviy?", "6 va 18", "10 va 12", "−5 va 200", "Chegaraviy qiymat — ruxsat etilgan oraliqning eng chetidagilari."],
        ["Kutilgan natija qachon yoziladi?", "Testdan oldin", "Testdan keyin", "Yozilmaydi", "Aks holda chiqqan har qanday natija \"to'g'ri\" bo'lib ko'rinadi."]
      ],
      w: "Telefon raqami maydoni uchun 8 ta testli reja tuzing: qiymat, turi, kutilgan natija." },
    { t: "Joriy etish, hujjat va xizmat ko'rsatish",
      g: "O'quvchi joriy etish usulini vaziyatga qarab tanlaydi, hujjat va xizmat turlarini farqlaydi.",
      h: "Kasalxona eski tizimni ertaga kechqurun o'chirib, yangisini yoqmoqchi. Rozimisiz?",
      p: [
        "To'g'ridan-to'g'ri: eski o'chadi, yangi yoqiladi. Arzon va tez, lekin eng xavfli.",
        "Parallel: ikkalasi birga ishlaydi. Xavfsiz, lekin ish ikki baravar.",
        "Bosqichma-bosqich: qismlar navbat bilan o'tadi. Pilot: avval bitta filialda sinaladi.",
        "Hujjatlar: foydalanuvchi qo'llanmasi (qanday ishlatiladi) va texnik hujjat (qanday tuzilgan).",
        "Xizmat ko'rsatish: tuzatuvchi (xato), moslashtiruvchi (yangi qonun, qurilma), takomillashtiruvchi (qulayroq), oldini oluvchi."
      ],
      a: "4 burchak: sinfning har burchagi — bitta usul. O'qituvchi vaziyat aytadi (bank, kichik do'kon, 20 filialli dorixona), o'quvchilar burchakka borib, tanlovini himoya qiladi.",
      q: [
        ["Kasalxona uchun eng xavfsiz usul?", "Parallel", "To'g'ridan-to'g'ri", "Hech biri", "Yangi tizim adashsa, eskisi ishlab turadi."],
        ["Soliq qonuni o'zgardi va dastur yangilandi. Bu qanday xizmat?", "Moslashtiruvchi", "Tuzatuvchi", "Oldini oluvchi", "Xato yo'q edi, tashqi muhit o'zgardi."]
      ],
      w: "Tanish ilova uchun 1 sahifali foydalanuvchi qo'llanmasini yozing: 4 qadam, 2 ta ko'p uchraydigan muammo." }
  ]
});

CH(16, {
  t: "Grafika yaratish",
  a: "Rastr va vektor rasm farqini kattalashtirib ko'rasiz va ishga mos turini tanlaysiz.",
  L: [
    { t: "Rastr va vektor", lab: 1,
      g: "O'quvchi rastr va vektorni solishtiradi, rasm hajmini hisoblaydi va vazifaga mosini tanlaydi.",
      h: "Bitta logotip vizitkaga ham, 5 metrli bannerga ham kerak. Telefonda olingan surat yaraydimi?",
      p: [
        "Rastr rasm — piksellar to'ri. Har pikselning o'z rangi bor. Fotosurat uchun mos. Kattalashtirilsa, kataklari ko'rinadi.",
        "Vektor rasm — shakllar formulasi: chiziq, egri, rang. Istalgan o'lchamda tiniq. Logotip va belgi uchun mos.",
        "Hajm (bayt) = eni × bo'yi × rang chuqurligi ÷ 8. O'lcham 2 baravar oshsa, piksellar 4 baravar oshadi.",
        "Rang chuqurligi: 1 bit — 2 rang, 8 bit — 256, 24 bit — 16,7 million rang.",
        "Formatlar: JPG (foto, yo'qotishli), PNG (shaffoflik, yo'qotishsiz), SVG (vektor), GIF (256 rang, animatsiya)."
      ],
      a: "Pastdagi labda ishlang. Ikkala rasmni bir xil kattalashtiring. Rastr qachon buzila boshlaydi va buni nima yaxshilaydi?",
      q: [
        ["Logotip uchun qaysi tur mos?", "Vektor", "Rastr", "Farqi yo'q", "Logotip turli o'lchamda chiqadi, vektor esa har safar tiniq."],
        ["100 × 100 piksel, 24 bit. Siqilmagan hajm?", "30 000 bayt", "240 000 bayt", "10 000 bayt", "100 × 100 × 24 ÷ 8 = 30 000."]
      ],
      w: "Uydagi 5 ta tasvirni toping (reklama, foto, belgi …) va har biri rastrmi yoki vektormi, asoslang." },
    { t: "Qatlam, rang va kompozitsiya",
      g: "O'quvchi qatlamlar bilan ishlaydi, RGB va CMYK ni farqlaydi, oddiy kompozitsiya qoidalarini qo'llaydi.",
      h: "Ikki afisha: bittasini 3 soniyada tushundingiz, ikkinchisini yo'q. Farqi nimada?",
      p: [
        "Qatlam — ustma-ust qo'yilgan shaffof varaq. Bittasini o'zgartirish boshqasiga tegmaydi.",
        "RGB — ekran ranglari (nur qo'shiladi), CMYK — bosma ranglari (bo'yoq nurni yutadi). Chop etishdan oldin tekshiring.",
        "Tanlash, qirqish, shaffoflik va egri chiziq (Bezier) — asosiy vositalar.",
        "Kompozitsiya: bitta asosiy narsa, yetarli bo'sh joy, 2–3 rang, 1–2 shrift, matn va fon orasida aniq farq.",
        "Asl faylni qatlamlari bilan saqlang (masalan, `xcf`, `svg`), tarqatish uchun esa PNG yoki JPG chiqaring."
      ],
      a: "Maktab tadbiri uchun afisha yarating (GIMP, Inkscape, boshqa bepul dastur yoki qog'oz). Kamida 4 qatlam: fon, rasm, sarlavha, ma'lumot. Sinfda \"3 soniya sinovi\" o'tkazing.",
      q: [
        ["Matnni rasmga tegmasdan o'zgartirish uchun nima kerak?", "Alohida qatlam", "Kattaroq ekran", "Boshqa printer", "Har element o'z qatlamida bo'lsa, alohida o'zgaradi."],
        ["Bosmaxona qaysi rang tizimidan foydalanadi?", "CMYK", "RGB", "HTML", "Bosmada bo'yoqlar aralashadi, ekranda esa nur."]
      ],
      w: "Afishangizning ikkinchi variantini faqat 2 rangda tayyorlang va qaysi biri aniqroq ekanini yozing." }
  ]
});

CH(17, {
  t: "Animatsiya",
  a: "Bir necha kalit kadrdan jonli harakat yasaysiz.",
  L: [
    { t: "Kalit kadr va oraliq kadrlar", lab: 1,
      g: "O'quvchi kalit kadrlar qo'yib, oraliq harakatni yaratadi va kadr tezligini tushuntiradi.",
      h: "Daftar chetiga chizilgan odamcha varaqlaganda nega \"yuradi\"?",
      p: [
        "Animatsiya — tez almashadigan rasmlar. Miya ularni uzluksiz harakat deb qabul qiladi.",
        "Kadr tezligi (fps) — soniyadagi kadrlar soni: kino 24, o'yinlar ko'pincha 60. Kam bo'lsa, harakat uziladi.",
        "Kalit kadrda rassom muhim holatni belgilaydi: boshlanish, eng baland nuqta, oxiri.",
        "Oraliq kadrlarni (tweening) kompyuter o'zi hisoblaydi.",
        "Tezlanish (easing): haqiqiy narsa asta boshlanadi va asta to'xtaydi. Bir tekis harakat robotga o'xshaydi."
      ],
      a: "Pastdagi labda ishlang. To'pni chapdan o'ngga yuboring, keyin o'rtaga kalit kadr qo'yib sakrating. Tezlanishni yoqib, farqini aytib bering.",
      q: [
        ["24 fps da 3 soniyalik animatsiyada necha kadr bor?", "72", "24", "8", "24 × 3 = 72."],
        ["Oraliq kadrlarni kim yaratadi?", "Kompyuter, kalit kadrlar orasini hisoblab", "Rassom, hammasini qo'lda", "Tomoshabin", "Tweening shu ish uchun kerak."]
      ],
      w: "Daftar chetida 16 kadrli sakrayotgan to'p chizing. Qayerda kadrlar zich, qayerda siyrak bo'lishi kerak?" },
    { t: "Harakatni jonli qilish va eksport",
      g: "O'quvchi animatsiya qoidalaridan 3 tasini qo'llaydi va mos fayl turida saqlaydi.",
      h: "Rezina to'p va temir shar bir xil yo'l bosib tushdi. Tomoshabin farqini qanday biladi?",
      p: [
        "Cho'zilish va siqilish: yumshoq narsa yerga tekkanda yassilanadi, lekin hajmi o'zgarmaydi.",
        "Tayyorgarlik: sakrashdan oldin cho'nqayish. Tomoshabin nima bo'lishini oldindan sezadi.",
        "Harakat yo'li egri bo'lsa, tabiiyroq ko'rinadi. Niqob (mask) esa narsaning faqat bir qismini ko'rsatadi.",
        "2D animatsiyada shakl suriladi, 3D da model, yorug'lik va kamera bor — hisoblash ancha uzoq.",
        "Eksport: GIF (qisqa, tovushsiz, 256 rang), MP4 (video), SVG/CSS (veb-sahifa uchun yengil)."
      ],
      a: "Guruhda 5 soniyalik animatsiya rejasini chizing: \"Suv tomchisi\". Kalit kadrlarni raqamlang va qaysi qoidani qayerda ishlatganingizni yozing. Plastilin va telefon bilan stop-motion qilsa ham bo'ladi.",
      q: [
        ["Qahramon sakrashdan oldin cho'nqaydi. Bu qaysi qoida?", "Tayyorgarlik", "Cho'zilish", "Niqob", "Asosiy harakatdan oldingi kichik teskari harakat."],
        ["Tovushli 20 soniyalik rolik uchun mos format?", "MP4", "GIF", "PNG", "GIF tovush saqlamaydi, PNG esa harakatsiz rasm."]
      ],
      w: "10–20 suratdan stop-motion yasang yoki bitta multfilm lavhasida 3 ta qoidani toping." }
  ]
});

CH(18, {
  t: "Elektron xatlarni birlashtirish",
  a: "Bitta xat va bitta jadvaldan har kimga alohida, ismi yozilgan xat chiqarasiz.",
  L: [
    { t: "Asosiy hujjat va ma'lumot manbai", lab: 1,
      g: "O'quvchi birlashtirish maydonlarini qo'yib, har bir yozuvga alohida xat yaratadi.",
      h: "Direktor 300 ota-onaga taklifnoma yubormoqchi, har birida ism bo'lsin. Buni qancha vaqtda yozasiz?",
      p: [
        "Ikki qism kerak: asosiy hujjat (hamma uchun bir xil matn) va ma'lumot manbai (jadval: ism, sinf, ball).",
        "Birlashtirish maydoni — o'rniga jadvaldagi qiymat tushadigan joy: `«Ism»`.",
        "Har bir qator (yozuv) bitta xat beradi. 300 qator — 300 xat.",
        "Jadvalning birinchi qatorida ustun nomlari turishi kerak, maydonlar shu nomlar bilan bog'lanadi.",
        "Birlashtirishdan oldin natijani ko'rib chiqing (preview): bo'sh ism yoki noto'g'ri ustun shu yerda bilinadi."
      ],
      a: "Pastdagi labda ishlang. Xatga maydonlarni qo'ying, bir necha o'quvchining xatini ko'rib chiqing va faqat kerakli odamlarga yuboriladigan qiling.",
      q: [
        ["Jadvalda 45 yozuv bor, filtr yo'q. Nechta xat chiqadi?", "45", "1", "46", "Har bir yozuvga bitta xat, sarlavha qatori hisobga kirmaydi."],
        ["Hamma xatda \"Hurmatli «Ism»\" bo'lib chiqdi. Sababi?", "Maydon qo'yilmagan, oddiy matn yozilgan", "Printer buzilgan", "Jadval juda katta", "Belgilarni qo'lda yozish yetarli emas, maydonni dastur orqali qo'yish kerak."]
      ],
      w: "Oilaviy bayram uchun 6 mehmonli jadval va taklifnoma matnini tuzing, maydonlarni belgilang." },
    { t: "Shartli maydon, filtr va tekshirish",
      g: "O'quvchi shartga qarab o'zgaradigan matn va filtr ishlatadi, yuborishdan oldin xatoni tekshiradi.",
      h: "A'lochiga ham, qoniqarsiz olganga ham bir xil \"Tabriklaymiz!\" xati borsa-chi?",
      p: [
        "Shartli maydon (IF): ball 86 dan yuqori bo'lsa bir matn, aks holda boshqa matn.",
        "Filtr faqat shartga mos yozuvlarni oladi: \"Sinf = 10-A\". Qolganlarga xat chiqmaydi.",
        "To'ldirish maydonlari (`ASK`, `FILLIN`) birlashtirish paytida qiymat so'raydi: masalan, yig'ilish sanasi.",
        "Sana va sonlar jadvaldagidan boshqacha chiqishi mumkin, maydon formatini tekshiring.",
        "Elektron pochta bilan yuborishda manzillar bir-biriga ko'rinmasligi va qabul qiluvchi rozi bo'lishi kerak."
      ],
      a: "Word yoki LibreOffice Writer da haqiqiy birlashtirish qiling: 10 qatorli o'ylab topilgan jadval, 3 maydon, 1 shart, 1 filtr. Kompyuter yetmasa, juftlikda bajaring.",
      q: [
        ["Faqat 11-sinflarga xat chiqarish uchun nima ishlatiladi?", "Filtr", "Shartli formatlash", "Yangi shrift", "Filtr shartga mos yozuvlarnigina qoldiradi."],
        ["Bir xatda ballga qarab har xil gap chiqishi uchun nima kerak?", "Shartli maydon (IF)", "Ikkita printer", "Saralash", "IF har yozuvda shartni tekshirib, matnni tanlaydi."]
      ],
      w: "Uch xil natija uchun (a'lo, yaxshi, qayta topshiradi) xat matnini va shartlarini yozing." }
  ]
});

CH(19, {
  t: "Veb uchun dasturlash",
  a: "JavaScript yozasiz va natijani shu sahifaning o'zida darhol ko'rasiz.",
  L: [
    { t: "Sahifaga jon kiritish: skript va hodisa", lab: 1,
      g: "O'quvchi tugma bosilganda sahifadagi matn va rangni o'zgartiradigan skript yozadi.",
      h: "Tugmani bossangiz, yurakcha qizil bo'ladi. HTML buni o'zi qila oladimi?",
      p: [
        "HTML — sahifa tuzilishi, CSS — ko'rinishi, JavaScript — harakati.",
        "Skript `<script>` ichida yoziladi va brauzerda bajariladi.",
        "`document.getElementById(\"sarlavha\")` sahifadan kerakli elementni topadi.",
        "Hodisa (event) — foydalanuvchi harakati: `onclick` — bosilganda, `onchange` — o'zgarganda.",
        "`textContent` element matnini, `style.color` esa rangini o'zgartiradi. JavaScript katta-kichik harfni farqlaydi."
      ],
      a: "Labdagi kodni ishga tushiring va topshiriqlarni bajaring. Har bir qator nima qilishini sherigingizga ovoz chiqarib tushuntiring.",
      q: [
        ["Elementni id bo'yicha topadigan buyruq?", "document.getElementById()", "document.style()", "onclick()", "U id si mos kelgan bitta elementni qaytaradi."],
        ["`onclick` nima?", "Bosish hodisasi", "Rang nomi", "HTML tegi", "Hodisa yuz berganda unga biriktirilgan funksiya ishlaydi."]
      ],
      w: "3 ta tugmali sahifa yozing: har biri fon rangini boshqasiga o'zgartirsin." },
    { t: "O'zgaruvchi, tur va hisoblash", lab: 1,
      g: "O'quvchi maydondagi matnni songa aylantirib, hisoblash natijasini sahifaga chiqaradi.",
      h: "\"5\" va \"3\" ni qo'shsak, 8 mi yoki 53 mi?",
      p: [
        "`const` — qiymati o'zgarmaydigan, `let` — o'zgaradigan o'zgaruvchi.",
        "Asosiy turlar: son `7`, matn `\"7\"`, mantiqiy `true` / `false`.",
        "Maydondan olingan `value` doim matn. `Number(x)` uni songa aylantiradi.",
        "`+` sonlarni qo'shadi, lekin bittasi matn bo'lsa, ularni ulab qo'yadi: `\"5\" + 3` — `\"53\"`.",
        "Amallar: `+ - * /`, `%` — qoldiq: `7 % 2` — 1."
      ],
      a: "Labdagi kalkulyatorda ataylab xato bor. Avval natijani bashorat qiling, ishga tushiring, sababini toping va tuzating.",
      q: [
        ["`\"5\" + 3` natijasi?", "\"53\"", "8", "Xato chiqadi", "Bittasi matn bo'lgani uchun ular ulanadi."],
        ["`Number(\"12\") + 1` natijasi?", "13", "\"121\"", "12", "Avval matn songa aylandi, keyin qo'shildi."]
      ],
      w: "So'mni dollarga aylantiradigan sahifa yozing. Kurs alohida `const` da tursin." },
    { t: "Shart va sikl", lab: 1,
      g: "O'quvchi `if … else` bilan qaror qabul qiladi va `for` bilan takrorlaydi.",
      h: "Svetofor qanday \"qaror\" qiladi? Uni AGAR so'zi bilan ayting.",
      p: [
        "`if (ball >= 86) { … } else if (ball >= 55) { … } else { … }` — faqat bitta tarmoq bajariladi.",
        "Solishtirish: `===` teng, `!==` teng emas, `<`, `>`, `<=`, `>=`. Bitta `=` esa qiymat beradi.",
        "Bog'lovchilar: `&&` — va, `||` — yoki, `!` — emas.",
        "`for (let i = 1; i <= 10; i++) { … }` — 10 marta takrorlaydi. Boshlanish, shart, qadam.",
        "`while` shart rost ekan, davom etadi. Shart hech qachon yolg'on bo'lmasa, sikl to'xtamaydi."
      ],
      a: "Labda baho chiqaradigan dasturni to'ldiring va ko'paytirish jadvalini sikl bilan chizing. Chegaraviy qiymatlarni (55, 86) sinashni unutmang.",
      q: [
        ["`for (let i = 0; i < 5; i++)` necha marta bajariladi?", "5", "4", "6", "i qiymatlari: 0, 1, 2, 3, 4."],
        ["\"Yosh 6 dan 18 gacha\" sharti qanday yoziladi?", "yosh >= 6 && yosh <= 18", "yosh >= 6 || yosh <= 18", "yosh > 6 && yosh < 18", "Ikkala shart ham rost bo'lishi kerak, shuning uchun &&. 6 va 18 ham kirsin deb >= va <= yoziladi."]
      ],
      w: "1 dan 100 gacha 3 ga ham, 5 ga ham bo'linadigan sonlarni chiqaring." },
    { t: "Funksiya va massiv", lab: 1,
      g: "O'quvchi massivni sikl bilan aylanib chiqadigan va natija qaytaradigan funksiya yozadi.",
      h: "Choy damlashni har safar boshidan tushuntirasizmi yoki \"choy damla\" deysizmi?",
      p: [
        "Funksiya — nom berilgan buyruqlar to'plami. Bir marta yoziladi, ko'p marta chaqiriladi.",
        "`function kvadrat(x) { return x * x; }` — `x` parametr, `return` natijani qaytaradi.",
        "Massiv — tartibli ro'yxat: `const ballar = [80, 65, 92]`. Sanash 0 dan: `ballar[0]` — 80.",
        "`ballar.length` — elementlar soni, `ballar.push(70)` oxiriga qo'shadi.",
        "`for (const b of ballar) { … }` har bir elementni navbat bilan oladi."
      ],
      a: "Labda o'rtacha ballni va eng yuqori ballni topadigan funksiyalarni yozing. Avval qadamlarni o'zbekcha yozib oling.",
      q: [
        ["`const a = [4, 7, 9]`. `a[1]` nechaga teng?", "7", "4", "9", "Sanash 0 dan boshlanadi: a[0] = 4, a[1] = 7."],
        ["`return` nima qiladi?", "Funksiya natijasini qaytaradi", "Sahifani yangilaydi", "Siklni boshidan boshlaydi", "Chaqirilgan joyga qiymat keladi va funksiya tugaydi."]
      ],
      w: "Massivdagi juft sonlarni sanaydigan funksiya yozing va 3 xil massivda sinang." },
    { t: "Loyiha: ro'yxatdan o'tish formasi", lab: 1,
      g: "O'quvchi formadagi ma'lumotni tekshiradi va foydalanuvchiga tushunarli xato xabarini chiqaradi.",
      h: "Sayt faqat \"Xato!\" deb yozdi. Nimani tuzatishni bildingizmi?",
      p: [
        "1-bobdagi validatsiya endi kodda: mavjudlik, oraliq, uzunlik.",
        "`ism.trim() === \"\"` — faqat bo'sh joy yozilgan bo'lsa ham, bo'sh deb topadi.",
        "`/^\\d{9}$/.test(tel)` — aynan 9 ta raqam ekanini tekshiradi.",
        "Xabar nima xato va qanday tuzatishni aytsin: \"Yosh 6 dan 18 gacha bo'lsin\".",
        "Brauzerdagi tekshiruvni chetlab o'tish mumkin. Haqiqiy saytda server ham albatta tekshiradi."
      ],
      a: "Labda formani bosqichma-bosqich yakunlang. Keyin kompyuterlarni almashib, qo'shni guruh formasini \"buzishga\" urinib ko'ring.",
      q: [
        ["Nega server ham tekshirishi kerak?", "Brauzer tekshiruvini chetlab o'tsa bo'ladi", "Brauzer sekin", "Server chiroyliroq", "Brauzerdagi kod foydalanuvchi qo'lida, unga to'liq ishonib bo'lmaydi."],
        ["Qaysi xato xabari yaxshiroq?", "Telefon 9 ta raqamdan iborat bo'lsin", "Xato!", "Noto'g'ri ma'lumot", "U nima xato va qanday tuzatishni aytadi."]
      ],
      w: "Formaga elektron pochta maydonini va tekshiruvini qo'shing. 6 ta test qiymati bilan sinang." }
  ]
});
