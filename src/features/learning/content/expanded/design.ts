import type { ExpansionModule } from "./types.ts";

export const designModules: ExpansionModule[] = [
  {
    id: "understanding-ui-ux",
    title: ["UI va UX tushunchalari", "Understanding UI and UX"],
    lessons: [
      {
        id: "design-ui-ux",
        title: ["UI va UX orasidagi farq", "UI versus UX"],
        objective: [
          "Interfeys elementi bilan butun foydalanish tajribasini farqlang.",
          "Distinguish an interface element from the overall experience of using it.",
        ],
        explanation: [
          "UI — ekranda ko‘rinadigan va boshqariladigan elementlar: yorliq, tugma yoki maydon. UX — odam maqsadiga yetguncha bosib o‘tadigan tajriba. Ko‘rinishi chiroyli bron oynasi ham, agar bo‘sh vaqtni topish qiyin bo‘lsa, vazifani murakkablashtirishi mumkin.",
          "The UI is what people see and operate on the screen, such as a label, button, or field. UX is the experience of reaching a goal. A polished booking screen can still frustrate someone who cannot find an available time.",
        ],
        example: {
          caption: [
            "Kutubxona bron tizimidagi ikki o‘zgarish",
            "Two changes to a library booking flow",
          ],
          rows: [
            [
              ["Interfeys", "Interface"],
              [
                "Tanlangan sanani o‘qilishi oson yorliqda ko‘rsatish",
                "Show the selected date in a readable label",
              ],
            ],
            [
              ["Tajriba", "Experience"],
              [
                "Bron qilishdan oldin bo‘sh vaqtlarni ko‘rsatib, ortga qaytishlarni kamaytirish",
                "Show available times before booking to avoid backtracking",
              ],
            ],
          ],
        },
        activity: [
          "Kundalik ishlatadigan ekranni tanlang. Undagi bitta elementni va u yordam beradigan umumiy vazifani yonma-yon yozing.",
          "Pick a screen you use every day. Write down one interface element and the broader task it helps someone do.",
        ],
        question: {
          prompt: [
            "Qaysi kuzatuv elementning tashqi ko‘rinishidan ko‘ra umumiy jarayonga tegishli?",
            "Which observation is about the overall experience of completing the task?",
          ],
          options: [
            ["Tugmaning burchagi yumaloq.", "The button has rounded corners."],
            [
              "Tashrifchi bo‘sh vaqtni topish uchun uch marta ortga qaytdi.",
              "The visitor went back three times to find an open slot.",
            ],
            ["Sana yozuvi yarim qalin shriftda.", "The date uses semibold text."],
          ],
          explanation: [
            "Takroriy ortga qaytish vazifani bajarishdagi qiyinchilikni ko‘rsatadi. Qolgan javoblar alohida elementlarning xususiyatlarini tasvirlaydi.",
            "Repeated backtracking shows friction in the task. The other observations describe individual components.",
          ],
        },
        summary: [
          "Yorliqni yaxshilash muhim, lekin dizayn qarorini butun vazifa bilan bog‘lang.",
          "Improve the element and trace its effect on the person’s whole task.",
        ],
        minutes: 10,
      },
      {
        id: "design-user-needs",
        title: ["Foydalanuvchi maqsadini aniqlash", "Define the user’s goal"],
        objective: [
          "Maqsad, ehtiyoj va taklif qilingan funksiyani bir-biridan ajrating.",
          "Separate the goal, the underlying need, and the requested feature.",
        ],
        explanation: [
          "Odam bildirishnoma so‘rasa, nega kerakligini so‘rang. Asl ehtiyoj bron vaqtini unutmaslik bo‘lishi mumkin. Ogohlantirish, kalendarga qo‘shish yoki bronni aniq ko‘rsatadigan tasdiqlash ekrani shu ehtiyojga turlicha xizmat qiladi.",
          "When someone asks for a notification, ask why. The need may be to remember a booking time. A reminder, a calendar entry, or a clear confirmation screen serve that need in different ways.",
        ],
        example: {
          caption: ["Vaqtni unutish haqidagi suhbat", "An interview about forgotten bookings"],
          rows: [
            [
              ["Eshitilgan gap", "What the participant said"],
              ["«Menga SMS kerak.»", "“I need a text message.”"],
            ],
            [
              ["Tekshiriladigan ehtiyoj", "Need to investigate"],
              [
                "«Kutubxonadagi xonam qachon bo‘shashini eslab qolishim kerak.»",
                "“I need to remember when my library room is available.”",
              ],
            ],
          ],
        },
        activity: [
          "«Menga katta banner kerak» iborasiga ikkita «Nima uchun?» savolini yozing. Javobni oldindan taxmin qilmang.",
          "Write two follow-up questions for someone who asks for a bigger banner. Avoid assuming their answer.",
        ],
        question: {
          prompt: [
            "Quyidagi jumlalardan qaysi biri ehtiyojni yechimni belgilab qo‘ymasdan ifodalaydi?",
            "Which statement describes a need while leaving the solution open?",
          ],
          options: [
            [
              "Bron qilingan xonamning vaqtini safarga chiqishdan oldin bilishim kerak.",
              "I need to know my room booking time before leaving.",
            ],
            ["Har doim SMS yuboring.", "Always send a text message."],
            [
              "Sahifaning tepasiga katta yashil banner qo‘ying.",
              "Put a large green banner at the top of the page.",
            ],
          ],
          explanation: [
            "Birinchi jumla maqsadni va vaziyatni aytadi. Boshqa javoblar yechim usulini ilgari suradi.",
            "The first statement gives a goal and a situation. The alternatives prescribe specific solutions.",
          ],
        },
        summary: [
          "Ehtiyoj bajarilishi kerak bo‘lgan ishni ko‘rsatadi va bir nechta yechimni sinashga imkon beradi.",
          "A need describes what someone must achieve and leaves room to test alternatives.",
        ],
        minutes: 10,
      },
      {
        id: "design-diagnose",
        title: [
          "Interfeys muammosini dalil bilan yozish",
          "Describe a usability problem with evidence",
        ],
        objective: [
          "Kuzatilgan xatti-harakatni sabab haqidagi taxmindan ajrating.",
          "Separate observed behaviour from a hypothesis about its cause.",
        ],
        explanation: [
          "Sinovda vazifa bering va qayerda to‘xtab qolishganini yozing. Bir necha ishtirokchi vaqtni o‘zgartirish tugmasini topolmasa, bu kuzatuv. Tugma matni mavhumligi sabab bo‘lishi mumkin, ammo buni matnni almashtirib navbatdagi sinovda tekshirish kerak.",
          "Give participants a task and note where they get stuck. Several participants failing to find the change-time control is an observation. A vague label is a possible cause that can be tested with clearer text in the next round.",
        ],
        example: {
          caption: [
            "O‘ylab topilgan kichik foydalanuvchi sinovi",
            "A small fictional usability session",
          ],
          rows: [
            [
              ["Kuzatuv", "Observation"],
              [
                "To‘rt kishidan uchtasi vaqt o‘zgartirish uchun «Batafsil» bo‘limini ochmadi.",
                "Three of four participants did not open Details to change the time.",
              ],
            ],
            [
              ["Taxmin va tekshiruv", "Hypothesis and test"],
              [
                "«Vaqtni o‘zgartirish» yorlig‘i yordam berishi mumkin. Bir xil vazifani yangi yorliq bilan takrorlang.",
                "A Change time label may help. Repeat the same task with the new label.",
              ],
            ],
          ],
        },
        activity: [
          "Muammoni «Odamlar sahifani yoqtirmadi» tarzida emas, topshiriq, harakat va oqibat bilan yozing.",
          "Replace “people disliked the page” with a note that names the task, behaviour, and consequence.",
        ],
        question: {
          prompt: [
            "Mahsulot jamoasiga eng aniq dalil qaysi javobda berilgan?",
            "Which note gives the team the clearest evidence?",
          ],
          options: [
            ["Ekran juda eskicha ko‘rinadi.", "The screen looks dated."],
            ["Hamma foydalanuvchiga yangi dizayn yoqadi.", "All users will prefer the new design."],
            [
              "To‘rt kishidan uchtasi sanani o‘zgartirish uchun avval orqaga qaytdi.",
              "Three of four participants went back before they could change the date.",
            ],
          ],
          explanation: [
            "Vazifa va kuzatilgan harakat o‘lchab bo‘ladigan dalil. Kichik sinov natijasini barcha foydalanuvchilarga umumlashtirish uchun dalil yetmaydi.",
            "The task and observed action make the note testable. A small session alone cannot establish how all users will behave.",
          ],
        },
        summary: [
          "Fakt, taxmin va keyingi sinovni alohida yozing.",
          "Keep the observation, hypothesis, and next test separate.",
        ],
        minutes: 11,
      },
    ],
  },
  {
    id: "visual-hierarchy",
    title: ["Vizual tartib", "Visual hierarchy"],
    lessons: [
      {
        id: "design-booking-action",
        title: ["Bron qilish amalini ajratish", "Make the booking action clear"],
        objective: [
          "Vaqt tanlanganidan keyin asosiy amalni topish oson bo‘lgan forma tuzing.",
          "Make the main action easy to find after a visitor chooses a time.",
        ],
        explanation: [
          "Vizual tartib qayerga avval qarash kerakligini bildiradi. Amalni ifodalovchi yorliqni vaqt maydonidan keyin qo‘ying va unga ikkinchi darajali amallardan ko‘proq urg‘u bering. Rang yoniga aniq matn va mantiqiy joylashuv qo‘shing.",
          "Visual hierarchy tells visitors where to look first. Put the action after the time field, label it with the outcome, and give it more emphasis than secondary actions. Use wording and placement alongside colour.",
        ],
        example: {
          caption: ["Xona bron qilish oynasidagi tugmalar", "Compare two booking screens"],
          rows: [
            [
              ["Topish qiyin", "Hard to scan"],
              [
                "Vaqt tanlashdan oldin bir xil ko‘rinishdagi «OK» va «Yopish» tugmalari.",
                "Matching OK and Close buttons above the time field.",
              ],
            ],
            [
              ["Topish oson", "Easy to scan"],
              [
                "Vaqtdan keyin «Xonani bron qilish» asosiy tugmasi, «Bekor qilish» esa ikkinchi amal.",
                "After the time field, Book room is primary and Cancel is secondary.",
              ],
            ],
          ],
        },
        activity: [
          "Vaqt tanlash maydoni, asosiy tugma va bekor qilish amalidan iborat oq-qora eskiz chizing. Rangga qaramasdan tugmalar vazifasi tushunarli ekanini tekshiring.",
          "Sketch a time field, primary button, and cancel action in black and white. Check that the actions make sense without colour.",
        ],
        question: {
          prompt: [
            "Vaqtni tanlagan tashrifchi bronni yakunlash uchun qaysi yorliqni oson tushunadi?",
            "After selecting a time, which label most clearly tells the visitor how to confirm the booking?",
          ],
          options: [
            ["Davom", "Continue"],
            ["Xonani bron qilish", "Book room"],
            ["Yopish", "Close"],
          ],
          explanation: [
            "«Xonani bron qilish» tugmani bosish natijasini aytadi. «Davom» natijani ochiqlamaydi, «Yopish» esa boshqa amal.",
            "Book room describes what will happen. Continue leaves the outcome unclear and Close names a different action.",
          ],
        },
        summary: [
          "Asosiy amalga ma’noli nom bering va uni qaror qabul qilinadigan joyga qo‘ying.",
          "Name the primary action and put it where the decision happens.",
        ],
        minutes: 12,
      },
      {
        id: "design-typography",
        title: ["Matn darajalarini tuzish", "Build a type hierarchy"],
        objective: [
          "Sarlavha, qiymat va yordam matniga tushunarli vazifalar bering.",
          "Give headings, values, and supporting text distinct roles.",
        ],
        explanation: [
          "O‘quvchi avval obyektni, keyin asosiy tafsilotni, so‘ng yordam matnini topa olishi kerak. Bir xil hajm va vazn hamma ma’lumotni teng ko‘rsatadi. Sarlavhalarni matn uslubi bilan ham, semantik sarlavha bilan ham belgilang.",
          "Readers should find the subject first, then key details, then help text. Uniform type size and weight makes each line compete. Represent headings with semantic headings as well as a distinct type style.",
        ],
        example: {
          caption: ["Bron tasdiqlangan sahifa", "A booking confirmation screen"],
          rows: [
            [
              ["Birinchi qatlam", "First layer"],
              ["Sarlavha: «Xona band qilindi».", "Heading: Room booked."],
            ],
            [
              ["Ikkinchi qatlam", "Second layer"],
              [
                "O‘qilishi oson qatorlar: 214-xona, shanba, 14:00. Pastroqda manzil haqida qisqa izoh.",
                "Readable detail rows: Room 214, Saturday, 2 pm. A short directions note follows.",
              ],
            ],
          ],
        },
        activity: [
          "Profil kartasida ism, ko‘nikma va tavsifni uch xil matn rolida tasvirlang. Bir xil rolga bir xil uslub qo‘llang.",
          "Sketch a profile card with three text roles: name, skill, and description. Apply the same style wherever the same role recurs.",
        ],
        question: {
          prompt: [
            "Tasdiq sarlavhasini ekran o‘quvchi tez topishi uchun eng to‘g‘ri yechim qaysi?",
            "Which implementation helps a screen reader user find the confirmation heading?",
          ],
          options: [
            [
              "Semantik sarlavha qo‘llash va unga mos uslub berish.",
              "Use a semantic heading and style it for the right visual prominence.",
            ],
            [
              "Oddiy matnni qalin va katta qilib qo‘yish.",
              "Make an ordinary paragraph large and bold.",
            ],
            [
              "Sarlavhani faqat yashil rangga o‘tkazish.",
              "Make the heading green and change nothing else.",
            ],
          ],
          explanation: [
            "Ekran o‘quvchisi sarlavhalar bo‘yicha yurishi mumkin. Faqat vizual bezak sarlavha vazifasini bildirmaydi.",
            "Screen readers can navigate by heading. Visual styling alone does not convey a heading’s role.",
          ],
        },
        summary: [
          "O‘qish tartibini ham ko‘rinish, ham matn tuzilishi orqali ifodalang.",
          "Express reading order through typography and semantic structure.",
        ],
        minutes: 10,
      },
      {
        id: "design-spacing",
        title: ["Oraliq va tekislash", "Use spacing and alignment"],
        objective: [
          "Yaqinlik yordamida qaysi yorliq qaysi maydonga tegishli ekanini ko‘rsating.",
          "Use proximity to show which label belongs to each field.",
        ],
        explanation: [
          "Yorliqni o‘z maydoniga qo‘shni guruh maydonidan yaqinroq qo‘ysangiz, ular bir birlik bo‘lib ko‘rinadi. O‘xshash maydonlarning chap chetlarini bitta chiziqqa keltiring. Muayyan piksel qiymati faqat misol, maqsad guruhlarni farqlatish.",
          "Keep a label closer to its own field than to the neighbouring group so they read together. Align related field starts on one edge. The example pixel values are illustrative. Their job is to make the grouping visible.",
        ],
        example: {
          caption: ["Ikki maydonli shakl oraliqlari", "Spacing in a two-field form"],
          rows: [
            [
              ["Hammasi bir xil", "Uniform spacing"],
              [
                "Yorliq va maydon hamda keyingi guruh orasida 12 piksel. Bog‘lanish mavhum.",
                "12 px between label and field and between groups. The relationship is ambiguous.",
              ],
            ],
            [
              ["Ichki va tashqi oraliq", "Within and between groups"],
              [
                "Yorliqdan maydongacha 6 piksel, guruhlar orasida 20 piksel. Yorliq egasi ravshan.",
                "6 px from label to field and 20 px between groups. The label has a clear owner.",
              ],
            ],
          ],
        },
        activity: [
          "Ism va telefon maydonlarini eskiz qiling. Yorliqni o‘z maydoniga yaqinlashtirib, ikkala guruh boshi bir chiziqda ekanini tekshiring.",
          "Draw name and phone fields. Put each label near its field and align both groups to one starting edge.",
        ],
        question: {
          prompt: [
            "«Telefon» yorlig‘i avvalgi maydonga o‘xshab qolgan. Qaysi o‘zgarish bu muammoni bevosita hal qiladi?",
            "The Phone label looks attached to the previous field. Which adjustment directly fixes the grouping?",
          ],
          options: [
            [
              "Yorliqni chap chetdan markazga surish.",
              "Move the label from the left edge to the centre.",
            ],
            ["Har bir oraliqqa yana 10 piksel qo‘shish.", "Add 10 pixels to all gaps equally."],
            [
              "Telefon yorlig‘ini telefon maydoniga yaqinlashtirish va oldingi guruhdan ajratish.",
              "Move Phone closer to its own field and leave a larger gap from the previous group.",
            ],
          ],
          explanation: [
            "Nisbiy oraliq egani aniq qiladi. Barcha bo‘shliqlarni teng oshirish mavjud noaniqlikni saqlab qoladi.",
            "Relative spacing clarifies ownership. Increasing every gap equally preserves the original ambiguity.",
          ],
        },
        summary: [
          "Bir guruh ichida oraliq kichikroq, qo‘shni guruhlar orasida kattaroq bo‘lsin.",
          "Use smaller gaps inside a group and larger gaps between groups.",
        ],
        minutes: 10,
      },
    ],
  },
  {
    id: "color-components",
    title: ["Rang va komponentlar", "Colour and components"],
    lessons: [
      {
        id: "design-contrast",
        title: ["Rang va matn kontrasti", "Colour and text contrast"],
        objective: [
          "Oddiy matn uchun kontrast chegarasini qo‘llang va rangga yolg‘iz tayanmang.",
          "Apply a normal-text contrast threshold and provide cues beyond colour.",
        ],
        explanation: [
          "Kontrast matn yorqinligi fon yorqinligidan qancha farq qilishini ifodalaydi. WCAG 2.2 AA mezonida odatiy faol matn uchun umumiy minimum 4,5:1. Yirik matn va ayrim holatlar uchun mezon boshqacha. Xato holatini rang bilan birga qisqa matn orqali ayting.",
          "Contrast expresses how far the text luminance differs from its background. WCAG 2.2 AA generally requires at least 4.5:1 for normal-size active text. Large text has a separate threshold and there are exceptions. Pair an error colour with a short explanation.",
        ],
        example: {
          caption: ["Oq fondagi odatiy matn", "Normal-size text on a white background"],
          rows: [
            [
              ["#000000 va #FFFFFF", "Black #000000 on white #FFFFFF"],
              ["21:1. Oddiy matn chegarasidan o‘tadi.", "21:1. Exceeds the normal-text threshold."],
            ],
            [
              ["#999999 va #FFFFFF", "Grey #999999 on white #FFFFFF"],
              [
                "Taxminan 2,85:1. Oddiy faol matn uchun yetmaydi.",
                "About 2.85:1. Below the threshold for normal-size active text.",
              ],
            ],
          ],
        },
        activity: [
          "Xato xabari uchun matn va fon juftligini tanlang. Kontrastini tekshiring, so‘ng sababni rangsiz ham tushuntiradigan yozuv qo‘shing.",
          "Choose text and background colours for an error message. Check contrast and add a message that explains the error without relying on colour.",
        ],
        question: {
          prompt: [
            "Oddiy 14 piksel faol matn kontrasti 4,2:1. Matn WCAG 2.2 AA kontrast mezoniga qanday javob beradi?",
            "Normal active text at 14 px has a 4.2:1 ratio. How does it meet the WCAG 2.2 AA contrast criterion?",
          ],
          options: [
            [
              "Muvaffaqiyatli, chunki 3:1 barcha matnga yetarli.",
              "It passes because 3:1 is sufficient for all text.",
            ],
            [
              "Yetmaydi, chunki oddiy matn kamida 4,5:1 bo‘lishi kerak.",
              "It falls short of the 4.5:1 normal-text threshold.",
            ],
            ["Yaxlitlab 4,5:1 deb hisoblanadi.", "It rounds up to 4.5:1."],
          ],
          explanation: [
            "4,2:1 qiymati odatiy matn uchun 4,5:1 chegaradan past. Katta matnga tegishli yengilroq chegarani bu holatda ishlatib bo‘lmaydi.",
            "4.2:1 is lower than 4.5:1 for normal text. The large-text threshold does not apply here.",
          ],
        },
        summary: [
          "Faol matnning real fonini tekshiring va holat ma’nosini matn bilan ham yetkazing.",
          "Check text against its actual background and communicate state with words as well as colour.",
        ],
        minutes: 12,
      },
      {
        id: "design-buttons",
        title: ["Tugma yoki havolani tanlash", "Choose a button or a link"],
        objective: [
          "Sahifa almashishi va holat o‘zgarishi uchun mos boshqaruv turini tanlang.",
          "Choose controls that match navigation or an action that changes state.",
        ],
        explanation: [
          "Havola boshqa sahifa yoki joyga olib boradi. Tugma amal bajaradi, masalan bronni saqlaydi yoki dialogni ochadi. Ikkalasi o‘xshash bezatilishi mumkin, lekin semantik roli klaviatura va yordamchi texnologiyalarga nima bo‘lishini bildiradi.",
          "Links navigate to another page or location. Buttons perform actions, such as saving a booking or opening a dialog. They can look similar, but their semantic roles tell keyboard and assistive technology users what to expect.",
        ],
        example: {
          caption: ["Bronlar ro‘yxati boshqaruvlari", "Controls on a bookings screen"],
          rows: [
            [
              ["Havola", "Link"],
              ["«Xona tafsilotlari» boshqa sahifani ochadi.", "Room details opens another page."],
            ],
            [
              ["Tugma", "Button"],
              [
                "«Bronni bekor qilish» tasdiqlash oynasini ochadi.",
                "Cancel booking opens a confirmation dialog.",
              ],
            ],
          ],
        },
        activity: [
          "Xona sahifasidagi boshqaruvlarni ro‘yxatlang. Har birining natijasi yangi joymi yoki amaldagi holatning o‘zgarishimi, yozib chiqing.",
          "List actions on a room page. For each, note whether it navigates or changes the current state.",
        ],
        question: {
          prompt: [
            "Bir kishi «Saralash»ni bosganda ro‘yxat shu sahifada qayta tartiblanadi. Qaysi boshqaruv mos?",
            "Selecting Sort rearranges the list on the same page. Which control fits this action?",
          ],
          options: [
            [
              "Tugma, chunki u sahifada amal bajaradi.",
              "A button, because it performs an action on the page.",
            ],
            ["Havola, chunki foydalanuvchi uni bosadi.", "A link, because the person clicks it."],
            [
              "Bosiladigan oddiy matn, chunki ko‘rinishi yetarli.",
              "Clickable plain text, because its appearance is enough.",
            ],
          ],
          explanation: [
            "Saralash tashrifchini boshqa manzilga yubormaydi va joriy ro‘yxatni o‘zgartiradi. Tugma semantikasi shu amalni ifodalaydi.",
            "Sorting changes the current list without navigating. Button semantics describe that action.",
          ],
        },
        summary: [
          "Boshqaruv turini uning tashqi ko‘rinishiga ko‘ra emas, natijasiga ko‘ra belgilang.",
          "Choose the control by what happens when it is activated.",
        ],
        minutes: 11,
      },
      {
        id: "design-consistency",
        title: ["Izchillik va dizayn tizimi", "Consistency and design systems"],
        objective: [
          "Takrorlanadigan boshqaruv rollari uchun umumiy komponent qoidasini yozing.",
          "Specify a reusable component rule for controls that play the same role.",
        ],
        explanation: [
          "Dizayn tizimi ranglar to‘plamidan kengroq. Takrorlanuvchi boshqaruvlar uchun nom, holat, klaviatura reaksiyasi va matn namunasini belgilaydi. Masalan, har ikki shaklda asosiy yuborish tugmasi bir xil komponentga ega bo‘lishi, lekin har xil amal yorlig‘ini ishlatishi mumkin.",
          "A design system extends beyond a palette. It defines the role, states, keyboard behaviour, and copy patterns for reusable controls. For example, two forms can use the same primary submit component with different task-specific labels.",
        ],
        example: {
          caption: ["Ikki shakldagi bir xil komponent", "One component in two forms"],
          rows: [
            [
              ["Xona broni", "Room booking"],
              [
                "Asosiy tugma: «Xonani bron qilish». Kutishda jarayon holati ko‘rsatiladi.",
                "Primary: Book room. Shows progress while the request is pending.",
              ],
            ],
            [
              ["Profil tahriri", "Profile editing"],
              [
                "Asosiy tugma: «Profilni saqlash». Xuddi shu kutish qoidasi.",
                "Primary: Save profile. Uses the same pending-state rule.",
              ],
            ],
          ],
        },
        activity: [
          "Asosiy tugma uchun normal, fokus, kutish va o‘chirilgan holatlarni bitta kichik spetsifikatsiyaga yozing.",
          "Write a small spec for a primary button with its default, focused, pending, and disabled states.",
        ],
        question: {
          prompt: [
            "Qaysi qaror ham izchillikni, ham vazifaga mos matnni saqlaydi?",
            "Which choice preserves consistency while giving each task useful copy?",
          ],
          options: [
            [
              "Har bir sahifada yuborish tugmasiga yangi xatti-harakat qo‘shish.",
              "Give the submit button different behaviour on every page.",
            ],
            ["Barcha vazifalarda tugmani «OK» deb atash.", "Label every task’s submit button OK."],
            [
              "Bir tugma komponentini ishlatish va yorliqni bajariladigan amalga moslash.",
              "Reuse one button component and label it for the action on that screen.",
            ],
          ],
          explanation: [
            "Komponent holati va ishlash tartibi izchil, har bir yorliq esa haqiqiy amalni tushuntiradi.",
            "The component keeps behaviour and states consistent while each label names the real outcome.",
          ],
        },
        summary: [
          "Umumiy uslub va ish tartibi izchil bo‘lsin. Vazifaga xos matnni saqlang.",
          "Reuse patterns and behaviours while keeping the copy specific to its task.",
        ],
        minutes: 10,
      },
    ],
  },
  {
    id: "interaction-recovery",
    title: ["Holatlar va tiklanish", "Interaction and recovery"],
    lessons: [
      {
        id: "design-states",
        title: ["O‘zaro ta’sir holatlari", "Design interaction states"],
        objective: [
          "Bo‘sh, kutish, muvaffaqiyat va xato holatlarini ajrating.",
          "Distinguish empty, pending, success, and error states.",
        ],
        explanation: [
          "So‘rov yuborilguncha natija noma’lum. Kutish xabari ish davom etayotganini ko‘rsatadi. Muvaffaqiyat javobdan keyin tasdiqlanadi. Hech qanday band vaqt topilmasa bo‘sh holat, tarmoq uzilsa esa qayta urinish mumkin bo‘lgan xato ko‘rsatiladi.",
          "Before a response arrives, the outcome is unknown. Pending copy explains that work is under way. Show success once it is confirmed. Distinguish a valid empty result from a connection error that can be retried.",
        ],
        example: {
          caption: ["Xonalarni yuklash natijalari", "Loading available rooms"],
          rows: [
            [
              ["Natija bo‘sh", "Empty result"],
              [
                "«Bu kunda bo‘sh xona yo‘q». Boshqa kunni tanlash mumkin.",
                "No rooms are open that day. Offer another date.",
              ],
            ],
            [
              ["Aloqa uzilgan", "Connection error"],
              [
                "«Bo‘sh xonalarni tekshirib bo‘lmadi». Tanlangan kun saqlanib, qayta urinish tugmasi ko‘rinadi.",
                "Couldn’t check room availability. Keep the selected date and offer Retry.",
              ],
            ],
          ],
        },
        activity: [
          "Profilni saqlash uchun boshlang‘ich, kutish, muvaffaqiyat va xato matnini yozing. Xato holatida kiritilgan matn bilan nima bo‘lishini belgilang.",
          "Write default, pending, success, and error copy for saving a profile. State what happens to entered text if the save fails.",
        ],
        question: {
          prompt: [
            "Xonalar so‘rovi javobsiz tugadi. Qaysi matn hozir mavjud dalilga mos?",
            "The room request timed out. Which message matches what is known?",
          ],
          options: [
            ["Bu sanada bo‘sh xona yo‘q.", "No rooms are open on this date."],
            [
              "Bo‘sh xonalarni tekshirib bo‘lmadi. Qayta urinib ko‘ring.",
              "Couldn’t check available rooms. Try again.",
            ],
            ["Xonangiz bron qilindi.", "Your room was booked."],
          ],
          explanation: [
            "Vaqt tugashi xonalar haqida ishonchli natija bermaydi. Xabarda nima bo‘lgani va navbatdagi harakat aytiladi.",
            "A timeout gives no reliable result about availability. The message explains the failure and gives a next step.",
          ],
        },
        summary: [
          "Holat xabarini tizimda tasdiqlangan natijaga moslang.",
          "Match the interface state to what the system has actually confirmed.",
        ],
        minutes: 11,
      },
      {
        id: "design-booking-errors",
        title: ["Xatodan tiklanishga yordam berish", "Help visitors recover from an error"],
        objective: [
          "Muammoli maydonni ko‘rsating va foydalanuvchi ishini asrang.",
          "Point to the field that needs attention and preserve the user’s work.",
        ],
        explanation: [
          "Agar tanlangan vaqt boshqaga band bo‘lsa, xatoni vaqt maydoni yonida tushuntiring. Xona va sanani o‘chirmasdan boshqa vaqt tanlashni so‘rang. Faqat qizil rang yoki «Xato» yozuvi keyingi amalni anglatmaydi.",
          "If a selected slot has been taken, explain the conflict beside the time field. Keep the room and date while asking the visitor to choose another time. A red border or a generic error label does not explain the next action.",
        ],
        example: {
          caption: ["Band vaqt javobini taqqoslash", "Compare two slot-conflict responses"],
          rows: [
            [
              ["Qayta boshlashga majbur qiladi", "Forces a restart"],
              [
                "«Xato» deyiladi va sana, xona hamda vaqt tozalanadi.",
                "The form says Error and clears the date, room, and time.",
              ],
            ],
            [
              ["Tiklanishga yordam beradi", "Supports recovery"],
              [
                "«14:00 band. Boshqa vaqtni tanlang.» Sana va xona avvalgidek qoladi.",
                "2 pm is already booked. Choose another time. The date and room stay selected.",
              ],
            ],
          ],
        },
        activity: [
          "Vaqt maydoni uchun foydali xato yozing. Eskizda xabarni qayerga qo‘yishingizni va qaysi ikkita qiymat saqlanishini belgilang.",
          "Write a useful error for the time field. Mark where it appears and name the two values that stay selected.",
        ],
        question: {
          prompt: [
            "Faqat vaqt band bo‘ldi. Qaysi javob o‘zgarmagan tanlovlarni saqlab, muammoni hal qilishga yordam beradi?",
            "Only the time is no longer available. Which response preserves valid choices and helps recovery?",
          ],
          options: [
            ["Sahifani yangilab hamma maydonni bo‘shatish.", "Refresh and clear every field."],
            [
              "Sana yonida «Xato» yozib, formani yopish.",
              "Show Error by the date and close the form.",
            ],
            [
              "Xona va sanani saqlab, vaqt yonida nima uchun boshqa vaqt kerakligini aytish.",
              "Keep the room and date and explain by the time field why a new time is needed.",
            ],
          ],
          explanation: [
            "Muammo faqat vaqtga tegishli. Qolgan tanlovlar to‘g‘ri va takroran kiritilishi shart emas.",
            "Only the slot needs correction. The other choices are valid and can stay in place.",
          ],
        },
        summary: [
          "Yaxshi xato xabari sababni va keyingi amalni aytadi, avvalgi ishni saqlaydi.",
          "A useful error names the issue, gives a next action, and preserves earlier work.",
        ],
        minutes: 12,
      },
      {
        id: "design-keyboard-access",
        title: ["Klaviatura bilan foydalanish", "Make keyboard use possible"],
        objective: [
          "Fokus tartibini tekshiring va boshqaruvlar klaviatura bilan ishga tushishini sinang.",
          "Check the focus order and test that the controls work with a keyboard.",
        ],
        explanation: [
          "Ko‘rinadigan fokus qaysi boshqaruv tanlanganini bildiradi. Fokus sahifa mantiqiga mos o‘tishi va noma’lum joyda qolib ketmasligi kerak. Mahalliy tugma va maydon elementlari asosiy klaviatura xatti-harakatlarini allaqachon beradi.",
          "Visible focus shows which control is active. Focus should follow a meaningful order without getting lost. Native buttons and form controls already provide standard keyboard behaviour.",
        ],
        example: {
          caption: ["Xona bronining klaviatura yo‘li", "A keyboard route through a booking form"],
          rows: [
            [
              ["Kutilgan ketma-ketlik", "Expected order"],
              [
                "Sana → vaqt → «Xonani bron qilish». Har bosqichda fokus ko‘rinadi.",
                "Date → time → Book room. Focus is visible at every step.",
              ],
            ],
            [
              ["Muammo", "Problem"],
              [
                "Tab tasdiqlash tugmasidan o‘tib ketadi yoki fokus belgisi yo‘qoladi.",
                "Tab skips the confirmation button or no focus mark appears.",
              ],
            ],
          ],
        },
        activity: [
          "Sichqonchasiz ism va vaqt maydonlari bo‘ylab Tab va Shift+Tab bilan yuring. Asosiy tugmani Enter yoki Space bilan sinab ko‘ring va kuzatuvni yozing.",
          "Move through the name and time fields with Tab and Shift+Tab. Try the primary button with Enter or Space and record what happens.",
        ],
        question: {
          prompt: [
            "Tugma ko‘rinadi, lekin unga Tab bilan yetib bo‘lmaydi. Qaysi o‘zgarish muammoni to‘g‘rilaydi?",
            "A button is visible but Tab cannot reach it. Which change fixes the issue?",
          ],
          options: [
            [
              "Mahalliy tugma elementi va ko‘rinadigan fokus uslubini ishlatish.",
              "Use a native button and keep a visible focus style.",
            ],
            ["Rangni yanada yorqin qilish.", "Give the control a brighter colour."],
            [
              "Sichqoncha ustiga borganda qo‘shimcha yozuv ko‘rsatish.",
              "Add a tooltip that appears when the pointer hovers.",
            ],
          ],
          explanation: [
            "Mahalliy faol tugma tabulyatsiya tartibida va standart klaviatura boshqaruviga ega. Rang yoki sichqoncha yozuvi klaviatura fokusini yaratmaydi.",
            "An enabled native button takes keyboard focus and supports standard keyboard activation. Colour and a pointer tooltip do not make it focusable.",
          ],
        },
        summary: [
          "Fokus borligini ko‘ring va boshqaruvni klaviatura bilan haqiqatan ishlating.",
          "Check both that focus is visible and that keyboard activation really works.",
        ],
        minutes: 13,
      },
    ],
  },
  {
    id: "practical-design",
    title: ["Amaliy dizayn", "Practical design"],
    lessons: [
      {
        id: "design-user-flows",
        title: ["Foydalanuvchi yo‘lini chizish", "Map a user flow"],
        objective: [
          "Bitta maqsad uchun keyingi qadamlar va qaror tarmoqlarini belgilang.",
          "Map the actions and decision branches for one goal.",
        ],
        explanation: [
          "Yo‘l xaritasi ekranlarni sanashdan ko‘proq ish qiladi. Boshlanish, natija, qarorlar va muvaffaqiyatsizlikdan tiklanish yo‘llarini ko‘rsatadi. Bir xil bo‘sh vaqtni tanlash sikliga qaytish foydalanuvchiga sana va xona tanlovini saqlash imkonini beradi.",
          "A user flow describes more than a list of screens. Mark the start, outcome, decisions, and paths to recover from failure. Returning to the time-selection step lets the visitor keep their date and room.",
        ],
        example: {
          caption: ["Xonani bron qilish qarori", "The room reservation decision"],
          rows: [
            [
              ["Vaqt hali bo‘sh", "Slot still available"],
              [
                "Xonani bron qilish → tasdiqlash va bron tafsilotlari.",
                "Book room → confirmation and booking details.",
              ],
            ],
            [
              ["Vaqt band bo‘ldi", "Slot was taken"],
              [
                "Xonani bron qilish → xato sababi → boshqa bo‘sh vaqtni tanlash.",
                "Book room → reason for the conflict → choose another available time.",
              ],
            ],
          ],
        },
        activity: [
          "«Bronni ko‘chirish» yo‘lini chizing. Bir muvaffaqiyatli tarmoq va yangi vaqt band bo‘lib qoladigan tarmoq kiriting.",
          "Draw a Move booking flow. Include a success branch and a branch where the new slot is no longer available.",
        ],
        question: {
          prompt: [
            "Bron qilish yo‘lida qaysi hodisa ikki xil keyingi qadamni talab qiladi?",
            "Which event in the reservation flow calls for two different next steps?",
          ],
          options: [
            ["Foydalanuvchi sahifa sarlavhasini o‘qiydi.", "The visitor reads the page title."],
            [
              "Tizim tanlangan vaqtni band yoki bo‘sh deb qaytaradi.",
              "The system reports that the selected slot is occupied or available.",
            ],
            ["Oyna bir xil o‘lchamda qoladi.", "The window stays the same size."],
          ],
          explanation: [
            "Bo‘sh natija tasdiqlashga o‘tadi, band vaqt boshqa tanlovga qaytaradi. Bu o‘zgarish keyingi qadamni belgilaydi.",
            "An available slot leads to confirmation, while a conflict returns the visitor to time selection. The result determines the next step.",
          ],
        },
        summary: [
          "Qaror uchun kamida ikkita natija va har natijadan keyingi amalni yozing.",
          "For a decision, show the possible outcomes and the next action for each.",
        ],
        minutes: 11,
      },
      {
        id: "design-wireframes",
        title: ["Eskiz va topshiriq bo‘yicha tekshiruv", "Wireframe and evaluate a task"],
        objective: [
          "Soddalashtirilgan eskizni bitta kuzatiladigan vazifa bilan sinang.",
          "Test a wireframe with one task you can observe.",
        ],
        explanation: [
          "Eskiz joylashuv va harakatni tez sinashga xizmat qiladi. Rang va bezakni tanlamasdan avval muhim bo‘limlarni joylashtiring. Ishtirokchiga qadamlarni aytib bermasdan natijani so‘rang. Qayerda kechikkanini, ortga qaytganini yoki yordam so‘raganini yozing.",
          "A wireframe lets you test layout and movement quickly. Place the important parts before choosing colours and decoration. Give a participant a goal without revealing the steps, then note hesitation, backtracking, or requests for help.",
        ],
        example: {
          caption: ["Bir vazifa uchun ikki ko‘rsatma", "Two prompts for the same task"],
          rows: [
            [
              ["Yo‘lni ochib qo‘yadi", "Gives the answer away"],
              ["«Yuqoridagi “O‘zgartirish” tugmasini bosing.»", "Click Change at the top."],
            ],
            [
              ["Xatti-harakatni ko‘rsatadi", "Reveals behaviour"],
              [
                "«Shanbadagi broningizni soat 15:00 ga ko‘chiring.»",
                "Move your Saturday reservation to 3 pm.",
              ],
            ],
          ],
        },
        activity: [
          "Bron tafsilotining ikki sodda eskizini chizing. Ikkalasida ham bir xil natija va bir xil boshlang‘ich ma’lumotdan foydalangan holda qaysi amal birinchi topilishini kuzating.",
          "Sketch two booking details layouts. Use the same goal and starting information for each and observe which action is found first.",
        ],
        question: {
          prompt: [
            "Qaysi topshiriq joriy dizaynda vaqtni o‘zgartirishni foydalanuvchi mustaqil topishini tekshiradi?",
            "Which task checks whether a visitor can find how to change the time independently?",
          ],
          options: [
            ["«O‘ng yuqoridagi soat belgisini bosing.»", "Click the clock icon at the top right."],
            ["«Bu sahifa sizga yoqdimi?»", "Do you like this page?"],
            [
              "«Xonani o‘zgartirmasdan broningizni 15:00 ga ko‘chiring.»",
              "Move your booking to 3 pm while keeping the same room.",
            ],
          ],
          explanation: [
            "Maqsad beriladi, boshqaruvning nomi yoki joyi aytilmaydi. Shuning uchun natija topish jarayonini kuzatish mumkin.",
            "It states the goal without naming or locating the control, letting the observer see how a visitor discovers the action.",
          ],
        },
        summary: [
          "Eskiz vaqtida bitta aniq vazifa va kuzatiladigan natijaga e’tibor qarating.",
          "Evaluate the wireframe with one clear task and an observable result.",
        ],
        minutes: 12,
      },
      {
        id: "design-redesign",
        title: ["Amaliy loyiha: bron oynasini qayta ishlash", "Project: redesign a booking flow"],
        objective: [
          "Dalilga asoslangan yangilanish yarating va uni qayta sinash mezonlarini yozing.",
          "Propose an evidence-based redesign and write measurable criteria for checking it.",
        ],
        explanation: [
          "Boshlang‘ich holat: mehmon xona va sanani tanlaydi, lekin vaqt band bo‘lganda shakl tozalanadi. Muammoni yozing, odatiy va xato holati uchun eskiz chizing, keyin klaviatura ketma-ketligini sinang. Eskizning sifatini mezonlar bilan o‘zingiz yoki hamkoringiz bilan baholang.",
          "Starting point: a visitor chooses a room and date, but the form clears when the chosen time is taken. Describe the problem, sketch normal and conflict states, and then test the keyboard flow. Use the criteria to review your own sketch or ask a peer to review it.",
        ],
        example: {
          caption: ["Ikki eskiz uchun tekshirish mezonlari", "Checks for the two wireframes"],
          rows: [
            [
              ["Oddiy holat", "Normal state"],
              [
                "Vaqt maydonidan so‘ng bitta aniq asosiy amal. Sana va xona ko‘rinadi. Klaviatura tartibi mantiqiy.",
                "One clear primary action after the time field. Date and room are visible. Keyboard order is logical.",
              ],
            ],
            [
              ["Vaqt band bo‘lgan holat", "Conflict state"],
              [
                "Xona va sana saqlanadi. Matn sababni va boshqa vaqt tanlashni aytadi. Fokus ko‘rinadi.",
                "Room and date persist. Text explains the problem and asks for another time. Focus stays visible.",
              ],
            ],
          ],
        },
        activity: [
          "Normal va xato holatini ikki qog‘oz eskizda chizing. Mezondagi har band uchun dalilni belgilang, keyin do‘stdan «Xonani almashtirmasdan boshqa vaqtni bron qiling» vazifasini sinab ko‘rishini so‘rang.",
          "Draw the normal and conflict states. Mark evidence for each criterion, then ask a peer to try the task: choose another time without changing the room.",
        ],
        question: {
          prompt: [
            "Qaysi kuzatuv birinchi navbatda «vaqt band bo‘lsa, mehmon tiklana oladi» talabini tekshiradi?",
            "Which observation most directly tests the recovery requirement?",
          ],
          options: [
            [
              "Mehmon band vaqt xabarini ko‘rib, xona va sanani qayta kiritmasdan boshqa vaqtni tanladi.",
              "The visitor saw the conflict and selected another time without re-entering room or date.",
            ],
            [
              "Mehmon yangi ranglar chiroyli ko‘rinishini aytdi.",
              "The visitor said the new colours looked good.",
            ],
            [
              "Eskizga yana bitta tasvir qo‘shildi.",
              "One more illustration was added to the wireframe.",
            ],
          ],
          explanation: [
            "Kuzatuv qiyinchilikdan keyingi haqiqiy harakat va saqlangan tanlovlarni tekshiradi. Rang haqida fikr bu vazifa bajarilganini ko‘rsatmaydi.",
            "The observation checks recovery behaviour and that valid choices were preserved. A preference about colour gives no evidence about that task.",
          ],
        },
        summary: [
          "Yakuniy loyiha uchun o‘zgarish, tekshirish mezoni va kuzatilgan natijani yozing.",
          "Finish the project by recording the change, how you tested it, and what you observed.",
        ],
        minutes: 17,
      },
    ],
  },
];
