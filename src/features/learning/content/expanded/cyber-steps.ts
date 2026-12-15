import type { LessonStep } from "../course/types";

/**
 * Cybersecurity course in the step format (docs/cyber-course/). The published lesson text and
 * its server-checked question come after these steps. Defensive only; setting: the fictional
 * Nur learning centre.
 */
export const cyberSteps: Readonly<Record<string, readonly LessonStep[]>> = {
  "cyber-what-is": [
    {
      kind: "read",
      text: [
        "Kiberxavfsizlik — ma’lumot va qurilmalarni ruxsatsiz kirish, buzilish va to‘xtab qolishdan himoya qilish.",
        "Cybersecurity protects data and devices from unauthorised access, damage and downtime.",
      ],
    },
    {
      kind: "read",
      text: [
        "Uchta maqsad bor. Maxfiylik: faqat ruxsati borlar ko‘radi. Yaxlitlik: ma’lumot ruxsatsiz o‘zgarmaydi. Mavjudlik: kerak paytda ishlaydi.",
        "There are three goals. Confidentiality: only authorised people see it. Integrity: data is not changed without permission. Availability: it works when needed.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Dars jadvali sayti imtihon kuni ochilmay qoldi. Qaysi maqsad buzildi?",
        "The timetable site went down on exam day. Which goal was broken?",
      ],
      choices: [
        ["Maxfiylik", "Confidentiality"],
        ["Mavjudlik", "Availability"],
        ["Yaxlitlik", "Integrity"],
      ],
      answer: 1,
      why: [
        "Xizmat kerak paytda ishlamadi — bu mavjudlik buzilishi.",
        "The service did not work when needed — that breaks availability.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Begona odam o‘quvchilarning telefon raqamlarini ko‘rib qoldi. Qaysi maqsad buzildi?",
        "A stranger saw the students’ phone numbers. Which goal was broken?",
      ],
      choices: [
        ["Maxfiylik", "Confidentiality"],
        ["Mavjudlik", "Availability"],
        ["Yaxlitlik", "Integrity"],
      ],
      answer: 0,
      why: [
        "Ma’lumotni ruxsati yo‘q odam ko‘rdi — maxfiylik buzildi.",
        "Someone without permission saw the data — confidentiality was broken.",
      ],
    },
  ],
  "cyber-threats": [
    {
      kind: "read",
      text: [
        "Tahdid — zarar keltirishi mumkin bo‘lgan narsa: firibgar, yong‘in yoki xato.",
        "A threat is something that could cause harm: a fraudster, a fire or a mistake.",
      ],
    },
    {
      kind: "read",
      text: [
        "Zaiflik — himoyadagi bo‘shliq: eski dastur, oson parol yoki qulflanmagan ekran.",
        "A vulnerability is a gap in protection: old software, an easy password or an unlocked screen.",
      ],
    },
    {
      kind: "read",
      text: [
        "Xavf — tahdid zaiflikdan foydalanib, zarar keltirish ehtimoli. Zaiflikni yopsangiz, xavf kamayadi.",
        "Risk is the chance a threat uses a vulnerability to cause harm. Close the gap and the risk drops.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Qaysi biri tahdid?", "Which one is a threat?"],
      choices: [
        ["Oson parol", "An easy password"],
        ["Yangilanmagan dastur", "Outdated software"],
        ["Firibgar", "A fraudster"],
      ],
      answer: 2,
      why: [
        "Firibgar zarar keltirishi mumkin — u tahdid. Oson parol va eski dastur esa zaiflik.",
        "A fraudster can cause harm — that is a threat. An easy password and old software are vulnerabilities.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Ochiq qolgan kompyuter xavfini qaysi odat kamaytiradi?",
        "Which habit lowers the risk of an unlocked computer?",
      ],
      choices: [
        ["Ketishdan oldin ekranni qulflash", "Locking the screen before leaving"],
        ["Ekran yorqinligini oshirish", "Turning up screen brightness"],
        ["Kompyuterni boshqa stolga qo‘yish", "Moving it to another desk"],
      ],
      answer: 0,
      why: [
        "Qulflash zaiflikni yopadi, shuning uchun xavf kamayadi.",
        "Locking closes the gap, so the risk goes down.",
      ],
    },
  ],
  "cyber-malware": [
    {
      kind: "read",
      text: [
        "Zararli dastur qurilmaga zarar yetkazish yoki ma’lumot o‘g‘irlash uchun yoziladi.",
        "Malware is written to harm a device or steal data.",
      ],
    },
    {
      kind: "read",
      text: [
        "Troyan foydali dastur bo‘lib ko‘rinadi. To‘lov talab qiluvchi dastur fayllarni shifrlab, pul so‘raydi.",
        "A trojan pretends to be useful software. Ransomware encrypts files and demands money.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "“Bepul o‘yin” yuklandi, lekin u parollarni o‘g‘irlaydi. Bu nima?",
        "A “free game” was downloaded, but it steals passwords. What is it?",
      ],
      choices: [
        ["Yangilanish", "An update"],
        ["Troyan", "A trojan"],
        ["Zaxira nusxa", "A backup"],
      ],
      answer: 1,
      why: [
        "Troyan o‘zini foydali qilib ko‘rsatadi, aslida esa zarar qiladi.",
        "A trojan looks useful but actually does harm.",
      ],
    },
    {
      kind: "read",
      text: [
        "Himoya: ilovani faqat rasmiy do‘kondan o‘rnatish, tizimni yangilash, antivirus va zaxira nusxa.",
        "Protection: install apps only from the official store, keep the system updated, use antivirus and keep backups.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Fayllar shifrlandi. Pul to‘lamasdan tiklashga nima yordam beradi?",
        "Files were encrypted. What helps restore them without paying?",
      ],
      choices: [
        ["Zaxira nusxa", "A backup"],
        ["Yangi fon rasmi", "A new wallpaper"],
        ["Tezroq internet", "Faster internet"],
      ],
      answer: 0,
      why: [
        "Zaxira nusxa bo‘lsa, fayllarni undan tiklaysiz.",
        "With a backup, you restore the files from it.",
      ],
    },
  ],
  "cyber-passwords": [
    {
      kind: "read",
      text: [
        "Kuchli parol uzun va taxmin qilib bo‘lmaydi. Ism, tug‘ilgan yil va “123456” tez topiladi.",
        "A strong password is long and impossible to guess. Names, birth years and “123456” are found fast.",
      ],
    },
    {
      kind: "read",
      text: [
        "Eng oson yo‘l — parol-ibora: bir nechta tasodifiy so‘z. Masalan: “daryo-qalam-yashil-tog‘”.",
        "The easiest way is a passphrase: several random words. For example: “river-pencil-green-mountain”.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Qaysi parol kuchliroq?", "Which password is stronger?"],
      choices: [
        ["Aziza2008", "Aziza2008"],
        ["bulut-choynak-sariq-yo‘l", "cloud-teapot-yellow-road"],
        ["111111", "111111"],
      ],
      answer: 1,
      why: [
        "To‘rtta tasodifiy so‘z uzun va taxmin qilish qiyin.",
        "Four random words are long and hard to guess.",
      ],
    },
    {
      kind: "read",
      text: [
        "Har bir hisobga alohida parol qo‘ying. Ularni eslab qolish uchun parol menejeridan foydalaning.",
        "Give each account its own password. Use a password manager to remember them.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Bitta parol hamma hisobda ishlatilsa, nima bo‘ladi?",
        "What happens if one password is used for every account?",
      ],
      choices: [
        ["Bittasi sizsa, hammasi xavf ostida qoladi.", "If it leaks, every account is at risk."],
        ["Hisoblar xavfsizroq bo‘ladi.", "The accounts become safer."],
        ["Hech narsa o‘zgarmaydi.", "Nothing changes."],
      ],
      answer: 0,
      why: [
        "Firibgar sizib chiqqan parolni boshqa saytlarda ham sinab ko‘radi.",
        "A fraudster tries a leaked password on other sites too.",
      ],
    },
  ],
  "cyber-mfa": [
    {
      kind: "read",
      text: [
        "Ikki bosqichli tekshiruv parolga ikkinchi dalil qo‘shadi: ilovadagi kod, SMS-kod yoki xavfsizlik kaliti.",
        "Two-step verification adds a second proof to the password: an app code, an SMS code or a security key.",
      ],
    },
    {
      kind: "read",
      text: [
        "Parol o‘g‘irlansa ham, ikkinchi dalilsiz hisobga kirib bo‘lmaydi.",
        "Even with a stolen password, nobody gets in without the second proof.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Firibgar parolingizni bildi, lekin ikki bosqichli tekshiruv yoqilgan. Unga yana nima kerak?",
        "A fraudster knows your password, but two-step verification is on. What else do they need?",
      ],
      choices: [
        ["Hech narsa", "Nothing"],
        ["Ekran rangi", "The screen colour"],
        ["Telefoningizdagi kod", "The code on your phone"],
      ],
      answer: 2,
      why: [
        "Ikkinchi dalil — telefoningizdagi kod. Usiz kira olmaydi.",
        "The second proof is the code on your phone. Without it they cannot get in.",
      ],
    },
    {
      kind: "read",
      text: [
        "Kodni hech kimga aytmang. Haqiqiy bank yoki xizmat xodimi kod so‘ramaydi.",
        "Never tell anyone the code. A real bank or service worker never asks for it.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "“Bankdanman, SMS-kodni ayting.” Nima qilasiz?",
        "“I’m from the bank, tell me the SMS code.” What do you do?",
      ],
      choices: [
        ["Kodni aytaman.", "Give the code."],
        [
          "Qo‘ng‘iroqni tugatib, bankning rasmiy raqamiga o‘zim qo‘ng‘iroq qilaman.",
          "End the call and phone the bank’s official number myself.",
        ],
        ["Kodni do‘stimga yuboraman.", "Send the code to a friend."],
      ],
      answer: 1,
      why: [
        "Kod so‘ragan odam — firibgar. Bank bilan o‘zingiz bog‘laning.",
        "Anyone asking for the code is a fraudster. Contact the bank yourself.",
      ],
    },
  ],
  "cyber-access": [
    {
      kind: "read",
      text: [
        "Eng kam huquq: har bir odam faqat o‘z ishi uchun kerak bo‘lgan narsaga kira oladi.",
        "Least privilege: each person can reach only what their own work needs.",
      ],
    },
    {
      kind: "read",
      text: [
        "Nur markazida o‘qituvchi baholarni o‘zgartiradi, lekin to‘lovlarni ko‘rmaydi. Hisobchi esa aksincha.",
        "At the Nur centre, a teacher changes grades but cannot see payments. The accountant is the other way round.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "O‘qituvchi hisobi buzildi. Eng kam huquq qoidasi qanday yordam beradi?",
        "A teacher’s account was broken into. How does least privilege help?",
      ],
      choices: [
        ["Hisob o‘z-o‘zidan tiklanadi.", "The account repairs itself."],
        ["Firibgar to‘lovlarga yeta olmaydi.", "The intruder cannot reach payments."],
        ["Firibgar hamma narsani ko‘radi.", "The intruder sees everything."],
      ],
      answer: 1,
      why: [
        "Hisobda faqat baholar huquqi bor, shuning uchun zarar kichik qoladi.",
        "The account only has access to grades, so the harm stays small.",
      ],
    },
    {
      kind: "read",
      text: [
        "Xodim ishdan ketsa, uning hisobi o‘sha kuni yopiladi.",
        "When a staff member leaves, their account is closed that same day.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Kundalik ish uchun qaysi hisob yaxshiroq?",
        "Which account is better for everyday work?",
      ],
      choices: [
        ["Oddiy foydalanuvchi hisobi", "A standard user account"],
        ["Administrator hisobi", "An administrator account"],
        ["Hamma uchun umumiy hisob", "One account shared by everyone"],
      ],
      answer: 0,
      why: [
        "Oddiy hisob kam huquqqa ega, shuning uchun xato yoki zararli dastur kamroq zarar qiladi.",
        "A standard account has less access, so a mistake or malware does less harm.",
      ],
    },
  ],
  "cyber-phishing": [
    {
      kind: "read",
      text: [
        "Fishing — ishonchli tashkilot nomidan yuborilgan soxta xat. Maqsadi parol, karta raqami yoki kodni olish.",
        "Phishing is a fake message sent in a trusted organisation’s name. It aims to get a password, card number or code.",
      ],
    },
    {
      kind: "read",
      text: [
        "Belgilari: shoshiltirish, g‘alati yuboruvchi manzili, imlo xatolari, kutilmagan havola yoki ilova.",
        "Signs: pressure to act fast, an odd sender address, spelling mistakes, an unexpected link or attachment.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "“24 soatda parolni tasdiqlang, aks holda hisob o‘chiriladi!” Bu qaysi belgi?",
        "“Confirm your password within 24 hours or your account is deleted!” Which sign is this?",
      ],
      choices: [
        ["Shoshiltirish", "Pressure"],
        ["Xushmuomalalik", "Politeness"],
        ["Rasmiy imzo", "An official signature"],
      ],
      answer: 0,
      why: [
        "Firibgar o‘ylashga vaqt qoldirmaslik uchun shoshiltiradi.",
        "The fraudster rushes you so you have no time to think.",
      ],
    },
    {
      kind: "read",
      text: [
        "Shubhali xatdagi havolani bosmang. Xizmatga o‘zingiz kiring va xatni mas’ul odamga xabar qiling.",
        "Do not click links in a suspicious message. Open the service yourself and report the message to the person in charge.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Shubhali xat keldi. To‘g‘ri harakat qaysi?",
        "A suspicious message arrived. What is the right action?",
      ],
      choices: [
        ["Havolani bosib, tekshirib ko‘rish", "Click the link to check it"],
        ["Xatni hamma do‘stlarga yuborish", "Forward it to all your friends"],
        ["Havolani bosmay, xabar qilish", "Report it without clicking"],
      ],
      answer: 2,
      why: [
        "Havolani bosish xavfli. Xabar qilsangiz, boshqalar ham himoyalanadi.",
        "Clicking is risky. Reporting it protects others too.",
      ],
    },
  ],
  "cyber-pretexting": [
    {
      kind: "read",
      text: [
        "Ijtimoiy muhandislik odamning ishonchi yoki shoshilishidan foydalanadi.",
        "Social engineering uses a person’s trust or haste.",
      ],
    },
    {
      kind: "read",
      text: [
        "Firibgar o‘zini texnik xizmat, rahbar yoki qarindosh deb tanishtirib, bahona to‘qiydi.",
        "The fraudster poses as tech support, a manager or a relative and makes up a story.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "“Men yangi IT xodimiman, parolingizni ayting.” Bu nima?",
        "“I’m the new IT person, tell me your password.” What is this?",
      ],
      choices: [
        ["Oddiy tekshiruv", "A routine check"],
        ["Bahona bilan aldash", "A pretexting trick"],
        ["Tizim yangilanishi", "A system update"],
      ],
      answer: 1,
      why: [
        "Haqiqiy IT xodimi parol so‘ramaydi. Bu — bahona.",
        "Real IT staff never ask for your password. This is a made-up story.",
      ],
    },
    {
      kind: "read",
      text: [
        "Himoya: shoshilmang va so‘rovni boshqa ma’lum yo‘l bilan tekshiring, masalan rasmiy raqamga o‘zingiz qo‘ng‘iroq qiling.",
        "Defence: do not rush, and check the request another known way, such as calling the official number yourself.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Qarindoshingiz nomidan pul so‘rashdi. Qanday tekshirasiz?",
        "Someone asks for money in a relative’s name. How do you check?",
      ],
      choices: [
        [
          "Qarindoshimning ma’lum raqamiga o‘zim qo‘ng‘iroq qilaman.",
          "I call my relative on their known number myself.",
        ],
        ["Darhol pul o‘tkazaman.", "I send the money at once."],
        ["Xabardagi raqamga qo‘ng‘iroq qilaman.", "I call the number in the message."],
      ],
      answer: 0,
      why: [
        "Xabardagi raqam firibgarniki bo‘lishi mumkin. Faqat o‘zingiz bilgan raqamdan foydalaning.",
        "The number in the message may belong to the fraudster. Use only a number you already know.",
      ],
    },
  ],
  "cyber-links": [
    {
      kind: "read",
      text: [
        "Havola matni bir narsa, haqiqiy manzil boshqa bo‘lishi mumkin. Sichqonchani havola ustiga olib borib, manzilni ko‘ring.",
        "A link’s text can differ from its real address. Hover over the link to see where it goes.",
      ],
    },
    {
      kind: "read",
      text: [
        "Asosiy domenni o‘ngdan o‘qing. “nur.example.com.kirish.test” ning asosiy domeni — “kirish.test”.",
        "Read the main domain from the right. In “nur.example.com.kirish.test” the main domain is “kirish.test”.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Qaysi manzil haqiqatan “example.com” ga tegishli?",
        "Which address really belongs to “example.com”?",
      ],
      choices: [
        ["example.com.kirish.test", "example.com.kirish.test"],
        ["nur.example.com", "nur.example.com"],
        ["examp1e.com", "examp1e.com"],
      ],
      answer: 1,
      why: [
        "“nur.example.com” o‘ngdan “example.com” bilan tugaydi. Qolganlari boshqa domenlar.",
        "“nur.example.com” ends with “example.com” on the right. The others are different domains.",
      ],
    },
    {
      kind: "read",
      text: [
        "Qulf belgisi (HTTPS) faqat aloqa shifrlanganini bildiradi. Firibgar sayti ham qulfli bo‘lishi mumkin.",
        "The padlock (HTTPS) only means the connection is encrypted. A fraud site can have a padlock too.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Muhim saytga qanday kirgan ma’qul?",
        "What is the safest way to open an important site?",
      ],
      choices: [
        ["Xatdagi havola orqali", "Through a link in a message"],
        ["Reklama orqali", "Through an advert"],
        ["Xatcho‘p yoki rasmiy ilova orqali", "From a bookmark or the official app"],
      ],
      answer: 2,
      why: [
        "Xatcho‘p va rasmiy ilova doim haqiqiy manzilga olib boradi.",
        "A bookmark and the official app always lead to the real address.",
      ],
    },
  ],
  "cyber-updates": [
    {
      kind: "read",
      text: [
        "Dasturlarda xatolar bo‘ladi. Ishlab chiquvchi zaiflikni topsa, uni yopadigan yangilanish (yamoq) chiqaradi.",
        "Software has bugs. When the developer finds a vulnerability, it releases an update (a patch) that closes it.",
      ],
    },
    {
      kind: "read",
      text: [
        "Yangilanmagan qurilma ma’lum zaifliklar bilan qoladi. Firibgarlar aynan shulardan foydalanadi.",
        "A device that is not updated keeps known vulnerabilities. Fraudsters use exactly those.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Telefon “yangilanish tayyor” deyapti. Nima qilgan ma’qul?",
        "Your phone says “update ready”. What is best?",
      ],
      choices: [
        ["Imkon bo‘lishi bilan o‘rnatish", "Install it as soon as you can"],
        ["Bir yil kutish", "Wait a year"],
        ["Xabarni o‘chirib, unutish", "Dismiss it and forget"],
      ],
      answer: 0,
      why: [
        "Yangilanish ma’lum zaifliklarni yopadi, kutish xavfni oshiradi.",
        "The update closes known vulnerabilities; waiting raises the risk.",
      ],
    },
    {
      kind: "read",
      text: [
        "Tizim, brauzer va ilovalarda avtomatik yangilashni yoqing. Yamoq olmaydigan eski tizimni almashtiring.",
        "Turn on automatic updates for the system, browser and apps. Replace an old system that gets no patches.",
      ],
    },
  ],
  "cyber-wifi": [
    {
      kind: "read",
      text: [
        "Uy routerida zavod parolini almashtiring, WPA2 yoki WPA3 shifrlashni yoqing va router dasturini yangilang.",
        "On a home router, change the factory password, turn on WPA2 or WPA3 and update the router software.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Router administrator paroli hali ham “admin”. Nima qilish kerak?",
        "The router admin password is still “admin”. What should you do?",
      ],
      choices: [
        ["Shunday qoldirish", "Leave it"],
        ["Uzun parol-iboraga almashtirish", "Change it to a long passphrase"],
        ["Parolni routerga yopishtirib qo‘yish", "Stick the password on the router"],
      ],
      answer: 1,
      why: [
        "Zavod parollari hammaga ma’lum. Uni darhol almashtiring.",
        "Factory passwords are widely known. Change it at once.",
      ],
    },
    {
      kind: "read",
      text: [
        "Kafe yoki vokzaldagi ochiq Wi-Fi’da begonalar ham bor. U yerda bank kabi muhim hisoblarga kirmang.",
        "Open Wi-Fi in a café or station is shared with strangers. Avoid important accounts such as banking there.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Ochiq Wi-Fi’da pul o‘tkazish kerak bo‘lib qoldi. Xavfsizroq yo‘l qaysi?",
        "You need to send money while on open Wi-Fi. Which way is safer?",
      ],
      choices: [
        ["Ochiq Wi-Fi orqali davom etish", "Carry on over the open Wi-Fi"],
        ["Parolni do‘stingizga aytib, u o‘tkazsin", "Tell a friend your password so they do it"],
        ["Mobil internetga o‘tish", "Switch to mobile data"],
      ],
      answer: 2,
      why: [
        "Mobil internet begonalar bilan umumiy emas, shuning uchun xavfsizroq.",
        "Mobile data is not shared with strangers, so it is safer.",
      ],
    },
    {
      kind: "read",
      text: [
        "Mehmonlar uchun alohida mehmon tarmog‘ini yoqing: ular sizning qurilmalaringizni ko‘rmaydi.",
        "Turn on a separate guest network for visitors: they cannot see your devices.",
      ],
    },
  ],
  "cyber-backup": [
    {
      kind: "read",
      text: [
        "Zaxira nusxa — fayllarning boshqa joyda saqlangan nusxasi. Qurilma buzilsa yoki yo‘qolsa, undan tiklaysiz.",
        "A backup is a copy of your files kept somewhere else. If a device breaks or is lost, you restore from it.",
      ],
    },
    {
      kind: "read",
      text: [
        "3-2-1 qoidasi: 3 ta nusxa, 2 xil saqlash vositasida, 1 tasi boshqa joyda (masalan, bulutda).",
        "The 3-2-1 rule: 3 copies, on 2 kinds of storage, with 1 kept off-site (for example, in the cloud).",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Kompyuter va tashqi disk bitta xonada edi, yong‘in ikkalasini yo‘q qildi. Qoidaning qaysi qismi bajarilmagan?",
        "The computer and external drive were in one room and a fire destroyed both. Which part of the rule was missed?",
      ],
      choices: [
        ["3 ta nusxa", "3 copies"],
        ["2 xil vosita", "2 kinds of storage"],
        ["1 tasi boshqa joyda", "1 off-site"],
      ],
      answer: 2,
      why: [
        "Boshqa joydagi nusxa bo‘lganida, yong‘in hamma nusxani yo‘q qilmasdi.",
        "With an off-site copy, the fire would not have destroyed every copy.",
      ],
    },
    {
      kind: "read",
      text: [
        "Zaxirani avtomatik qiling va vaqti-vaqti bilan undan bitta faylni tiklab ko‘ring.",
        "Make backups automatic, and now and then try restoring one file from them.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Zaxira haqiqatan ishlashini qanday bilasiz?",
        "How do you know a backup really works?",
      ],
      choices: [
        ["Undan bitta faylni tiklab ko‘raman.", "I try restoring one file from it."],
        ["Diskning rangiga qarayman.", "I look at the drive’s colour."],
        ["Hech qachon tekshirmayman.", "I never check."],
      ],
      answer: 0,
      why: [
        "Tiklab ko‘rilmagan zaxira kerakli paytda ishlamasligi mumkin.",
        "A backup that was never test-restored may fail when you need it.",
      ],
    },
  ],
  "cyber-privacy": [
    {
      kind: "read",
      text: [
        "Shaxsiy ma’lumot — odamni aniqlashga yordam beradigan narsa: ism, telefon, manzil, pasport raqami, surat.",
        "Personal data is anything that helps identify a person: name, phone, address, passport number, photo.",
      ],
    },
    {
      kind: "read",
      text: [
        "Ijtimoiy tarmoqdagi kichik ma’lumotlar birlashib, firibgarga to‘liq rasm beradi. Profilni yopiq qiling.",
        "Small details on social media add up to a full picture for a fraudster. Keep profiles private.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Chiroq ilovasi kontaktlaringizni so‘rayapti. Nima qilasiz?",
        "A torch app asks for your contacts. What do you do?",
      ],
      choices: [
        ["Ruxsat beraman.", "Allow it."],
        ["Rad etaman: chiroqqa kontakt kerak emas.", "Deny it: a torch does not need contacts."],
        ["Barcha ruxsatlarni beraman.", "Allow every permission."],
      ],
      answer: 1,
      why: [
        "Ilovaga faqat ishi uchun kerakli ruxsatni bering.",
        "Give an app only the permissions its job needs.",
      ],
    },
    {
      kind: "read",
      text: [
        "Boshqa odamning suratini yoki ma’lumotini uning ruxsatisiz joylamang.",
        "Do not post someone else’s photo or details without their permission.",
      ],
    },
  ],
  "cyber-incident": [
    {
      kind: "read",
      text: [
        "Buzilish belgilari: siz yubormagan xatlar, tanimagan kirish haqida xabar, o‘zgargan parol.",
        "Signs of a hacked account: messages you did not send, a sign-in alert you do not recognise, a changed password.",
      ],
    },
    {
      kind: "read",
      text: [
        "1-qadam: boshqa, toza qurilmadan parolni almashtiring va barcha qurilmalardan chiqing.",
        "Step 1: change the password from another, clean device and sign out of all devices.",
      ],
    },
    {
      kind: "read",
      text: [
        "2-qadam: ikki bosqichli tekshiruvni yoqing. 3-qadam: shu parol ishlatilgan boshqa hisoblarni ham almashtiring.",
        "Step 2: turn on two-step verification. Step 3: change the password on other accounts that used it.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Nega parolni boshqa qurilmadan almashtirish kerak?",
        "Why change the password from another device?",
      ],
      choices: [
        [
          "Birinchi qurilmada zararli dastur bo‘lishi mumkin.",
          "The first device may have malware on it.",
        ],
        ["Boshqa qurilmada klaviatura chiroyliroq.", "The other device has a nicer keyboard."],
        ["Bu shart emas.", "It does not matter."],
      ],
      answer: 0,
      why: [
        "Zararli dastur yangi parolni ham o‘g‘irlashi mumkin, shuning uchun toza qurilma kerak.",
        "Malware could steal the new password too, so a clean device is needed.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Hisob qaytarildi. Keyingi qadam qaysi?",
        "The account is back. What is the next step?",
      ],
      choices: [
        ["Hech kimga aytmaslik", "Tell nobody"],
        ["Firibgarga yozish", "Write to the fraudster"],
        [
          "Do‘stlarni ogohlantirish va mas’ul odamga xabar qilish",
          "Warn friends and report it to the person in charge",
        ],
      ],
      answer: 2,
      why: [
        "Do‘stlar firibgarning xatlariga aldanmaydi, mas’ul odam esa boshqalarni himoya qiladi.",
        "Friends will not fall for the intruder’s messages, and the person in charge can protect others.",
      ],
    },
  ],
  "cyber-plan": [
    {
      kind: "read",
      text: [
        "Yaxshi xavfsizlik rejasi qisqa va bajariladigan bo‘ladi. Avval nimani himoya qilishni yozing.",
        "A good security plan is short and doable. First write down what needs protecting.",
      ],
    },
    {
      kind: "read",
      text: [
        "Har bir narsa uchun eng katta xavfni va uni kamaytiradigan bitta chorani tanlang.",
        "For each item, pick the biggest risk and one measure that lowers it.",
      ],
    },
    {
      kind: "quiz",
      prompt: [
        "Xavf: hisobchi fishing xatga aldanib, parolini beradi. Qaysi chora mos?",
        "Risk: the accountant falls for phishing and gives away the password. Which measure fits?",
      ],
      choices: [
        ["Yangi monitor sotib olish", "Buying a new monitor"],
        [
          "Ikki bosqichli tekshiruv va fishing bo‘yicha mashg‘ulot",
          "Two-step verification and phishing training",
        ],
        ["Internetni o‘chirish", "Switching off the internet"],
      ],
      answer: 1,
      why: [
        "Mashg‘ulot aldanishni kamaytiradi, ikki bosqichli tekshiruv esa sizgan paroldan himoya qiladi.",
        "Training makes falling for it less likely; two-step verification protects against a leaked password.",
      ],
    },
    {
      kind: "read",
      text: [
        "Oxirida hodisa bo‘lsa kim nima qilishini yozing. Rejani yiliga kamida bir marta qayta ko‘ring.",
        "Finally write who does what if an incident happens. Review the plan at least once a year.",
      ],
    },
    {
      kind: "quiz",
      prompt: ["Reja nimadan boshlanadi?", "What does the plan start with?"],
      choices: [
        ["Himoya qilinadigan narsalar ro‘yxatidan", "A list of what to protect"],
        ["Antivirus sotib olishdan", "Buying antivirus"],
        ["Hodisa bo‘lishini kutishdan", "Waiting for an incident"],
      ],
      answer: 0,
      why: [
        "Nimani himoya qilishni bilmasangiz, to‘g‘ri chorani tanlay olmaysiz.",
        "Without knowing what to protect, you cannot choose the right measure.",
      ],
    },
  ],
};
