CH(8, {
  t: "Elektron jadvallar",
  a: "Formula yozasiz, uni nusxalaysiz va jadvalni o'zi hisoblaydigan qilasiz.",
  L: [
    { t: "Jadval tuzilishi va birinchi formula",
      g: "O'quvchi katak manzilini aytadi va katak manzillari bilan formula yozadi.",
      h: "Do'konda 30 xil mahsulot bor. Bittasining narxi o'zgardi. Kalkulyatorda hammasini qayta hisoblaysizmi?",
      p: [
        "Ustun harf bilan, qator raqam bilan belgilanadi. Katak manzili: `B3`. Katakchalar guruhi — diapazon: `B2:B6`.",
        "Katakda matn, son yoki formula turadi. Formula doim `=` bilan boshlanadi.",
        "`=12*3` ishlaydi, lekin `=B2*C2` yaxshiroq: katak o'zgarsa, natija ham o'zi yangilanadi.",
        "Amallar tartibi matematikadagidek: avval qavs, keyin daraja `^`, keyin `*` va `/`, oxirida `+` va `-`.",
        "Qator, ustun va varaqlarga aniq nom berish jadvalni boshqalar ham tushunishiga yordam beradi."
      ],
      a: "Sinfdagi kompyuterda yoki daftarda 5 ta mahsulotli chek tuzing: nomi, narxi, soni. Jami ustuniga formula yozing. Bitta narxni o'zgartirib, nima yangilanganini kuzating.",
      q: [
        ["Qaysi yozuv formula?", "=B2*C2", "B2*C2", "Jami", "Formula tenglik belgisi bilan boshlanadi, aks holda u oddiy matn."],
        ["B2 = 2, C2 = 3. `=B2+C2*4` natijasi?", "14", "20", "24", "Avval ko'paytirish: 3 × 4 = 12, keyin 2 + 12 = 14."]
      ],
      w: "Oilangizning bir haftalik xaridini jadvalga kiriting va jami summani formula bilan hisoblang." },
    { t: "Nisbiy va mutlaq manzil",
      g: "O'quvchi formulani nusxalaganda nima o'zgarishini bashorat qiladi va `$` ni joyida ishlatadi.",
      h: "\"Chapdagi qo'shningga ber\" va \"Alisherga ber\" degan topshiriq farqi nimada? Ikkalasini 3 kishi bajarsin.",
      p: [
        "Nisbiy manzil `A1` nusxalanganda siljiydi: pastga bitta katak — `A2`. Bu \"chapdagi qo'shni\" kabi.",
        "Mutlaq manzil `$A$1` hech qachon siljimaydi. Bu \"Alisher\" kabi aniq joy.",
        "Aralash manzil: `$A1` da ustun, `A$1` da qator qotadi.",
        "Umumiy qiymat (dollar kursi, chegirma foizi) bitta katakda turadi va unga `$` bilan murojaat qilinadi.",
        "Ko'p uchraydigan xato: `$` unutiladi va nusxalangan formulalar bo'sh katakka qarab 0 chiqaradi."
      ],
      a: "Ko'paytirish jadvalini bitta formula bilan tuzing: birinchi qator va birinchi ustunda 1–9, B2 ga `=$A2*B$1` yozib, hammasiga nusxalang. Nega `$` aynan shu joylarda?",
      q: [
        ["D2 dagi `=B2*$F$1` formulasi D3 ga nusxalandi. Nima bo'ladi?", "=B3*$F$1", "=B3*$F$2", "=B2*$F$1", "B2 nisbiy, shuning uchun siljidi. $F$1 qotib turadi."],
        ["Faqat ustun qotishi uchun qanday yoziladi?", "$A1", "A$1", "$A$1", "Dollar belgisi o'zidan keyingi qismni qotiradi."]
      ],
      w: "Dollar kursi bitta katakda turgan jadval tuzing: 5 ta narsa narxi dollarda va so'mda." },
    { t: "Funksiyalar: SUM, AVERAGE, IF",
      g: "O'quvchi diapazon bilan ishlaydigan funksiyalarni va shartli `IF` ni qo'llaydi.",
      h: "Sinf jurnalida 30 ta baho. O'rtachasini, eng yuqorisini va nechta \"5\" borligini 1 daqiqada topa olasizmi?",
      p: [
        "`SUM(B2:B6)` yig'indi, `AVERAGE` o'rtacha, `MIN` va `MAX` eng kichik va eng katta, `COUNT` sonlar soni.",
        "`IF(shart; rost bo'lsa; yolg'on bo'lsa)`: `=IF(B2>=55;\"O'tdi\";\"Qoldi\")`.",
        "Shartlarni `AND` va `OR` bilan birlashtirish mumkin: `=IF(AND(B2>=55;C2>=55);\"O'tdi\";\"Qoldi\")`.",
        "`COUNTIF(B2:B6;\">=86\")` shartga mos kataklarni sanaydi, `SUMIF` esa mos qatorlarni qo'shadi.",
        "Ajratuvchi belgi dastur sozlamasiga bog'liq: ayrim kompyuterda `;`, ayrimida `,` yoziladi."
      ],
      a: "Sinf 10 ta o'ylab topilgan ball yozsin. Guruhlar poyga qiladi: o'rtacha, eng yuqori, 55 dan past nechta. Har javob formula bilan bo'lsin.",
      q: [
        ["B2 = 60. `=IF(B2>=55;\"O'tdi\";\"Qoldi\")` nima chiqaradi?", "O'tdi", "Qoldi", "60", "60 ≥ 55 — shart rost, shuning uchun birinchi natija chiqadi."],
        ["55 dan past baholar sonini qaysi formula topadi?", "=COUNTIF(B2:B11;\"<55\")", "=SUM(B2:B11)", "=MIN(B2:B11)", "COUNTIF shartga mos kataklarni sanaydi."]
      ],
      w: "Fanlaringizdan 6 ta baho kiriting: o'rtacha, eng yuqori va \"yaxshilash kerak\" izohini IF bilan chiqaring." },
    { t: "VLOOKUP va jadvaldan qidirish", lab: 1,
      g: "O'quvchi kod bo'yicha qiymatni `VLOOKUP` bilan topadi va aniq moslikni tanlaydi.",
      h: "Kassir shtrix-kodni o'qitadi va narx o'zi chiqadi. Kompyuter narxni qayerdan topdi?",
      p: [
        "`VLOOKUP(nimani; qayerdan; nechanchi ustun; FALSE)` jadvalning birinchi ustunidan qidiradi.",
        "Misol: `=VLOOKUP(A2;$F$2:$H$5;3;FALSE)` — A2 dagi kodni F ustunidan topib, 3-ustundagi qiymatni oladi.",
        "`FALSE` — aynan bir xil kod kerak. `TRUE` esa oraliqlar uchun va jadval tartiblangan bo'lishi shart.",
        "Qidiruv jadvali `$` bilan qotiriladi, aks holda nusxalaganda pastga siljib ketadi.",
        "`#N/A` xatosi \"topilmadi\" degani. Ko'pincha sababi: ortiqcha bo'sh joy yoki kod yo'qligi."
      ],
      a: "Pastdagi labda topshiriqlarni tartib bilan bajaring. Avval formulani daftarga yozib ko'ring, keyin katakka kiriting.",
      q: [
        ["Kod bo'yicha narx topishda oxirgi qism nega `FALSE`?", "Aynan bir xil kod topilishi uchun", "Tezroq ishlashi uchun", "Natija matn bo'lishi uchun", "TRUE yaqin qiymatni qaytaradi, kod uchun bu xato narx degani."],
        ["`#N/A` chiqdi. Birinchi nimani tekshirasiz?", "Kod jadvalda bormi", "Ekran yorug'ligini", "Katak rangini", "Bu xato qidirilgan qiymat topilmaganini bildiradi."]
      ],
      w: "Maktab oshxonasi menyusini tuzing: kod, taom, narx. Kod yozilganda narx o'zi chiqsin." },
    { t: "Ma'lumotni tekshirish, saralash va diagramma",
      g: "O'quvchi kataklarga cheklov qo'yadi, ma'lumotni saralaydi va savolga mos diagramma tanlaydi.",
      h: "Bitta jadvaldan uch xil diagramma chizildi va uch xil xulosa chiqdi. Qaysi biri to'g'ri?",
      p: [
        "Data validation katakka faqat ruxsat etilgan qiymatni kiritadi: 1–5 oralig'i, ro'yxatdan tanlash, sana.",
        "Shartli formatlash muhim katakni ajratadi: 55 dan past ball qizil bo'lsin.",
        "Saralash qatorlarni tartiblaydi, filtr esa mos kelmaganini vaqtincha yashiradi (o'chirmaydi).",
        "Diagramma savolga qarab tanlanadi: taqqoslash — ustunli, vaqt bo'yicha o'zgarish — chiziqli, butunning ulushi — doiraviy.",
        "Diagrammada sarlavha, o'qlar nomi va birligi bo'lsin. O'q 0 dan boshlanmasa, farq katta bo'lib ko'rinadi."
      ],
      a: "Bitta ma'lumotdan (oylik harorat) ustunli va chiziqli diagramma chizing. Qaysi biri savolga yaxshi javob beradi? Endi o'qni 0 dan emas, 20 dan boshlab, nima o'zgarganini muhokama qiling.",
      q: [
        ["Yil davomidagi harorat o'zgarishini qaysi diagramma yaxshi ko'rsatadi?", "Chiziqli", "Doiraviy", "Jadvalning o'zi", "Chiziq vaqt bo'yicha o'zgarishni ko'rsatadi."],
        ["Filtr qo'yildi va 20 qator ko'rinmay qoldi. Ular qayerda?", "Yashirilgan, o'chirilmagan", "Butunlay o'chgan", "Boshqa faylda", "Filtr olib tashlansa, hamma qator qaytadi."]
      ],
      w: "Bir haftalik uyqu soatingizni yozing, mos diagramma chizing va bitta xulosa yozing." },
    { t: "Model tuzish: \"agar shunday bo'lsa-chi?\"",
      g: "O'quvchi kirish qiymatini ajratib, jadval modelida turli holatlarni sinaydi va modelni tekshiradi.",
      h: "Maktab yarmarkasida limonad sotmoqchisiz. Nechta stakan sotsangiz, zarar ko'rmaysiz?",
      p: [
        "Model — haqiqiy holatning hisoblanadigan soddalashtirilgan ko'rinishi: narx, xarajat, foyda.",
        "Kirish qiymatlari alohida turadi (narx, son), formulalar ularga murojaat qiladi. Shunda holatni almashtirish oson.",
        "What-if tahlil: \"narx 5000 bo'lsa-chi?\" Goal Seek esa teskari ishlaydi: kerakli natija uchun kirish qiymatini topadi.",
        "Modelni sinash: oddiy, chegaraviy (0) va noto'g'ri (−5) qiymatlarni kiritib, natijani qo'lda hisob bilan solishtiring.",
        "Modelning cheklovi: u faqat siz kiritgan omillarni hisobga oladi. Ob-havo yomg'irli bo'lishini bilmaydi."
      ],
      a: "Limonad modelini tuzing: doimiy xarajat 60 000 so'm, bitta stakan tannarxi 2 000 so'm, sotuv narxi 5 000 so'm. Zarar ko'rmaslik uchun nechta stakan kerak? (Javob: 20.)",
      q: [
        ["Kerakli foyda uchun sotuv sonini topadigan vosita?", "Goal Seek", "Filtr", "Shartli formatlash", "U natijadan kirish qiymatiga qarab hisoblaydi."],
        ["Nega narx formulaning ichiga yozilmaydi?", "O'zgarganda bitta katakni almashtirish kifoya bo'lishi uchun", "Formula uzunroq bo'lishi uchun", "Fayl rangli bo'lishi uchun", "Kirish qiymati alohida katakda tursa, model oson o'zgaradi."]
      ],
      w: "Telefon uchun pul yig'ish modelini tuzing: narx, oylik jamg'arma, necha oy. Ikki holatni solishtiring." }
  ]
});

