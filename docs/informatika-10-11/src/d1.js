CH(1, {
  t: "Ma'lumot, axborot, bilimlar bazasi va ma'lumotni qayta ishlash",
  a: "Ma'lumotni axborotdan ajratasiz, xatoni kompyuterga tuttirasiz va xabarni shifrlaysiz.",
  L: [
    { t: "Ma'lumot, axborot va bilim",
      g: "O'quvchi bitta misolda ma'lumot, axborot va bilimni farqlaydi.",
      h: "Doskaga 39 sonini yozing. Bu nima: yoshmi, poyabzal o'lchamimi, haroratmi? Sinf taxmin qilsin.",
      p: [
        "Ma'lumot — hali ma'nosi noma'lum son, matn, rasm yoki tovush: 39.",
        "Axborot — ma'lumotga izoh va o'rin berilgani: \"Anvarning harorati 39 °C\".",
        "Bilim — axborotdan xulosa chiqara olish: \"39 °C — yuqori harorat, shifokorga murojaat qilish kerak\".",
        "Bilimlar bazasi — mutaxassis bilgan dalil va qoidalar to'plami. Undan 7-bobdagi ekspert tizimlar foydalanadi.",
        "Kod ishlatish yozishni tezlashtiradi va joy tejaydi: \"Toshkent\" o'rniga TSH. Lekin kodni hamma bir xil tushunishi kerak."
      ],
      a: "Juftlikda ishlang. 3 ta son yoki so'z yozing (masalan: 7, qizil, 14:30). Sherigingiz har biriga izoh qo'shib axborotga, keyin xulosa chiqarib bilimga aylantirsin.",
      q: [
        ["Qaysi biri axborot?", "Bugun Buxoroda 31 °C", "31", "TSH, 31, 7", "Son qayerga va nimaga tegishli ekani aytilgan, demak ma'nosi bor."],
        ["Kod ishlatishning kamchiligi qaysi?", "Kodni bilmagan odam uni tushunmaydi", "Yozish sekinlashadi", "Ko'proq joy egallaydi", "Kod qisqa va tez yoziladi, lekin uning ma'nosini bilish kerak."]
      ],
      w: "Uydagi bitta chekni oling. Undan 3 ta ma'lumot, 2 ta axborot va 1 ta xulosa (bilim) yozing." },
    { t: "Ma'lumot manbalari va axborot sifati",
      g: "O'quvchi bevosita va bilvosita manbani farqlaydi, axborot sifatini 5 mezon bilan baholaydi.",
      h: "\"Internetda yozilgan ekan\" degan gapga qachon ishonasiz? Sinf 3 ta shart aytsin.",
      p: [
        "Bevosita manba: ma'lumotni aynan shu maqsadda o'zingiz yig'asiz — so'rovnoma, kuzatish, o'lchash.",
        "Bilvosita manba: boshqa odam boshqa maqsadda yig'gan ma'lumot — sayt, kitob, arxiv. Tez, lekin mos kelmasligi mumkin.",
        "Statik ma'lumot chiqarilgach o'zgarmaydi (bosma kitob). Dinamik ma'lumot yangilanib turadi (ob-havo sayti).",
        "Sifat mezonlari: aniqlik, mavzuga tegishlilik, yangilik, yetarli batafsillik, to'liqlik.",
        "Ortiqcha axborot ham zarar: keraklisini topish qiyinlashadi."
      ],
      a: "Guruhda \"Sinfimiz qaysi sportni yoqtiradi?\" savoliga javob toping. Bir guruh so'rovnoma o'tkazsin, ikkinchisi internetdan qidirsin. Ikkala natijani 5 mezon bo'yicha solishtiring.",
      q: [
        ["Qaysi biri bevosita manba?", "O'zingiz o'tkazgan so'rovnoma", "Gazetadagi maqola", "O'tgan yilgi hisobot", "Bevosita manbada ma'lumotni aynan o'z maqsadingiz uchun yig'asiz."],
        ["Avtobus jadvali 2 yil oldingi. Qaysi mezon buzilgan?", "Yangilik", "Batafsillik", "Tegishlilik", "Jadval mavzuga tegishli, lekin eskirgan."]
      ],
      w: "Bitta yangilikni ikki xil saytdan toping va 5 mezon bo'yicha jadvalda baholang." },
    { t: "Tekshiruv: validatsiya va verifikatsiya", lab: 1,
      g: "O'quvchi ma'lumotga mos validatsiya turini tanlaydi va uning nimani ushlay olmasligini tushuntiradi.",
      h: "Saytda yoshingizga 250 yozsangiz, nima bo'ladi? 15 o'rniga 16 yozsangiz-chi?",
      p: [
        "Validatsiya: kompyuter ma'lumot qoidaga mosligini tekshiradi. U ma'lumot rostligini bilmaydi.",
        "Turlari: oraliq (5–19), uzunlik (9 ta belgi), tur (faqat son), format (AA 1234567), mavjudlik (bo'sh qolmasin), nazorat raqami.",
        "Verifikatsiya: kiritilgan ma'lumot asl manba bilan bir xilligini tekshirish.",
        "Verifikatsiya usullari: ko'z bilan solishtirish va ikki marta kiritish (parolni qayta yozish kabi).",
        "Ikkalasi birga ishlatiladi: validatsiya bema'ni qiymatni, verifikatsiya yozishdagi xatoni ushlaydi."
      ],
      a: "Pastdagi labda ishlang. Har bir maydon uchun tekshiruv tanlang va qaysi xatolar ushlanganini, qaysilari o'tib ketganini sanang.",
      q: [
        ["Bola yoshi 15, lekin 16 yozildi. Buni nima topadi?", "Verifikatsiya", "Oraliq tekshiruvi (5–19)", "Tur tekshiruvi", "16 ham oraliqda va son, shuning uchun validatsiya uni o'tkazib yuboradi."],
        ["Majburiy maydon bo'sh qolmasligini qaysi tekshiruv ta'minlaydi?", "Mavjudlik", "Uzunlik", "Format", "Mavjudlik tekshiruvi maydonda biror qiymat borligini so'raydi."]
      ],
      w: "Maktab kutubxonasiga a'zolik blankasini chizing: 5 ta maydon va har biriga bitta tekshiruv." },
    { t: "Shifrlash va ma'lumotni qayta ishlash usullari",
      g: "O'quvchi simmetrik va asimmetrik shifrlashni farqlaydi, vazifaga mos qayta ishlash usulini tanlaydi.",
      h: "Doskaga yozing: TBMPN. Har bir harf bittadan surilgan. Kim o'qiydi? (Javob: SALOM.)",
      p: [
        "Shifrlash ma'lumotni kalitsiz o'qib bo'lmaydigan qiladi. U o'g'irlashning oldini olmaydi, o'g'irlangan ma'lumotni foydasiz qiladi.",
        "Simmetrik shifrlash: yopish va ochish uchun bitta kalit. Tez, lekin kalitni xavfsiz yetkazish kerak.",
        "Asimmetrik shifrlash: ochiq kalit bilan yopiladi, faqat egasidagi maxfiy kalit bilan ochiladi.",
        "HTTPS saytlarida brauzer va server orasidagi ma'lumot TLS protokoli bilan shifrlanadi.",
        "Qayta ishlash: paketli (ma'lumot yig'ilib, birdan — oylik maosh), onlayn (har bir amal darhol — bilet band qilish), real vaqt (natija keyingi amalga zudlik bilan ta'sir qiladi — avtopilot)."
      ],
      a: "Juftlikda har kim 1 dan 5 gacha kalit tanlab, qisqa so'zni harflarni surish usuli bilan shifrlasin. Avval kalitni aytib, keyin aytmasdan ochishga urinib ko'ring.",
      q: [
        ["Simmetrik shifrlashning asosiy qiyinchiligi nima?", "Kalitni ikkinchi tomonga xavfsiz yetkazish", "Juda sekin ishlashi", "Ikkita kalit kerakligi", "Yopish va ochish kaliti bitta. Uni birov bilib olsa, hamma xabarni o'qiydi."],
        ["Maktabda oylik maoshni hisoblash uchun qaysi usul mos?", "Paketli", "Real vaqt", "Onlayn", "Ma'lumot oy davomida yig'iladi va bir marta hisoblanadi."]
      ],
      w: "Kundalik hayotdan har bir qayta ishlash usuliga bittadan misol toping va nega aynan shu usul ekanini yozing." }
  ]
});

