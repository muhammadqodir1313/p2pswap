import type { ExpansionModule } from "./types.ts";

// Defensive-only course (docs/cyber-course/). Fictional setting: the Nur learning centre.
// Names, addresses and messages are invented; domains use the reserved example.com/.test names.
// No lesson teaches how to attack a system.
export const cyberModules: ExpansionModule[] = [
  {
    id: "cyber-basics",
    title: ["Kiberxavfsizlik asoslari", "Cybersecurity basics"],
    lessons: [
      {
        id: "cyber-what-is",
        title: ["Kiberxavfsizlik nima?", "What is cybersecurity?"],
        objective: [
          "Kiberxavfsizlikni maxfiylik, yaxlitlik va mavjudlik orqali tushuntiring.",
          "Explain cybersecurity through confidentiality, integrity and availability.",
        ],
        explanation: [
          "Kiberxavfsizlik — ma’lumot va qurilmalarni ruxsatsiz kirish, buzilish va to‘xtab qolishdan himoya qilish. Uning uchta asosiy maqsadi bor. Maxfiylik: ma’lumotni faqat ruxsati borlar ko‘radi. Yaxlitlik: ma’lumot ruxsatsiz o‘zgartirilmaydi. Mavjudlik: kerak bo‘lganda ma’lumot va xizmat ishlab turadi. Xayoliy Nur o‘quv markazida o‘quvchilar ro‘yxati, baholar va dars jadvali shu uch maqsad bilan himoya qilinadi.",
          "Cybersecurity protects data and devices from unauthorised access, damage and downtime. It has three main goals. Confidentiality: only authorised people see the data. Integrity: the data is not changed without permission. Availability: the data and services work when needed. At the fictional Nur learning centre, the student list, the grades and the timetable are protected with these three goals.",
        ],
        example: {
          caption: ["Nur markazidagi uch maqsad", "The three goals at the Nur centre"],
          rows: [
            [
              ["Maxfiylik", "Confidentiality"],
              [
                "O‘quvchilarning telefon raqamlarini faqat administrator ko‘radi.",
                "Only the administrator sees the students’ phone numbers.",
              ],
            ],
            [
              ["Yaxlitlik", "Integrity"],
              [
                "Baholarni faqat o‘qituvchi o‘zgartiradi va har bir o‘zgarish yoziladi.",
                "Only the teacher changes grades, and every change is recorded.",
              ],
            ],
            [
              ["Mavjudlik", "Availability"],
              [
                "Dars jadvali sayti dars kunlari ishlab turadi.",
                "The timetable site stays up on lesson days.",
              ],
            ],
          ],
        },
        activity: [
          "O‘zingiz foydalanadigan bitta xizmatni tanlang (masalan, pochta). Unda maxfiylik, yaxlitlik va mavjudlik nimani anglatishini uch qatorda yozing.",
          "Pick one service you use, such as email. In three lines, write what confidentiality, integrity and availability mean for it.",
        ],
        question: {
          prompt: [
            "Kimdir o‘quvchining bahosini bilintirmasdan o‘zgartirdi. Qaysi maqsad buzildi?",
            "Someone changed a student’s grade without anyone noticing. Which goal was broken?",
          ],
          options: [
            ["Mavjudlik", "Availability"],
            ["Yaxlitlik", "Integrity"],
            ["Maxfiylik", "Confidentiality"],
          ],
          explanation: [
            "Yaxlitlik ma’lumot ruxsatsiz o‘zgarmasligini anglatadi. Baho o‘zgardi, demak yaxlitlik buzildi.",
            "Integrity means data is not changed without permission. The grade changed, so integrity was broken.",
          ],
        },
        summary: [
          "Kiberxavfsizlik ma’lumotning maxfiyligi, yaxlitligi va mavjudligini himoya qiladi.",
          "Cybersecurity protects the confidentiality, integrity and availability of data.",
        ],
        minutes: 8,
      },
      {
        id: "cyber-threats",
        title: ["Tahdid, zaiflik va xavf", "Threat, vulnerability and risk"],
        objective: [
          "Tahdid, zaiflik va xavfni farqlang va xavfni kamaytirish yo‘lini tanlang.",
          "Tell a threat, a vulnerability and a risk apart, and pick a way to reduce the risk.",
        ],
        explanation: [
          "Tahdid — zarar keltirishi mumkin bo‘lgan narsa: firibgar, yong‘in yoki xato. Zaiflik — himoyadagi bo‘shliq: eski dastur yoki oson parol. Xavf — tahdid zaiflikdan foydalanib, zarar keltirish ehtimoli. Zaiflikni yopsak yoki zararni kamaytirsak, xavf pasayadi. Nur markazida parolsiz qolgan kompyuter zaiflik, begona odam tahdid, ma’lumot o‘g‘irlanishi esa xavf.",
          "A threat is something that could cause harm: a fraudster, a fire or a mistake. A vulnerability is a gap in protection: old software or an easy password. Risk is the chance that a threat uses a vulnerability and causes harm. Closing the gap or limiting the harm lowers the risk. At the Nur centre, a computer left without a password is a vulnerability, a stranger is a threat, and stolen data is the risk.",
        ],
        example: {
          caption: ["Bitta holat, uch tushuncha", "One situation, three ideas"],
          rows: [
            [
              ["Tahdid", "Threat"],
              ["Qabulxonaga kirib kelgan begona odam.", "A stranger who walks into reception."],
            ],
            [
              ["Zaiflik", "Vulnerability"],
              ["Qulflanmagan, ochiq qolgan kompyuter.", "A computer left open and unlocked."],
            ],
            [
              ["Xavf", "Risk"],
              [
                "Begona odam ma’lumotni ko‘chirib olishi ehtimoli.",
                "The chance that the stranger copies the data.",
              ],
            ],
            [
              ["Xavfni kamaytirish", "Reducing the risk"],
              [
                "Ketishdan oldin ekranni qulflash (Windows + L).",
                "Locking the screen before walking away (Windows + L).",
              ],
            ],
          ],
        },
        activity: [
          "Uyingizdagi bitta qurilma uchun bitta tahdid, bitta zaiflik va xavfni kamaytiradigan bitta odatni yozing.",
          "For one device at home, write one threat, one vulnerability and one habit that lowers the risk.",
        ],
        question: {
          prompt: ["Qaysi biri zaiflikka misol?", "Which one is an example of a vulnerability?"],
          options: [
            ["Firibgar xat yuboradi.", "A fraudster sends an email."],
            ["Ma’lumot o‘g‘irlanishi ehtimoli.", "The chance that data gets stolen."],
            ["Ko‘p yil yangilanmagan dastur.", "Software that has not been updated for years."],
          ],
          explanation: [
            "Yangilanmagan dastur — himoyadagi bo‘shliq, ya’ni zaiflik. Firibgar tahdid, o‘g‘irlik ehtimoli esa xavf.",
            "Outdated software is a gap in protection, a vulnerability. The fraudster is a threat; the chance of theft is the risk.",
          ],
        },
        summary: [
          "Xavf tahdid zaiflikdan foydalanganda paydo bo‘ladi; zaiflikni yopish xavfni kamaytiradi.",
          "Risk appears when a threat meets a vulnerability; closing the gap lowers the risk.",
        ],
        minutes: 9,
      },
      {
        id: "cyber-malware",
        title: ["Zararli dasturlar", "Malware"],
        objective: [
          "Zararli dastur turlarini ajrating va ulardan himoyalanish odatlarini ayting.",
          "Tell the main kinds of malware apart and name habits that protect against them.",
        ],
        explanation: [
          "Zararli dastur — qurilmaga zarar yetkazish yoki ma’lumot o‘g‘irlash uchun yozilgan dastur. Virus boshqa fayllarga yopishib tarqaladi. Troyan foydali dastur bo‘lib ko‘rinadi. To‘lov talab qiluvchi dastur (ransomware) fayllarni shifrlab, pul so‘raydi. Josus dastur yashirincha ma’lumot yig‘adi. Himoya: dasturni faqat rasmiy do‘kondan o‘rnatish, tizimni yangilash, antivirusni yoqib qo‘yish va zaxira nusxa saqlash.",
          "Malware is software written to harm a device or steal data. A virus spreads by attaching to other files. A trojan pretends to be useful software. Ransomware encrypts files and demands payment. Spyware gathers data in secret. Protection: install apps only from official stores, keep the system updated, keep antivirus on and keep backups.",
        ],
        example: {
          caption: ["Zararli dastur turlari", "Kinds of malware"],
          rows: [
            [
              ["Troyan", "Trojan"],
              [
                "“Bepul o‘yin” deb yuklangan fayl aslida parollarni o‘g‘irlaydi.",
                "A file downloaded as a “free game” actually steals passwords.",
              ],
            ],
            [
              ["To‘lov talab qiluvchi", "Ransomware"],
              [
                "Fayllar ochilmaydi, ekranda pul so‘ralgan xabar chiqadi.",
                "Files will not open and a message on screen asks for money.",
              ],
            ],
            [
              ["Himoya odati", "Protective habit"],
              [
                "Dasturni faqat rasmiy do‘kondan o‘rnatish.",
                "Installing apps only from the official store.",
              ],
            ],
          ],
        },
        activity: [
          "Telefoningizdagi ilovalarni ko‘rib chiqing. Qaysi biri rasmiy do‘kondan o‘rnatilmaganini aniqlang va keraksizini o‘chiring.",
          "Look through the apps on your phone. Find any that did not come from the official store and remove the ones you do not need.",
        ],
        question: {
          prompt: [
            "Fayllar shifrlanib qoldi va ekranda pul so‘ralyapti. Bu qaysi zararli dastur?",
            "Files are encrypted and the screen asks for money. Which kind of malware is this?",
          ],
          options: [
            ["To‘lov talab qiluvchi dastur", "Ransomware"],
            ["Josus dastur", "Spyware"],
            ["Brauzer kengaytmasi", "A browser extension"],
          ],
          explanation: [
            "Fayllarni shifrlab, pul talab qilish — to‘lov talab qiluvchi dasturning belgisi. Zaxira nusxa bo‘lsa, fayllarni pul to‘lamasdan tiklash mumkin.",
            "Encrypting files and demanding money is the mark of ransomware. With a backup, the files can be restored without paying.",
          ],
        },
        summary: [
          "Zararli dasturdan rasmiy manba, yangilanish, antivirus va zaxira nusxa himoya qiladi.",
          "Official sources, updates, antivirus and backups protect against malware.",
        ],
        minutes: 9,
      },
    ],
  },
  {
    id: "cyber-accounts",
    title: ["Hisoblarni himoya qilish", "Protecting accounts"],
    lessons: [
      {
        id: "cyber-passwords",
        title: ["Kuchli parol", "Strong passwords"],
        objective: [
          "Kuchli parol tuzing va har bir hisob uchun alohida parol saqlash yo‘lini tanlang.",
          "Build a strong password and choose a way to keep a separate password for each account.",
        ],
        explanation: [
          "Kuchli parol uzun va taxmin qilib bo‘lmaydigan bo‘ladi. Eng oson yo‘li — bir nechta tasodifiy so‘zdan iborat parol-ibora, masalan: “daryo-qalam-yashil-tog‘”. Ism, tug‘ilgan kun va “123456” kabi parollar tez topiladi. Har bir hisobga alohida parol kerak: bitta parol sizib chiqsa, boshqa hisoblar xavfsiz qoladi. Ko‘p parolni eslab qolish qiyin, shuning uchun parol menejeridan foydalaning.",
          "A strong password is long and impossible to guess. The easiest way is a passphrase of several random words, such as “river-pencil-green-mountain”. Names, birthdays and passwords like “123456” are found quickly. Each account needs its own password: if one leaks, the others stay safe. Many passwords are hard to remember, so use a password manager.",
        ],
        example: {
          caption: ["Zaif va kuchli parollar", "Weak and strong passwords"],
          rows: [
            [
              ["Zaif", "Weak"],
              [
                "Aziza2008 — ism va yil, oson taxmin qilinadi.",
                "Aziza2008 — a name and a year, easy to guess.",
              ],
            ],
            [
              ["Kuchli", "Strong"],
              [
                "daryo-qalam-yashil-tog‘ — to‘rtta tasodifiy so‘z, uzun.",
                "river-pencil-green-mountain — four random words, long.",
              ],
            ],
            [
              ["Saqlash", "Storing"],
              [
                "Parol menejeri har bir hisob uchun alohida parolni eslab qoladi.",
                "A password manager remembers a separate password for each account.",
              ],
            ],
          ],
        },
        activity: [
          "To‘rtta tasodifiy so‘zdan o‘zingiz uchun parol-ibora o‘ylab toping. Uni hech kimga aytmang va hech qayerga yozmang — faqat qoidani mashq qiling.",
          "Make up a passphrase of four random words for yourself. Do not tell it to anyone or write it here — just practise the rule.",
        ],
        question: {
          prompt: ["Qaysi parol eng kuchli?", "Which password is the strongest?"],
          options: [
            ["Nur2026", "Nur2026"],
            ["olma-kitob-shamol-ko‘prik", "apple-book-wind-bridge"],
            ["qwerty123", "qwerty123"],
          ],
          explanation: [
            "To‘rtta tasodifiy so‘zdan iborat ibora uzun va taxmin qilish qiyin. Qolgan ikkitasi qisqa va mashhur namunalarga o‘xshaydi.",
            "Four random words make a long phrase that is hard to guess. The other two are short and follow well-known patterns.",
          ],
        },
        summary: [
          "Uzun parol-ibora va har bir hisob uchun alohida parol — eng oddiy kuchli himoya.",
          "A long passphrase and a separate password for each account are the simplest strong defence.",
        ],
        minutes: 8,
      },
      {
        id: "cyber-mfa",
        title: ["Ikki bosqichli tekshiruv", "Two-step verification"],
        objective: [
          "Ikki bosqichli tekshiruv qanday himoya qilishini tushuntiring va kodni hech kimga bermaslikni biling.",
          "Explain how two-step verification protects an account and why a code is never shared.",
        ],
        explanation: [
          "Ikki bosqichli tekshiruv parolga ikkinchi dalil qo‘shadi: telefonga kelgan kod, ilovadagi kod yoki xavfsizlik kaliti. Parol o‘g‘irlansa ham, ikkinchi dalilsiz hisobga kirib bo‘lmaydi. Ilovadagi kod SMSdan ishonchliroq. Muhim qoida: kodni hech kimga aytmang. Haqiqiy bank yoki xizmat xodimi hech qachon kod so‘ramaydi. Kod so‘ragan odam — firibgar.",
          "Two-step verification adds a second proof to the password: a code sent to the phone, a code in an app or a security key. Even if the password is stolen, the account cannot be opened without the second proof. An app code is more reliable than SMS. Key rule: never tell anyone the code. A real bank or service worker never asks for it. Anyone who asks for the code is a fraudster.",
        ],
        example: {
          caption: ["Kirish ikki bosqichda", "Signing in, in two steps"],
          rows: [
            [
              ["1-bosqich", "Step 1"],
              ["Parolni kiritasiz.", "You enter the password."],
            ],
            [
              ["2-bosqich", "Step 2"],
              [
                "Telefoningizdagi ilova 6 xonali kod ko‘rsatadi va uni kiritasiz.",
                "An app on your phone shows a 6-digit code, and you enter it.",
              ],
            ],
            [
              ["Firibgar qo‘ng‘irog‘i", "Fraud call"],
              [
                "“Bankdanman, kodni ayting” — darhol qo‘ng‘iroqni tugating.",
                "“I’m from the bank, tell me the code” — end the call at once.",
              ],
            ],
          ],
        },
        activity: [
          "Asosiy pochta hisobingiz sozlamalarini oching va ikki bosqichli tekshiruv yoqilganini tekshiring. Yoqilmagan bo‘lsa, ota-onangiz yoki ustoz bilan yoqing.",
          "Open the settings of your main email account and check whether two-step verification is on. If it is off, turn it on with a parent or teacher.",
        ],
        question: {
          prompt: [
            "Kimdir “bank xodimiman” deb SMS-kodni so‘radi. To‘g‘ri harakat qaysi?",
            "Someone says they work at the bank and asks for your SMS code. What is the right action?",
          ],
          options: [
            [
              "Kodni aytmaslik va bankning rasmiy raqamiga o‘zingiz qo‘ng‘iroq qilish.",
              "Not giving the code, and calling the bank’s official number yourself.",
            ],
            ["Kodni aytish, chunki u bankdan.", "Giving the code, because they are from the bank."],
            ["Kodning yarmini aytish.", "Giving half of the code."],
          ],
          explanation: [
            "Haqiqiy bank kod so‘ramaydi. Shubha bo‘lsa, rasmiy raqamga o‘zingiz qo‘ng‘iroq qiling.",
            "A real bank never asks for the code. If in doubt, call the official number yourself.",
          ],
        },
        summary: [
          "Ikki bosqichli tekshiruv o‘g‘irlangan paroldan himoya qiladi; kodni hech kimga bermang.",
          "Two-step verification protects against a stolen password; never give the code to anyone.",
        ],
        minutes: 8,
      },
      {
        id: "cyber-access",
        title: ["Eng kam huquq", "Least privilege"],
        objective: [
          "Har bir odamga faqat ishi uchun kerak bo‘lgan huquqni berish qoidasini qo‘llang.",
          "Apply the rule of giving each person only the access their work needs.",
        ],
        explanation: [
          "Eng kam huquq qoidasi: har bir foydalanuvchi faqat o‘z ishi uchun kerak bo‘lgan narsaga kira oladi. Nur markazida o‘qituvchi baholarni o‘zgartira oladi, lekin to‘lovlarni ko‘rmaydi. Hisobchi to‘lovlarni ko‘radi, lekin baholarni o‘zgartirmaydi. Shunda bitta hisob buzilsa, zarar kichik bo‘ladi. Xodim ishdan ketsa, uning hisobi darhol yopiladi.",
          "The rule of least privilege: each user can reach only what their work needs. At the Nur centre, a teacher can change grades but cannot see payments. The accountant sees payments but cannot change grades. Then, if one account is broken into, the harm stays small. When a staff member leaves, their account is closed at once.",
        ],
        example: {
          caption: ["Nur markazidagi huquqlar", "Access at the Nur centre"],
          rows: [
            [
              ["O‘qituvchi", "Teacher"],
              ["Baholar va dars jadvali.", "Grades and the timetable."],
            ],
            [
              ["Hisobchi", "Accountant"],
              ["To‘lovlar va hisob-fakturalar.", "Payments and invoices."],
            ],
            [
              ["Ishdan ketgan xodim", "Staff member who left"],
              ["Hisobi o‘sha kuni yopiladi.", "Their account is closed that day."],
            ],
          ],
        },
        activity: [
          "Oila kompyuterida kim administrator ekanini aniqlang. Kundalik ish uchun oddiy (administrator bo‘lmagan) hisobdan foydalanish nega yaxshi ekanini ikki gapda yozing.",
          "Find out who is the administrator on the family computer. In two sentences, write why using a standard (non-admin) account for daily work is better.",
        ],
        question: {
          prompt: [
            "Yangi o‘qituvchiga qaysi huquq beriladi?",
            "Which access should a new teacher get?",
          ],
          options: [
            ["Barcha tizimlarga administrator huquqi.", "Administrator access to every system."],
            ["To‘lovlar va baholarni o‘zgartirish.", "Changing payments and grades."],
            [
              "Faqat o‘z guruhining baholari va jadvali.",
              "Only their own group’s grades and timetable.",
            ],
          ],
          explanation: [
            "O‘qituvchiga faqat o‘z ishi uchun kerak bo‘lgani beriladi. Ortiqcha huquq hisob buzilganda zararni kattalashtiradi.",
            "The teacher gets only what their work needs. Extra access makes the harm bigger if the account is broken into.",
          ],
        },
        summary: [
          "Har kimga faqat kerakli huquqni bering va ketgan xodimning hisobini darhol yoping.",
          "Give everyone only the access they need, and close a leaver’s account at once.",
        ],
        minutes: 8,
      },
    ],
  },
  {
    id: "cyber-social",
    title: ["Ijtimoiy muhandislik", "Social engineering"],
    lessons: [
      {
        id: "cyber-phishing",
        title: ["Fishing xatlarni tanish", "Spotting phishing messages"],
        objective: [
          "Fishing xatning belgilarini toping va unga qanday javob berishni biling.",
          "Find the signs of a phishing message and know how to respond to it.",
        ],
        explanation: [
          "Fishing — ishonchli tashkilot nomidan yuborilgan soxta xat yoki xabar. Maqsadi — parol, karta raqami yoki kodni olish. Belgilari: shoshiltirish (“24 soatda hisobingiz yopiladi”), g‘alati yuboruvchi manzili, imlo xatolari, kutilmagan ilova yoki havola. Shubhali xatdagi havolani bosmang. Xizmatga o‘zingiz, rasmiy sayt yoki ilova orqali kiring va xatni mas’ul odamga xabar qiling.",
          "Phishing is a fake email or message sent in the name of a trusted organisation. Its aim is to get a password, card number or code. Signs: pressure (“your account closes in 24 hours”), an odd sender address, spelling mistakes, an unexpected attachment or link. Do not click a link in a suspicious message. Go to the service yourself through its official site or app, and report the message to the person in charge.",
        ],
        example: {
          caption: ["Soxta xat belgilari", "Signs of a fake message"],
          rows: [
            [
              ["Yuboruvchi", "Sender"],
              [
                "support@nur-markaz-login.example.com — markazning haqiqiy manzili emas.",
                "support@nur-markaz-login.example.com — not the centre’s real address.",
              ],
            ],
            [
              ["Shoshiltirish", "Pressure"],
              [
                "“Darhol parolni tasdiqlang, aks holda hisob o‘chiriladi!”",
                "“Confirm your password now or your account will be deleted!”",
              ],
            ],
            [
              ["To‘g‘ri javob", "Right response"],
              [
                "Havolani bosmaslik, xatni administratorga xabar qilish.",
                "Not clicking the link, and reporting the message to the administrator.",
              ],
            ],
          ],
        },
        activity: [
          "Pochtangizdagi “Spam” papkasini oching (hech narsani bosmang). Bitta shubhali xatdagi ikkita fishing belgisini yozing.",
          "Open the spam folder in your mailbox (click nothing). Write down two phishing signs in one suspicious message.",
        ],
        question: {
          prompt: [
            "Qaysi belgi xat fishing ekanini ko‘rsatadi?",
            "Which sign shows that a message is phishing?",
          ],
          options: [
            ["Xatda dars jadvali bor.", "The message contains the timetable."],
            ["Xat sizning ismingiz bilan boshlanadi.", "The message starts with your name."],
            [
              "Xat shoshiltiradi va havola orqali parol so‘raydi.",
              "The message rushes you and asks for your password through a link.",
            ],
          ],
          explanation: [
            "Shoshiltirish va havola orqali parol so‘rash — fishingning eng aniq belgilari. Ism bilan murojaat qilish xatni haqiqiy qilmaydi.",
            "Pressure and asking for a password through a link are the clearest signs of phishing. Using your name does not make a message genuine.",
          ],
        },
        summary: [
          "Shubhali xatdagi havolani bosmang: xizmatga o‘zingiz kiring va xatni xabar qiling.",
          "Do not click links in suspicious messages: open the service yourself and report the message.",
        ],
        minutes: 9,
      },
      {
        id: "cyber-pretexting",
        title: ["Telefon va yuzma-yuz aldov", "Phone and in-person tricks"],
        objective: [
          "Bahona bilan aldash usullarini taniy oling va ma’lumot berishdan oldin tekshiring.",
          "Recognise pretexting tricks and check before you give out information.",
        ],
        explanation: [
          "Ijtimoiy muhandislik odamning ishonchi yoki shoshilishidan foydalanadi. Firibgar o‘zini texnik xizmat, rahbar yoki qarindosh deb tanishtiradi va bahona to‘qiydi: “Tizim buzildi, parolingiz kerak”. Himoya oddiy: shoshilmang, so‘rovni boshqa yo‘l bilan tekshiring (rasmiy raqamga o‘zingiz qo‘ng‘iroq qiling) va parol yoki kodni hech kimga aytmang. Notanish odamni xodimlar xonasiga kuzatuvsiz kiritmang.",
          "Social engineering uses a person’s trust or haste. The fraudster poses as tech support, a manager or a relative and makes up a story: “The system is broken, I need your password.” The defence is simple: do not rush, check the request another way (call the official number yourself) and never tell anyone a password or code. Do not let a stranger into staff rooms without an escort.",
        ],
        example: {
          caption: ["Bahona va tekshiruv", "The story and the check"],
          rows: [
            [
              ["Bahona", "Story"],
              [
                "“Men yangi IT xodimiman, parolingizni ayting, tizimni tuzataman.”",
                "“I’m the new IT person, tell me your password and I’ll fix the system.”",
              ],
            ],
            [
              ["Tekshiruv", "Check"],
              [
                "Markaz rahbariga ma’lum raqam orqali qo‘ng‘iroq qilib so‘rash.",
                "Calling the centre’s manager on a known number to ask.",
              ],
            ],
            [
              ["Qoida", "Rule"],
              [
                "Haqiqiy IT xodimi parolingizni so‘ramaydi.",
                "Real IT staff never ask for your password.",
              ],
            ],
          ],
        },
        activity: [
          "Oilangiz bilan “maxfiy so‘z” kelishib oling: kimdir qarindosh nomidan pul so‘rasa, shu so‘z bilan tekshirasiz.",
          "Agree a “safe word” with your family: if someone asks for money in a relative’s name, you check with that word.",
        ],
        question: {
          prompt: [
            "Notanish odam qo‘ng‘iroq qilib, “direktor topshirdi, parolni ayting” dedi. Nima qilasiz?",
            "A stranger calls and says “the director told me to get your password.” What do you do?",
          ],
          options: [
            [
              "Parolni aytaman, chunki direktor topshirgan.",
              "Give the password, because the director asked.",
            ],
            [
              "Parolni aytmayman va direktorga ma’lum raqam orqali o‘zim qo‘ng‘iroq qilaman.",
              "Keep the password and call the director myself on a known number.",
            ],
            ["Parolni SMS orqali yuboraman.", "Send the password by SMS."],
          ],
          explanation: [
            "Rahbar nomini ishlatish — keng tarqalgan bahona. So‘rovni boshqa ma’lum yo‘l orqali tekshiring va parolni hech kimga bermang.",
            "Using a manager’s name is a common story. Check the request through another known channel and never give the password away.",
          ],
        },
        summary: [
          "Shoshilmang, so‘rovni ma’lum yo‘l bilan tekshiring va parolni hech kimga bermang.",
          "Do not rush, check the request through a known channel and never give your password away.",
        ],
        minutes: 8,
      },
      {
        id: "cyber-links",
        title: ["Havola va saytni tekshirish", "Checking links and sites"],
        objective: [
          "Havola qayerga olib borishini o‘qiy oling va soxta saytni taniy oling.",
          "Read where a link really leads and recognise a fake site.",
        ],
        explanation: [
          "Havola matni bir narsa, haqiqiy manzil esa boshqa bo‘lishi mumkin. Kompyuterda sichqonchani havola ustiga olib boring — haqiqiy manzil pastda ko‘rinadi. Asosiy domenni o‘ngdan o‘qing: “nur.example.com.kirish.test” manzilining asosiy domeni “kirish.test”, ya’ni markazniki emas. Qulf belgisi (HTTPS) faqat aloqa shifrlanganini bildiradi, sayt halol ekanini emas. Muhim saytlarga xatcho‘p yoki rasmiy ilova orqali kiring.",
          "A link’s text can say one thing while its real address is another. On a computer, hover over the link — the real address shows at the bottom. Read the main domain from the right: in “nur.example.com.kirish.test” the main domain is “kirish.test”, not the centre’s. The padlock (HTTPS) only means the connection is encrypted, not that the site is honest. Open important sites from a bookmark or the official app.",
        ],
        example: {
          caption: ["Qaysi manzil haqiqiy?", "Which address is real?"],
          rows: [
            [
              ["Haqiqiy", "Real"],
              ["https://nur.example.com/kirish", "https://nur.example.com/kirish"],
            ],
            [
              ["Soxta", "Fake"],
              [
                "https://nur.example.com.kirish.test — asosiy domen “kirish.test”.",
                "https://nur.example.com.kirish.test — the main domain is “kirish.test”.",
              ],
            ],
            [
              ["Soxta", "Fake"],
              [
                "https://nur-examp1e.com — “l” o‘rniga “1” yozilgan.",
                "https://nur-examp1e.com — “1” is written instead of “l”.",
              ],
            ],
          ],
        },
        activity: [
          "Eng ko‘p foydalanadigan uchta saytingizni brauzerda xatcho‘pga qo‘shing va keyin ularga faqat xatcho‘p orqali kiring.",
          "Bookmark the three sites you use most and from now on open them only from the bookmarks.",
        ],
        question: {
          prompt: [
            "Qulf belgisi (HTTPS) nimani kafolatlaydi?",
            "What does the padlock (HTTPS) guarantee?",
          ],
          options: [
            [
              "Brauzer va sayt orasidagi aloqa shifrlangan.",
              "The connection between the browser and the site is encrypted.",
            ],
            ["Sayt albatta halol.", "The site is surely honest."],
            ["Saytda virus yo‘q.", "The site has no virus."],
          ],
          explanation: [
            "HTTPS faqat aloqani shifrlaydi. Firibgarlar ham qulf belgili sayt ochishi mumkin, shuning uchun domenni tekshiring.",
            "HTTPS only encrypts the connection. Fraudsters can run padlocked sites too, so check the domain.",
          ],
        },
        summary: [
          "Haqiqiy manzilni ko‘ring, domenni o‘ngdan o‘qing va qulf belgisiga ortiqcha ishonmang.",
          "Look at the real address, read the domain from the right and do not over-trust the padlock.",
        ],
        minutes: 9,
      },
    ],
  },
  {
    id: "cyber-devices",
    title: ["Qurilma va tarmoq himoyasi", "Device and network protection"],
    lessons: [
      {
        id: "cyber-updates",
        title: ["Yangilanishlar", "Updates"],
        objective: [
          "Yangilanishlar nega muhimligini tushuntiring va avtomatik yangilashni yoqing.",
          "Explain why updates matter and turn on automatic updates.",
        ],
        explanation: [
          "Dasturlarda xatolar bo‘ladi. Ishlab chiquvchi zaiflikni topsa, uni yopadigan yangilanish (yamoq) chiqaradi. Yangilanmagan qurilma ma’lum zaifliklar bilan qoladi va firibgarlar aynan shulardan foydalanadi. Shuning uchun tizim, brauzer va ilovalarda avtomatik yangilashni yoqing. Ishlab chiquvchi qo‘llab-quvvatlashni to‘xtatgan eski tizim endi yamoq olmaydi — uni almashtirish kerak.",
          "Software has bugs. When the developer finds a vulnerability, it releases an update (a patch) that closes it. A device that is not updated keeps known vulnerabilities, and fraudsters use exactly those. So turn on automatic updates for the system, the browser and apps. An old system the developer no longer supports gets no patches — it needs replacing.",
        ],
        example: {
          caption: ["Nur markazidagi yangilash tartibi", "The update routine at the Nur centre"],
          rows: [
            [
              ["Avtomatik", "Automatic"],
              [
                "Barcha kompyuterlarda tizim yangilanishi kechasi o‘rnatiladi.",
                "System updates install on every computer overnight.",
              ],
            ],
            [
              ["Tekshiruv", "Check"],
              [
                "Har oy administrator yangilanmagan qurilmalar ro‘yxatini ko‘radi.",
                "Each month the administrator reviews the list of devices that missed updates.",
              ],
            ],
            [
              ["Eski tizim", "Old system"],
              [
                "Yamoq olmaydigan kompyuter tarmoqdan uziladi va almashtiriladi.",
                "A computer that gets no patches is unplugged from the network and replaced.",
              ],
            ],
          ],
        },
        activity: [
          "Telefoningiz sozlamalarida tizim va ilovalarni avtomatik yangilash yoqilganini tekshiring.",
          "In your phone’s settings, check that automatic system and app updates are on.",
        ],
        question: {
          prompt: [
            "Yangilanish (yamoq) asosan nima qiladi?",
            "What does an update (patch) mainly do?",
          ],
          options: [
            ["Topilgan zaifliklarni yopadi.", "It closes vulnerabilities that were found."],
            ["Faqat ilova rangini o‘zgartiradi.", "It only changes the app’s colours."],
            ["Internetni tezlashtiradi.", "It makes the internet faster."],
          ],
          explanation: [
            "Yamoq ma’lum zaifliklarni yopadi. Uni o‘rnatmaslik eshikni ochiq qoldirishga o‘xshaydi.",
            "A patch closes known vulnerabilities. Skipping it is like leaving a door open.",
          ],
        },
        summary: [
          "Avtomatik yangilashni yoqing: yamoq ma’lum zaifliklarni yopadi.",
          "Turn on automatic updates: patches close known vulnerabilities.",
        ],
        minutes: 7,
      },
      {
        id: "cyber-wifi",
        title: ["Wi-Fi xavfsizligi", "Wi-Fi safety"],
        objective: [
          "Uy va jamoat Wi-Fi tarmog‘ida xavfsiz ishlash qoidalarini qo‘llang.",
          "Apply safe-use rules on home and public Wi-Fi.",
        ],
        explanation: [
          "Uy routerida zavod parolini almashtiring, WPA2 yoki WPA3 shifrlashni yoqing va router dasturini yangilang. Mehmonlar uchun alohida mehmon tarmog‘i qulay. Kafe yoki vokzaldagi ochiq Wi-Fi’da boshqalar ham bor, shuning uchun u yerda bank yoki muhim hisoblarga kirmang yoki mobil internetdan foydalaning. Notanish tarmoqqa avtomatik ulanishni o‘chiring.",
          "On a home router, change the factory password, turn on WPA2 or WPA3 encryption and update the router software. A separate guest network is handy for visitors. Open Wi-Fi in a café or station is shared with strangers, so avoid banking or important accounts there, or use mobile data. Turn off automatic joining of unknown networks.",
        ],
        example: {
          caption: ["Router sozlamalari", "Router settings"],
          rows: [
            [
              ["Administrator paroli", "Admin password"],
              [
                "Zavod paroli “admin” uzun parol-iboraga almashtirildi.",
                "The factory password “admin” was replaced with a long passphrase.",
              ],
            ],
            [
              ["Shifrlash", "Encryption"],
              ["WPA3 yoqilgan.", "WPA3 is on."],
            ],
            [
              ["Mehmon tarmog‘i", "Guest network"],
              [
                "Mehmonlar alohida tarmoqqa ulanadi va sizning qurilmalaringizni ko‘rmaydi.",
                "Guests join a separate network and cannot see your devices.",
              ],
            ],
          ],
        },
        activity: [
          "Telefoningizda saqlangan Wi-Fi tarmoqlari ro‘yxatini oching va endi kerak bo‘lmagan ochiq tarmoqlarni o‘chiring.",
          "Open the list of saved Wi-Fi networks on your phone and remove the open networks you no longer need.",
        ],
        question: {
          prompt: [
            "Kafedagi ochiq Wi-Fi’ga ulandingiz. Qaysi ishni keyinga qoldirgan ma’qul?",
            "You joined open Wi-Fi in a café. Which task is better left for later?",
          ],
          options: [
            ["Ob-havoni ko‘rish.", "Checking the weather."],
            ["Bank ilovasida pul o‘tkazish.", "Transferring money in a banking app."],
            ["Yangiliklarni o‘qish.", "Reading the news."],
          ],
          explanation: [
            "Ochiq tarmoqda muhim hisoblarga kirmagan ma’qul. Pul o‘tkazishni uyda yoki mobil internet orqali qiling.",
            "On an open network it is better not to use important accounts. Transfer money at home or over mobile data.",
          ],
        },
        summary: [
          "Routerni parol, WPA3 va yangilanish bilan himoya qiling; ochiq Wi-Fi’da muhim ishlarni qilmang.",
          "Protect the router with a password, WPA3 and updates; avoid important tasks on open Wi-Fi.",
        ],
        minutes: 8,
      },
      {
        id: "cyber-backup",
        title: ["Zaxira nusxa", "Backups"],
        objective: [
          "3-2-1 qoidasi bo‘yicha zaxira nusxa rejasini tuzing.",
          "Make a backup plan that follows the 3-2-1 rule.",
        ],
        explanation: [
          "Zaxira nusxa — fayllarning boshqa joyda saqlangan nusxasi. Qurilma buzilsa, yo‘qolsa yoki to‘lov talab qiluvchi dastur fayllarni shifrlasa, zaxiradan tiklaysiz. 3-2-1 qoidasi: ma’lumotning 3 ta nusxasi, 2 xil saqlash vositasida, 1 tasi boshqa joyda (masalan, bulutda). Zaxira avtomatik bo‘lsin va vaqti-vaqti bilan undan bitta faylni tiklab ko‘ring.",
          "A backup is a copy of your files kept somewhere else. If a device breaks, gets lost or ransomware encrypts the files, you restore from the backup. The 3-2-1 rule: 3 copies of the data, on 2 different kinds of storage, with 1 kept off-site (for example, in the cloud). Make backups automatic, and now and then try restoring one file from them.",
        ],
        example: {
          caption: ["Nur markazida 3-2-1", "3-2-1 at the Nur centre"],
          rows: [
            [
              ["3 nusxa", "3 copies"],
              [
                "Ish kompyuteri, tashqi disk va bulut.",
                "The work computer, an external drive and the cloud.",
              ],
            ],
            [
              ["2 vosita", "2 kinds of storage"],
              ["Disk va bulut xizmati.", "A drive and a cloud service."],
            ],
            [
              ["1 tasi boshqa joyda", "1 off-site"],
              [
                "Bulutdagi nusxa binodan tashqarida saqlanadi.",
                "The cloud copy is kept outside the building.",
              ],
            ],
          ],
        },
        activity: [
          "Telefoningizdagi suratlar qayerda zaxiralanayotganini tekshiring. Zaxira yo‘q bo‘lsa, qaysi ikkinchi joyda saqlashingizni yozing.",
          "Check where the photos on your phone are backed up. If there is no backup, write down the second place you will keep them.",
        ],
        question: {
          prompt: [
            "3-2-1 qoidasida “1” nimani anglatadi?",
            "In the 3-2-1 rule, what does the “1” mean?",
          ],
          options: [
            ["Bitta parol.", "One password."],
            ["Kuniga bitta fayl.", "One file per day."],
            ["Bitta nusxa boshqa joyda saqlanadi.", "One copy is kept off-site."],
          ],
          explanation: [
            "Bitta nusxa boshqa joyda bo‘lsa, yong‘in yoki o‘g‘irlik barcha nusxalarni birdan yo‘q qilmaydi.",
            "With one copy off-site, a fire or theft cannot destroy every copy at once.",
          ],
        },
        summary: [
          "3 nusxa, 2 vosita, 1 tasi boshqa joyda — va tiklashni sinab ko‘ring.",
          "3 copies, 2 kinds of storage, 1 off-site — and test a restore.",
        ],
        minutes: 8,
      },
    ],
  },
  {
    id: "cyber-response",
    title: ["Maxfiylik va hodisaga javob", "Privacy and incident response"],
    lessons: [
      {
        id: "cyber-privacy",
        title: ["Shaxsiy ma’lumot", "Personal data"],
        objective: [
          "Qaysi ma’lumot shaxsiy ekanini aniqlang va uni bo‘lishishdan oldin o‘ylang.",
          "Identify personal data and think before sharing it.",
        ],
        explanation: [
          "Shaxsiy ma’lumot — odamni aniqlashga yordam beradigan har qanday narsa: ism, telefon, manzil, pasport raqami, surat. Ijtimoiy tarmoqdagi kichik ma’lumotlar birlashib, firibgarga to‘liq rasm beradi. Profilni yopiq qiling, joylashuvni doimiy ulashmang va ilovaga faqat kerakli ruxsatni bering: chiroq ilovasiga kontaktlaringiz kerak emas. Boshqa odamning suratini ruxsatisiz joylamang.",
          "Personal data is anything that helps identify a person: name, phone, address, passport number, a photo. Small details on social media add up to a full picture for a fraudster. Make profiles private, do not share your location all the time and give apps only the permissions they need: a torch app does not need your contacts. Do not post someone else’s photo without their permission.",
        ],
        example: {
          caption: ["Ilova ruxsatlari", "App permissions"],
          rows: [
            [
              ["Kerakli", "Needed"],
              ["Xarita ilovasiga joylashuv.", "Location for a map app."],
            ],
            [
              ["Keraksiz", "Not needed"],
              ["Chiroq ilovasiga kontaktlar.", "Contacts for a torch app."],
            ],
            [
              ["Qaror", "Decision"],
              [
                "Keraksiz ruxsatni sozlamalarda o‘chirish.",
                "Turning off the unneeded permission in settings.",
              ],
            ],
          ],
        },
        activity: [
          "Telefoningizda ikkita ilovaning ruxsatlarini ko‘ring va ishiga kerak bo‘lmagan bitta ruxsatni o‘chiring.",
          "Look at the permissions of two apps on your phone and turn off one that their job does not need.",
        ],
        question: {
          prompt: [
            "Qaysi ma’lumotni ochiq profilga joylamagan ma’qul?",
            "Which detail is best kept off a public profile?",
          ],
          options: [
            ["Sevimli kitobingiz.", "Your favourite book."],
            ["Uy manzilingiz va telefon raqamingiz.", "Your home address and phone number."],
            ["Qaysi sportni yoqtirishingiz.", "Which sport you like."],
          ],
          explanation: [
            "Manzil va telefon raqami sizni aniqlash va bog‘lanish uchun yetarli. Ularni faqat ishonchli odamlarga bering.",
            "An address and phone number are enough to identify and reach you. Give them only to people you trust.",
          ],
        },
        summary: [
          "Shaxsiy ma’lumotni kam ulashing va ilovalarga faqat kerakli ruxsatni bering.",
          "Share little personal data and give apps only the permissions they need.",
        ],
        minutes: 8,
      },
      {
        id: "cyber-incident",
        title: ["Hisob buzilsa nima qilish kerak?", "What to do if an account is hacked"],
        objective: [
          "Hisob buzilganda bajariladigan qadamlarni to‘g‘ri tartibda qo‘llang.",
          "Follow the steps for a hacked account in the right order.",
        ],
        explanation: [
          "Belgilar: siz yubormagan xatlar, tanimagan kirish haqida xabar, o‘zgargan parol. Qadamlar: 1) boshqa, toza qurilmadan parolni almashtiring va barcha qurilmalardan chiqing; 2) ikki bosqichli tekshiruvni yoqing; 3) shu parol ishlatilgan boshqa hisoblarda ham parolni almashtiring; 4) do‘stlaringizni ogohlantiring va tashkilotda mas’ul odamga xabar qiling. Firibgarga pul to‘lamang va dalillarni (skrinshot) saqlang.",
          "Signs: messages you did not send, a sign-in alert you do not recognise, a changed password. Steps: 1) change the password from another, clean device and sign out of all devices; 2) turn on two-step verification; 3) change the password on other accounts that used it; 4) warn your friends and tell the person in charge at your organisation. Do not pay a fraudster, and keep evidence (screenshots).",
        ],
        example: {
          caption: ["Nur markazidagi hodisa", "An incident at the Nur centre"],
          rows: [
            [
              ["Belgi", "Sign"],
              [
                "O‘qituvchi hisobidan o‘quvchilarga g‘alati havola yuborilgan.",
                "Students got an odd link from a teacher’s account.",
              ],
            ],
            [
              ["Birinchi qadam", "First step"],
              [
                "Administrator kompyuteridan parol almashtirildi, barcha seanslar yopildi.",
                "The password was changed from the admin’s computer and all sessions were closed.",
              ],
            ],
            [
              ["Keyin", "Then"],
              [
                "O‘quvchilar havolani bosmaslik haqida ogohlantirildi, hodisa yozib qo‘yildi.",
                "Students were warned not to click the link, and the incident was recorded.",
              ],
            ],
          ],
        },
        activity: [
          "Hisob buzilganda kimga xabar berishingizni yozing: maktab yoki ishxonadagi mas’ul odam va xizmatning rasmiy yordam sahifasi.",
          "Write down whom you would tell if an account were hacked: the person in charge at school or work, and the service’s official help page.",
        ],
        question: {
          prompt: [
            "Hisobingiz buzilganini sezdingiz. Birinchi navbatda nima qilasiz?",
            "You notice your account was hacked. What do you do first?",
          ],
          options: [
            [
              "Toza qurilmadan parolni almashtirib, barcha seanslardan chiqaman.",
              "Change the password from a clean device and sign out of all sessions.",
            ],
            ["Hech narsa qilmayman, o‘zi o‘tib ketadi.", "Do nothing; it will pass."],
            ["Firibgarga pul to‘layman.", "Pay the fraudster."],
          ],
          explanation: [
            "Birinchi vazifa — hisobni qaytarib olish va firibgarni chiqarish. Keyin ikki bosqichli tekshiruvni yoqib, boshqalarni ogohlantirasiz.",
            "The first job is to take the account back and lock the intruder out. Then you turn on two-step verification and warn others.",
          ],
        },
        summary: [
          "Parolni toza qurilmadan almashtiring, seanslarni yoping, ikki bosqichli tekshiruvni yoqing va xabar bering.",
          "Change the password from a clean device, close sessions, turn on two-step verification and report it.",
        ],
        minutes: 9,
      },
      {
        id: "cyber-plan",
        title: [
          "Loyiha: Nur markazi uchun xavfsizlik rejasi",
          "Project: a security plan for the Nur centre",
        ],
        objective: [
          "Kursdagi bilimlardan foydalanib, kichik tashkilot uchun qisqa xavfsizlik rejasini tuzing.",
          "Use what you learned in the course to write a short security plan for a small organisation.",
        ],
        explanation: [
          "Yaxshi reja qisqa va bajariladigan bo‘ladi. Avval nimani himoya qilishni yozing (o‘quvchilar ro‘yxati, baholar, to‘lovlar). Keyin har biri uchun eng katta xavfni va uni kamaytiradigan bitta chorani tanlang: parol va ikki bosqichli tekshiruv, eng kam huquq, yangilanish, zaxira nusxa, fishing bo‘yicha o‘quv. Oxirida hodisa bo‘lsa kim nima qilishini yozing. Reja yiliga kamida bir marta qayta ko‘riladi.",
          "A good plan is short and doable. First write what needs protecting (the student list, grades, payments). Then, for each, choose the biggest risk and one measure that lowers it: passwords and two-step verification, least privilege, updates, backups, phishing training. Finally write who does what if an incident happens. The plan is reviewed at least once a year.",
        ],
        example: {
          caption: ["Reja namunasi (bir qator)", "Sample plan (one row)"],
          rows: [
            [
              ["Himoya qilinadigan narsa", "What to protect"],
              ["To‘lovlar jadvali.", "The payments spreadsheet."],
            ],
            [
              ["Eng katta xavf", "Biggest risk"],
              [
                "Hisobchi fishing xat orqali parolini berib qo‘yishi.",
                "The accountant giving away their password through a phishing message.",
              ],
            ],
            [
              ["Chora", "Measure"],
              [
                "Ikki bosqichli tekshiruv va har chorakda fishing bo‘yicha qisqa mashg‘ulot.",
                "Two-step verification and a short phishing session every quarter.",
              ],
            ],
          ],
        },
        activity: [
          "Nur markazi uchun uch qatorli reja yozing: o‘quvchilar ro‘yxati, baholar va dars jadvali. Har qatorda xavf va bitta chora bo‘lsin.",
          "Write a three-row plan for the Nur centre: the student list, grades and the timetable. Give each row a risk and one measure.",
        ],
        question: {
          prompt: [
            "Xavfsizlik rejasi qaysi tartibda tuziladi?",
            "In what order is a security plan written?",
          ],
          options: [
            ["Avval antivirus sotib olish, keyin o‘ylash.", "Buy antivirus first, think later."],
            ["Faqat hodisa bo‘lgandan keyin yozish.", "Write it only after an incident."],
            [
              "Himoya qilinadigan narsa, uning xavfi, chora va hodisaga javob.",
              "What to protect, its risk, the measure and the incident response.",
            ],
          ],
          explanation: [
            "Reja nimani himoya qilishdan boshlanadi, keyin xavf va chora tanlanadi va hodisaga javob yoziladi. Vosita sotib olish shundan keyin keladi.",
            "A plan starts with what to protect, then picks risks and measures, and writes the incident response. Buying tools comes after that.",
          ],
        },
        summary: [
          "Reja: nimani himoya qilish, xavf, chora va hodisa bo‘lsa kim nima qiladi.",
          "A plan: what to protect, the risk, the measure and who does what in an incident.",
        ],
        minutes: 12,
      },
    ],
  },
];