CH(9, {
  t: "Ma'lumotlar bazasi va fayl tushunchasi",
  a: "Bitta chalkash jadvalni tartibli bazaga aylantirasiz va so'rov bilan javob topasiz.",
  L: [
    { t: "Jadval, yozuv, maydon va ma'lumot turi",
      g: "O'quvchi jadval qismlarini nomlaydi va maydonga mos ma'lumot turini tanlaydi.",
      h: "Telefon raqamini son deb saqlasak, 0 bilan boshlangan raqamga nima bo'ladi?",
      p: [
        "Jadval bitta narsa haqida (O'quvchi). Qator — yozuv: bitta o'quvchi. Ustun — maydon: uning ismi, sinfi.",
        "Ma'lumot turlari: matn, butun son, o'nli son, sana/vaqt, mantiqiy (ha/yo'q).",
        "Tur ishga qarab tanlanadi: hisoblanmaydigan raqam (telefon, pasport) — matn.",
        "Birlamchi kalit har bir yozuvni yagona qiladi: o'quvchi ID si. Ism kalit bo'la olmaydi, chunki takrorlanadi.",
        "To'g'ri tur xatoni kamaytiradi va saralashni to'g'ri qiladi: matnda \"10\" soni \"9\" dan oldin turadi."
      ],
      a: "Maktab kutubxonasi uchun \"Kitob\" jadvalini loyihalang: 6 ta maydon, har biriga tur va bitta namuna. Kalitni belgilang.",
      q: [
        ["Telefon raqami uchun eng mos tur?", "Matn", "Butun son", "Sana", "U bilan hisoblanmaydi va boshidagi 0 yo'qolmasligi kerak."],
        ["Nega ism birlamchi kalit bo'la olmaydi?", "Ikki kishining ismi bir xil bo'lishi mumkin", "Ism uzun bo'ladi", "Ism matn turida", "Kalit har bir yozuvni yagona qilib ajratishi shart."]
      ],
      w: "Sevimli o'yiningiz yoki ilovangiz qanday jadval saqlashi mumkin? 5 maydon va turini yozing." },
    { t: "Jadvallar bog'lanishi",
      g: "O'quvchi birga-bir, birga-ko'p va ko'pga-ko'p bog'lanishni ajratadi, tashqi kalitni ko'rsatadi.",
      h: "Bitta o'qituvchi 5 sinfga dars beradi. Uning telefon raqamini 5 joyga yozish kerakmi?",
      p: [
        "Tashqi kalit — boshqa jadvaldagi birlamchi kalitga ishora: O'quvchi jadvalidagi SinfID.",
        "Birga-ko'p: bitta sinf — ko'p o'quvchi. Eng ko'p uchraydi. Tashqi kalit \"ko'p\" tomonda turadi.",
        "Birga-bir: bitta davlat — bitta poytaxt.",
        "Ko'pga-ko'p: o'quvchi va to'garak. Uni to'g'ridan-to'g'ri bog'lab bo'lmaydi, orada uchinchi jadval kerak (A'zolik).",
        "Referensial yaxlitlik: mavjud bo'lmagan sinfga o'quvchi yozib bo'lmaydi, ichida o'quvchisi bor sinfni o'chirib bo'lmaydi."
      ],
      a: "Kartochkalarda O'quvchi, To'garak, O'qituvchi, Sinf jadvallarini yozing. Ip yoki chiziq bilan bog'lang va har chiziqqa 1:1, 1:N yoki N:N belgisini qo'ying.",
      q: [
        ["Sinf va o'quvchi orasidagi bog'lanish?", "Birga-ko'p", "Birga-bir", "Ko'pga-ko'p", "Bitta sinfda ko'p o'quvchi, har o'quvchi esa bitta sinfda."],
        ["O'quvchi ko'p to'garakka, to'garak ko'p o'quvchiga ega. Nima kerak?", "Oradagi uchinchi jadval", "Bitta katta jadval", "Hech narsa", "Ko'pga-ko'p bog'lanish ikkita birga-ko'pga ajratiladi."]
      ],
      w: "Kinoteatr uchun Film, Zal, Seans jadvallarini chizing va bog'lanish turini yozing." },
    { t: "Normallashtirish",
      g: "O'quvchi takrorni topadi va jadvalni 1NF, 2NF, 3NF bosqichlari bilan ajratadi.",
      h: "Jadvalda \"10-A, Karimova\" 28 marta yozilgan. Sinf rahbari almashdi. Nechta joyni tuzatasiz va bittasini unutsangiz-chi?",
      p: [
        "Takror ma'lumot xavfli: bir joyda tuzatilib, boshqa joyda eski qolsa, baza o'ziga zid bo'ladi.",
        "1NF: har katakda bitta qiymat. \"Futbol, shaxmat\" bitta katakda turmaydi, har yozuvning kaliti bor.",
        "2NF: 1NF va kalit bo'lmagan maydon butun kalitga bog'liq (murakkab kalitning yarmiga emas).",
        "3NF: 2NF va maydon boshqa kalitsiz maydonga bog'liq emas. O'quvchi → Sinf → Sinf rahbari zanjiri ajratiladi.",
        "Natija: har bir dalil faqat bir joyda. Kamchiligi: javob olish uchun jadvallarni birlashtirish kerak."
      ],
      a: "Doskada \"O'quvchi, Sinf, Sinf rahbari, To'garaklar\" jadvalini chizing. Bosqichma-bosqich 1NF, 2NF, 3NF ga keltiring. Oxirida nechta jadval chiqdi?",
      q: [
        ["Bitta katakda \"futbol, shaxmat\" turibdi. Qaysi qoida buzilgan?", "1NF", "2NF", "3NF", "1NF har katakda faqat bitta qiymat bo'lishini talab qiladi."],
        ["O'quvchi jadvalida sinf rahbari ham yozilgan. Qaysi bosqich buni ajratadi?", "3NF", "1NF", "Hech biri", "Rahbar o'quvchiga emas, sinfga bog'liq — bu kalitsiz maydon orqali bog'lanish."]
      ],
      w: "Do'kon chekini jadvalga yozib, uni 3NF ga keltiring: Mijoz, Buyurtma, Mahsulot, Buyurtma qatori." },
    { t: "So'rovlar", lab: 1,
      g: "O'quvchi bir va bir necha shartli so'rov tuzadi, `AND` va `OR` farqini tushuntiradi.",
      h: "Sinfda \"qiz bola VA futbolchi\"lar tursin. Endi \"qiz bola YOKI futbolchi\"lar tursin. Qaysi safar ko'p odam turdi?",
      p: [
        "So'rov jadvaldan faqat kerakli yozuv va maydonlarni chiqaradi. Asl ma'lumot o'zgarmaydi.",
        "Solishtirish: `=`, `<>`, `<`, `>`, `<=`, `>=`. Matn qismi: `LIKE 'A%'` — A bilan boshlanadi.",
        "`AND` — ikkala shart ham rost, natija kamayadi. `OR` — kamida bittasi rost, natija ko'payadi.",
        "Hisoblanadigan so'rov: guruhlab sanash, o'rtacha topish (`COUNT`, `AVG`, `GROUP BY`).",
        "Parametrli so'rov har safar qiymatni so'raydi: \"Qaysi sinf?\" Bitta so'rov hamma sinfga yetadi."
      ],
      a: "Pastdagi labda ishlang. Avval nechta yozuv chiqishini ko'z bilan sanab taxmin qiling, keyin so'rovni bajaring.",
      q: [
        ["\"10-A sinfdagi a'lochilar\" uchun qaysi bog'lovchi?", "AND", "OR", "NOT", "Yozuv ikkala shartga ham mos kelishi kerak."],
        ["So'rov bajarilgach, jadvaldagi qolgan yozuvlar nima bo'ladi?", "O'zgarmaydi", "O'chadi", "Boshqa faylga ko'chadi", "Tanlash so'rovi faqat ko'rsatadi."]
      ],
      w: "\"Kitob\" jadvaliga 5 ta savol yozing va har birini shart ko'rinishiga keltiring." },
    { t: "Forma, hisobot, fayl turlari va kirish usullari",
      g: "O'quvchi forma va hisobot vazifasini ajratadi, fayl turi va faylga kirish usulini tanlaydi.",
      h: "Kutubxonachi 40 ustunli jadvalga to'g'ridan-to'g'ri yozsa, nima xato ketishi mumkin?",
      p: [
        "Forma — ma'lumot kiritish oynasi: aniq yorliq, tanlov ro'yxati, tekshiruv. Hisobot — natijani o'qish va chop etish uchun.",
        "Umumiy fayl formatlari (`csv`, `txt`, `rtf`) turli dasturda ochiladi. Maxsus formatlar esa ko'proq imkoniyat saqlaydi.",
        "Ketma-ket kirish: yozuvlar boshidan birma-bir o'qiladi. Hammasini qayta ishlashga qulay (oylik).",
        "Indeksli va to'g'ridan-to'g'ri kirish: kerakli yozuvga tez o'tadi. Bitta yozuvni izlashga qulay (bilet).",
        "Baza boshqaruvi (MBBT) foydalanuvchi huquqi, zaxira nusxa va bir vaqtda ishlashni ta'minlaydi."
      ],
      a: "Kutubxona uchun kitob qo'shish formasini qog'ozda chizing. Qaysi maydon ro'yxatdan tanlanadi, qaysi biri o'zi to'ladi? Qo'shni guruh xato kiritishga urinib ko'rsin.",
      q: [
        ["10 000 xodimning hammasiga oylik hisoblash. Qaysi kirish usuli?", "Ketma-ket", "To'g'ridan-to'g'ri", "Tasodifiy", "Hamma yozuv baribir navbat bilan o'qiladi."],
        ["Ma'lumotni boshqa dasturga o'tkazish uchun qulay format?", "csv", "exe", "jpg", "csv oddiy matn, uni deyarli har qanday jadval dasturi ochadi."]
      ],
      w: "Maktabdagi bitta qog'oz blankani toping va uni elektron formaga aylantirib chizing." }
  ]
});