CH(2, {
  t: "Apparat va dasturiy ta'minot",
  a: "Vazifaga mos kompyuter va dastur tanlaysiz, kod qanday bajarilishini ko'rasiz.",
  L: [
    { t: "Kompyuter turlari va apparat ta'minoti",
      g: "O'quvchi superkompyuter, meynfreym va shaxsiy kompyuter vazifasini farqlaydi.",
      h: "Bankda bir vaqtda millionlab odam to'lov qiladi. Uni sinfdagi kompyuter eplay oladimi?",
      p: [
        "Apparat — ushlab ko'rsa bo'ladigan qism: protsessor, xotira, disk, ekran.",
        "Protsessor buyruqni bajaradi, tezkor xotira (RAM) hozir ishlatilayotgan ma'lumotni saqlaydi, disk esa tok o'chganda ham saqlaydi.",
        "Meynfreym: bir vaqtda juda ko'p so'rovga xizmat qiladi va deyarli to'xtamaydi — bank, aviachipta.",
        "Superkompyuter: bitta juda og'ir hisobni tez bajaradi — ob-havo modeli, dori izlash.",
        "Demak, tanlov vazifaga bog'liq: ko'p kichik amalmi yoki bitta ulkan hisobmi."
      ],
      a: "To'rtta vazifani yozing: ertangi ob-havo hisobi, bank to'lovlari, referat yozish, uyali aloqa hisob-kitobi. Har biriga kompyuter turini tanlab, bir gap bilan asoslang.",
      q: [
        ["Tok o'chganda qaysi xotiradagi ma'lumot yo'qoladi?", "Tezkor xotira (RAM)", "Qattiq disk", "Fleshka", "RAM ma'lumotni faqat tok bor paytda saqlaydi."],
        ["Ob-havoni modellashtirish uchun eng mos kompyuter?", "Superkompyuter", "Meynfreym", "Planshet", "Bu bitta juda katta hisob, uni superkompyuter tez bajaradi."]
      ],
      w: "Uydagi bitta qurilmaning protsessori, RAM va xotira hajmini toping va jadvalga yozing." },
    { t: "Tizim dasturlari: operatsion tizim va utilitalar",
      g: "O'quvchi operatsion tizim vazifalarini sanaydi va muammoga mos utilitani tanlaydi.",
      h: "Musiqa eshitib, xabar yozib, fayl yuklab olasiz. Bularni bir vaqtda kim boshqaryapti?",
      p: [
        "Operatsion tizim xotira, protsessor vaqti, fayllar, qurilmalar va foydalanuvchilarni boshqaradi.",
        "Drayver — operatsion tizim bilan qurilma (masalan, printer) orasidagi tarjimon dastur.",
        "Utilita — bitta xizmat ishini bajaradigan dastur: antivirus, zaxira nusxa, arxivlash, diskni tozalash.",
        "Defragmentatsiya bo'lak-bo'lak fayllarni yonma-yon qo'yadi. U aylanadigan qattiq diskda foyda beradi, SSD da kerak emas.",
        "Tizim dasturi kompyuterni ishlatadi, amaliy dastur esa sizning vazifangizni bajaradi."
      ],
      a: "Kartochka o'yini: bir guruh muammo aytadi (\"printer ishlamayapti\", \"disk to'ldi\", \"fayl o'chib ketdi\"), ikkinchisi yordam beradigan dasturni aytadi va sababini tushuntiradi.",
      q: [
        ["Yangi printer ulandi, lekin kompyuter uni tanimayapti. Nima kerak?", "Drayver", "Antivirus", "Matn muharriri", "Drayver operatsion tizimga qurilma bilan \"gaplashishni\" o'rgatadi."],
        ["Qaysi biri operatsion tizim vazifasi emas?", "Referat matnini yozib berish", "Xotirani taqsimlash", "Fayllarni boshqarish", "Matn yozish — amaliy dastur ishi."]
      ],
      w: "Kompyuter yoki telefoningizdagi 3 ta utilitani toping va har biri nima qilishini yozing." },
    { t: "Kompilyator va interpretator", lab: 1,
      g: "O'quvchi ikki tarjimon ishini solishtiradi va qachon qaysi biri qulayligini aytadi.",
      h: "Chet tilidagi kitobni butunlay tarjima qilib berish bilan, suhbatni jonli tarjima qilish orasida qanday farq bor?",
      p: [
        "Protsessor faqat mashina kodini tushunadi. Dasturni unga tarjimon dastur o'giradi.",
        "Kompilyator butun dasturni oldindan tarjima qiladi va tayyor faylni beradi. Xatolar ro'yxati oxirida chiqadi.",
        "Interpretator har bir qatorni o'qib, darhol bajaradi. Birinchi xatoda to'xtaydi.",
        "Kompilyatsiya qilingan dastur tez ishlaydi va asl kodni ko'rsatmaydi. Interpretator esa sinab ko'rish uchun qulay.",
        "Bog'lovchi (linker) dasturning alohida bo'laklarini va kutubxonalarni bitta faylga yig'adi."
      ],
      a: "Pastdagi labda ishlang. Dasturga ataylab xato qo'ying va ikkala tarjimon nima qilishini oldindan taxmin qiling.",
      q: [
        ["Dasturning 8-qatorida xato bor. Interpretator nima qiladi?", "1–7-qatorlarni bajarib, 8-qatorda to'xtaydi", "Hech narsa bajarmaydi", "Xatoni tuzatib, davom etadi", "U qatorma-qator bajaradi, shuning uchun xatogacha bo'lgan qism ishlab bo'ladi."],
        ["Tayyor dasturni mijozga asl kodni ko'rsatmay bermoqchisiz. Nima qulay?", "Kompilyator", "Interpretator", "Drayver", "Kompilyator mashina kodidagi tayyor faylni beradi."]
      ],
      w: "Python, JavaScript va C++ odatda qanday tarjima qilinishini toping va manbasini yozing." },
    { t: "Dastur tanlash va foydalanuvchi interfeysi",
      g: "O'quvchi tayyor va buyurtma dasturni solishtiradi, vazifaga mos interfeys tanlaydi.",
      h: "Bankomatda klaviaturada buyruq yozish kerak bo'lsa, buvingiz undan foydalana olarmidi?",
      p: [
        "Tayyor dastur: darhol olinadi, arzonroq, ko'p sinovdan o'tgan, lekin ortiqcha yoki yetishmaydigan imkoniyati bo'ladi.",
        "Buyurtma dastur: aynan sizga mos, lekin qimmat va uzoq yoziladi.",
        "Ochiq kodli dasturning kodini ko'rish va litsenziyasi doirasida o'zgartirish mumkin. Yopiq kodlida bunday imkon yo'q.",
        "Interfeys turlari: buyruq qatori (tez, lekin buyruqni bilish kerak), grafik (oson), menyuli (bankomat), ovozli va imo-ishorali.",
        "Yaxshi interfeys foydalanuvchiga moslanadi: katta yozuv, aniq tugma, tushunarli xato xabari."
      ],
      a: "Maktab oshxonasi uchun buyurtma ekranini qog'ozda chizing. 1-sinf o'quvchisi ham, oshpaz ham ishlata olsin. Qo'shni guruh uni \"bosib\" sinab ko'rsin.",
      q: [
        ["Noyob ish tartibi bor zavodga qaysi dastur mos?", "Buyurtma dastur", "Tayyor o'yin", "Istalgan bepul dastur", "Tayyor dastur noyob tartibni qo'llamasligi mumkin."],
        ["Buyruq qatorining afzalligi qaysi?", "Tajribali foydalanuvchi uchun tez", "Hech narsa eslab qolish shart emas", "Bolalar uchun eng oson", "Bir qator buyruq ko'p bosishni almashtiradi, lekin buyruqni bilish kerak."]
      ],
      w: "Bitta ilovaning interfeysidan 2 ta qulay va 1 ta noqulay joyini toping, qanday tuzatishni yozing." }
  ]
});