CH(10, {
  t: "Audio va videofaylni tahrirlash",
  a: "Tovush raqamga qanday aylanishini eshitasiz, fayl hajmini hisoblaysiz va qisqa rolik montaj qilasiz.",
  L: [
    { t: "Tovush qanday raqamga aylanadi", lab: 1,
      g: "O'quvchi diskretlash chastotasi va razryad ta'sirini tushuntiradi, audio hajmini hisoblaydi.",
      h: "Telefonda yozilgan ovozingiz nega boshqacharoq eshitiladi? Tovushni raqam bilan qanday yozib olish mumkin?",
      p: [
        "Tovush — havo tebranishi. Kompyuter uning balandligini soniyada ming marta o'lchab yozadi.",
        "Diskretlash chastotasi — bir soniyadagi o'lchovlar soni: 44 100 Hz. Kam bo'lsa, tovush bo'g'iq chiqadi.",
        "Razryad (bit chuqurligi) — har o'lchovning aniqligi: 16 bit. Kam bo'lsa, shovqin qo'shiladi.",
        "Hajm (bit) = chastota × razryad × kanal × soniya. Baytga o'tish uchun 8 ga bo'linadi.",
        "Siqish: yo'qotishli (MP3 — kichik, ozgina sifat yo'qoladi) va yo'qotishsiz (FLAC — asl holiga qaytadi)."
      ],
      a: "Pastdagi labda ishlang. Chastotani va razryadni kamaytirib, to'lqin ham, tovush ham qanday o'zgarishini solishtiring.",
      q: [
        ["Chastota 2 baravar oshsa, siqilmagan fayl hajmi?", "2 baravar oshadi", "O'zgarmaydi", "Yarmiga kamayadi", "Hajm o'lchovlar soniga to'g'ri proporsional."],
        ["MP3 qanday siqish turi?", "Yo'qotishli", "Yo'qotishsiz", "Shifrlash", "U quloq kam sezadigan qismni butunlay olib tashlaydi."]
      ],
      w: "Telefoningizda 10 soniya ovoz yozing, fayl turi va hajmini toping. Siqilmagan holatda qancha bo'lishini hisoblang." },
    { t: "Audio montaj",
      g: "O'quvchi qirqish, fade, normallashtirish va shovqin tozalashni o'rniga qarab ishlatadi.",
      h: "Radio lavhasida suhbatdosh 40 soniya o'ylab qoldi. Tinglovchi buni eshitishi kerakmi?",
      p: [
        "Qirqish (trim) keraksiz bosh va oxirni, kesish (cut) o'rtadagi qismni oladi.",
        "Fade in va fade out tovushni asta kirgizadi va chiqaradi, crossfade ikki bo'lakni silliq ulaydi.",
        "Normallashtirish umumiy balandlikni kerakli darajaga keltiradi. Juda baland bo'lsa, tovush buziladi (clipping).",
        "Shovqin tozalash uchun yozuvda 1–2 soniya jimlik qoldiring: dastur shovqin namunasini shundan oladi.",
        "Asl yozuvni saqlang va nusxada ishlang. Suhbatni ma'nosi o'zgaradigan qilib kesmang."
      ],
      a: "Guruhda 30 soniyalik maktab e'lonini yozing. Audacity kabi bepul dasturda qirqing, fade qo'shing va mp3 ga chiqaring. Bepul dastur bo'lmasa, montaj rejasini qog'ozda vaqt bo'yicha chizing.",
      q: [
        ["Ikki musiqa bo'lagini silliq ulash uchun nima kerak?", "Crossfade", "Normallashtirish", "Qirqish", "Biri pasayayotganda ikkinchisi ko'tariladi."],
        ["Tovush juda baland yozilib, buzilib qoldi. Bu qanday ataladi?", "Clipping", "Fade", "Trim", "To'lqin tepasi kesilib qoladi va uni to'liq tiklab bo'lmaydi."]
      ],
      w: "Podkast yoki radio lavhasini 2 daqiqa tinglang va 3 ta montaj usulini vaqti bilan yozing." },
    { t: "Video montaj va eksport",
      g: "O'quvchi rolik rejasini tuzadi, o'tish, titr va subtitrni qo'llaydi, mos eksport sozlamasini tanlaydi.",
      h: "1 daqiqalik rolik 3 GB chiqdi va Telegramga sig'madi. Nimani o'zgartirasiz?",
      p: [
        "Avval storyboard: kadr, matn, ovoz va davomiylik. Rejasiz montaj eng ko'p vaqt oladi.",
        "Vaqt chizig'ida kliplar qirqiladi va tartiblanadi. O'tishlar kam bo'lsa, rolik professionalroq ko'rinadi.",
        "Subtitr ovozsiz ko'radiganlar va eshitishi cheklanganlar uchun kerak. Yozuv fon bilan aniq ajralsin.",
        "Hajmga ta'sir qiladi: o'lcham (1080p, 720p), kadr tezligi (25–60 fps), bitreyt va davomiylik.",
        "Birovning musiqasi va videosi mualliflik huquqi bilan himoyalangan. Ruxsat, litsenziya va manbani tekshiring."
      ],
      a: "6 kadrli storyboard chizing: \"Maktabimizda bir kun\". Har kadrga soniya, matn va ovozni yozing. Vaqt bo'lsa, telefonda suratga oling.",
      q: [
        ["Rolik hajmini kamaytirish uchun nima qilinadi?", "Bitreyt yoki o'lcham kamaytiriladi", "Titr rangi o'zgartiriladi", "Fayl nomi qisqartiriladi", "Soniyasiga kamroq ma'lumot yozilsa, fayl kichrayadi."],
        ["Subtitr kimga foydali?", "Eshitishi cheklangan va ovozsiz ko'radiganlarga", "Faqat chet elliklarga", "Hech kimga", "Ma'no faqat tovushda qolib ketmaydi."]
      ],
      w: "30 soniyalik foydali rolik suratga oling va montaj qiling. Ishlatgan musiqangiz manbasini yozing." }
  ]
});

CH(11, {
  t: "Yangi texnologiyalar",
  a: "Mashinali o'qitishni o'z qo'lingiz bilan sinaysiz va yangi texnologiyaning foyda-zararini baholaysiz.",
  L: [
    { t: "Sun'iy intellekt va mashinali o'qitish", lab: 1,
      g: "O'quvchi namuna va belgidan model qanday \"o'rganishini\" ko'rsatadi, xato sababini topadi.",
      h: "Kichkina bolaga olma bilan nokni qanday o'rgatasiz: qoida aytibmi yoki misol ko'rsatibmi?",
      p: [
        "Oddiy dastur odam yozgan qoidaga amal qiladi. Mashinali o'qitishda model misollardan qonuniyat topadi.",
        "O'qitish ma'lumoti: belgilar (og'irlik, shirinlik) va to'g'ri javob (olma, nok).",
        "Eng yaqin qo'shnilar usuli: yangi nuqta yaqinidagi misollar ko'pchiligi qaysi sinfda bo'lsa, o'shani tanlaydi.",
        "Misol kam yoki bir tomonlama bo'lsa, model ham xato va adolatsiz qaror qiladi.",
        "Model \"tushunmaydi\", u ehtimolni hisoblaydi. Shuning uchun muhim qarorni odam tekshiradi."
      ],
      a: "Pastdagi labda ishlang. Modelni o'zingiz o'qiting, keyin ataylab noto'g'ri misollar berib, uni \"adashtiring\".",
      q: [
        ["Model faqat qizil olmalarda o'qitilgan. Yashil olmada nima bo'lishi mumkin?", "Xato qiladi, chunki bunday misol ko'rmagan", "Hammasini to'g'ri topadi", "O'zi yangi misol topadi", "Model faqat o'qitish ma'lumotidagi qonuniyatni biladi."],
        ["Oddiy dasturdan mashinali o'qitishning farqi?", "Qonuniyatni misollardan topadi", "Internetsiz ishlamaydi", "Hech qachon xato qilmaydi", "Qoidani odam yozmaydi, model ma'lumotdan chiqaradi."]
      ],
      w: "SI ishlatadigan 3 ta xizmatni toping. U qanday ma'lumotda o'qitilgan bo'lishi mumkin va qachon adashadi?" },
    { t: "3D bosma, IoT, AR/VR va blokcheyn",
      g: "O'quvchi 4 ta texnologiyani tushuntiradi va jamiyatga ta'sirini ikki tomondan baholaydi.",
      h: "Protez qo'lni 3D printerda bosib chiqarsa bo'ladi. Qurol qismini ham. Bu texnologiya yaxshimi yoki yomonmi?",
      p: [
        "3D bosma narsani qatlam-qatlam quradi: protez, ehtiyot qism, uy maketi. Kamchiligi: sekin, material cheklangan.",
        "IoT (narsalar interneti): datchikli qurilmalar tarmoqqa ulanadi — aqlli chiroq, sug'orish. Xavfi: himoyasiz qurilma.",
        "AR haqiqiy ko'rinishga raqamli qatlam qo'shadi, VR esa butunlay sun'iy muhitga olib kiradi.",
        "Blokcheyn — ko'p kompyuterda saqlanadigan, o'zgartirish juda qiyin bo'lgan yozuvlar zanjiri.",
        "Baholashda 4 savol: kimga foyda, kimga zarar, qancha turadi, kim javob beradi?"
      ],
      a: "Sudlov o'yini: bitta texnologiyani \"sudga\" torting. Bir guruh himoya qiladi, ikkinchisi ayblaydi, uchinchisi hakam. Har tomon 3 ta dalil keltirsin.",
      q: [
        ["Telefon kamerasida xonangizga virtual stol qo'yib ko'rdingiz. Bu nima?", "AR", "VR", "IoT", "Haqiqiy ko'rinish qoldi va unga raqamli narsa qo'shildi."],
        ["Himoyasiz aqlli kameraning asosiy xavfi?", "Begona odam ko'rishi yoki boshqarishi", "Ko'p joy egallashi", "Rangi o'chishi", "IoT qurilma tarmoqqa ulangan, demak unga masofadan kirish mumkin."]
      ],
      w: "Mahallangizdagi bitta muammoni yangi texnologiya bilan yechish g'oyasini bir sahifada yozing: foyda, xavf, narx." }
  ]
});