CH(3, {
  t: "Kuzatish va boshqarish",
  a: "Datchik, mikroprotsessor va qurilma birga qanday ishlashini issiqxonada sinaysiz.",
  L: [
    { t: "Datchiklar va kuzatish tizimlari",
      g: "O'quvchi vaziyatga mos datchik tanlaydi va kuzatish qanday ishlashini tushuntiradi.",
      h: "Do'konning eshigi siz yaqinlashganda ochiladi. U sizni qanday \"ko'rdi\"?",
      p: [
        "Datchik atrofdagi kattalikni o'lchaydi: harorat, yorug'lik, namlik, bosim, harakat, tovush.",
        "Datchik signali ko'pincha analog bo'ladi. Uni kompyuter tushunadigan songa analog-raqamli o'zgartirgich (ARO') aylantiradi.",
        "Kuzatish: tizim o'lchaydi, yozib boradi va ogohlantiradi, lekin o'zi hech narsani o'zgartirmaydi.",
        "Kalibrlash — datchikni aniq ma'lum qiymatga moslash. Usiz butun tizim noto'g'ri ma'lumot bilan ishlaydi.",
        "Afzalligi: tinimsiz o'lchaydi, xavfli joyda ishlaydi, charchamaydi."
      ],
      a: "Guruhda bitta joyni tanlang: daryo, kasalxona, muzey yoki ferma. Qaysi 3 ta datchik kerakligini, qachon ogohlantirish berishini yozing va himoya qiling.",
      q: [
        ["Kuzatish tizimi nima qilmaydi?", "O'lchangan narsani o'zi o'zgartirmaydi", "O'lchamaydi", "Ogohlantirmaydi", "O'zgartirish — boshqarish tizimining ishi."],
        ["Analog-raqamli o'zgartirgich nega kerak?", "Datchik signalini kompyuter o'qiydigan songa aylantirish uchun", "Haroratni oshirish uchun", "Internetga ulanish uchun", "Kompyuter raqam bilan ishlaydi, ko'p datchiklar esa uzluksiz signal beradi."],
        ["Muzda datchik 0 °C o'rniga 3 °C ko'rsatyapti. Nima qilish kerak?", "Kalibrlash", "Yana bitta isitkich qo'yish", "Dasturni o'chirish", "Datchik ma'lum qiymatga (erib turgan muz — 0 °C) moslanadi."]
      ],
      w: "Telefoningizda qanday datchiklar borligini toping va har biri qaysi ilovada ishlatilishini yozing." },
    { t: "Boshqarish va teskari aloqa", lab: 1,
      g: "O'quvchi o'lchash, solishtirish va harakat aylanasini chizadi, datchik buzilsa nima bo'lishini bashorat qiladi.",
      h: "Muzlatkich ichi 4 °C ekanini qayerdan biladi va qachon ishlashni to'xtatadi?",
      p: [
        "Boshqarish aylanasi: datchik o'lchaydi, mikroprotsessor saqlangan qiymat bilan solishtiradi, aktuator (qurilma) harakat qiladi.",
        "Teskari aloqa: qurilma ishi natijani o'zgartiradi, datchik yangi qiymatni o'lchaydi va aylana takrorlanadi.",
        "Aktuator — signalni harakatga aylantiradigan qurilma: motor, klapan, isitkich.",
        "Tizim aynan 22 °C da yonib-o'chsa, tez-tez uziladi. Shuning uchun kichik oraliq qoldiriladi: 21–23 °C.",
        "Kompyuter faqat datchikka ishonadi. Datchik buzilsa, u xato qarorni ham xotirjam bajaraveradi."
      ],
      a: "Pastdagi labda ishlang. Avval taxmin yozing: datchik qotib qolsa, harorat nima bo'ladi? Keyin sinang va grafikni tushuntiring.",
      q: [
        ["Harorat past chiqdi. Isitkichni yoqish haqida qarorni kim qabul qiladi?", "Mikroprotsessor", "Datchik", "Isitkich", "Datchik faqat o'lchaydi, solishtirib qaror qiladigani — mikroprotsessor."],
        ["Teskari aloqa nima?", "Natija yana o'lchanib, keyingi qarorga ta'sir qilishi", "Foydalanuvchi yozgan sharh", "Datchikni o'chirish", "Aylana shu bilan yopiladi: harakat, yangi o'lchov, yangi qaror."],
        ["Nega 22 °C o'rniga 21–23 °C oraliq olinadi?", "Qurilma tez-tez yonib-o'chmasligi uchun", "Datchik arzon bo'lishi uchun", "Harorat tezroq oshishi uchun", "Oraliq bo'lmasa, qurilma har soniyada yonib-o'chib, tez ishdan chiqadi."]
      ],
      w: "Kir yuvish mashinasi yoki muzlatkich uchun boshqarish aylanasini chizing: datchik, mikroprotsessor, aktuator." }
  ]
});

CH(4, {
  t: "Elektron xavfsizlik, salomatlik va xavfsizlik",
  a: "Soxta xabarni belgilaridan tanib olasiz va kompyuterda sog'liqqa zarar yetkazmay ishlaysiz.",
  L: [
    { t: "Shaxsiy ma'lumot va maxfiylik",
      g: "O'quvchi qaysi ma'lumot shaxsiy ekanini biladi va uni himoya qilish yo'llarini aytadi.",
      h: "Notanish odam ko'chada manzilingizni so'rasa, aytasizmi? Ijtimoiy tarmoqda-chi?",
      p: [
        "Shaxsiy ma'lumot — sizni tanib olishga yordam beradigan ma'lumot: ism, manzil, telefon, pasport, rasm, joylashuv.",
        "Bir nechta mayda ma'lumot birga katta rasm beradi: maktab formasi, ko'cha nomi va mashg'ulot vaqti.",
        "Himoya: maxfiylik sozlamasi, rasmda joylashuvni o'chirish, har saytga alohida parol, ikki bosqichli kirish.",
        "Parolni va SMS kodni hech kim so'ramaydi: na bank, na maktab, na do'stingiz.",
        "Tashkilot ham javobgar: ma'lumotni faqat rozilik bilan, kerakli hajmda yig'ishi va himoyalashi kerak."
      ],
      a: "O'ylab topilgan profilni ko'rib chiqing: \"Dilnoza, 5-maktab, har dushanba 17:00 da suzishga boraman, uyimiz bozor yonida\". Qaysi gapni o'chirasiz va nega?",
      q: [
        ["Do'stingiz SMS kodni so'rab yozdi. Nima qilasiz?", "Bermayman va o'ziga qo'ng'iroq qilaman", "Do'stim-ku, yuboraman", "Yarmini yuboraman", "Uning hisobi o'g'irlangan bo'lishi mumkin. Kod faqat sizniki."],
        ["Qaysi biri shaxsiy ma'lumot?", "Uy manzili", "O'zbekiston poytaxti", "Suvning qaynash harorati", "Manzil aniq bir odamni topishga yordam beradi."]
      ],
      w: "Bitta ilovaning ruxsatlarini ko'ring (kamera, joylashuv, kontaktlar). Qaysi biri unga kerak emas?" },
    { t: "Fishing va zararli dasturlar", lab: 1,
      g: "O'quvchi soxta xabarning kamida 3 ta belgisini topadi va zararli dastur turlarini farqlaydi.",
      h: "\"Tabriklaymiz, telefon yutdingiz! 10 daqiqada havolaga kiring.\" Bu xabarda nima shubhali?",
      p: [
        "Fishing — soxta xat yoki sayt bilan parol, karta ma'lumotini aldab olish. SMS orqali bo'lsa smishing, qo'ng'iroq orqali bo'lsa vishing deyiladi.",
        "Farming — to'g'ri manzil yozsangiz ham sizni soxta saytga yo'naltirish.",
        "Belgilari: shoshirish, qo'rqitish yoki yutuq, g'alati manzil, kod yoki parol so'rash, kutilmagan fayl.",
        "Virus faylga qo'shilib tarqaladi, qurt tarmoqda o'zi tarqaladi, troyan foydali dasturga o'xshab kiradi, shifrlovchi fayllarni qulflab pul so'raydi.",
        "Himoya: yangilanish, antivirus, zaxira nusxa va eng muhimi — bosishdan oldin to'xtab o'ylash."
      ],
      a: "Pastdagi labda ishlang. 6 ta xabarni \"xavfsiz\" yoki \"soxta\" deb ajrating va qaysi belgi sizni ogohlantirganini ayting.",
      q: [
        ["Qaysi biri fishingning eng kuchli belgisi?", "Parol yoki SMS kod so'rash", "Xatda rasm borligi", "Xat uzunligi", "Haqiqiy tashkilot parol va kodni so'ramaydi."],
        ["O'yin deb yuklangan dastur yashirincha parollarni yig'di. Bu nima?", "Troyan", "Drayver", "Utilita", "Troyan foydali dasturga o'xshab kiradi, lekin zarar yetkazadi."]
      ],
      w: "Oila a'zolaringizga fishingning 3 ta belgisini tushuntiring. Ular bergan savollarni yozib keling." },
    { t: "Salomatlik va texnika xavfsizligi",
      g: "O'quvchi ish joyini baholaydi: sog'liq xavfi va jismoniy xavfni ajratib, choralarini aytadi.",
      h: "Hozir qanday o'tiribsiz? O'zgartirmasdan sherigingizga qarang va 2 ta kamchilikni ayting.",
      p: [
        "Sog'liq xavflari: ko'z charchashi, bel va bo'yin og'rig'i, bilak zo'riqishi (takroriy harakatdan).",
        "Chora: ekran ko'z balandligida, bel tayanchi, tirsak taxminan 90°, har 20 daqiqada ko'zni uzoqqa qaratish.",
        "Texnika xavfi: cho'zilib yotgan kabel, bitta rozetkaga ko'p qurilma, qurilma yonidagi suv, chang va qizib ketish.",
        "Elektr yong'inini suv bilan o'chirmang: avval tokni uzing, karbonat angidridli o'chirgichdan foydalaning, kattalarga ayting.",
        "Sog'liq xavfi sekin to'planadi, texnika xavfi esa birdan zarar yetkazadi. Ikkalasiga chora boshqa."
      ],
      a: "Kompyuter sinfini \"tekshiruvchi\" bo'lib aylanib chiqing. Topilgan 5 ta xavfni jadvalga yozing: xavf, kimga, qanday tuzatiladi.",
      q: [
        ["Kompyuter tutayapti. Birinchi navbatda nima qilinadi?", "Tok uziladi va kattalarga aytiladi", "Ustiga suv sepiladi", "Yopib, davom ettiriladi", "Suv tok o'tkazadi, shuning uchun juda xavfli."],
        ["Bilak zo'riqishining sababi qaysi?", "Uzoq vaqt bir xil harakatni takrorlash", "Ekran yorug'ligi", "Internet sekinligi", "Takroriy harakat pay va mushaklarni zo'riqtiradi."]
      ],
      w: "Uydagi ish joyingizni chizing va 3 ta o'zgarish taklif qiling." }
  ]
});