CH(12, {
  t: "Axborot texnologiyalarining jamiyatdagi o'rni va ta'siri",
  a: "Bitta o'zgarish kimga foyda, kimga zarar keltirishini har tomondan ko'rasiz.",
  L: [
    { t: "Onlayn savdo, bank va masofaviy ish", lab: 1,
      g: "O'quvchi raqamli xizmat ta'sirini mijoz, xodim va biznes nuqtai nazaridan ajratadi.",
      h: "Bank barcha bo'limini yopib, faqat ilovada ishlaydigan bo'ldi. Kim xursand, kim xafa?",
      p: [
        "Onlayn savdo: mijozga tanlov va vaqt tejash, sotuvchiga katta bozor. Kamchiligi: mahsulotni ushlab ko'rib bo'lmaydi, firibgarlik xavfi.",
        "Onlayn bank: navbatsiz to'lov va nazorat. Kamchiligi: filiallar yopilishi, ko'nikmasi yo'qlar qiynalishi.",
        "Masofaviy ish: yo'l vaqti yo'q, boshqa shaharda ishlash mumkin. Kamchiligi: yolg'izlik, ish va dam chegarasi yo'qolishi.",
        "Ish o'rni ham yo'qoladi, ham paydo bo'ladi: kassir kamayadi, kuryer va dasturchi ko'payadi. Qayta o'qish zarur bo'ladi.",
        "Yaxshi javobda har doim kim uchun ekani aytiladi: \"mijoz uchun foyda, chunki …\"."
      ],
      a: "Pastdagi labda ishlang. Har bir ta'sir kimga tegishli ekanini va u foyda yoki zarar ekanini hal qiling. Keyin o'zingiz yana ikkita ta'sir ayting.",
      q: [
        ["Onlayn bankning keksa mijoz uchun kamchiligi?", "Ilovadan foydalanish ko'nikmasi yetishmasligi", "Filial uyiga yaqinligi", "Pul turlari ko'payishi", "Filial yopilsa, ko'nikmasi yo'q odam xizmatdan uzilib qoladi."],
        ["Masofaviy ishning xodimga foydasi?", "Yo'lga vaqt ketmaydi", "Kompyuter kerak bo'lmaydi", "Rahbar bo'lmaydi", "Tejalgan vaqtni ish yoki dam olishga sarflash mumkin."]
      ],
      w: "Oilangiz bilan suhbatlashing: 20 yil oldin to'lov, xarid va aloqa qanday edi? 3 ta farqni jadvalga yozing." },
    { t: "Texnologiya bilan ta'lim va ijtimoiy tarmoq",
      g: "O'quvchi onlayn ta'lim turlarini solishtiradi va ijtimoiy tarmoqdagi axborotni tekshiradi.",
      h: "Bitta xabarni 1000 kishi ulashdi. Bu uning rost ekanini bildiradimi?",
      p: [
        "Onlayn ta'lim turlari: ochiq kurslar, jonli videodars, o'zi baholaydigan mashqlar, elektron jurnal.",
        "Foydasi: istalgan joy va vaqt, o'z sur'ati. Kamchiligi: intizom, internet va muloqot kerak.",
        "Aralash ta'lim ikkalasini birlashtiradi: uyda video, sinfda amaliyot va savol.",
        "Ijtimoiy tarmoq algoritmi sizga yoqadigan narsani ko'rsatadi, shuning uchun bir tomonlama tasavvur hosil bo'lishi mumkin.",
        "Tekshirish: kim yozgan, qachon, manbasi bormi, boshqa ishonchli saytda ham bormi, rasm eski emasmi?"
      ],
      a: "O'qituvchi 3 ta yangilik beradi (bittasi o'ylab topilgan). Guruhlar 5 daqiqada savollar bo'yicha tekshirib, qaysi biri yolg'on ekanini isbotlasin.",
      q: [
        ["Ko'p ulashilgan xabar haqida qaysi fikr to'g'ri?", "Uni ham manbadan tekshirish kerak", "U albatta rost", "Uni o'qib bo'lmaydi", "Ulashishlar soni rostlikni emas, qiziqishni ko'rsatadi."],
        ["Aralash ta'lim nima?", "Onlayn va sinfdagi o'qishni birga qo'llash", "Ikki fanni birga o'qish", "Faqat video ko'rish", "U ikkala usulning kuchli tomonini birlashtiradi."]
      ],
      w: "Bitta shubhali postni 5 savol bilan tekshiring va xulosangizni dalil bilan yozing." }
  ]
});