CH(5, {
  t: "Raqamli tengsizlik",
  a: "Nega hamma ham texnologiyadan bir xil foydalana olmasligini modelda ko'rasiz va yechim taklif qilasiz.",
  L: [
    { t: "Raqamli tengsizlik va uning sabablari",
      g: "O'quvchi raqamli tengsizlikning kamida 4 ta sababini misol bilan aytadi.",
      h: "Uy vazifasi faqat internetda berildi. Sinfda kim uni bajara olmasligi mumkin va nega?",
      p: [
        "Raqamli tengsizlik — odamlarning texnologiya va internetdan foydalanish imkoniyati bir xil emasligi.",
        "Sabablari: qurilma va internet narxi, hudud (shahar yoki chekka qishloq), yosh, ta'lim, til, imkoniyati cheklanganlik.",
        "Qurilma borligi yetarli emas: internet va foydalanish ko'nikmasi ham kerak.",
        "Uchta shartdan bittasi bo'lmasa, odam xizmatdan baribir foydalana olmaydi.",
        "Tengsizlik mamlakatlar orasida ham, bitta sinf ichida ham bo'lishi mumkin."
      ],
      a: "Uchta o'ylab topilgan odam kartasini tuzing: chekka qishloqdagi o'quvchi, 70 yoshli buvi, ko'zi ojiz talaba. Har biri onlayn navbatga yozilishda qanday to'siqqa uchraydi?",
      q: [
        ["Buvining telefoni va interneti bor, lekin xizmatdan foydalana olmaydi. Asosiy sabab?", "Ko'nikma yetishmasligi", "Qurilma yo'qligi", "Hudud", "Uchta shartdan biri — ko'nikma — yetishmayapti."],
        ["Qaysi biri raqamli tengsizlikka misol?", "Qishloqda tez internet yo'qligi", "Telefon rangi yoqmasligi", "Ikki xil brauzer borligi", "Imkoniyat odam yashaydigan joyga qarab farq qilyapti."],
        ["Sayt faqat ingliz tilida. Bu kimga to'siq?", "Ingliz tilini bilmaganlarga", "Tez internetga ega odamlarga", "Hech kimga", "Til ham raqamli tengsizlik sababi bo'la oladi."]
      ],
      w: "Oilangizdagi 3 avlod vakilidan qaysi raqamli xizmatdan foydalanishini so'rang va farqlarini yozing." },
    { t: "Oqibatlari va kamaytirish yo'llari", lab: 1,
      g: "O'quvchi cheklangan mablag'ni qayerga sarflash foydaliroq ekanini model yordamida asoslaydi.",
      h: "Sizda bitta tanlov bor: maktabga 30 ta planshet yoki yuqori tezlikdagi internet. Qaysi biri?",
      p: [
        "Oqibatlari: ta'limda ortda qolish, ish topish qiyinlashishi, onlayn xizmat va chegirmalardan mahrum bo'lish.",
        "Davlat va tashkilotlar yo'llari: chekka hududga aloqa, umumiy kompyuter markazlari, bepul kurslar, arzon tariflar.",
        "Ishlab chiquvchilar yo'llari: katta yozuv, ekran o'quvchi dastur, ona tili, sekin internetda ham ochiladigan sayt.",
        "Eng zaif bo'g'in natijani belgilaydi: ko'nikma past bo'lsa, qurilma olib berish kam foyda beradi.",
        "Shuning uchun avval qaysi shart yetishmayotganini o'lchash kerak."
      ],
      a: "Pastdagi labda ishlang. 10 ball mablag'ni qurilma, internet va ko'nikma orasida taqsimlang. Eng ko'p o'quvchini darsga ulagan guruh yutadi.",
      q: [
        ["Hamma o'quvchida planshet bor, internet esa 40 foizida. Mablag' avval nimaga?", "Internetga", "Yana planshetga", "Planshet g'ilofiga", "Eng zaif shart — internet, u natijani cheklab turibdi."],
        ["Sayt yaratuvchi tengsizlikni qanday kamaytiradi?", "Sahifani yengil va o'qishga qulay qiladi", "Faqat yangi telefonlarga moslaydi", "Matn o'rniga faqat video qo'yadi", "Yengil sahifa eski telefon va sekin internetda ham ochiladi."],
        ["Raqamli tengsizlikning ta'limdagi oqibati?", "Ba'zi o'quvchilar ortda qoladi", "Hamma bir xil o'qiydi", "Darslar bekor bo'ladi", "Onlayn materialdan foydalana olmagan o'quvchi imkoniyatini yo'qotadi."]
      ],
      w: "Mahallangizdagi raqamli tengsizlikni kamaytirish uchun bir sahifalik taklif yozing: muammo, yechim, kim bajaradi." }
  ]
});

CH(6, {
  t: "Tarmoqlardan foydalanish",
  a: "Tarmoq turlarini farqlaysiz va fayl necha soniyada yuklanishini o'zingiz hisoblaysiz.",
  L: [
    { t: "LAN, WAN, internet va veb",
      g: "O'quvchi lokal va global tarmoqni, internet bilan vebni farqlaydi.",
      h: "Internet o'chib qolsa, sinfdagi printerga hujjat yuborsa bo'ladimi?",
      p: [
        "LAN (lokal tarmoq): bitta bino yoki maktab ichida. Printer va fayllarni birga ishlatish uchun.",
        "WAN (global tarmoq): shaharlar va mamlakatlarni bog'laydi. Eng kattasi — internet.",
        "Internet — tarmoqlar tarmog'i, ya'ni yo'llar. Veb — shu yo'lda ochiladigan sahifalar, ya'ni xizmatlardan biri.",
        "Elektron pochta va videoqo'ng'iroq ham internetdan foydalanadi, lekin ular veb sahifa emas.",
        "Shuning uchun internet uzilsa ham, LAN ichidagi printer ishlayveradi."
      ],
      a: "Maktabning tarmoq xaritasini chizing: qaysi qurilmalar bor, qaysi biri LAN ichida, internetga qayerdan chiqiladi?",
      q: [
        ["Veb va internet farqi nimada?", "Veb — internet ustida ishlaydigan xizmatlardan biri", "Ular bir narsa", "Veb faqat telefonda ishlaydi", "Internet tarmoq, veb esa sahifalar tizimi."],
        ["Bitta maktab binosidagi kompyuterlar tarmog'i?", "LAN", "WAN", "Veb", "Kichik hududdagi tarmoq lokal deyiladi."]
      ],
      w: "Bir kunda internetning qaysi xizmatlaridan foydalanganingizni sanang. Nechtasi veb, nechtasi boshqa?" },
    { t: "Intranet, ekstranet va VPN",
      g: "O'quvchi kimga qaysi tarmoq ochiq ekanini aytadi va VPN vazifasini tushuntiradi.",
      h: "Maktabning elektron jurnalini kim ko'rishi kerak: hamma odammi, ota-onalarmi, faqat o'qituvchilarmi?",
      p: [
        "Intranet — faqat tashkilot xodimlari uchun ichki tarmoq: ichki hujjat, jadval, e'lon.",
        "Ekstranet — intranetning bir qismi tashqaridagi tanlangan odamlarga ochilgani: ota-ona, hamkor korxona.",
        "Internet hammaga ochiq, intranet va ekstranetga esa kirish huquqi kerak.",
        "VPN internet ustida shifrlangan \"tunnel\" ochadi: xodim uydan ham ichki tarmoqqa xavfsiz ulanadi.",
        "VPN aloqa yo'lini himoyalaydi, lekin virusdan yoki soxta saytdan saqlamaydi."
      ],
      a: "Maktab uchun jadval tuzing: baholar, dars jadvali, xodimlar maoshi, maktab yangiliklari. Har biri intranet, ekstranet yoki ochiq saytda bo'lsinmi?",
      q: [
        ["Ota-onaga faqat farzandi bahosini ko'rsatadigan kirish. Bu nima?", "Ekstranet", "Ochiq internet", "LAN kabeli", "Ichki tizimning bir qismi tashqaridagi tanlangan odamga ochilgan."],
        ["VPN nimani himoyalaydi?", "Internet orqali o'tayotgan ma'lumotni", "Kompyuterni suvdan", "Har qanday virusdan", "U ma'lumot yo'lini shifrlaydi, xolos."]
      ],
      w: "Bitta tashkilotni tanlang va unga intranetda kerak bo'ladigan 4 ta narsani yozing." },
    { t: "Tarmoq tezligi", lab: 1,
      g: "O'quvchi bit va baytni farqlab, yuklash vaqtini hisoblaydi.",
      h: "Provayder \"100 megabit\" deydi, fayl esa sekundiga 12 megabaytda yuklanadi. Kim aldayapti?",
      p: [
        "Fayl hajmi baytda, tarmoq tezligi bitda o'lchanadi. 1 bayt = 8 bit.",
        "Yuklash vaqti = fayl hajmi (MB) × 8 ÷ tezlik (Mbit/s).",
        "Misol: 100 MB fayl, 50 Mbit/s. 100 × 8 ÷ 50 = 16 soniya.",
        "Tezlik foydalanuvchilar orasida bo'linadi: 10 kishi yuklasa, har biriga taxminan o'ndan biri tegadi.",
        "O'tkazuvchanlik — bir soniyada o'tadigan ma'lumot. Kechikish — javobgacha ketgan vaqt. O'yin uchun kechikish, kino uchun o'tkazuvchanlik muhimroq."
      ],
      a: "Pastdagi labda ishlang. Avval daftarda hisoblang, keyin modelda tekshiring. Nega real hayotda natija sekinroq chiqadi?",
      q: [
        ["200 MB fayl, tezlik 100 Mbit/s. Necha soniya?", "16", "2", "20", "200 × 8 ÷ 100 = 16. Baytni bitga aylantirishni unutmang."],
        ["Onlayn o'yinda harakat kech yetib boryapti. Qaysi ko'rsatkich yomon?", "Kechikish", "Fayl hajmi", "Ekran o'lchami", "Kechikish — signal borib kelguncha ketgan vaqt."]
      ],
      w: "Uydagi internet tezligini o'lchang (ruxsat so'rab) va 1 GB faylni necha daqiqada yuklashini hisoblang." }
  ]
});