CH(13, {
  t: "Tarmoqlar",
  a: "Paket manzilga qanday yetishini kuzatasiz, aloqani uzasiz va tarmoqni himoyalaysiz.",
  L: [
    { t: "Tarmoq qurilmalari va topologiya",
      g: "O'quvchi kommutator, router va kirish nuqtasi vazifasini ajratadi, topologiyalarni solishtiradi.",
      h: "Sinfdagi bitta kabel uzildi. Bitta kompyuter ishlamay qoladimi yoki hammasimi?",
      p: [
        "Kommutator (switch) bitta tarmoq ichida ma'lumotni kerakli qurilmaga MAC manzil bo'yicha yuboradi.",
        "Router turli tarmoqlarni bog'laydi va IP manzil bo'yicha yo'l tanlaydi.",
        "Simsiz kirish nuqtasi (AP) qurilmalarni Wi-Fi orqali ulaydi. Uydagi \"router\" odatda uchalasini birga bajaradi.",
        "Yulduz topologiya: hamma markazga ulangan. Bitta kabel uzilsa, bittasi o'chadi, markaz buzilsa — hammasi.",
        "To'r (mesh) topologiya: bir nechta yo'l bor, ishonchli, lekin qimmat."
      ],
      a: "O'yin: o'quvchilar kompyuter, bitta kishi — kommutator. Konvertda \"MAC manzil\" bilan xat yuboring. Keyin kommutatorni \"o'chiring\". Endi to'r topologiyada takrorlang.",
      q: [
        ["Maktab tarmog'ini internetga qaysi qurilma ulaydi?", "Router", "Kommutator", "Printer", "Router turli tarmoqlar orasida yo'l topadi."],
        ["Yulduz topologiyada bitta kompyuter kabeli uzildi. Nima bo'ladi?", "Faqat o'sha kompyuter uziladi", "Hamma tarmoq to'xtaydi", "Hech narsa", "Har qurilma markazga alohida ulangan."]
      ],
      w: "Uydagi yoki maktabdagi tarmoqni chizing: qurilmalar nomi, vazifasi va topologiya turi." },
    { t: "Paketlar va marshrutlash", lab: 1,
      g: "O'quvchi paket tarkibini aytadi va aloqa uzilganda yo'l qanday almashishini tushuntiradi.",
      h: "Kitobni sahifalab, 10 ta konvertda har xil yo'ldan yubordingiz. Do'stingiz uni qanday yig'adi?",
      p: [
        "Ma'lumot paketlarga bo'linadi. Paketda: jo'natuvchi va qabul qiluvchi manzili, tartib raqami, ma'lumot va tekshiruv.",
        "Router har paket uchun eng qulay yo'lni tanlaydi. Paketlar har xil yo'ldan kelishi mumkin.",
        "Qabul qiluvchi ularni raqami bo'yicha yig'adi, yetishmaganini qayta so'raydi (TCP).",
        "Statik marshrut qo'lda yoziladi, dinamik marshrutlashda esa routerlar o'zaro xabarlashib, yo'lni o'zi yangilaydi.",
        "Shuning uchun bitta aloqa uzilsa ham, boshqa yo'l bo'lsa, internet ishlayveradi."
      ],
      a: "Pastdagi labda ishlang. Avval qaysi yo'l eng tez ekanini qo'lda hisoblang. Keyin aloqalarni birma-bir uzib, yo'l qanday almashishini ko'ring.",
      q: [
        ["Paketlar tartibsiz keldi. Kompyuter ularni nima bo'yicha yig'adi?", "Tartib raqami", "Rangi", "Kelgan vaqti", "Har bir paketda uning tartib raqami yozilgan."],
        ["Asosiy aloqa uzildi, sayt esa ochilyapti. Nega?", "Router boshqa yo'lni tanladi", "Sayt kompyuterda saqlangan", "Paketlar kerak emas", "Dinamik marshrutlash muqobil yo'l topadi."]
      ],
      w: "Uydan maktabgacha 3 xil yo'lni vaqti bilan chizing. Bittasi yopilsa, qaysi birini tanlaysiz? Bu marshrutlashga qanday o'xshaydi?" },
    { t: "Protokollar, serverlar va bulut",
      g: "O'quvchi protokol vazifasini misol bilan aytadi, server turlari va bulut xizmatini solishtiradi.",
      h: "Telefonda \"Allo\" deysiz, keyin gaplashasiz, oxirida \"Xayr\". Bu qoidani kim o'rgatgan? Kompyuterlarda-chi?",
      p: [
        "Protokol — aloqa qoidalari to'plami. HTTP va HTTPS — veb sahifa, FTP — fayl, SMTP — xat yuborish, POP3 va IMAP — xat olish.",
        "DNS nomni IP manzilga aylantiradi, DHCP esa yangi qurilmaga IP manzilni o'zi beradi.",
        "Server xizmat ko'rsatadi: fayl, pochta, veb, chop etish serveri. Mijoz so'raydi, server javob beradi.",
        "Peer-to-peer tarmoqda markaziy server yo'q, har qurilma ham so'raydi, ham beradi.",
        "Bulut: xotira va dastur internetdagi serverda. Foydasi: hamma joydan ochiladi. Xavfi: internet va provayderga bog'liqlik."
      ],
      a: "Protokol kartochkalari: bir tomonda vazifa (\"xat yuborish\"), ikkinchisida nomi. Juftlikda 2 daqiqada eng ko'p juft topgan yutadi.",
      q: [
        ["Sayt nomini IP manzilga nima aylantiradi?", "DNS", "FTP", "SMTP", "DNS internetning telefon kitobi kabi ishlaydi."],
        ["Fayllarni bulutda saqlashning xavfi?", "Internet bo'lmasa, ochib bo'lmasligi mumkin", "Fayl og'irlashishi", "Rangini yo'qotishi", "Bulutdagi fayl uzoqdagi serverda turadi."]
      ],
      w: "Bitta saytni ochganda DNS, HTTPS va server qanday tartibda ishlashini 4 qadamda chizing." },
    { t: "Tarmoq xavfsizligi",
      g: "O'quvchi hujum turiga mos himoyani tanlaydi va bir necha qatlam nega kerakligini asoslaydi.",
      h: "Uyingizda temir eshik bor, lekin deraza ochiq. Uy himoyalanganmi?",
      p: [
        "Brandmauer (firewall) kiruvchi va chiquvchi trafikni qoida bo'yicha o'tkazadi yoki to'xtatadi.",
        "DDoS hujumi serverni minglab so'rov bilan band qiladi. Himoya: trafikni filtrlash va taqsimlash.",
        "Autentifikatsiya kimligingizni, avtorizatsiya esa nimaga huquqingiz borligini tekshiradi.",
        "Biometrika (barmoq izi, yuz) unutilmaydi, lekin o'g'irlansa, uni parol kabi almashtirib bo'lmaydi.",
        "Himoya qatlamli bo'ladi: yangilanish, parol, shifrlash, zaxira nusxa, foydalanuvchi bilimi. Bittasi yetarli emas."
      ],
      a: "Maktab tarmog'i himoyachilari: guruhda 5 ta xavfni yozing (fleshka, parol qog'ozda, ochiq Wi-Fi …). Har biriga bitta texnik va bitta tashkiliy chora toping.",
      q: [
        ["Server minglab soxta so'rov bilan band qilindi. Bu nima?", "DDoS hujumi", "Fishing", "Zaxira nusxa", "Maqsad — haqiqiy foydalanuvchilarga xizmatni to'xtatish."],
        ["O'quvchi tizimga kirdi, lekin baholarni o'zgartira olmaydi. Buni nima belgilaydi?", "Avtorizatsiya", "Autentifikatsiya", "DNS", "Kirish — autentifikatsiya, ruxsat etilgan amallar — avtorizatsiya."]
      ],
      w: "Uydagi Wi-Fi xavfsizligini tekshiring: parol kuchi, router paroli almashtirilganmi, mehmon tarmog'i bormi?" }
  ]
});