CH(7, {
  t: "Ekspert tizimlar",
  a: "Qoidalar yozib, mutaxassis kabi maslahat beradigan kichik tizim yaratasiz.",
  L: [
    { t: "Ekspert tizim qanday tuzilgan",
      g: "O'quvchi ekspert tizimning 5 qismini va har birining vazifasini aytadi.",
      h: "Shifokor sizga savol beradi, keyin tashxis qo'yadi. U savollarni tasodifan tanlaydimi?",
      p: [
        "Ekspert tizim mutaxassis bilimidan foydalanib maslahat beradi: tashxis, nosozlik topish, kredit bahosi.",
        "Bilimlar bazasi — dalillar va \"AGAR … BO'LSA, U HOLDA …\" ko'rinishidagi qoidalar.",
        "Xulosa mexanizmi — qoidalarni javoblarga solishtirib, xulosa chiqaradigan qism.",
        "Foydalanuvchi interfeysi savol beradi, tushuntirish tizimi esa nega bunday xulosa chiqqanini aytadi.",
        "Bilimlar bazasi muharriri orqali mutaxassis yangi qoida qo'shadi. Kamchiligi: tizim faqat yozilgan qoidalarni biladi va xato qoidadan xato xulosa chiqaradi."
      ],
      a: "\"Gul nega so'lidi?\" mavzusida 4 ta AGAR–U HOLDA qoida yozing. Sherigingiz savol berib, qoidalaringiz bilan javob topsin.",
      q: [
        ["Qoidalarni javoblarga solishtirib xulosa chiqaradigan qism?", "Xulosa mexanizmi", "Foydalanuvchi interfeysi", "Bilimlar bazasi muharriri", "Bilimlar bazasi qoidani saqlaydi, xulosa mexanizmi uni ishlatadi."],
        ["Tizim: \"Batareya deb o'yladim, chunki ekran yonmayapti\". Bu qaysi qism?", "Tushuntirish tizimi", "Bilimlar bazasi", "Drayver", "U xulosaga qanday kelinganini ko'rsatadi."],
        ["Ekspert tizim kamchiligi qaysi?", "Qoidasi yozilmagan holatni bilmaydi", "Tez charchaydi", "Bilimni unutib qo'yadi", "U faqat bazadagi dalil va qoidalarga tayanadi."]
      ],
      w: "Tanish mutaxassisdan (usta, shifokor, dehqon) 3 ta savol so'rab, ularning bilimini 3 ta qoidaga aylantiring." },
    { t: "To'g'ri va teskari zanjir", lab: 1,
      g: "O'quvchi dalildan xulosaga va xulosadan dalilga borishni farqlaydi, o'z qoidasini sinaydi.",
      h: "Izquvar izlardan jinoyatchini topadimi yoki gumondordan boshlab dalil qidiradimi?",
      p: [
        "To'g'ri zanjir: dalillardan boshlanadi va qoidalar bo'yicha yangi xulosalar chiqariladi. \"Nima ma'lum? Demak, …\"",
        "Teskari zanjir: taxmindan (maqsaddan) boshlanadi va uni tasdiqlaydigan dalil qidiriladi. \"Batareya deb o'ylaymiz. Buning uchun nima rost bo'lishi kerak?\"",
        "To'g'ri zanjir kuzatish va rejalashda, teskari zanjir tashxisda qulay.",
        "Bitta qoida xulosasi boshqa qoidaga dalil bo'lishi mumkin — shuning uchun \"zanjir\" deyiladi.",
        "Qoidalar bir-biriga zid bo'lsa, natija ishonchsiz. Shuning uchun har bir qoida sinab ko'riladi."
      ],
      a: "Pastdagi labda ishlang. Tayyor qoidalar bilan sinab ko'ring, keyin o'zingiz bitta yangi qoida qo'shing va u ishlaydigan dalillarni toping.",
      q: [
        ["Tizim \"router buzilgan\" deb taxmin qilib, tasdiq qidiryapti. Bu nima?", "Teskari zanjir", "To'g'ri zanjir", "Paketli ishlov", "U maqsaddan (taxmindan) dalilga qarab yuryapti."],
        ["To'g'ri zanjir nimadan boshlanadi?", "Ma'lum dalillardan", "Yakuniy xulosadan", "Interfeys rangidan", "Dalillar qoidalarni birin-ketin ishga tushiradi."],
        ["Qoida: AGAR A VA B, U HOLDA C. Faqat A ma'lum. Natija?", "C haqida xulosa chiqmaydi", "C rost", "C yolg'on", "\"VA\" ikkala shartni ham talab qiladi. Bittasi noma'lum bo'lsa, qoida ishlamaydi."]
      ],
      w: "Labdagi kabi 5 ta qoidali o'z tizimingizni qog'ozda tuzing. Mavzu: \"Qaysi to'garakka yozilay?\"" }
  ]
});
